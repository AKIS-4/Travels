"""Staff lead inbox APIs — requires staff or owner role."""

from __future__ import annotations

from datetime import date, datetime, timedelta, time as time_cls
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_staff_user
from app.api.v1.office_operations import _apply_booking, _booking_out, _next_serial
from app.db.session import get_db
from app.models.forex_request import ForexRequest
from app.models.hire_request import HireRequest
from app.models.office_masters import VehicleType
from app.models.office_operations import OfficeBooking
from app.models.ticket_request import TicketRequest
from app.models.tour_request import TourRequest
from app.models.user import User
from app.schemas.office_operations import OfficeBookingOut
from app.schemas.staff_lead import (
    DashboardAttentionItem,
    DashboardDutyDay,
    DashboardDutyItem,
    DashboardNamedCount,
    HireBookIn,
    StaffDashboardOut,
    StaffLeadDetailOut,
    StaffLeadOut,
    StaffLeadStats,
    StaffLeadUpdate,
)
from app.services.enquiry_activity import record_updated
from app.services.hire_on_call import on_call_label
from app.services.mail import notify_customer_booking
from app.services.vehicle_type_listing import COACH_KINDS as _COACH_KINDS, is_coach_kind

_ENQUIRY_MAIL_KIND = {
    "ticket": "Ticket",
    "rental": "Cab",
    "group": "Group",
    "forex": "Forex",
    "tour": "Tour",
}


def _mail_enquiry(
    *,
    lead_type: str,
    email: str,
    name: str,
    status: str,
    reference: str,
    summary: str = "",
) -> None:
    kind = _ENQUIRY_MAIL_KIND.get(lead_type, "Enquiry")
    notify_customer_booking(
        to=email,
        customer_name=name,
        kind=kind,
        status=status,
        reference=reference,
        summary=summary,
    )

router = APIRouter(prefix="/staff", tags=["staff"])

COACH_KINDS = set(_COACH_KINDS)


def _vehicle_kind(row: HireRequest) -> str:
    if row.vehicle_type is None:
        return ""
    return (row.vehicle_type.kind or "").strip()


def _is_cab_rental(row: HireRequest) -> bool:
    return _vehicle_kind(row) not in COACH_KINDS


def _is_group_bus(row: HireRequest) -> bool:
    return _vehicle_kind(row) in COACH_KINDS


def _notes_changed(row, notes: str | None) -> bool:
    if notes is None:
        return False
    return notes != (row.staff_notes or "")


def _apply_lead_update(row, payload: StaffLeadUpdate) -> bool:
    notes_changed = _notes_changed(row, payload.staff_notes)
    row.status = payload.status
    if payload.staff_notes is not None:
        row.staff_notes = payload.staff_notes
    return notes_changed


def _hire_rows(db: Session) -> list[HireRequest]:
    return (
        db.query(HireRequest)
        .options(joinedload(HireRequest.vehicle_type))
        .all()
    )


def _cab_rentals(db: Session) -> list[HireRequest]:
    return [row for row in _hire_rows(db) if _is_cab_rental(row)]


def _group_buses(db: Session) -> list[HireRequest]:
    return [row for row in _hire_rows(db) if _is_group_bus(row)]


def _get_hire(
    db: Session, lead_id: int, *, bus: bool
) -> HireRequest | None:
    row = (
        db.query(HireRequest)
        .options(joinedload(HireRequest.vehicle_type))
        .filter(HireRequest.id == lead_id)
        .first()
    )
    if row is None:
        return None
    if bus and not _is_group_bus(row):
        return None
    if not bus and not _is_cab_rental(row):
        return None
    return row


ALLOWED_STATUSES = {
    "pending",
    "contacted",
    "quoted",
    "booked",
    "closed",
    "cancelled",
}


def _jsonable(value: object) -> object:
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return value


def _ticket_summary(row: TicketRequest) -> str:
    return (
        f"{row.mode.capitalize()} · {row.from_city} → {row.to_city} · "
        f"{row.journey_date.isoformat()} · {row.class_or_type} · {row.passengers} pax"
    )


def _rental_vehicle_label(row: HireRequest) -> str:
    vt = row.vehicle_type
    if vt is None:
        return "Cab"
    make = (vt.make or "").strip()
    kind = (vt.kind or "").strip()
    return " · ".join(part for part in (make, kind) if part) or "Cab"


def _rental_summary(row: HireRequest) -> str:
    return (
        f"{_rental_vehicle_label(row)} · {row.pickup} → {row.destination} · "
        f"{row.departure_date.isoformat()} {row.departure_time} · "
        f"{row.trip_type} · {row.passengers} passengers"
    )


def _forex_summary(row: ForexRequest) -> str:
    return (
        f"{row.from_currency} → {row.to_currency} · "
        f"{row.amount} {row.from_currency} · {row.purpose}"
    )


def _tour_summary(row: TourRequest) -> str:
    from_bit = f"{row.departure_city} → " if row.departure_city else ""
    date_bit = (
        f" · {row.preferred_date.isoformat()}" if row.preferred_date else ""
    )
    days_bit = f" · {row.number_of_days} days"
    return (
        f"{from_bit}{row.destination} · {row.trip_type} · "
        f"{row.travelers} travelers{date_bit}{days_bit}"
    )


def _as_ticket(row: TicketRequest) -> StaffLeadOut:
    return StaffLeadOut(
        id=row.id,
        type="ticket",
        ref=f"TKT-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_ticket_summary(row),
        status=row.status,
        staff_notes=row.staff_notes or "",
        created_at=row.created_at,
    )


def _as_hire(row: HireRequest, lead_type: str) -> StaffLeadOut:
    prefix = "GRP" if lead_type == "group" else "RNT"
    return StaffLeadOut(
        id=row.id,
        type=lead_type,  # type: ignore[arg-type]
        ref=f"{prefix}-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_rental_summary(row),
        status=row.status,
        staff_notes=row.staff_notes or "",
        created_at=row.created_at,
    )


def _as_rental(row: HireRequest) -> StaffLeadOut:
    return _as_hire(row, "rental")


def _as_group(row: HireRequest) -> StaffLeadOut:
    return _as_hire(row, "group")


def _as_forex(row: ForexRequest) -> StaffLeadOut:
    return StaffLeadOut(
        id=row.id,
        type="forex",
        ref=f"FX-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_forex_summary(row),
        status=row.status,
        staff_notes=row.staff_notes or "",
        created_at=row.created_at,
    )


def _as_tour(row: TourRequest) -> StaffLeadOut:
    return StaffLeadOut(
        id=row.id,
        type="tour",
        ref=f"VEENA-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_tour_summary(row),
        status=row.status,
        staff_notes=row.staff_notes or "",
        created_at=row.created_at,
    )


def _detail_ticket(row: TicketRequest) -> StaffLeadDetailOut:
    base = _as_ticket(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "Mode": row.mode,
            "From": row.from_city,
            "To": row.to_city,
            "Journey date": _jsonable(row.journey_date),
            "Class / type": row.class_or_type,
            "Passengers": row.passengers,
            "Train number": row.train_number or "—",
            "Train name": row.train_name or "—",
            "Boarding at": row.boarding_at or "—",
            "Customer notes": row.notes or "—",
        },
    )


def _detail_hire(row: HireRequest, db: Session, lead_type: str) -> StaffLeadDetailOut:
    base = _as_hire(row, lead_type)
    fare = float(row.estimated_fare) if row.estimated_fare is not None else None
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        office_booking_id=row.office_booking_id,
        rental={
            "vehicle_type_id": row.vehicle_type_id,
            "vehicle_label": _rental_vehicle_label(row),
            "trip_type": row.trip_type,
            "pickup": row.pickup,
            "destination": row.destination,
            "departure_date": row.departure_date.isoformat() if row.departure_date else "",
            "departure_time": row.departure_time or "",
            "return_date": row.return_date.isoformat() if row.return_date else None,
            "estimated_fare": fare,
            "notes": row.notes or "",
            "passengers": row.passengers,
        },
        details={
            "Vehicle": _rental_vehicle_label(row),
            "Trip type": row.trip_type,
            "Passengers": row.passengers,
            "Pickup": row.pickup,
            "Destination": row.destination,
            "Pickup date": _jsonable(row.departure_date),
            "Pickup time": row.departure_time,
            "Return date": _jsonable(row.return_date),
            "Gender": row.gender or "—",
            "GST": row.gst_number if row.has_gst else "No",
            "Billing uses pickup": "Yes" if row.use_pickup_billing else "No",
            "Estimated fare": _jsonable(row.estimated_fare),
            "On Call": on_call_label(db, row),
            "Customer notes": row.notes or "—",
        },
    )


def _detail_rental(row: HireRequest, db: Session) -> StaffLeadDetailOut:
    return _detail_hire(row, db, "rental")


def _detail_group(row: HireRequest, db: Session) -> StaffLeadDetailOut:
    return _detail_hire(row, db, "group")


def _detail_forex(row: ForexRequest) -> StaffLeadDetailOut:
    base = _as_forex(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "From currency": row.from_currency,
            "To currency": row.to_currency,
            "Amount": _jsonable(row.amount),
            "Purpose": row.purpose,
            "Customer notes": row.notes or "—",
        },
    )


def _detail_tour(row: TourRequest) -> StaffLeadDetailOut:
    base = _as_tour(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "Destination": row.destination,
            "Departure city": row.departure_city or "—",
            "Trip type": row.trip_type,
            "Travelers": row.travelers,
            "Preferred start": _jsonable(row.preferred_date),
            "Number of days": row.number_of_days,
            "Customer notes": row.notes or "—",
        },
    )


@router.get("/leads", response_model=list[StaffLeadOut])
def list_leads(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
    type: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    q: str | None = Query(default=None),
) -> list[StaffLeadOut]:
    leads: list[StaffLeadOut] = []

    include_all = type in (None, "", "all")
    if include_all or type == "ticket":
        leads.extend(_as_ticket(r) for r in db.query(TicketRequest).all())
    hire_hidden = {"booked", "cancelled", "closed"}
    if include_all or type == "rental":
        leads.extend(
            _as_rental(r)
            for r in _cab_rentals(db)
            if (r.status or "").strip().lower() not in hire_hidden
        )
    if include_all or type == "group":
        leads.extend(
            _as_group(r)
            for r in _group_buses(db)
            if (r.status or "").strip().lower() not in hire_hidden
        )
    if include_all or type == "forex":
        leads.extend(_as_forex(r) for r in db.query(ForexRequest).all())
    if include_all or type == "tour":
        leads.extend(_as_tour(r) for r in db.query(TourRequest).all())

    if status_filter and status_filter != "all":
        leads = [lead for lead in leads if lead.status == status_filter]

    if q and q.strip():
        needle = q.strip().lower()
        compact = needle.replace(" ", "")
        leads = [
            lead
            for lead in leads
            if needle in lead.customer.lower()
            or compact in lead.phone.replace(" ", "").lower()
            or needle in lead.ref.lower()
            or needle in lead.summary.lower()
            or needle in lead.email.lower()
        ]

    leads.sort(key=lambda item: item.created_at, reverse=True)
    return leads


def _status_of(row) -> str:
    return (getattr(row, "status", None) or "").strip().lower()


def _is_open_enquiry(row) -> bool:
    return _status_of(row) in {"pending", "contacted", "quoted"}


@router.get("/leads/stats", response_model=StaffLeadStats)
def lead_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> StaffLeadStats:
    tickets = db.query(TicketRequest).all()
    rentals = _cab_rentals(db)
    groups = _group_buses(db)
    forex = db.query(ForexRequest).all()
    tours = db.query(TourRequest).all()
    all_rows = [*tickets, *rentals, *groups, *forex, *tours]

    def count_status(name: str) -> int:
        return sum(1 for row in all_rows if _status_of(row) == name)

    return StaffLeadStats(
        total=len(all_rows),
        pending=count_status("pending"),
        contacted=count_status("contacted"),
        quoted=count_status("quoted"),
        booked=count_status("booked"),
        closed=count_status("closed"),
        cancelled=count_status("cancelled"),
        ticket=len(tickets),
        rental=len(rentals),
        forex=len(forex),
        tour=len(tours),
        group=len(groups),
    )


@router.get("/dashboard", response_model=StaffDashboardOut)
def staff_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> StaffDashboardOut:
    tickets = db.query(TicketRequest).all()
    rentals = _cab_rentals(db)
    groups = _group_buses(db)
    forex = db.query(ForexRequest).all()
    tours = db.query(TourRequest).all()
    all_rows = [*tickets, *rentals, *groups, *forex, *tours]

    def count_status(name: str) -> int:
        return sum(1 for row in all_rows if _status_of(row) == name)

    pending = count_status("pending")
    contacted = count_status("contacted")
    quoted = count_status("quoted")
    booked_enq = count_status("booked")
    cancelled_enq = count_status("cancelled")
    open_pipeline = pending + contacted + quoted

    bookings = db.query(OfficeBooking).order_by(OfficeBooking.id.desc()).all()

    def booking_status(row: OfficeBooking) -> str:
        return (row.status or "").strip().lower()

    on_booked = sum(1 for row in bookings if booking_status(row) == "booked")
    on_closed = sum(1 for row in bookings if booking_status(row) == "closed")
    on_cancelled = sum(1 for row in bookings if booking_status(row) == "cancelled")
    on_amount = float(
        sum(
            (row.amount or Decimal("0"))
            for row in bookings
            if booking_status(row) in {"booked", "closed"}
        )
    )

    today = date.today()
    trend_days = 14
    trend_map: dict[str, DashboardDutyDay] = {}
    for offset in range(trend_days - 1, -1, -1):
        day = today - timedelta(days=offset)
        key = day.isoformat()
        trend_map[key] = DashboardDutyDay(date=key, duties=0, amount=0.0)

    for row in bookings:
        if row.duty_date is None:
            continue
        key = row.duty_date.isoformat()
        if key not in trend_map:
            continue
        if booking_status(row) == "cancelled":
            continue
        bucket = trend_map[key]
        bucket.duties += 1
        bucket.amount += float(row.amount or 0)

    attention: list[DashboardAttentionItem] = []
    typed_rows: list[tuple[str, object]] = [
        ("ticket", row) for row in tickets if _is_open_enquiry(row)
    ]
    typed_rows.extend(("rental", row) for row in rentals if _is_open_enquiry(row))
    typed_rows.extend(("group", row) for row in groups if _is_open_enquiry(row))
    typed_rows.extend(("forex", row) for row in forex if _is_open_enquiry(row))
    typed_rows.extend(("tour", row) for row in tours if _is_open_enquiry(row))

    def attention_sort_key(item: tuple[str, object]):
        row = item[1]
        created = getattr(row, "created_at", None)
        return created or datetime(1970, 1, 1)

    typed_rows.sort(key=attention_sort_key, reverse=True)
    for lead_type, row in typed_rows[:8]:
        if lead_type == "ticket":
            summary = (
                f"{getattr(row, 'from_city', '')} → {getattr(row, 'to_city', '')}".strip(
                    " →"
                )
                or "Ticket"
            )
        elif lead_type in ("rental", "group"):
            summary = (
                f"{getattr(row, 'pickup', '')} → {getattr(row, 'destination', '')}".strip(
                    " →"
                )
                or ("Cab" if lead_type == "rental" else "Group")
            )
        elif lead_type == "forex":
            summary = (
                f"{getattr(row, 'from_currency', '')} → {getattr(row, 'to_currency', '')}".strip(
                    " →"
                )
                or "Forex"
            )
        else:
            summary = getattr(row, "destination", "") or "Tour"
        attention.append(
            DashboardAttentionItem(
                id=row.id,
                type=lead_type,  # type: ignore[arg-type]
                customer=getattr(row, "name", "") or "",
                summary=summary,
                status=_status_of(row),
                created_at=getattr(row, "created_at"),
            )
        )

    today_duties: list[DashboardDutyItem] = []
    for row in bookings:
        if row.duty_date != today:
            continue
        if booking_status(row) == "cancelled":
            continue
        today_duties.append(
            DashboardDutyItem(
                id=row.id,
                bookingNo=row.booking_no or "",
                client=row.client or "",
                driver=row.driver or "",
                vehNo=row.veh_no or "",
                reportingTime=row.reporting_time.strftime("%H:%M")
                if row.reporting_time
                else "",
                status=row.status or "",
                amount=float(row.amount or 0),
            )
        )
    today_duties.sort(key=lambda item: item.reportingTime or "99:99")

    return StaffDashboardOut(
        openPipeline=open_pipeline,
        pending=pending,
        contacted=contacted,
        quoted=quoted,
        bookedEnquiries=booked_enq,
        cancelledEnquiries=cancelled_enq,
        ticket=len(tickets),
        rental=len(rentals),
        group=len(groups),
        forex=len(forex),
        tour=len(tours),
        rentalOpen=sum(1 for row in rentals if _is_open_enquiry(row)),
        groupOpen=sum(1 for row in groups if _is_open_enquiry(row)),
        onCallBooked=on_booked,
        onCallClosed=on_closed,
        onCallCancelled=on_cancelled,
        onCallAmount=on_amount,
        statusMix=[
            DashboardNamedCount(name="Pending", value=pending),
            DashboardNamedCount(name="Contacted", value=contacted),
            DashboardNamedCount(name="Quoted", value=quoted),
            DashboardNamedCount(name="Booked", value=booked_enq),
            DashboardNamedCount(name="Cancelled", value=cancelled_enq),
        ],
        typeMix=[
            DashboardNamedCount(name="Tickets", value=len(tickets)),
            DashboardNamedCount(name="Cabs", value=len(rentals)),
            DashboardNamedCount(name="Group", value=len(groups)),
            DashboardNamedCount(name="Forex", value=len(forex)),
            DashboardNamedCount(name="Tours", value=len(tours)),
        ],
        dutyTrend=list(trend_map.values()),
        attention=attention,
        todayDuties=today_duties,
    )


@router.get("/leads/{lead_type}/{lead_id}", response_model=StaffLeadDetailOut)
def get_lead(
    lead_type: str,
    lead_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> StaffLeadDetailOut:
    if lead_type == "ticket":
        row = db.query(TicketRequest).filter(TicketRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Ticket lead not found")
        return _detail_ticket(row)
    if lead_type == "rental":
        row = _get_hire(db, lead_id, bus=False)
        if row is None:
            raise HTTPException(status_code=404, detail="Cab rental not found")
        return _detail_rental(row, db)
    if lead_type == "group":
        row = _get_hire(db, lead_id, bus=True)
        if row is None:
            raise HTTPException(status_code=404, detail="Group enquiry not found")
        return _detail_group(row, db)
    if lead_type == "forex":
        row = db.query(ForexRequest).filter(ForexRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Forex lead not found")
        return _detail_forex(row)
    if lead_type == "tour":
        row = db.query(TourRequest).filter(TourRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Tour lead not found")
        return _detail_tour(row)
    raise HTTPException(status_code=404, detail=f"Unknown lead type: {lead_type}")


def _parse_reporting_time(value: str) -> time_cls | None:
    text = (value or "").strip()
    if not text:
        return None
    parts = text.split(":")
    try:
        hour = int(parts[0])
        minute = int(parts[1]) if len(parts) > 1 else 0
        return time_cls(hour, minute)
    except ValueError:
        return None


def _cancel_hire_to_on_call(
    db: Session,
    staff: User,
    row: HireRequest,
    payload: StaffLeadUpdate,
    *,
    bus: bool,
) -> StaffLeadDetailOut:
    lead_type = "group" if bus else "rental"
    prefix = "GRP" if bus else "RNT"
    if row.office_booking_id:
        booking = (
            db.query(OfficeBooking)
            .filter(OfficeBooking.id == row.office_booking_id)
            .first()
        )
        if booking is not None:
            booking.status = "Cancelled"
    else:
        booking = OfficeBooking()
        booking.booking_no = _next_serial(db, "booking_no", "BK")
        booking.client = row.name
        booking.guest_phone = row.phone
        booking.guest_email = row.email
        booking.reporting = row.pickup
        booking.drop_address = row.destination
        booking.trip = row.trip_type
        booking.vehicle_type_id = row.vehicle_type_id
        booking.vehicle_package = _rental_vehicle_label(row)
        booking.duty_date = row.departure_date
        booking.reporting_time = _parse_reporting_time(row.departure_time)
        booking.closing_date = row.return_date or row.departure_date
        booking.chart = "return" if row.return_date else "duty"
        booking.amount = row.estimated_fare or Decimal("0")
        booking.remarks = row.notes or ""
        booking.booker = "Website group" if bus else "Website cab"
        booking.reference = f"{prefix}-{row.id}"
        booking.status = "Cancelled"
        db.add(booking)
        db.flush()
        row.office_booking_id = booking.id
    notes_changed = _notes_changed(row, payload.staff_notes)
    row.status = "cancelled"
    if payload.staff_notes is not None:
        row.staff_notes = payload.staff_notes
    record_updated(
        db, lead_type, row.id, staff, "cancelled", notes_changed=notes_changed
    )
    db.commit()
    db.refresh(row)
    _mail_enquiry(
        lead_type=lead_type,
        email=row.email,
        name=row.name,
        status="cancelled",
        reference=f"{prefix}-{row.id}",
        summary=f"{row.pickup} → {row.destination}".strip(" →"),
    )
    return _detail_hire(row, db, lead_type)


@router.patch("/leads/{lead_type}/{lead_id}", response_model=StaffLeadDetailOut)
def update_lead(
    lead_type: str,
    lead_id: int,
    payload: StaffLeadUpdate,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
) -> StaffLeadDetailOut:
    if payload.status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid status. Allowed: {', '.join(sorted(ALLOWED_STATUSES))}",
        )

    if lead_type == "ticket":
        row = db.query(TicketRequest).filter(TicketRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Ticket lead not found")
        prev = _status_of(row)
        notes_changed = _apply_lead_update(row, payload)
        record_updated(
            db, "ticket", row.id, staff, payload.status, notes_changed=notes_changed
        )
        db.commit()
        db.refresh(row)
        if payload.status in {"booked", "cancelled"} and prev != payload.status:
            _mail_enquiry(
                lead_type="ticket",
                email=row.email,
                name=row.name,
                status=payload.status,
                reference=f"TKT-{row.id}",
                summary=f"{row.from_city} → {row.to_city}",
            )
        return _detail_ticket(row)

    if lead_type in ("rental", "group"):
        bus = lead_type == "group"
        row = _get_hire(db, lead_id, bus=bus)
        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Group enquiry not found" if bus else "Cab rental not found",
            )
        if payload.status == "closed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Closed is not used on cab and group enquiries",
            )
        if payload.status == "cancelled":
            return _cancel_hire_to_on_call(db, staff, row, payload, bus=bus)
        if payload.status == "booked" and not row.office_booking_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assign a vehicle on the On Call form to book this enquiry",
            )
        prev = _status_of(row)
        notes_changed = _apply_lead_update(row, payload)
        record_updated(
            db, lead_type, row.id, staff, payload.status, notes_changed=notes_changed
        )
        db.commit()
        db.refresh(row)
        if payload.status in {"booked", "cancelled"} and prev != payload.status:
            prefix = "GRP" if bus else "RNT"
            _mail_enquiry(
                lead_type=lead_type,
                email=row.email,
                name=row.name,
                status=payload.status,
                reference=f"{prefix}-{row.id}",
                summary=f"{row.pickup} → {row.destination}".strip(" →"),
            )
        return _detail_hire(row, db, lead_type)

    if lead_type == "forex":
        row = db.query(ForexRequest).filter(ForexRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Forex lead not found")
        prev = _status_of(row)
        notes_changed = _apply_lead_update(row, payload)
        record_updated(
            db, "forex", row.id, staff, payload.status, notes_changed=notes_changed
        )
        db.commit()
        db.refresh(row)
        if payload.status in {"booked", "cancelled"} and prev != payload.status:
            _mail_enquiry(
                lead_type="forex",
                email=row.email,
                name=row.name,
                status=payload.status,
                reference=f"FX-{row.id}",
                summary=f"{row.from_currency} → {row.to_currency}",
            )
        return _detail_forex(row)

    if lead_type == "tour":
        row = db.query(TourRequest).filter(TourRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Tour lead not found")
        prev = _status_of(row)
        notes_changed = _apply_lead_update(row, payload)
        record_updated(
            db, "tour", row.id, staff, payload.status, notes_changed=notes_changed
        )
        db.commit()
        db.refresh(row)
        if payload.status in {"booked", "cancelled"} and prev != payload.status:
            _mail_enquiry(
                lead_type="tour",
                email=row.email,
                name=row.name,
                status=payload.status,
                reference=f"TOUR-{row.id}",
                summary=row.destination or "",
            )
        return _detail_tour(row)

    raise HTTPException(status_code=404, detail=f"Unknown lead type: {lead_type}")


def _book_hire(
    db: Session,
    staff: User,
    lead_id: int,
    payload: HireBookIn,
    *,
    bus: bool,
) -> OfficeBookingOut:
    row = _get_hire(db, lead_id, bus=bus)
    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Group enquiry not found" if bus else "Cab rental not found",
        )
    if row.office_booking_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Enquiry is already booked",
        )

    lead_type = "group" if bus else "rental"
    prefix = "GRP" if bus else "RNT"
    if not (payload.trip or "").strip():
        payload.trip = row.trip_type
    if not payload.vehicleTypeId:
        payload.vehicleTypeId = row.vehicle_type_id
    if payload.vehicleTypeId:
        vt = (
            db.query(VehicleType)
            .filter(VehicleType.id == payload.vehicleTypeId)
            .first()
        )
        if vt is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Vehicle type not found",
            )
        if bus and not is_coach_kind(vt.kind):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Group bookings need a bus or mini bus",
            )
        if not bus and is_coach_kind(vt.kind):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cab bookings need a car, SUV, or van",
            )
    if not (payload.reference or "").strip():
        payload.reference = f"{prefix}-{row.id}"

    booking = OfficeBooking()
    _apply_booking(booking, payload, db)
    if not (booking.status or "").strip():
        booking.status = "Booked"
    db.add(booking)
    db.flush()
    notes_changed = _notes_changed(row, payload.staff_notes)
    row.status = "booked"
    row.office_booking_id = booking.id
    if payload.staff_notes is not None:
        row.staff_notes = payload.staff_notes
    record_updated(
        db, lead_type, row.id, staff, "booked", notes_changed=notes_changed
    )
    db.commit()
    db.refresh(booking)
    _mail_enquiry(
        lead_type=lead_type,
        email=row.email,
        name=row.name,
        status="booked",
        reference=booking.booking_no or f"{prefix}-{row.id}",
        summary=f"{row.pickup} → {row.destination}".strip(" →"),
    )
    return _booking_out(booking)


@router.post(
    "/leads/rental/{lead_id}/book",
    response_model=OfficeBookingOut,
    status_code=status.HTTP_201_CREATED,
)
def book_rental_enquiry(
    lead_id: int,
    payload: HireBookIn,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    return _book_hire(db, staff, lead_id, payload, bus=False)


@router.post(
    "/leads/group/{lead_id}/book",
    response_model=OfficeBookingOut,
    status_code=status.HTTP_201_CREATED,
)
def book_group_enquiry(
    lead_id: int,
    payload: HireBookIn,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    return _book_hire(db, staff, lead_id, payload, bus=True)

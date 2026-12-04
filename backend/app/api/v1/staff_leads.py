"""Staff lead inbox APIs — requires staff or owner role."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_staff_user
from app.db.session import get_db
from app.models.forex_request import ForexRequest
from app.models.hire_request import HireRequest
from app.models.import_export_request import ImportExportRequest
from app.models.ticket_request import TicketRequest
from app.models.tour_request import TourRequest
from app.models.user import User
from app.schemas.staff_lead import (
    StaffLeadDetailOut,
    StaffLeadOut,
    StaffLeadStats,
    StaffLeadUpdate,
)

router = APIRouter(prefix="/staff", tags=["staff"])

ALLOWED_STATUSES = {
    "pending",
    "contacted",
    "quoted",
    "booked",
    "closed",
    "cancelled",
    "confirmed",
    "failed",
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


def _rental_summary(row: HireRequest) -> str:
    return (
        f"{row.vehicle_variant} · {row.pickup} → {row.destination} · "
        f"{row.departure_date.isoformat()} {row.departure_time} · {row.trip_type}"
    )


def _forex_summary(row: ForexRequest) -> str:
    return (
        f"{row.from_currency} → {row.to_currency} · "
        f"{row.amount} {row.from_currency} · {row.purpose}"
    )


def _ie_summary(row: ImportExportRequest) -> str:
    weight = f" · {row.approx_weight}" if row.approx_weight else ""
    return (
        f"{row.direction.capitalize()} · {row.from_city} → {row.to_city} · "
        f"{row.goods_type}{weight}"
    )


def _tour_summary(row: TourRequest) -> str:
    from_bit = f"{row.departure_city} → " if row.departure_city else ""
    date_bit = (
        f" · {row.preferred_date.isoformat()}" if row.preferred_date else ""
    )
    if row.return_date:
        date_bit += f"–{row.return_date.isoformat()}"
    return (
        f"{from_bit}{row.tour_title} · {row.trip_type} · "
        f"{row.travelers} travelers{date_bit}"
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


def _as_rental(row: HireRequest) -> StaffLeadOut:
    return StaffLeadOut(
        id=row.id,
        type="rental",
        ref=f"RNT-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_rental_summary(row),
        status=row.status,
        staff_notes=row.staff_notes or "",
        created_at=row.created_at,
    )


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


def _as_ie(row: ImportExportRequest) -> StaffLeadOut:
    return StaffLeadOut(
        id=row.id,
        type="import_export",
        ref=f"IE-{row.id}",
        customer=row.name,
        phone=row.phone,
        email=row.email,
        summary=_ie_summary(row),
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


def _detail_rental(row: HireRequest) -> StaffLeadDetailOut:
    base = _as_rental(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "Vehicle": row.vehicle,
            "Variant": row.vehicle_variant,
            "Vehicle type id": row.vehicle_type_id or "—",
            "Trip type": row.trip_type,
            "Passengers": row.passengers,
            "Pickup": row.pickup,
            "Destination": row.destination,
            "Departure date": _jsonable(row.departure_date),
            "Departure time": row.departure_time,
            "Till date": _jsonable(row.return_date),
            "Gender": row.gender or "—",
            "GST": row.gst_number if row.has_gst else "No",
            "Billing uses pickup": "Yes" if row.use_pickup_billing else "No",
            "Estimated fare": _jsonable(row.estimated_fare),
            "Customer notes": row.notes or "—",
        },
    )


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


def _detail_ie(row: ImportExportRequest) -> StaffLeadDetailOut:
    base = _as_ie(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "Direction": row.direction,
            "From city": row.from_city,
            "To city": row.to_city,
            "Goods type": row.goods_type,
            "Approx weight": row.approx_weight or "—",
            "Preferred date": _jsonable(row.preferred_date),
            "Customer notes": row.notes or "—",
        },
    )


def _detail_tour(row: TourRequest) -> StaffLeadDetailOut:
    base = _as_tour(row)
    return StaffLeadDetailOut(
        **base.model_dump(),
        updated_at=row.updated_at,
        details={
            "Destination": row.tour_title,
            "Departure city": row.departure_city or "—",
            "Trip type": row.trip_type,
            "Travelers": row.travelers,
            "Preferred start": _jsonable(row.preferred_date),
            "Return date": _jsonable(row.return_date),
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
    if include_all or type == "rental":
        leads.extend(_as_rental(r) for r in db.query(HireRequest).all())
    if include_all or type == "forex":
        leads.extend(_as_forex(r) for r in db.query(ForexRequest).all())
    if include_all or type == "import_export":
        leads.extend(_as_ie(r) for r in db.query(ImportExportRequest).all())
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


@router.get("/leads/stats", response_model=StaffLeadStats)
def lead_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> StaffLeadStats:
    tickets = db.query(TicketRequest).all()
    rentals = db.query(HireRequest).all()
    forex = db.query(ForexRequest).all()
    ies = db.query(ImportExportRequest).all()
    tours = db.query(TourRequest).all()
    all_rows = [*tickets, *rentals, *forex, *ies, *tours]
    pending = sum(1 for row in all_rows if row.status == "pending")
    return StaffLeadStats(
        total=len(all_rows),
        pending=pending,
        ticket=len(tickets),
        rental=len(rentals),
        forex=len(forex),
        import_export=len(ies),
        tour=len(tours),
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
        row = db.query(HireRequest).filter(HireRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Rental lead not found")
        return _detail_rental(row)
    if lead_type == "forex":
        row = db.query(ForexRequest).filter(ForexRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Forex lead not found")
        return _detail_forex(row)
    if lead_type == "import_export":
        row = (
            db.query(ImportExportRequest)
            .filter(ImportExportRequest.id == lead_id)
            .first()
        )
        if row is None:
            raise HTTPException(status_code=404, detail="Import/export lead not found")
        return _detail_ie(row)
    if lead_type == "tour":
        row = db.query(TourRequest).filter(TourRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Tour lead not found")
        return _detail_tour(row)
    raise HTTPException(status_code=404, detail=f"Unknown lead type: {lead_type}")


@router.patch("/leads/{lead_type}/{lead_id}", response_model=StaffLeadDetailOut)
def update_lead(
    lead_type: str,
    lead_id: int,
    payload: StaffLeadUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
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
        row.status = payload.status
        if payload.staff_notes is not None:
            row.staff_notes = payload.staff_notes
        db.commit()
        db.refresh(row)
        return _detail_ticket(row)

    if lead_type == "rental":
        row = db.query(HireRequest).filter(HireRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Rental lead not found")
        row.status = payload.status
        if payload.staff_notes is not None:
            row.staff_notes = payload.staff_notes
        db.commit()
        db.refresh(row)
        return _detail_rental(row)

    if lead_type == "forex":
        row = db.query(ForexRequest).filter(ForexRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Forex lead not found")
        row.status = payload.status
        if payload.staff_notes is not None:
            row.staff_notes = payload.staff_notes
        db.commit()
        db.refresh(row)
        return _detail_forex(row)

    if lead_type == "import_export":
        row = (
            db.query(ImportExportRequest)
            .filter(ImportExportRequest.id == lead_id)
            .first()
        )
        if row is None:
            raise HTTPException(status_code=404, detail="Import/export lead not found")
        row.status = payload.status
        if payload.staff_notes is not None:
            row.staff_notes = payload.staff_notes
        db.commit()
        db.refresh(row)
        return _detail_ie(row)

    if lead_type == "tour":
        row = db.query(TourRequest).filter(TourRequest.id == lead_id).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Tour lead not found")
        row.status = payload.status
        if payload.staff_notes is not None:
            row.staff_notes = payload.staff_notes
        db.commit()
        db.refresh(row)
        return _detail_tour(row)

    raise HTTPException(status_code=404, detail=f"Unknown lead type: {lead_type}")

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_staff_user
from app.db.session import get_db
from decimal import Decimal

from sqlalchemy import func

from app.models.hire_request import HireRequest
from app.models.office_operations import (
    BillingLogSheet,
    InvoiceAllocation,
    OfficeBooking,
    PrintInvoice,
    PrintInvoiceBooking,
)
from app.services.fleet_availability import busy_registered_vehicle_ids
from app.models.office_masters import (
    Employee,
    Ledger,
    PackageType,
    RegisteredVehicle,
    VehicleType,
)
from app.services.mail import notify_customer_booking
from app.services.vehicle_type_listing import is_coach_kind
from app.models.user import User


def _mail_on_call(row: OfficeBooking, *, status: str) -> None:
    notify_customer_booking(
        to=row.guest_email or "",
        customer_name=row.client or "",
        kind="On Call",
        status=status,
        reference=row.booking_no or "",
        summary=(
            f"{row.reporting} → {row.drop_address}".strip(" →")
            or row.trip
            or ""
        ),
    )
from app.schemas.office_masters import (
    as_decimal,
    as_float,
    date_to_str,
    parse_optional_date,
    parse_optional_time,
    time_to_str,
)
from app.schemas.office_operations import (
    LogSheetIn,
    LogSheetOut,
    MultiDutyInvoiceIn,
    MultiDutyInvoiceLineOut,
    MultiDutyInvoiceOut,
    MultiDutyRowOut,
    OfficeBookingIn,
    OfficeBookingOut,
    PrintInvoiceIn,
    PrintInvoiceOut,
)

router = APIRouter(prefix="/office", tags=["office-operations"])


def _require(condition: bool, message: str) -> None:
    if not condition:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)


def _booking_out(row: OfficeBooking) -> OfficeBookingOut:
    vehicle_type = row.vehicle_type_ref
    return OfficeBookingOut.model_validate(
        {
            "id": row.id,
            "bookingNo": row.booking_no,
            "vehicleKind": vehicle_type.kind if vehicle_type is not None else "",
            "client": row.client,
            "guestPhone": row.guest_phone,
            "reporting": row.reporting,
            "trip": row.trip,
            "vehicleTypeId": row.vehicle_type_id,
            "vehiclePackage": row.vehicle_package,
            "packageTypeId": row.package_type_id,
            "packageLabel": row.package_label,
            "fixRate": as_float(row.fix_rate),
            "kmRate": as_float(row.km_rate),
            "hrRate": as_float(row.hr_rate),
            "advance": as_float(row.advance),
            "vehNo": row.veh_no,
            "vehOwner": row.veh_owner,
            "driver": row.driver,
            "driverPhone": row.driver_phone,
            "driverAdvance": as_float(row.driver_advance),
            "status": row.status,
            "chart": row.chart,
            "dutyDate": date_to_str(row.duty_date),
            "closingDate": date_to_str(row.closing_date),
            "reportingTime": time_to_str(row.reporting_time),
            "booker": row.booker,
            "reference": row.reference,
            "dropAddress": row.drop_address,
            "guestEmail": row.guest_email,
            "remarks": row.remarks,
            "maxKm": as_float(row.max_km),
            "maxHr": as_float(row.max_hr),
            "amount": as_float(row.amount),
            "paymentMode": row.payment_mode,
            "garageStartKms": as_float(row.garage_start_kms),
            "startKms": as_float(row.start_kms),
            "closeKms": as_float(row.close_kms),
            "garageCloseKms": as_float(row.garage_close_kms),
            "garageStartHrs": time_to_str(row.garage_start_hrs),
            "repHrs": time_to_str(row.rep_hrs),
            "closeHrs": time_to_str(row.close_hrs),
            "garageCloseHrs": time_to_str(row.garage_close_hrs),
            "closeDutyDate": date_to_str(row.close_duty_date),
            "toll": as_float(row.toll),
            "parking": as_float(row.parking),
            "dieselExpense": as_float(row.diesel_expense),
            "ledgerId": row.ledger_id,
            "registeredVehicleId": row.registered_vehicle_id,
            "employeeId": row.employee_id,
        }
    )


def _next_serial(db: Session, attr: str, prefix: str) -> str:
    best = 0
    for (value,) in db.query(getattr(OfficeBooking, attr)).all():
        text = (value or "").strip().upper()
        if not text.startswith(prefix):
            continue
        tail = text[len(prefix) :].lstrip("-")
        if tail.isdigit():
            best = max(best, int(tail))
    return f"{prefix}-{best + 1:04d}"


def _apply_booking(row: OfficeBooking, payload: OfficeBookingIn, db: Session) -> None:
    chart = payload.chart if payload.chart in ("duty", "return") else "duty"
    duty_date = parse_optional_date(payload.dutyDate)
    closing_date = parse_optional_date(payload.closingDate)
    reporting_time = parse_optional_time(payload.reportingTime)
    client = (payload.client or "").strip()
    if not client and payload.ledgerId is not None:
        ledger = db.query(Ledger).filter(Ledger.id == payload.ledgerId).first()
        client = (ledger.ledger_name if ledger else "") or ""
    _require(duty_date is not None, "Date is required")
    _require(reporting_time is not None, "Time is required")
    if chart == "return":
        _require(
            closing_date is not None,
            "Return date is required for a return journey",
        )
    _require(bool(client), "Name or ledger is required")
    _require(bool((payload.reporting or "").strip()), "Pickup is required")
    _require(payload.vehicleTypeId is not None, "Vehicle type is required")
    _require(
        payload.registeredVehicleId is not None,
        "Select a vehicle",
    )
    _require(payload.employeeId is not None, "Select a driver")
    _require(float(payload.amount or 0) > 0, "Bill amount is required")

    if not (row.booking_no or "").strip():
        row.booking_no = _next_serial(db, "booking_no", "BK")
    row.duty_date = duty_date
    row.closing_date = closing_date
    row.reporting_time = reporting_time
    row.client = client
    row.guest_phone = payload.guestPhone
    row.reporting = payload.reporting
    row.trip = payload.trip
    vehicle_type = (
        db.query(VehicleType).filter(VehicleType.id == payload.vehicleTypeId).first()
    )
    _require(vehicle_type is not None, "Vehicle type not found")
    row.vehicle_type_id = payload.vehicleTypeId
    row.vehicle_package = vehicle_type.make if vehicle_type else payload.vehiclePackage
    row.package_type_id = payload.packageTypeId
    if payload.packageTypeId:
        package_type = (
            db.query(PackageType).filter(PackageType.id == payload.packageTypeId).first()
        )
        row.package_label = (
            f"{package_type.category} · {package_type.name}"
            if package_type
            else payload.packageLabel
        )
        if package_type is None:
            row.package_type_id = None
    else:
        row.package_label = payload.packageLabel
    row.fix_rate = as_decimal(payload.fixRate)
    row.km_rate = as_decimal(payload.kmRate)
    row.hr_rate = as_decimal(payload.hrRate)
    row.status = (payload.status or "").strip() or "Booked"
    row.chart = chart
    row.booker = payload.booker
    row.reference = payload.reference
    row.drop_address = payload.dropAddress
    row.guest_email = payload.guestEmail
    row.remarks = payload.remarks
    row.max_km = as_decimal(payload.maxKm)
    row.max_hr = as_decimal(payload.maxHr)
    row.amount = as_decimal(payload.amount)
    row.advance = as_decimal(payload.advance)
    row.driver_advance = as_decimal(payload.driverAdvance)
    row.payment_mode = payload.paymentMode
    row.garage_start_kms = as_decimal(payload.garageStartKms)
    row.start_kms = as_decimal(payload.startKms)
    row.close_kms = as_decimal(payload.closeKms)
    row.garage_close_kms = as_decimal(payload.garageCloseKms)
    row.garage_start_hrs = parse_optional_time(payload.garageStartHrs)
    row.rep_hrs = parse_optional_time(payload.repHrs)
    row.close_hrs = parse_optional_time(payload.closeHrs)
    row.garage_close_hrs = parse_optional_time(payload.garageCloseHrs)
    row.close_duty_date = parse_optional_date(payload.closeDutyDate)
    row.toll = as_decimal(payload.toll)
    row.parking = as_decimal(payload.parking)
    row.diesel_expense = as_decimal(payload.dieselExpense)
    row.ledger_id = payload.ledgerId
    plate = (
        db.query(RegisteredVehicle)
        .options(joinedload(RegisteredVehicle.vehicle_type_ref))
        .filter(RegisteredVehicle.id == payload.registeredVehicleId)
        .first()
    )
    _require(plate is not None, "Registered vehicle not found")
    row.registered_vehicle_id = plate.id
    row.veh_no = plate.reg_number
    row.veh_owner = plate.owner or ""
    driver = (
        db.query(Employee).filter(Employee.id == payload.employeeId).first()
    )
    _require(driver is not None, "Driver not found")
    _require(
        (driver.role or "").strip().upper() == "DRIVER",
        "Select a driver from employees",
    )
    row.employee_id = driver.id
    row.driver = driver.name
    row.driver_phone = driver.mobile or ""
    if row.vehicle_type_id:
        type_row = (
            db.query(VehicleType)
            .filter(VehicleType.id == row.vehicle_type_id)
            .first()
        )
        plate_kind = (
            plate.vehicle_type_ref.kind
            if plate.vehicle_type_ref is not None
            else ""
        )
        type_kind = type_row.kind if type_row is not None else ""
        if plate_kind and type_kind and is_coach_kind(type_kind) != is_coach_kind(
            plate_kind
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Vehicle type and plate must both be cabs or both be coaches",
            )
    status_key = (row.status or "").strip().lower()
    if status_key not in {"cancelled", "closed"} and duty_date is not None:
        busy = busy_registered_vehicle_ids(
            db,
            duty_date,
            closing_date or duty_date,
            exclude_booking_id=row.id,
        )
        if plate.id in busy:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This vehicle is already on duty for these dates",
            )


def _booking_amount_value(row: OfficeBooking) -> float:
    amount = as_float(row.amount)
    if amount:
        return amount
    return as_float(row.fix_rate)


def _paid_by_invoice(db: Session, invoice_ids: list[int]) -> dict[int, float]:
    if not invoice_ids:
        return {}
    rows = (
        db.query(
            InvoiceAllocation.print_invoice_id,
            func.coalesce(func.sum(InvoiceAllocation.amount), 0),
        )
        .filter(InvoiceAllocation.print_invoice_id.in_(invoice_ids))
        .group_by(InvoiceAllocation.print_invoice_id)
        .all()
    )
    return {invoice_id: float(total or 0) for invoice_id, total in rows}


def _invoice_money(row: PrintInvoice, paid: float) -> tuple[float, float, float]:
    total = as_float(row.total_amount)
    balance = round(total - paid, 2)
    return total, round(paid, 2), balance


def _resolve_invoice_ledger(
    db: Session, ledger_id: int | None, party_name: str
) -> tuple[int | None, str]:
    name = (party_name or "").strip()
    if ledger_id is not None:
        ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if ledger:
            return ledger.id, ledger.ledger_name
    if name:
        ledger = (
            db.query(Ledger).filter(Ledger.ledger_name.ilike(name)).first()
        )
        if ledger:
            return ledger.id, ledger.ledger_name
    return ledger_id, name


def _multi_duty_out(row: OfficeBooking) -> MultiDutyRowOut:
    return MultiDutyRowOut(
        id=row.id,
        bookingNo=row.booking_no,
        client=row.client,
        dutyDate=date_to_str(row.duty_date),
        reportingTime=time_to_str(row.reporting_time),
        trip=row.trip,
        vehType=row.vehicle_package,
        amount=_booking_amount_value(row),
        status=row.status or "",
    )


def _multi_duty_invoice_out(
    db: Session, row: PrintInvoice
) -> MultiDutyInvoiceOut:
    booking_ids = [link.office_booking_id for link in row.booking_links]
    bookings = {
        b.id: b
        for b in db.query(OfficeBooking)
        .filter(OfficeBooking.id.in_(booking_ids))
        .all()
    } if booking_ids else {}
    amount_by_booking = {
        link.office_booking_id: link.amount for link in row.booking_links
    }
    lines: list[MultiDutyInvoiceLineOut] = []
    for booking_id in booking_ids:
        booking_row = bookings.get(booking_id)
        if booking_row is None:
            lines.append(
                MultiDutyInvoiceLineOut(
                    officeBookingId=booking_id,
                    bookingNo="",
                    client="",
                    dutyDate="",
                    reportingTime="",
                    trip="",
                    vehType="",
                    amount=as_float(amount_by_booking.get(booking_id)),
                )
            )
            continue
        lines.append(
            MultiDutyInvoiceLineOut(
                officeBookingId=booking_row.id,
                bookingNo=booking_row.booking_no,
                client=booking_row.client,
                dutyDate=date_to_str(booking_row.duty_date),
                reportingTime=time_to_str(booking_row.reporting_time),
                trip=booking_row.trip,
                vehType=booking_row.vehicle_package,
                amount=as_float(amount_by_booking.get(booking_id))
                or _booking_amount_value(booking_row),
            )
        )
    total, paid, balance = _invoice_money(
        row, _paid_by_invoice(db, [row.id]).get(row.id, 0)
    )
    return MultiDutyInvoiceOut(
        id=row.id,
        billNo=row.bill_no,
        invoiceDate=date_to_str(row.invoice_date),
        partyName=row.party_name,
        totalAmount=total,
        paidAmount=paid,
        balance=balance,
        ledgerId=row.ledger_id,
        dutyCount=len(row.booking_links),
        source=row.source or "multi_duty",
        lines=lines,
    )


@router.get("/bookings", response_model=list[OfficeBookingOut])
def list_bookings(
    chart: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[OfficeBookingOut]:
    q = db.query(OfficeBooking).options(joinedload(OfficeBooking.vehicle_type_ref))
    if chart in ("duty", "return"):
        q = q.filter(OfficeBooking.chart == chart)
    rows = q.order_by(OfficeBooking.id.desc()).all()
    return [_booking_out(r) for r in rows]


@router.get("/bookings/multi-duty", response_model=list[MultiDutyRowOut])
def list_multi_duty(
    client: str | None = Query(default=None),
    guest: str | None = Query(default=None),
    unbilled_only: bool = Query(default=True),
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[MultiDutyRowOut]:
    q = db.query(OfficeBooking)
    if client and client.strip():
        q = q.filter(OfficeBooking.client.ilike(f"%{client.strip()}%"))
    # `guest` kept as query alias — searches client (guest column removed).
    if guest and guest.strip():
        q = q.filter(OfficeBooking.client.ilike(f"%{guest.strip()}%"))
    if unbilled_only:
        billed_ids = [
            r[0]
            for r in db.query(PrintInvoiceBooking.office_booking_id).distinct().all()
        ]
        if billed_ids:
            q = q.filter(~OfficeBooking.id.in_(billed_ids))
    rows = q.order_by(OfficeBooking.id.desc()).all()
    return [_multi_duty_out(r) for r in rows]


@router.get("/multi-duty-invoices", response_model=list[MultiDutyInvoiceOut])
def list_multi_duty_invoices(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[MultiDutyInvoiceOut]:
    rows = (
        db.query(PrintInvoice)
        .filter(PrintInvoice.source == "multi_duty")
        .order_by(PrintInvoice.id.desc())
        .all()
    )
    return [_multi_duty_invoice_out(db, r) for r in rows]


@router.post(
    "/multi-duty-invoices",
    response_model=MultiDutyInvoiceOut,
    status_code=status.HTTP_201_CREATED,
)
def create_multi_duty_invoice(
    payload: MultiDutyInvoiceIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> MultiDutyInvoiceOut:
    bill_no = payload.billNo.strip()
    if not bill_no:
        raise HTTPException(status_code=400, detail="Bill no is required")
    ids = list(dict.fromkeys(payload.officeBookingIds or []))
    if not ids:
        raise HTTPException(status_code=400, detail="Select at least one duty")
    existing = db.query(PrintInvoice).filter(PrintInvoice.bill_no == bill_no).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bill no already exists")
    already = (
        db.query(PrintInvoiceBooking)
        .filter(PrintInvoiceBooking.office_booking_id.in_(ids))
        .first()
    )
    if already:
        raise HTTPException(
            status_code=400, detail="One or more duties are already billed"
        )
    bookings = (
        db.query(OfficeBooking).filter(OfficeBooking.id.in_(ids)).all()
    )
    if len(bookings) != len(ids):
        raise HTTPException(status_code=400, detail="One or more duties not found")
    total = sum(_booking_amount_value(b) for b in bookings)
    party_name = (payload.partyName or "").strip() or (
        bookings[0].client if bookings else ""
    )
    ledger_ids = {b.ledger_id for b in bookings if b.ledger_id}
    ledger_id = next(iter(ledger_ids)) if len(ledger_ids) == 1 else None
    ledger_id, party_name = _resolve_invoice_ledger(db, ledger_id, party_name)
    invoice = PrintInvoice(
        bill_no=bill_no,
        invoice_date=parse_optional_date(payload.invoiceDate),
        party_name=party_name,
        file_name="",
        file_path="",
        total_amount=as_decimal(total),
        source="multi_duty",
        ledger_id=ledger_id,
    )
    db.add(invoice)
    db.flush()
    for booking in bookings:
        db.add(
            PrintInvoiceBooking(
                print_invoice_id=invoice.id,
                office_booking_id=booking.id,
                amount=as_decimal(_booking_amount_value(booking)),
            )
        )
    db.commit()
    db.refresh(invoice)
    return _multi_duty_invoice_out(db, invoice)


@router.get(
    "/multi-duty-invoices/{item_id}", response_model=MultiDutyInvoiceOut
)
def get_multi_duty_invoice(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> MultiDutyInvoiceOut:
    row = (
        db.query(PrintInvoice)
        .filter(
            PrintInvoice.id == item_id, PrintInvoice.source == "multi_duty"
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Multi-duty invoice not found")
    return _multi_duty_invoice_out(db, row)


@router.delete(
    "/multi-duty-invoices/{item_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_multi_duty_invoice(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = (
        db.query(PrintInvoice)
        .filter(
            PrintInvoice.id == item_id, PrintInvoice.source == "multi_duty"
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Multi-duty invoice not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/bookings", response_model=OfficeBookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: OfficeBookingIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    row = OfficeBooking()
    _apply_booking(row, payload, db)
    db.add(row)
    db.commit()
    db.refresh(row)
    status_key = (row.status or "").strip().lower()
    if status_key in {"booked", "cancelled"}:
        _mail_on_call(row, status=status_key)
    return _booking_out(row)


@router.get("/bookings/{item_id}", response_model=OfficeBookingOut)
def get_booking(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    row = (
        db.query(OfficeBooking)
        .options(joinedload(OfficeBooking.vehicle_type_ref))
        .filter(OfficeBooking.id == item_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Booking not found")
    return _booking_out(row)


def _with_locked_core_fields(row: OfficeBooking, payload: OfficeBookingIn) -> OfficeBookingIn:
    """Edit keeps enquiry-shaped fields; ops (vehicle/driver/rates/status/time) stay free."""
    return payload.model_copy(
        update={
            "client": row.client or "",
            "guestPhone": row.guest_phone or "",
            "guestEmail": row.guest_email or "",
            "booker": row.booker or "",
            "reference": row.reference or "",
            "reporting": row.reporting or "",
            "dropAddress": row.drop_address or "",
            "trip": row.trip or "",
            "chart": row.chart if row.chart in ("duty", "return") else "duty",
            "dutyDate": date_to_str(row.duty_date),
            "closingDate": date_to_str(row.closing_date),
            "ledgerId": row.ledger_id,
            "vehicleTypeId": row.vehicle_type_id,
            "vehiclePackage": row.vehicle_package or "",
        }
    )


@router.put("/bookings/{item_id}", response_model=OfficeBookingOut)
def update_booking(
    item_id: int,
    payload: OfficeBookingIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    row = db.query(OfficeBooking).filter(OfficeBooking.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Booking not found")
    prev_status = (row.status or "").strip().lower()
    _apply_booking(row, _with_locked_core_fields(row, payload), db)
    db.commit()
    db.refresh(row)
    next_status = (row.status or "").strip().lower()
    if next_status in {"booked", "cancelled"} and next_status != prev_status:
        _mail_on_call(row, status=next_status)
    return _booking_out(row)


@router.delete("/bookings/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_booking(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(OfficeBooking).filter(OfficeBooking.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Booking not found")
    linked = (
        db.query(HireRequest)
        .filter(HireRequest.office_booking_id == item_id)
        .all()
    )
    for hire in linked:
        hire.office_booking_id = None
        # Deleting a live duty reopens the desk; a cancelled stub stays cancelled.
        if (hire.status or "").strip().lower() == "booked":
            hire.status = "quoted"
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Log sheets ——


def _log_out(row: BillingLogSheet) -> LogSheetOut:
    return LogSheetOut.model_validate(
        {
            "id": row.id,
            "logSheetNo": row.log_sheet_no,
            "startDate": date_to_str(row.start_date),
            "endDate": date_to_str(row.end_date),
            "companyName": row.company_name,
            "bookedBy": row.booked_by,
            "userName": row.user_name,
            "vehicleType": row.vehicle_type,
            "packageName": row.package_name,
            "driverName": row.driver_name,
            "vehicleRegNo": row.vehicle_reg_no,
            "serviceAddress": row.service_address,
            "totalKms": as_float(row.total_kms),
            "maxPackageKm": as_float(row.max_package_km),
            "extraBillingKms": as_float(row.extra_billing_kms),
            "totalHrs": as_float(row.total_hrs),
            "maxPackageHr": as_float(row.max_package_hr),
            "fixCharges": as_float(row.fix_charges),
            "extraCharges": as_float(row.extra_charges),
            "exKmCharges": as_float(row.ex_km_charges),
            "exHrCharges": as_float(row.ex_hr_charges),
            "totalDA": as_float(row.total_da),
            "totalNH": as_float(row.total_nh),
            "totalToll": as_float(row.total_toll),
            "fuelSurcharge": as_float(row.fuel_surcharge),
            "totalAmount": as_float(row.total_amount),
            "officeBookingId": row.office_booking_id,
        }
    )


def _apply_log(row: BillingLogSheet, payload: LogSheetIn) -> None:
    row.log_sheet_no = payload.logSheetNo
    row.start_date = parse_optional_date(payload.startDate)
    row.end_date = parse_optional_date(payload.endDate)
    row.company_name = payload.companyName
    row.booked_by = payload.bookedBy
    row.user_name = payload.userName
    row.vehicle_type = payload.vehicleType
    row.package_name = payload.packageName
    row.driver_name = payload.driverName
    row.vehicle_reg_no = payload.vehicleRegNo
    row.service_address = payload.serviceAddress
    row.total_kms = as_decimal(payload.totalKms)
    row.max_package_km = as_decimal(payload.maxPackageKm)
    row.extra_billing_kms = as_decimal(payload.extraBillingKms)
    row.total_hrs = as_decimal(payload.totalHrs)
    row.max_package_hr = as_decimal(payload.maxPackageHr)
    row.fix_charges = as_decimal(payload.fixCharges)
    row.extra_charges = as_decimal(payload.extraCharges)
    row.ex_km_charges = as_decimal(payload.exKmCharges)
    row.ex_hr_charges = as_decimal(payload.exHrCharges)
    row.total_da = as_decimal(payload.totalDA)
    row.total_nh = as_decimal(payload.totalNH)
    row.total_toll = as_decimal(payload.totalToll)
    row.fuel_surcharge = as_decimal(payload.fuelSurcharge)
    row.total_amount = as_decimal(payload.totalAmount)
    row.office_booking_id = payload.officeBookingId


@router.get("/log-sheets", response_model=list[LogSheetOut])
def list_log_sheets(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[LogSheetOut]:
    rows = db.query(BillingLogSheet).order_by(BillingLogSheet.id.desc()).all()
    return [_log_out(r) for r in rows]


@router.post("/log-sheets", response_model=LogSheetOut, status_code=status.HTTP_201_CREATED)
def create_log_sheet(
    payload: LogSheetIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LogSheetOut:
    row = BillingLogSheet()
    _apply_log(row, payload)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _log_out(row)


@router.get("/log-sheets/{item_id}", response_model=LogSheetOut)
def get_log_sheet(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LogSheetOut:
    row = db.query(BillingLogSheet).filter(BillingLogSheet.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Log sheet not found")
    return _log_out(row)


@router.put("/log-sheets/{item_id}", response_model=LogSheetOut)
def update_log_sheet(
    item_id: int,
    payload: LogSheetIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LogSheetOut:
    row = db.query(BillingLogSheet).filter(BillingLogSheet.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Log sheet not found")
    _apply_log(row, payload)
    db.commit()
    db.refresh(row)
    return _log_out(row)


@router.delete("/log-sheets/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_log_sheet(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(BillingLogSheet).filter(BillingLogSheet.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Log sheet not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Print invoices (stored finished invoice files) ——


def _invoice_out(db: Session, row: PrintInvoice) -> PrintInvoiceOut:
    total, paid, balance = _invoice_money(
        row, _paid_by_invoice(db, [row.id]).get(row.id, 0)
    )
    return PrintInvoiceOut(
        id=row.id,
        billNo=row.bill_no,
        invoiceDate=date_to_str(row.invoice_date),
        partyName=row.party_name,
        fileName=row.file_name,
        filePath=row.file_path,
        totalAmount=total,
        paidAmount=paid,
        balance=balance,
        source=row.source or "manual",
        officeBookingId=row.office_booking_id,
        ledgerId=row.ledger_id,
    )


def _apply_invoice(row: PrintInvoice, payload: PrintInvoiceIn, db: Session) -> None:
    ledger_id, party_name = _resolve_invoice_ledger(
        db, payload.ledgerId, payload.partyName
    )
    row.bill_no = payload.billNo.strip()
    row.invoice_date = parse_optional_date(payload.invoiceDate)
    row.party_name = party_name
    row.file_name = payload.fileName
    row.file_path = payload.filePath
    row.total_amount = as_decimal(payload.totalAmount)
    row.source = (payload.source or "manual").strip() or "manual"
    row.office_booking_id = payload.officeBookingId
    row.ledger_id = ledger_id


@router.get("/print-invoices", response_model=list[PrintInvoiceOut])
def list_print_invoices(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[PrintInvoiceOut]:
    rows = db.query(PrintInvoice).order_by(PrintInvoice.id.desc()).all()
    return [_invoice_out(db, r) for r in rows]


@router.post(
    "/print-invoices",
    response_model=PrintInvoiceOut,
    status_code=status.HTTP_201_CREATED,
)
def create_print_invoice(
    payload: PrintInvoiceIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PrintInvoiceOut:
    row = PrintInvoice()
    _apply_invoice(row, payload, db)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _invoice_out(db, row)


@router.get("/print-invoices/{item_id}", response_model=PrintInvoiceOut)
def get_print_invoice(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PrintInvoiceOut:
    row = db.query(PrintInvoice).filter(PrintInvoice.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Print invoice not found")
    return _invoice_out(db, row)


@router.put("/print-invoices/{item_id}", response_model=PrintInvoiceOut)
def update_print_invoice(
    item_id: int,
    payload: PrintInvoiceIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PrintInvoiceOut:
    row = db.query(PrintInvoice).filter(PrintInvoice.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Print invoice not found")
    _apply_invoice(row, payload, db)
    db.commit()
    db.refresh(row)
    return _invoice_out(db, row)


@router.delete("/print-invoices/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_print_invoice(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(PrintInvoice).filter(PrintInvoice.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Print invoice not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

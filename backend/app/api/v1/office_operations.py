from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_staff_user
from app.db.session import get_db
from decimal import Decimal

from sqlalchemy import func

from app.models.office_operations import (
    BillingLogSheet,
    BookingPayment,
    InvoiceAllocation,
    OfficeBooking,
    PrintInvoice,
    PrintInvoiceBooking,
)
from app.models.office_masters import Ledger, PackageType, VehicleType
from app.models.user import User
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
    BookingPaymentIn,
    BookingPaymentOut,
    OfficeBookingIn,
    OfficeBookingOut,
    PrintInvoiceIn,
    PrintInvoiceOut,
)

router = APIRouter(prefix="/office", tags=["office-operations"])


def _compose_date_time(duty_date: str, reporting_time: str, fallback: str) -> str:
    """Build chart dateTime as d/m/yyyy-HH:mm when duty_date is yyyy-mm-dd."""
    duty_date = (duty_date or "").strip()
    reporting_time = (reporting_time or "").strip()
    if duty_date and "-" in duty_date and len(duty_date) >= 10:
        y, m, d = duty_date[:10].split("-")
        stamp = f"{int(d)}/{int(m)}/{y}"
        if reporting_time:
            return f"{stamp}-{reporting_time[:5]}"
        return stamp
    return (fallback or "").strip()


def _booking_out(row: OfficeBooking) -> OfficeBookingOut:
    return OfficeBookingOut.model_validate(
        {
            "id": row.id,
            "dsNo": row.ds_no,
            "bookingNo": row.booking_no,
            "dateTime": row.date_time,
            "client": row.client,
            "guest": row.guest,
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
            "location": row.location,
            "chart": row.chart,
            "dutyDate": date_to_str(row.duty_date),
            "closingDate": date_to_str(row.closing_date),
            "reportingTime": time_to_str(row.reporting_time),
            "startTime": time_to_str(row.start_time),
            "booker": row.booker,
            "reference": row.reference,
            "dropAddress": row.drop_address,
            "guestEmail": row.guest_email,
            "remarks": row.remarks,
            "maxKm": as_float(row.max_km),
            "maxHr": as_float(row.max_hr),
            "amount": as_float(row.amount),
            "debitCreditTo": row.debit_credit_to,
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
            "ledgerId": row.ledger_id,
            "registeredVehicleId": row.registered_vehicle_id,
            "employeeId": row.employee_id,
        }
    )


def _apply_booking(row: OfficeBooking, payload: OfficeBookingIn, db: Session) -> None:
    row.ds_no = payload.dsNo
    row.booking_no = payload.bookingNo.strip()
    row.duty_date = parse_optional_date(payload.dutyDate)
    row.closing_date = parse_optional_date(payload.closingDate)
    row.reporting_time = parse_optional_time(payload.reportingTime)
    row.start_time = parse_optional_time(payload.startTime)
    row.date_time = _compose_date_time(
        payload.dutyDate, payload.reportingTime, payload.dateTime
    )
    row.client = payload.client
    row.guest = payload.guest
    row.guest_phone = payload.guestPhone
    row.reporting = payload.reporting
    row.trip = payload.trip
    row.vehicle_type_id = payload.vehicleTypeId
    if payload.vehicleTypeId:
        vehicle_type = (
            db.query(VehicleType).filter(VehicleType.id == payload.vehicleTypeId).first()
        )
        row.vehicle_package = vehicle_type.make if vehicle_type else payload.vehiclePackage
        if vehicle_type is None:
            row.vehicle_type_id = None
    else:
        row.vehicle_package = payload.vehiclePackage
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
    row.veh_no = payload.vehNo
    row.veh_owner = payload.vehOwner
    row.driver = payload.driver
    row.driver_phone = payload.driverPhone
    row.status = payload.status
    row.location = payload.location
    row.chart = payload.chart if payload.chart in ("duty", "return") else "duty"
    row.booker = payload.booker
    row.reference = payload.reference
    row.drop_address = payload.dropAddress
    row.guest_email = payload.guestEmail
    row.remarks = payload.remarks
    row.max_km = as_decimal(payload.maxKm)
    row.max_hr = as_decimal(payload.maxHr)
    row.amount = as_decimal(payload.amount)
    row.debit_credit_to = payload.debitCreditTo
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
    row.ledger_id = payload.ledgerId
    row.registered_vehicle_id = payload.registeredVehicleId
    row.employee_id = payload.employeeId
    _sync_booking_advances(db, row)


def _sync_booking_advances(
    db: Session, booking: OfficeBooking, *, force: bool = False
) -> None:
    """Advance totals come from payment rows once any payment exists."""
    if booking.id is None:
        return
    rows = (
        db.query(BookingPayment)
        .filter(BookingPayment.office_booking_id == booking.id)
        .all()
    )
    if not rows and not force:
        return
    booking.advance = sum(
        (row.amount or Decimal("0") for row in rows if row.kind == "advance"),
        Decimal("0"),
    )
    booking.driver_advance = sum(
        (row.amount or Decimal("0") for row in rows if row.kind == "driver_pay"),
        Decimal("0"),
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
        guest=row.guest,
        dateTime=row.date_time,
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
                    guest="",
                    dateTime="",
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
                guest=booking_row.guest,
                dateTime=booking_row.date_time,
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
    q = db.query(OfficeBooking)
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
    if guest and guest.strip():
        q = q.filter(OfficeBooking.guest.ilike(f"%{guest.strip()}%"))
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
    return _booking_out(row)


@router.get("/bookings/{item_id}", response_model=OfficeBookingOut)
def get_booking(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeBookingOut:
    row = db.query(OfficeBooking).filter(OfficeBooking.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Booking not found")
    return _booking_out(row)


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
    _apply_booking(row, payload, db)
    db.commit()
    db.refresh(row)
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
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Booking payments (advance / driver pay) ——


def _payment_out(row: BookingPayment) -> BookingPaymentOut:
    return BookingPaymentOut(
        id=row.id,
        officeBookingId=row.office_booking_id,
        kind=row.kind,
        ledgerId=row.ledger_id,
        ledgerName=row.ledger_name,
        creditDebitTo=row.credit_debit_to,
        amount=as_float(row.amount),
    )


def _resolve_payment_ledger(
    db: Session, ledger_id: int | None, ledger_name: str
) -> tuple[int | None, str]:
    name = (ledger_name or "").strip()
    if ledger_id is not None:
        ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if ledger:
            return ledger.id, ledger.ledger_name
    return ledger_id, name


@router.get(
    "/bookings/{booking_id}/payments",
    response_model=list[BookingPaymentOut],
)
def list_booking_payments(
    booking_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[BookingPaymentOut]:
    booking = db.query(OfficeBooking).filter(OfficeBooking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    rows = (
        db.query(BookingPayment)
        .filter(BookingPayment.office_booking_id == booking_id)
        .order_by(BookingPayment.id.desc())
        .all()
    )
    return [_payment_out(r) for r in rows]


@router.post(
    "/bookings/{booking_id}/payments",
    response_model=BookingPaymentOut,
    status_code=status.HTTP_201_CREATED,
)
def create_booking_payment(
    booking_id: int,
    payload: BookingPaymentIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> BookingPaymentOut:
    booking = db.query(OfficeBooking).filter(OfficeBooking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    ledger_id, ledger_name = _resolve_payment_ledger(
        db, payload.ledgerId, payload.ledgerName
    )
    if not ledger_name:
        raise HTTPException(status_code=400, detail="Ledger is required")
    amount = as_decimal(payload.amount)
    row = BookingPayment(
        office_booking_id=booking_id,
        kind=payload.kind,
        ledger_id=ledger_id,
        ledger_name=ledger_name,
        credit_debit_to=(payload.creditDebitTo or "").strip(),
        amount=amount,
    )
    db.add(row)
    db.flush()
    _sync_booking_advances(db, booking, force=True)
    db.commit()
    db.refresh(row)
    return _payment_out(row)


@router.put(
    "/bookings/{booking_id}/payments/{payment_id}",
    response_model=BookingPaymentOut,
)
def update_booking_payment(
    booking_id: int,
    payment_id: int,
    payload: BookingPaymentIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> BookingPaymentOut:
    row = (
        db.query(BookingPayment)
        .filter(
            BookingPayment.id == payment_id,
            BookingPayment.office_booking_id == booking_id,
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Payment not found")
    ledger_id, ledger_name = _resolve_payment_ledger(
        db, payload.ledgerId, payload.ledgerName
    )
    if not ledger_name:
        raise HTTPException(status_code=400, detail="Ledger is required")
    row.kind = payload.kind
    row.ledger_id = ledger_id
    row.ledger_name = ledger_name
    row.credit_debit_to = (payload.creditDebitTo or "").strip()
    row.amount = as_decimal(payload.amount)
    booking = db.query(OfficeBooking).filter(OfficeBooking.id == booking_id).first()
    if booking:
        _sync_booking_advances(db, booking, force=True)
    db.commit()
    db.refresh(row)
    return _payment_out(row)


@router.delete(
    "/bookings/{booking_id}/payments/{payment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_booking_payment(
    booking_id: int,
    payment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = (
        db.query(BookingPayment)
        .filter(
            BookingPayment.id == payment_id,
            BookingPayment.office_booking_id == booking_id,
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Payment not found")
    booking = db.query(OfficeBooking).filter(OfficeBooking.id == booking_id).first()
    db.delete(row)
    db.flush()
    if booking:
        _sync_booking_advances(db, booking, force=True)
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

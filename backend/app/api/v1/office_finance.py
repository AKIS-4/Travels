from __future__ import annotations

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.deps import get_staff_user
from app.db.session import get_db
from app.models.office_finance import FinanceVoucher, OfficeExpense
from app.models.office_masters import Ledger
from app.models.office_operations import InvoiceAllocation, OfficeBooking, PrintInvoice
from app.models.user import User
from app.schemas.office_finance import (
    ExpenseIn,
    ExpenseOut,
    FinanceVoucherIn,
    FinanceVoucherOut,
    InvoiceAllocationOut,
    MisReportOut,
    OpenInvoiceOut,
)
from app.schemas.office_masters import (
    as_decimal,
    as_float,
    date_to_str,
    parse_optional_date,
    time_to_str,
)

router = APIRouter(prefix="/office", tags=["office-finance"])


def _dec(value: float | int | str | Decimal | None) -> Decimal:
    if value is None:
        return Decimal("0")
    return Decimal(str(value))


def _f(value: Decimal | float | int | None) -> float:
    if value is None:
        return 0.0
    return float(value)


# —— Expenses ——


def _expense_out(row: OfficeExpense) -> ExpenseOut:
    return ExpenseOut.model_validate(
        {
            "id": row.id,
            "expenseDate": date_to_str(row.expense_date),
            "vendorName": row.vendor_name,
            "expenseType": row.expense_type,
            "debitTo": row.debit_to,
            "vehicleNo": row.vehicle_no,
            "driver": row.driver,
            "partyBillRef": row.party_bill_ref,
            "dutySlipRef": row.duty_slip_ref,
            "reading": as_float(row.reading),
            "fuelLtr": as_float(row.fuel_ltr),
            "amount": as_float(row.amount),
            "details": row.details,
            "ledgerId": row.ledger_id,
            "officeBookingId": row.office_booking_id,
        }
    )


def _apply_expense(row: OfficeExpense, payload: ExpenseIn) -> None:
    row.expense_date = parse_optional_date(payload.expenseDate)
    row.vendor_name = payload.vendorName
    row.expense_type = payload.expenseType
    row.debit_to = payload.debitTo
    row.vehicle_no = payload.vehicleNo
    row.driver = payload.driver
    row.party_bill_ref = payload.partyBillRef
    row.duty_slip_ref = payload.dutySlipRef
    row.reading = as_decimal(payload.reading)
    row.fuel_ltr = as_decimal(payload.fuelLtr)
    row.amount = as_decimal(payload.amount)
    row.details = payload.details
    row.ledger_id = payload.ledgerId
    row.office_booking_id = payload.officeBookingId


@router.get("/expenses", response_model=list[ExpenseOut])
def list_expenses(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[ExpenseOut]:
    rows = db.query(OfficeExpense).order_by(OfficeExpense.id.desc()).all()
    return [_expense_out(r) for r in rows]


@router.post("/expenses", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(
    payload: ExpenseIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> ExpenseOut:
    row = OfficeExpense()
    _apply_expense(row, payload)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _expense_out(row)


@router.get("/expenses/{item_id}", response_model=ExpenseOut)
def get_expense(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> ExpenseOut:
    row = db.query(OfficeExpense).filter(OfficeExpense.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    return _expense_out(row)


@router.put("/expenses/{item_id}", response_model=ExpenseOut)
def update_expense(
    item_id: int,
    payload: ExpenseIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> ExpenseOut:
    row = db.query(OfficeExpense).filter(OfficeExpense.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    _apply_expense(row, payload)
    db.commit()
    db.refresh(row)
    return _expense_out(row)


@router.delete("/expenses/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(OfficeExpense).filter(OfficeExpense.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Finance vouchers ——


def _allocation_out(db: Session, row: FinanceVoucher) -> list[InvoiceAllocationOut]:
    links = (
        db.query(InvoiceAllocation)
        .filter(InvoiceAllocation.finance_voucher_id == row.id)
        .all()
    )
    if not links:
        return []
    invoices = {
        invoice.id: invoice
        for invoice in db.query(PrintInvoice)
        .filter(PrintInvoice.id.in_([link.print_invoice_id for link in links]))
        .all()
    }
    return [
        InvoiceAllocationOut(
            printInvoiceId=link.print_invoice_id,
            amount=as_float(link.amount),
            billNo=invoices[link.print_invoice_id].bill_no
            if link.print_invoice_id in invoices
            else "",
        )
        for link in links
    ]


def _sync_allocations(db: Session, row: FinanceVoucher, payload: FinanceVoucherIn) -> None:
    db.query(InvoiceAllocation).filter(
        InvoiceAllocation.finance_voucher_id == row.id
    ).delete(synchronize_session=False)
    if row.kind != "client_receipt" or row.status == "Cancelled":
        return
    capacity = as_decimal(row.amount) + as_decimal(row.tds)
    requested = [item for item in payload.allocations if as_decimal(item.amount) > 0]
    if sum((as_decimal(item.amount) for item in requested), Decimal("0")) > capacity:
        raise HTTPException(
            status_code=400,
            detail="Allocated amount cannot exceed receipt plus TDS",
        )
    seen: set[int] = set()
    for item in requested:
        if item.printInvoiceId in seen:
            raise HTTPException(status_code=400, detail="Duplicate invoice on receipt")
        seen.add(item.printInvoiceId)
        invoice = db.query(PrintInvoice).filter(PrintInvoice.id == item.printInvoiceId).first()
        if not invoice:
            raise HTTPException(status_code=400, detail="Invoice not found")
        other = (
            db.query(func.coalesce(func.sum(InvoiceAllocation.amount), 0))
            .filter(
                InvoiceAllocation.print_invoice_id == invoice.id,
                InvoiceAllocation.finance_voucher_id != row.id,
            )
            .scalar()
        )
        remaining = as_decimal(invoice.total_amount) - as_decimal(other)
        if as_decimal(item.amount) > remaining:
            raise HTTPException(
                status_code=400,
                detail=f"Allocation exceeds unpaid balance on {invoice.bill_no}",
            )
        db.add(
            InvoiceAllocation(
                print_invoice_id=invoice.id,
                finance_voucher_id=row.id,
                amount=as_decimal(item.amount),
            )
        )


def _voucher_out(db: Session, row: FinanceVoucher) -> FinanceVoucherOut:
    return FinanceVoucherOut(
        id=row.id,
        kind=row.kind,
        voucherNo=row.voucher_no,
        date=date_to_str(row.voucher_date),
        party=row.party,
        amount=_f(row.amount),
        mode=row.mode,
        narration=row.narration,
        creditAccount=row.credit_account,
        tds=as_float(row.tds),
        status=row.status or "Posted",
        ledgerId=row.ledger_id,
        allocations=_allocation_out(db, row),
    )


def _next_voucher_no(db: Session, kind: str) -> str:
    prefix = "VP" if kind == "vendor_payment" else "CR"
    count = db.query(FinanceVoucher).filter(FinanceVoucher.kind == kind).count()
    return f"{prefix}-{1000 + count + 1}"


def _normalize_voucher_status(value: str | None) -> str:
    return (value or "Posted").strip() or "Posted"


@router.get("/finance/vouchers", response_model=list[FinanceVoucherOut])
def list_vouchers(
    kind: str | None = Query(default=None),
    party: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[FinanceVoucherOut]:
    q = db.query(FinanceVoucher)
    if kind in ("vendor_payment", "client_receipt"):
        q = q.filter(FinanceVoucher.kind == kind)
    if party and party.strip():
        q = q.filter(FinanceVoucher.party.ilike(f"%{party.strip()}%"))
    if status_filter and status_filter.strip():
        q = q.filter(FinanceVoucher.status.ilike(status_filter.strip()))
    rows = q.order_by(FinanceVoucher.id.desc()).all()
    return [_voucher_out(db, r) for r in rows]


@router.post(
    "/finance/vouchers",
    response_model=FinanceVoucherOut,
    status_code=status.HTTP_201_CREATED,
)
def create_voucher(
    payload: FinanceVoucherIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> FinanceVoucherOut:
    amount = _dec(payload.amount)
    if amount < 0:
        raise HTTPException(status_code=400, detail="Amount cannot be negative")
    voucher_no = (payload.voucherNo or "").strip() or _next_voucher_no(
        db, payload.kind
    )
    row = FinanceVoucher(
        kind=payload.kind,
        voucher_no=voucher_no,
        voucher_date=parse_optional_date(payload.date),
        party=payload.party.strip(),
        amount=amount,
        mode=payload.mode,
        narration=payload.narration,
        credit_account=payload.creditAccount,
        tds=as_decimal(payload.tds),
        status=_normalize_voucher_status(payload.status),
        ledger_id=payload.ledgerId,
    )
    if payload.ledgerId:
        ledger = db.query(Ledger).filter(Ledger.id == payload.ledgerId).first()
        if ledger:
            row.party = ledger.ledger_name
    db.add(row)
    db.flush()
    _sync_allocations(db, row, payload)
    db.commit()
    db.refresh(row)
    return _voucher_out(db, row)


@router.get("/finance/vouchers/{item_id}", response_model=FinanceVoucherOut)
def get_voucher(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> FinanceVoucherOut:
    row = db.query(FinanceVoucher).filter(FinanceVoucher.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Voucher not found")
    return _voucher_out(db, row)


@router.put("/finance/vouchers/{item_id}", response_model=FinanceVoucherOut)
def update_voucher(
    item_id: int,
    payload: FinanceVoucherIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> FinanceVoucherOut:
    row = db.query(FinanceVoucher).filter(FinanceVoucher.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Voucher not found")
    if payload.kind != row.kind:
        raise HTTPException(status_code=400, detail="Cannot change voucher kind")
    amount = _dec(payload.amount)
    if amount < 0:
        raise HTTPException(status_code=400, detail="Amount cannot be negative")
    if payload.voucherNo and payload.voucherNo.strip():
        row.voucher_no = payload.voucherNo.strip()
    row.voucher_date = parse_optional_date(payload.date)
    row.party = payload.party.strip()
    row.amount = amount
    row.mode = payload.mode
    row.narration = payload.narration
    row.credit_account = payload.creditAccount
    row.tds = as_decimal(payload.tds)
    row.status = _normalize_voucher_status(payload.status)
    row.ledger_id = payload.ledgerId
    if payload.ledgerId:
        ledger = db.query(Ledger).filter(Ledger.id == payload.ledgerId).first()
        if ledger:
            row.party = ledger.ledger_name
    _sync_allocations(db, row, payload)
    db.commit()
    db.refresh(row)
    return _voucher_out(db, row)


@router.delete("/finance/vouchers/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_voucher(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(FinanceVoucher).filter(FinanceVoucher.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Voucher not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/finance/open-invoices", response_model=list[OpenInvoiceOut])
def open_invoices(
    party: str | None = Query(default=None),
    ledger_id: int | None = Query(default=None, alias="ledgerId"),
    include_invoice_id: int | None = Query(default=None, alias="includeInvoiceId"),
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[OpenInvoiceOut]:
    q = db.query(PrintInvoice)
    if ledger_id is not None:
        q = q.filter(PrintInvoice.ledger_id == ledger_id)
    elif party and party.strip():
        q = q.filter(PrintInvoice.party_name.ilike(f"%{party.strip()}%"))
    invoices = q.order_by(PrintInvoice.invoice_date.desc(), PrintInvoice.id.desc()).all()
    paid_rows = (
        db.query(
            InvoiceAllocation.print_invoice_id,
            func.coalesce(func.sum(InvoiceAllocation.amount), 0),
        )
        .filter(InvoiceAllocation.print_invoice_id.in_([row.id for row in invoices] or [0]))
        .group_by(InvoiceAllocation.print_invoice_id)
        .all()
        if invoices
        else []
    )
    paid_map = {invoice_id: float(amount or 0) for invoice_id, amount in paid_rows}
    result: list[OpenInvoiceOut] = []
    for bill in invoices:
        total = as_float(bill.total_amount)
        paid = round(paid_map.get(bill.id, 0), 2)
        balance = round(total - paid, 2)
        if balance <= 0 and bill.id != include_invoice_id:
            continue
        result.append(
            OpenInvoiceOut(
                id=bill.id,
                billNo=bill.bill_no,
                invoiceDate=date_to_str(bill.invoice_date),
                partyName=bill.party_name,
                ledgerId=bill.ledger_id,
                totalAmount=total,
                paidAmount=paid,
                balance=balance,
            )
        )
    return result


# —— MIS ——


def _parse_amount(text: str) -> float:
    try:
        return float(str(text or "0").replace(",", "").strip() or 0)
    except ValueError:
        return 0.0


@router.get("/mis/report", response_model=MisReportOut)
def mis_report(
    kind: str = Query(
        ...,
        description="sales|vendor|expenses|duty|daily|total_outstandings|outstanding|bill",
    ),
    party: str | None = Query(default=None),
    vehicle_no: str | None = Query(default=None, alias="vehicleNo"),
    driver: str | None = Query(default=None),
    from_date: str | None = Query(default=None, alias="fromDate"),
    to_date: str | None = Query(default=None, alias="toDate"),
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> MisReportOut:
    filters = {
        "party": party or "",
        "vehicleNo": vehicle_no or "",
        "driver": driver or "",
        "fromDate": from_date or "",
        "toDate": to_date or "",
    }
    from_d = parse_optional_date(from_date)
    to_d = parse_optional_date(to_date)
    party_q = (party or "").strip().lower()
    vehicle_q = (vehicle_no or "").strip().lower()
    driver_q = (driver or "").strip().lower()

    title_map = {
        "sales": "Sales MIS",
        "vendor": "Vendor MIS",
        "expenses": "Expenses MIS",
        "duty": "Duty MIS",
        "daily": "Daily entries",
        "total_outstandings": "Total outstandings",
        "outstanding": "Outstanding statement",
        "bill": "Bill statement",
    }
    if kind not in title_map:
        raise HTTPException(status_code=400, detail="Unknown MIS report kind")

    rows: list[dict] = []
    total = 0.0

    if kind == "sales":
        q = db.query(PrintInvoice)
        if party_q:
            q = q.filter(PrintInvoice.party_name.ilike(f"%{party_q}%"))
        if from_d:
            q = q.filter(PrintInvoice.invoice_date >= from_d)
        if to_d:
            q = q.filter(PrintInvoice.invoice_date <= to_d)
        for bill in q.order_by(PrintInvoice.id.desc()).all():
            rows.append(
                {
                    "billNo": bill.bill_no,
                    "date": date_to_str(bill.invoice_date),
                    "party": bill.party_name,
                    "fileName": bill.file_name,
                    "amount": as_float(bill.total_amount),
                }
            )
            total += as_float(bill.total_amount)

    elif kind == "vendor":
        q = db.query(FinanceVoucher).filter(FinanceVoucher.kind == "vendor_payment")
        if party_q:
            q = q.filter(FinanceVoucher.party.ilike(f"%{party_q}%"))
        if from_d:
            q = q.filter(FinanceVoucher.voucher_date >= from_d)
        if to_d:
            q = q.filter(FinanceVoucher.voucher_date <= to_d)
        for voucher in q.order_by(FinanceVoucher.id.desc()).all():
            amount = _f(voucher.amount)
            total += amount
            rows.append(
                {
                    "voucherNo": voucher.voucher_no,
                    "date": date_to_str(voucher.voucher_date),
                    "party": voucher.party,
                    "status": voucher.status,
                    "mode": voucher.mode,
                    "amount": amount,
                }
            )

    elif kind == "expenses":
        q = db.query(OfficeExpense)
        if party_q:
            q = q.filter(OfficeExpense.vendor_name.ilike(f"%{party_q}%"))
        if vehicle_q:
            q = q.filter(OfficeExpense.vehicle_no.ilike(f"%{vehicle_q}%"))
        if driver_q:
            q = q.filter(OfficeExpense.driver.ilike(f"%{driver_q}%"))
        if from_d:
            q = q.filter(OfficeExpense.expense_date >= from_d)
        if to_d:
            q = q.filter(OfficeExpense.expense_date <= to_d)
        for exp in q.order_by(OfficeExpense.id.desc()).all():
            amount = as_float(exp.amount)
            total += amount
            rows.append(
                {
                    "date": date_to_str(exp.expense_date),
                    "vendor": exp.vendor_name,
                    "type": exp.expense_type,
                    "vehicleNo": exp.vehicle_no,
                    "driver": exp.driver,
                    "amount": amount,
                    "details": exp.details,
                }
            )

    elif kind in ("duty", "daily"):
        q = db.query(OfficeBooking)
        if party_q:
            q = q.filter(OfficeBooking.client.ilike(f"%{party_q}%"))
        if vehicle_q:
            q = q.filter(OfficeBooking.veh_no.ilike(f"%{vehicle_q}%"))
        if driver_q:
            q = q.filter(OfficeBooking.driver.ilike(f"%{driver_q}%"))
        if from_d:
            q = q.filter(OfficeBooking.duty_date >= from_d)
        if to_d:
            q = q.filter(OfficeBooking.duty_date <= to_d)
        for booking in q.order_by(OfficeBooking.id.desc()).all():
            amount = as_float(booking.amount) or as_float(booking.fix_rate)
            total += amount
            rows.append(
                {
                    "bookingNo": booking.booking_no,
                    "dutyDate": date_to_str(booking.duty_date),
                    "reportingTime": time_to_str(booking.reporting_time),
                    "client": booking.client,
                    "vehicleNo": booking.veh_no,
                    "driver": booking.driver,
                    "status": booking.status,
                    "chart": booking.chart,
                    "amount": amount,
                }
            )

    elif kind in ("total_outstandings", "outstanding", "bill"):
        q = db.query(PrintInvoice)
        if party_q:
            q = q.filter(PrintInvoice.party_name.ilike(f"%{party_q}%"))
        if from_d:
            q = q.filter(PrintInvoice.invoice_date >= from_d)
        if to_d:
            q = q.filter(PrintInvoice.invoice_date <= to_d)
        invoices = q.order_by(PrintInvoice.id.desc()).all()
        paid_rows = (
            db.query(
                InvoiceAllocation.print_invoice_id,
                func.coalesce(func.sum(InvoiceAllocation.amount), 0),
            )
            .filter(
                InvoiceAllocation.print_invoice_id.in_([row.id for row in invoices] or [0])
            )
            .group_by(InvoiceAllocation.print_invoice_id)
            .all()
            if invoices
            else []
        )
        paid_map = {invoice_id: float(amount or 0) for invoice_id, amount in paid_rows}
        grouped: dict[str, float] = {}
        for bill in invoices:
            invoice_amount = as_float(bill.total_amount)
            received = round(paid_map.get(bill.id, 0), 2)
            balance = round(invoice_amount - received, 2)
            if kind in ("total_outstandings", "outstanding") and balance <= 0:
                continue
            if kind == "total_outstandings":
                grouped[bill.party_name] = round(
                    grouped.get(bill.party_name, 0) + balance, 2
                )
                continue
            total += balance
            rows.append(
                {
                    "billNo": bill.bill_no,
                    "date": date_to_str(bill.invoice_date),
                    "party": bill.party_name,
                    "invoiceAmount": invoice_amount,
                    "received": received,
                    "balance": balance,
                }
            )
        if kind == "total_outstandings":
            for party_name, balance in sorted(grouped.items()):
                total += balance
                rows.append({"party": party_name, "balance": balance})

    return MisReportOut(
        kind=kind,
        title=title_map[kind],
        filters=filters,
        totalAmount=round(total, 2),
        rowCount=len(rows),
        rows=rows,
    )

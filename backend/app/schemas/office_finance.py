from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


def _cfg() -> ConfigDict:
    return ConfigDict(from_attributes=True, populate_by_name=True)


class ExpenseIn(BaseModel):
    model_config = _cfg()
    expenseDate: str = Field(default="", alias="expense_date")
    vendorName: str = Field(default="", alias="vendor_name")
    expenseType: str = Field(default="", alias="expense_type")
    debitTo: str = Field(default="", alias="debit_to")
    vehicleNo: str = Field(default="", alias="vehicle_no")
    driver: str = ""
    partyBillRef: str = Field(default="", alias="party_bill_ref")
    dutySlipRef: str = Field(default="", alias="duty_slip_ref")
    reading: float = 0
    fuelLtr: float = Field(default=0, alias="fuel_ltr")
    amount: float = 0
    details: str = ""
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    officeBookingId: Optional[int] = Field(default=None, alias="office_booking_id")


class ExpenseOut(ExpenseIn):
    id: int


class InvoiceAllocationIn(BaseModel):
    model_config = _cfg()
    printInvoiceId: int = Field(alias="print_invoice_id")
    amount: float = 0


class InvoiceAllocationOut(InvoiceAllocationIn):
    billNo: str = ""


class OpenInvoiceOut(BaseModel):
    model_config = _cfg()
    id: int
    billNo: str
    invoiceDate: str
    partyName: str
    ledgerId: Optional[int] = None
    totalAmount: float
    paidAmount: float
    balance: float


class FinanceVoucherIn(BaseModel):
    model_config = _cfg()
    kind: str = Field(pattern="^(vendor_payment|client_receipt)$")
    voucherNo: Optional[str] = Field(default=None, alias="voucher_no")
    date: str = ""
    party: str = Field(min_length=1)
    amount: float = 0
    mode: str = ""
    narration: str = ""
    creditAccount: str = Field(default="", alias="credit_account")
    tds: float = 0
    status: str = "Posted"
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    allocations: list[InvoiceAllocationIn] = Field(default_factory=list)


class FinanceVoucherOut(BaseModel):
    model_config = _cfg()
    id: int
    kind: str
    voucherNo: str
    date: str
    party: str
    amount: float
    mode: str
    narration: str
    creditAccount: str = ""
    tds: float = 0
    status: str = "Posted"
    ledgerId: Optional[int] = None
    allocations: list[InvoiceAllocationOut] = Field(default_factory=list)


class MisReportOut(BaseModel):
    model_config = _cfg()
    kind: str
    title: str
    filters: dict
    totalAmount: float
    rowCount: int
    rows: list[dict]

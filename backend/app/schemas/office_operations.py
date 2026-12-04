from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


def _cfg() -> ConfigDict:
    return ConfigDict(from_attributes=True, populate_by_name=True)


class OfficeBookingIn(BaseModel):
    model_config = _cfg()
    dsNo: str = Field(default="", alias="ds_no")
    bookingNo: str = Field(min_length=1, max_length=64, alias="booking_no")
    dateTime: str = Field(default="", alias="date_time")
    client: str = ""
    guest: str = ""
    guestPhone: str = Field(default="", alias="guest_phone")
    reporting: str = ""
    trip: str = ""
    vehicleTypeId: Optional[int] = Field(default=None, alias="vehicle_type_id")
    vehiclePackage: str = Field(default="", alias="vehicle_package")
    packageTypeId: Optional[int] = Field(default=None, alias="package_type_id")
    packageLabel: str = Field(default="", alias="package_label")
    fixRate: float = Field(default=0, alias="fix_rate")
    kmRate: float = Field(default=0, alias="km_rate")
    hrRate: float = Field(default=0, alias="hr_rate")
    advance: float = 0
    vehNo: str = Field(default="", alias="veh_no")
    vehOwner: str = Field(default="", alias="veh_owner")
    driver: str = ""
    driverPhone: str = Field(default="", alias="driver_phone")
    driverAdvance: float = Field(default=0, alias="driver_advance")
    status: str = ""
    location: str = ""
    chart: str = "duty"
    dutyDate: str = Field(default="", alias="duty_date")
    closingDate: str = Field(default="", alias="closing_date")
    reportingTime: str = Field(default="", alias="reporting_time")
    startTime: str = Field(default="", alias="start_time")
    booker: str = ""
    reference: str = ""
    dropAddress: str = Field(default="", alias="drop_address")
    guestEmail: str = Field(default="", alias="guest_email")
    remarks: str = ""
    maxKm: float = Field(default=0, alias="max_km")
    maxHr: float = Field(default=0, alias="max_hr")
    amount: float = 0
    debitCreditTo: str = Field(default="", alias="debit_credit_to")
    paymentMode: str = Field(default="", alias="payment_mode")
    garageStartKms: float = Field(default=0, alias="garage_start_kms")
    startKms: float = Field(default=0, alias="start_kms")
    closeKms: float = Field(default=0, alias="close_kms")
    garageCloseKms: float = Field(default=0, alias="garage_close_kms")
    garageStartHrs: str = Field(default="", alias="garage_start_hrs")
    repHrs: str = Field(default="", alias="rep_hrs")
    closeHrs: str = Field(default="", alias="close_hrs")
    garageCloseHrs: str = Field(default="", alias="garage_close_hrs")
    closeDutyDate: str = Field(default="", alias="close_duty_date")
    toll: float = 0
    parking: float = 0
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    registeredVehicleId: Optional[int] = Field(default=None, alias="registered_vehicle_id")
    employeeId: Optional[int] = Field(default=None, alias="employee_id")


class OfficeBookingOut(OfficeBookingIn):
    id: int


class BookingPaymentIn(BaseModel):
    model_config = _cfg()
    kind: str = Field(pattern="^(advance|driver_pay)$")
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    ledgerName: str = Field(default="", alias="ledger_name")
    creditDebitTo: str = Field(default="", alias="credit_debit_to")
    amount: float = 0


class BookingPaymentOut(BaseModel):
    model_config = _cfg()
    id: int
    officeBookingId: int = Field(alias="office_booking_id")
    kind: str
    ledgerId: Optional[int] = None
    ledgerName: str = ""
    creditDebitTo: str = ""
    amount: float = 0


class MultiDutyRowOut(BaseModel):
    model_config = _cfg()
    id: int
    bookingNo: str
    client: str
    guest: str
    dateTime: str
    trip: str
    vehType: str
    amount: float
    status: str = ""


class MultiDutyInvoiceIn(BaseModel):
    model_config = _cfg()
    billNo: str = Field(min_length=1, max_length=64, alias="bill_no")
    invoiceDate: str = Field(default="", alias="invoice_date")
    partyName: str = Field(default="", alias="party_name")
    officeBookingIds: list[int] = Field(default_factory=list, alias="office_booking_ids")


class MultiDutyInvoiceLineOut(BaseModel):
    model_config = _cfg()
    officeBookingId: int
    bookingNo: str
    client: str
    guest: str
    dateTime: str
    trip: str
    vehType: str
    amount: float


class MultiDutyInvoiceOut(BaseModel):
    model_config = _cfg()
    id: int
    billNo: str
    invoiceDate: str
    partyName: str
    totalAmount: float
    paidAmount: float = 0
    balance: float = 0
    ledgerId: Optional[int] = None
    dutyCount: int
    source: str
    lines: list[MultiDutyInvoiceLineOut] = Field(default_factory=list)


class LogSheetIn(BaseModel):
    model_config = _cfg()
    logSheetNo: str = Field(default="", alias="log_sheet_no")
    startDate: str = Field(default="", alias="start_date")
    endDate: str = Field(default="", alias="end_date")
    companyName: str = Field(default="", alias="company_name")
    bookedBy: str = Field(default="", alias="booked_by")
    userName: str = Field(default="", alias="user_name")
    vehicleType: str = Field(default="", alias="vehicle_type")
    packageName: str = Field(default="", alias="package_name")
    driverName: str = Field(default="", alias="driver_name")
    vehicleRegNo: str = Field(default="", alias="vehicle_reg_no")
    serviceAddress: str = Field(default="", alias="service_address")
    totalKms: float = Field(default=0, alias="total_kms")
    maxPackageKm: float = Field(default=0, alias="max_package_km")
    extraBillingKms: float = Field(default=0, alias="extra_billing_kms")
    totalHrs: float = Field(default=0, alias="total_hrs")
    maxPackageHr: float = Field(default=0, alias="max_package_hr")
    fixCharges: float = Field(default=0, alias="fix_charges")
    extraCharges: float = Field(default=0, alias="extra_charges")
    exKmCharges: float = Field(default=0, alias="ex_km_charges")
    exHrCharges: float = Field(default=0, alias="ex_hr_charges")
    totalDA: float = Field(default=0, alias="total_da")
    totalNH: float = Field(default=0, alias="total_nh")
    totalToll: float = Field(default=0, alias="total_toll")
    fuelSurcharge: float = Field(default=0, alias="fuel_surcharge")
    totalAmount: float = Field(default=0, alias="total_amount")
    officeBookingId: Optional[int] = Field(default=None, alias="office_booking_id")


class LogSheetOut(LogSheetIn):
    id: int


class PrintInvoiceIn(BaseModel):
    model_config = _cfg()
    billNo: str = Field(min_length=1, max_length=64, alias="bill_no")
    invoiceDate: str = Field(default="", alias="invoice_date")
    partyName: str = Field(default="", alias="party_name")
    fileName: str = Field(default="", alias="file_name")
    filePath: str = Field(default="", alias="file_path")
    totalAmount: float = Field(default=0, alias="total_amount")
    source: str = "manual"
    officeBookingId: Optional[int] = Field(default=None, alias="office_booking_id")
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")


class PrintInvoiceOut(BaseModel):
    model_config = _cfg()
    id: int
    billNo: str
    invoiceDate: str
    partyName: str
    fileName: str
    filePath: str
    totalAmount: float = 0
    paidAmount: float = 0
    balance: float = 0
    source: str = "manual"
    officeBookingId: Optional[int] = None
    ledgerId: Optional[int] = None

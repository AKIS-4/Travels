from __future__ import annotations

from datetime import date, datetime, time
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


def _camel_cfg() -> ConfigDict:
    return ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


class PackageTypeIn(BaseModel):
    model_config = _camel_cfg()
    category: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=255)
    maxKms: float = Field(default=0, alias="max_kms")
    maxHrs: float = Field(default=0, alias="max_hrs")


class PackageTypeOut(PackageTypeIn):
    id: int


class VehicleTypeIn(BaseModel):
    model_config = _camel_cfg()
    make: str = Field(min_length=1, max_length=255)
    kind: str = "Car"
    ac: bool = True
    fuel: str = "Diesel"
    seatingCapacity: int = Field(default=0, ge=0)


class VehicleTypeOut(VehicleTypeIn):
    id: int


class HireFleetVehicleOut(BaseModel):
    """Public /hire card from vehicle_types."""

    model_config = ConfigDict(populate_by_name=True)
    id: int
    name: str
    kind: str
    seats: int
    ac: bool
    fuel: str
    startingFrom: int
    perKmRate: int


class LedgerContactIn(BaseModel):
    model_config = _camel_cfg()
    slot: int = Field(ge=1, le=2)
    name: str = ""
    email: str = ""
    phone: str = ""


class LedgerIn(BaseModel):
    model_config = _camel_cfg()
    ledgerName: str = Field(min_length=1, max_length=255, alias="ledger_name")
    address: str = ""
    telephones: str = ""
    email: str = ""
    contacts: list[LedgerContactIn] = Field(default_factory=list)
    type: str = Field(min_length=1, max_length=64)
    billingLocation: str = Field(default="", alias="billing_location")
    gstin: str = ""
    pan: str = ""
    gstType: str = Field(default="N/A", alias="gst_type")
    gstApplicable: bool = Field(default=False, alias="gst_applicable")
    taxOnTollParking: bool = Field(default=False, alias="tax_on_toll_parking")
    bankDetails: str = Field(default="", alias="bank_details")
    gstNoteOnBill: str = Field(default="", alias="gst_note_on_bill")


class LedgerOut(LedgerIn):
    id: int


class EmployeeIn(BaseModel):
    model_config = _camel_cfg()
    name: str = Field(min_length=1, max_length=255)
    role: str = Field(min_length=1, max_length=32)
    mobile: str = ""
    email: str = ""
    address: str = ""
    employer: str = ""
    licenseNumber: str = Field(default="", alias="license_number")
    licenseExpDate: str = Field(default="", alias="license_exp_date")
    batchNo: str = Field(default="", alias="batch_no")
    aadharNo: str = Field(default="", alias="aadhar_no")
    dateOfBirth: str = Field(default="", alias="date_of_birth")


class EmployeeOut(EmployeeIn):
    id: int


class RegisteredVehicleIn(BaseModel):
    model_config = _camel_cfg()
    regNumber: str = Field(min_length=1, max_length=64, alias="reg_number")
    owner: str = ""
    vehicleTypeId: Optional[int] = Field(default=None, alias="vehicle_type_id")
    billingLocation: str = Field(default="", alias="billing_location")
    engineNumber: str = Field(default="", max_length=5, alias="engine_number")
    chassisNumber: str = Field(default="", max_length=5, alias="chassis_number")
    permitNumber: str = Field(default="", alias="permit_number")
    registrationDate: str = Field(default="", alias="registration_date")
    pucDueDate: str = Field(default="", alias="puc_due_date")
    insuranceDueDate: str = Field(default="", alias="insurance_due_date")
    passingDueDate: str = Field(default="", alias="passing_due_date")
    taxDueDate: str = Field(default="", alias="tax_due_date")
    permitDueDate: str = Field(default="", alias="permit_due_date")

    @model_validator(mode="after")
    def last_five_digits(self) -> "RegisteredVehicleIn":
        for label, value in (
            ("engineNumber", self.engineNumber),
            ("chassisNumber", self.chassisNumber),
        ):
            cleaned = (value or "").strip()
            if cleaned and (not cleaned.isdigit() or len(cleaned) > 5):
                raise ValueError(f"{label} must be the last 5 digits only")
        self.engineNumber = (self.engineNumber or "").strip()
        self.chassisNumber = (self.chassisNumber or "").strip()
        return self


class RegisteredVehicleOut(RegisteredVehicleIn):
    id: int
    vehicleType: str = ""
    vehicleKind: str = ""


class RatePackageLineIn(BaseModel):
    model_config = _camel_cfg()
    packageTypeId: Optional[int] = Field(default=None, alias="package_type_id")
    baseRate: float = Field(default=0, alias="base_rate")
    extraKmRate: float = Field(default=0, alias="extra_km_rate")
    extraHrRate: float = Field(default=0, alias="extra_hr_rate")
    nightHalt: float = Field(default=0, alias="night_halt")
    driverAllowance: float = Field(default=0, alias="driver_allowance")
    minKm: float = Field(default=0, alias="min_km")


class RatePackageLineOut(RatePackageLineIn):
    id: int
    packageName: str = ""


class RatePackageIn(BaseModel):
    model_config = _camel_cfg()
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    clientVendor: str = Field(min_length=1, max_length=255, alias="client_vendor")
    vehicleTypeId: Optional[int] = Field(default=None, alias="vehicle_type_id")
    billingLocation: str = Field(default="", alias="billing_location")
    contractStartDate: str = Field(default="", alias="contract_start_date")
    contractEndDate: str = Field(default="", alias="contract_end_date")
    lines: list[RatePackageLineIn] = Field(default_factory=list)


class RatePackageOut(BaseModel):
    model_config = _camel_cfg()
    id: int
    ledgerId: Optional[int] = Field(default=None, alias="ledger_id")
    clientVendor: str = Field(alias="client_vendor")
    vehicleTypeId: Optional[int] = Field(default=None, alias="vehicle_type_id")
    vehicleType: str = Field(default="", alias="vehicle_type")
    billingLocation: str = Field(default="", alias="billing_location")
    contractStartDate: str = Field(default="", alias="contract_start_date")
    contractEndDate: str = Field(default="", alias="contract_end_date")
    lines: list[RatePackageLineOut] = Field(default_factory=list)


class CompanyProfileIn(BaseModel):
    model_config = _camel_cfg()
    companyName: str = Field(default="", alias="company_name")
    address: str = ""
    telephones: str = ""
    email: str = ""
    website: str = ""
    gstin: str = ""
    pan: str = ""
    gstRate: float = Field(default=0, alias="gst_rate")
    bankName: str = Field(default="", alias="bank_name")
    branch: str = ""
    accountNumber: str = Field(default="", alias="account_number")
    ifsc: str = ""
    upiId: str = Field(default="", alias="upi_id")


class CompanyProfileOut(CompanyProfileIn):
    pass


def parse_optional_date(value: str | date | None) -> date | None:
    if value is None:
        return None
    if isinstance(value, date):
        return value
    text = str(value).strip()
    if not text:
        return None
    return date.fromisoformat(text[:10])


def date_to_str(value: date | datetime | None) -> str:
    if value is None:
        return ""
    return value.date().isoformat() if isinstance(value, datetime) else value.isoformat()


def time_to_str(value: time | None) -> str:
    if value is None:
        return ""
    return value.strftime("%H:%M")


def parse_optional_time(value: str | time | None) -> time | None:
    if value is None:
        return None
    if isinstance(value, time):
        return value
    text = str(value).strip()
    if not text:
        return None
    parts = text.split(":")
    if len(parts) < 2:
        return None
    try:
        return time(int(parts[0]), int(parts[1]))
    except ValueError:
        return None


def as_decimal(value: float | int | str | Decimal | None) -> Decimal:
    if value is None or value == "":
        return Decimal("0")
    return Decimal(str(value))


def as_float(value: Decimal | float | int | None) -> float:
    if value is None:
        return 0.0
    return float(value)

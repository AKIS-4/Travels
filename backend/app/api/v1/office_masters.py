from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_owner_user, get_staff_user
from app.db.session import get_db
from app.models.office_masters import (
    CompanyProfile,
    Employee,
    Ledger,
    LedgerContact,
    PackageType,
    RatePackage,
    RatePackageLine,
    RegisteredVehicle,
    VehicleType,
)
from app.models.user import User
from app.services.fleet_availability import busy_registered_vehicle_ids
from app.schemas.office_masters import (
    CompanyProfileIn,
    CompanyProfileOut,
    EmployeeIn,
    EmployeeOut,
    LedgerIn,
    LedgerOut,
    PackageTypeIn,
    PackageTypeOut,
    RatePackageIn,
    RatePackageOut,
    RegisteredVehicleIn,
    RegisteredVehicleOut,
    VehicleTypeIn,
    VehicleTypeOut,
    as_decimal,
    as_float,
    date_to_str,
    parse_optional_date,
)
from app.services.vehicle_type_listing import (
    apply_vehicle_type_input,
    vehicle_type_out as _vehicle_type_out,
)

router = APIRouter(prefix="/office", tags=["office-masters"])


def _vehicle_type_by_make(db: Session, make: str) -> VehicleType | None:
    return db.query(VehicleType).filter(VehicleType.make == make).first()


def _resolve_vehicle_type(
    db: Session, make: str, explicit_id: int | None
) -> tuple[int | None, str]:
    if explicit_id is not None:
        row = db.query(VehicleType).filter(VehicleType.id == explicit_id).first()
        if not row:
            raise HTTPException(status_code=400, detail="Vehicle type not found")
        return row.id, row.make
    make = (make or "").strip()
    if not make:
        return None, ""
    row = db.query(VehicleType).filter(VehicleType.make == make).first()
    if not row:
        raise HTTPException(
            status_code=400,
            detail="Vehicle type must be selected from Vehicle Types",
        )
    return row.id, row.make


# —— Package types ——


def _package_out(row: PackageType) -> PackageTypeOut:
    return PackageTypeOut.model_validate(
        {
            "id": row.id,
            "category": row.category,
            "name": row.name,
            "maxKms": as_float(row.max_kms),
            "maxHrs": as_float(row.max_hrs),
        }
    )


@router.get("/package-types", response_model=list[PackageTypeOut])
def list_package_types(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[PackageTypeOut]:
    return [
        _package_out(r)
        for r in db.query(PackageType)
        .order_by(PackageType.category, PackageType.name)
        .all()
    ]


@router.post("/package-types", response_model=PackageTypeOut, status_code=status.HTTP_201_CREATED)
def create_package_type(
    payload: PackageTypeIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PackageTypeOut:
    row = PackageType(
        category=payload.category.strip(),
        name=payload.name.strip(),
        max_kms=payload.maxKms or 0,
        max_hrs=payload.maxHrs or 0,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _package_out(row)


@router.get("/package-types/{item_id}", response_model=PackageTypeOut)
def get_package_type(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PackageTypeOut:
    row = db.query(PackageType).filter(PackageType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Package type not found")
    return _package_out(row)


@router.put("/package-types/{item_id}", response_model=PackageTypeOut)
def update_package_type(
    item_id: int,
    payload: PackageTypeIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> PackageTypeOut:
    row = db.query(PackageType).filter(PackageType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Package type not found")
    row.category = payload.category.strip()
    row.name = payload.name.strip()
    row.max_kms = payload.maxKms or 0
    row.max_hrs = payload.maxHrs or 0
    db.commit()
    db.refresh(row)
    return _package_out(row)


@router.delete("/package-types/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_package_type(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(PackageType).filter(PackageType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Package type not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Vehicle types ——


@router.get("/vehicle-types", response_model=list[VehicleTypeOut])
def list_vehicle_types(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[VehicleTypeOut]:
    return [
        _vehicle_type_out(r)
        for r in db.query(VehicleType).order_by(VehicleType.make.asc()).all()
    ]


@router.post("/vehicle-types", response_model=VehicleTypeOut, status_code=status.HTTP_201_CREATED)
def create_vehicle_type(
    payload: VehicleTypeIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> VehicleTypeOut:
    if _vehicle_type_by_make(db, payload.make.strip()):
        raise HTTPException(status_code=400, detail="Vehicle make already exists")
    row = VehicleType()
    apply_vehicle_type_input(row, payload)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _vehicle_type_out(row)


@router.get("/vehicle-types/{item_id}", response_model=VehicleTypeOut)
def get_vehicle_type(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> VehicleTypeOut:
    row = db.query(VehicleType).filter(VehicleType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle type not found")
    return _vehicle_type_out(row)


@router.put("/vehicle-types/{item_id}", response_model=VehicleTypeOut)
def update_vehicle_type(
    item_id: int,
    payload: VehicleTypeIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> VehicleTypeOut:
    row = db.query(VehicleType).filter(VehicleType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle type not found")
    clash = _vehicle_type_by_make(db, payload.make.strip())
    if clash and clash.id != item_id:
        raise HTTPException(status_code=400, detail="Vehicle make already exists")
    apply_vehicle_type_input(row, payload)
    db.commit()
    db.refresh(row)
    return _vehicle_type_out(row)


@router.delete("/vehicle-types/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vehicle_type(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(VehicleType).filter(VehicleType.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle type not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Ledgers ——


def _contact_slots(row: Ledger) -> list[dict]:
    by_slot = {contact.slot: contact for contact in row.contacts}
    slots = []
    for slot in (1, 2):
        contact = by_slot.get(slot)
        slots.append(
            {
                "slot": slot,
                "name": contact.name if contact else "",
                "email": contact.email if contact else "",
                "phone": contact.phone if contact else "",
            }
        )
    return slots


def _ledger_out(row: Ledger) -> LedgerOut:
    return LedgerOut.model_validate(
        {
            "id": row.id,
            "ledgerName": row.ledger_name,
            "address": row.address,
            "telephones": row.telephones,
            "email": row.email,
            "contacts": _contact_slots(row),
            "type": row.type,
            "billingLocation": row.billing_location,
            "gstin": row.gstin,
            "pan": row.pan,
            "gstType": row.gst_type,
            "gstApplicable": bool(row.gst_applicable),
            "taxOnTollParking": bool(row.tax_on_toll_parking),
            "bankDetails": row.bank_details,
            "gstNoteOnBill": row.gst_note_on_bill,
        }
    )


def _sync_contacts(row: Ledger, payload: LedgerIn) -> None:
    incoming = {item.slot: item for item in payload.contacts if item.slot in (1, 2)}
    existing = {contact.slot: contact for contact in list(row.contacts)}
    for slot in (1, 2):
        src = incoming.get(slot)
        name = (src.name if src else "").strip()
        email = (src.email if src else "").strip()
        phone = (src.phone if src else "").strip()
        current = existing.get(slot)
        if current is None:
            row.contacts.append(
                LedgerContact(slot=slot, name=name, email=email, phone=phone)
            )
        else:
            current.name = name
            current.email = email
            current.phone = phone


def _apply_ledger(row: Ledger, payload: LedgerIn, db: Session) -> None:
    row.ledger_name = payload.ledgerName.strip()
    row.address = payload.address
    row.telephones = payload.telephones
    row.email = payload.email
    row.type = payload.type
    row.billing_location = (payload.billingLocation or "").strip()
    row.gstin = payload.gstin
    row.pan = payload.pan
    row.gst_type = payload.gstType
    row.gst_applicable = bool(payload.gstApplicable)
    row.tax_on_toll_parking = bool(payload.taxOnTollParking)
    row.bank_details = payload.bankDetails
    row.gst_note_on_bill = payload.gstNoteOnBill
    _sync_contacts(row, payload)


@router.get("/ledgers", response_model=list[LedgerOut])
def list_ledgers(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[LedgerOut]:
    rows = db.query(Ledger).order_by(Ledger.ledger_name.asc()).all()
    return [_ledger_out(r) for r in rows]


@router.post("/ledgers", response_model=LedgerOut, status_code=status.HTTP_201_CREATED)
def create_ledger(
    payload: LedgerIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LedgerOut:
    row = Ledger()
    _apply_ledger(row, payload, db)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _ledger_out(row)


@router.get("/ledgers/{item_id}", response_model=LedgerOut)
def get_ledger(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LedgerOut:
    row = db.query(Ledger).filter(Ledger.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Ledger not found")
    return _ledger_out(row)


@router.put("/ledgers/{item_id}", response_model=LedgerOut)
def update_ledger(
    item_id: int,
    payload: LedgerIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> LedgerOut:
    row = db.query(Ledger).filter(Ledger.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Ledger not found")
    _apply_ledger(row, payload, db)
    db.commit()
    db.refresh(row)
    return _ledger_out(row)


@router.delete("/ledgers/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ledger(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(Ledger).filter(Ledger.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Ledger not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Employees ——


def _employee_out(row: Employee) -> EmployeeOut:
    return EmployeeOut.model_validate(
        {
            "id": row.id,
            "name": row.name,
            "role": row.role,
            "mobile": row.mobile,
            "email": row.email,
            "address": row.address,
            "employer": row.employer,
            "licenseNumber": row.license_number,
            "licenseExpDate": date_to_str(row.license_exp_date),
            "batchNo": row.batch_no,
            "aadharNo": row.aadhar_no,
            "dateOfBirth": date_to_str(row.date_of_birth),
        }
    )


def _owner_employee_count(db: Session) -> int:
    return (
        db.query(Employee)
        .filter(Employee.role == "STAFF", Employee.backoffice_level == "owner")
        .count()
    )


def _apply_employee(db: Session, row: Employee, payload: EmployeeIn) -> None:
    role = payload.role.strip().upper()
    if role not in ("DRIVER", "STAFF"):
        raise HTTPException(status_code=422, detail="Type must be DRIVER or STAFF")
    email = (payload.email or "").strip().lower()
    if email:
        taken_q = db.query(Employee).filter(Employee.email == email)
        if row.id is not None:
            taken_q = taken_q.filter(Employee.id != row.id)
        taken = taken_q.first()
        if taken is not None:
            raise HTTPException(
                status_code=409,
                detail="Another employee already uses this email",
            )
    if role != "STAFF" and row.backoffice_level:
        if row.backoffice_level == "owner" and _owner_employee_count(db) <= 1:
            raise HTTPException(
                status_code=400,
                detail="Cannot change the last owner to driver",
            )
        row.backoffice_level = None
    row.name = payload.name.strip()
    row.role = role
    row.mobile = payload.mobile
    row.email = email
    row.address = payload.address
    row.employer = payload.employer
    row.license_number = payload.licenseNumber
    row.license_exp_date = parse_optional_date(payload.licenseExpDate)
    row.batch_no = payload.batchNo
    row.aadhar_no = payload.aadharNo
    row.date_of_birth = parse_optional_date(payload.dateOfBirth)


@router.get("/employees", response_model=list[EmployeeOut])
def list_employees(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[EmployeeOut]:
    return [_employee_out(r) for r in db.query(Employee).order_by(Employee.name.asc()).all()]


@router.post("/employees", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> EmployeeOut:
    row = Employee()
    _apply_employee(db, row, payload)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _employee_out(row)


@router.get("/employees/{item_id}", response_model=EmployeeOut)
def get_employee(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> EmployeeOut:
    row = db.query(Employee).filter(Employee.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Employee not found")
    return _employee_out(row)


@router.delete("/employees/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> Response:
    row = db.query(Employee).filter(Employee.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Employee not found")
    if row.backoffice_level == "owner":
        owners = (
            db.query(Employee)
            .filter(Employee.backoffice_level == "owner")
            .count()
        )
        if owners <= 1:
            raise HTTPException(
                status_code=400,
                detail="Cannot delete the last owner employee",
            )
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Registered vehicles ——


def _vehicle_out(row: RegisteredVehicle) -> RegisteredVehicleOut:
    return RegisteredVehicleOut.model_validate(
        {
            "id": row.id,
            "regNumber": row.reg_number,
            "owner": row.owner,
            "vehicleTypeId": row.vehicle_type_id,
            "vehicleType": row.vehicle_type_ref.make if row.vehicle_type_ref else "",
            "vehicleKind": row.vehicle_type_ref.kind if row.vehicle_type_ref else "",
            "billingLocation": row.billing_location,
            "engineNumber": row.engine_number,
            "chassisNumber": row.chassis_number,
            "permitNumber": row.permit_number,
            "registrationDate": date_to_str(row.registration_date),
            "pucDueDate": date_to_str(row.puc_due_date),
            "insuranceDueDate": date_to_str(row.insurance_due_date),
            "passingDueDate": date_to_str(row.passing_due_date),
            "taxDueDate": date_to_str(row.tax_due_date),
            "permitDueDate": date_to_str(row.permit_due_date),
        }
    )


def _apply_vehicle(row: RegisteredVehicle, payload: RegisteredVehicleIn, db: Session) -> None:
    row.reg_number = payload.regNumber.strip().upper()
    row.owner = (payload.owner or "").strip()
    row.vehicle_type_id, _make = _resolve_vehicle_type(
        db, "", payload.vehicleTypeId
    )
    row.billing_location = (payload.billingLocation or "").strip()
    row.engine_number = (payload.engineNumber or "").strip()
    row.chassis_number = (payload.chassisNumber or "").strip()
    row.permit_number = payload.permitNumber
    row.registration_date = parse_optional_date(payload.registrationDate)
    row.puc_due_date = parse_optional_date(payload.pucDueDate)
    row.insurance_due_date = parse_optional_date(payload.insuranceDueDate)
    row.passing_due_date = parse_optional_date(payload.passingDueDate)
    row.tax_due_date = parse_optional_date(payload.taxDueDate)
    row.permit_due_date = parse_optional_date(payload.permitDueDate)


@router.get("/registered-vehicles", response_model=list[RegisteredVehicleOut])
def list_registered_vehicles(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
    available_from: str | None = Query(default=None, alias="availableFrom"),
    available_to: str | None = Query(default=None, alias="availableTo"),
    exclude_booking_id: int | None = Query(default=None, alias="excludeBookingId"),
) -> list[RegisteredVehicleOut]:
    rows = (
        db.query(RegisteredVehicle)
        .options(joinedload(RegisteredVehicle.vehicle_type_ref))
        .order_by(RegisteredVehicle.reg_number.asc())
        .all()
    )
    start = parse_optional_date(available_from)
    if start is not None:
        end = parse_optional_date(available_to) or start
        busy = busy_registered_vehicle_ids(
            db, start, end, exclude_booking_id=exclude_booking_id
        )
        rows = [row for row in rows if row.id not in busy]
    return [_vehicle_out(r) for r in rows]


@router.post(
    "/registered-vehicles",
    response_model=RegisteredVehicleOut,
    status_code=status.HTTP_201_CREATED,
)
def create_registered_vehicle(
    payload: RegisteredVehicleIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RegisteredVehicleOut:
    row = RegisteredVehicle()
    _apply_vehicle(row, payload, db)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _vehicle_out(row)


@router.get("/registered-vehicles/{item_id}", response_model=RegisteredVehicleOut)
def get_registered_vehicle(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RegisteredVehicleOut:
    row = (
        db.query(RegisteredVehicle)
        .options(joinedload(RegisteredVehicle.vehicle_type_ref))
        .filter(RegisteredVehicle.id == item_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return _vehicle_out(row)


@router.put("/registered-vehicles/{item_id}", response_model=RegisteredVehicleOut)
def update_registered_vehicle(
    item_id: int,
    payload: RegisteredVehicleIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RegisteredVehicleOut:
    row = (
        db.query(RegisteredVehicle)
        .options(joinedload(RegisteredVehicle.vehicle_type_ref))
        .filter(RegisteredVehicle.id == item_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    _apply_vehicle(row, payload, db)
    db.commit()
    db.refresh(row)
    return _vehicle_out(row)


@router.delete("/registered-vehicles/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_registered_vehicle(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(RegisteredVehicle).filter(RegisteredVehicle.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Rate packages ——


def _rate_package_out(row: RatePackage) -> RatePackageOut:
    lines = []
    for line in row.lines:
        lines.append(
            {
                "id": line.id,
                "packageTypeId": line.package_type_id,
                "packageName": line.package_type.name if line.package_type else "",
                "baseRate": as_float(line.base_rate),
                "extraKmRate": as_float(line.extra_km_rate),
                "extraHrRate": as_float(line.extra_hr_rate),
                "nightHalt": as_float(line.night_halt),
                "driverAllowance": as_float(line.driver_allowance),
                "minKm": as_float(line.min_km),
            }
        )
    return RatePackageOut.model_validate(
        {
            "id": row.id,
            "ledgerId": row.ledger_id,
            "clientVendor": row.client_vendor,
            "vehicleTypeId": row.vehicle_type_id,
            "vehicleType": row.vehicle_type_ref.make if row.vehicle_type_ref else "",
            "billingLocation": row.billing_location,
            "contractStartDate": date_to_str(row.contract_start_date),
            "contractEndDate": date_to_str(row.contract_end_date),
            "lines": lines,
        }
    )


def _apply_rate_package(row: RatePackage, payload: RatePackageIn, db: Session) -> None:
    row.ledger_id = payload.ledgerId
    ledger = None
    if payload.ledgerId:
        ledger = db.query(Ledger).filter(Ledger.id == payload.ledgerId).first()
        if ledger is None:
            row.ledger_id = None
    typed_name = (payload.clientVendor or "").strip()
    row.client_vendor = typed_name or (ledger.ledger_name if ledger else "")
    typed_location = (payload.billingLocation or "").strip()
    if typed_location:
        row.billing_location = typed_location
    elif ledger:
        row.billing_location = ledger.billing_location
    else:
        row.billing_location = ""
    row.vehicle_type_id, _make = _resolve_vehicle_type(
        db, "", payload.vehicleTypeId
    )
    row.contract_start_date = parse_optional_date(payload.contractStartDate)
    row.contract_end_date = parse_optional_date(payload.contractEndDate)
    row.lines.clear()
    for line in payload.lines:
        if not line.packageTypeId:
            continue
        row.lines.append(
            RatePackageLine(
                package_type_id=line.packageTypeId,
                base_rate=as_decimal(line.baseRate),
                extra_km_rate=as_decimal(line.extraKmRate),
                extra_hr_rate=as_decimal(line.extraHrRate),
                night_halt=as_decimal(line.nightHalt),
                driver_allowance=as_decimal(line.driverAllowance),
                min_km=as_decimal(line.minKm),
            )
        )


@router.get("/rate-packages", response_model=list[RatePackageOut])
def list_rate_packages(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[RatePackageOut]:
    rows = (
        db.query(RatePackage)
        .options(joinedload(RatePackage.vehicle_type_ref))
        .order_by(RatePackage.client_vendor.asc())
        .all()
    )
    return [_rate_package_out(r) for r in rows]


@router.post("/rate-packages", response_model=RatePackageOut, status_code=status.HTTP_201_CREATED)
def create_rate_package(
    payload: RatePackageIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RatePackageOut:
    row = RatePackage()
    _apply_rate_package(row, payload, db)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _rate_package_out(row)


@router.get("/rate-packages/{item_id}", response_model=RatePackageOut)
def get_rate_package(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RatePackageOut:
    row = (
        db.query(RatePackage)
        .options(joinedload(RatePackage.vehicle_type_ref))
        .filter(RatePackage.id == item_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Rate package not found")
    return _rate_package_out(row)


@router.put("/rate-packages/{item_id}", response_model=RatePackageOut)
def update_rate_package(
    item_id: int,
    payload: RatePackageIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> RatePackageOut:
    row = (
        db.query(RatePackage)
        .options(joinedload(RatePackage.vehicle_type_ref))
        .filter(RatePackage.id == item_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Rate package not found")
    _apply_rate_package(row, payload, db)
    db.commit()
    db.refresh(row)
    return _rate_package_out(row)


@router.delete("/rate-packages/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_rate_package(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(RatePackage).filter(RatePackage.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Rate package not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# —— Company profile (singleton) ——


def _company_out(row: CompanyProfile) -> CompanyProfileOut:
    return CompanyProfileOut.model_validate(
        {
            "companyName": row.company_name,
            "address": row.address,
            "telephones": row.telephones,
            "email": row.email,
            "website": row.website,
            "gstin": row.gstin,
            "pan": row.pan,
            "gstRate": as_float(row.gst_rate),
            "bankName": row.bank_name,
            "branch": row.branch,
            "accountNumber": row.account_number,
            "ifsc": row.ifsc,
            "upiId": row.upi_id,
        }
    )


def _ensure_company(db: Session) -> CompanyProfile:
    row = db.query(CompanyProfile).order_by(CompanyProfile.id.asc()).first()
    if row:
        return row
    row = CompanyProfile(id=1, company_name="ANAND TRAVELS")
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/company-profile", response_model=CompanyProfileOut)
def get_company_profile(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> CompanyProfileOut:
    return _company_out(_ensure_company(db))


@router.put("/company-profile", response_model=CompanyProfileOut)
def update_company_profile(
    payload: CompanyProfileIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> CompanyProfileOut:
    row = _ensure_company(db)
    row.company_name = payload.companyName
    row.address = payload.address
    row.telephones = payload.telephones
    row.email = payload.email
    row.website = payload.website
    row.gstin = payload.gstin
    row.pan = payload.pan
    row.gst_rate = as_decimal(payload.gstRate)
    row.bank_name = payload.bankName
    row.branch = payload.branch
    row.account_number = payload.accountNumber
    row.ifsc = payload.ifsc
    row.upi_id = payload.upiId
    db.commit()
    db.refresh(row)
    return _company_out(row)

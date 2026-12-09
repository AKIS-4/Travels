"""A vehicle type is listed only if it has a free registered plate."""

from __future__ import annotations

from datetime import date

from sqlalchemy.orm import Session

from app.models.office_masters import RegisteredVehicle
from app.models.office_operations import OfficeBooking

OFFICE_FREE = {"cancelled", "closed"}


def _norm_reg(value: str | None) -> str:
    return "".join(ch for ch in (value or "").upper() if ch.isalnum())


def _window(start: date | None, end: date | None) -> tuple[date, date] | None:
    if start is None:
        return None
    return start, end or start


def _overlaps(a0: date, a1: date, b0: date, b1: date) -> bool:
    return a0 <= b1 and a1 >= b0


def busy_registered_vehicle_ids(
    db: Session,
    start: date | None,
    end: date | None = None,
    *,
    exclude_booking_id: int | None = None,
) -> set[int]:
    """Registered plates already on an overlapping On Call duty."""
    span = _window(start, end)
    if span is None:
        return set()

    want0, want1 = span
    units = db.query(RegisteredVehicle).all()
    unit_ids = {row.id for row in units}
    unit_regs = {
        _norm_reg(row.reg_number): row.id for row in units if row.reg_number
    }
    busy_ids: set[int] = set()
    for row in db.query(OfficeBooking).all():
        if exclude_booking_id is not None and row.id == exclude_booking_id:
            continue
        if (row.status or "").strip().lower() in OFFICE_FREE:
            continue
        duty = _window(row.duty_date, row.closing_date or row.close_duty_date)
        if duty is None or not _overlaps(want0, want1, duty[0], duty[1]):
            continue
        if row.registered_vehicle_id and row.registered_vehicle_id in unit_ids:
            busy_ids.add(row.registered_vehicle_id)
            continue
        matched = unit_regs.get(_norm_reg(row.veh_no))
        if matched:
            busy_ids.add(matched)
    return busy_ids


def type_is_available(
    db: Session,
    vehicle_type_id: int,
    start: date | None,
    end: date | None = None,
) -> bool:
    """Show this type only when at least one registered plate is free.

    1. Zero plates on the Vehicles register → hide.
    2. With search dates: hide if every plate has an On Call duty overlapping
       those dates (status not Closed/Cancelled).
    3. Without dates: show if the type has at least one plate.
    """
    units = (
        db.query(RegisteredVehicle)
        .filter(RegisteredVehicle.vehicle_type_id == vehicle_type_id)
        .all()
    )
    if not units:
        return False

    if _window(start, end) is None:
        return True

    busy_ids = busy_registered_vehicle_ids(db, start, end)
    return any(row.id not in busy_ids for row in units)


def available_type_ids(
    db: Session,
    type_ids: list[int],
    start: date | None,
    end: date | None = None,
) -> set[int]:
    return {tid for tid in type_ids if type_is_available(db, tid, start, end)}

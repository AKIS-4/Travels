"""Helpers for cab enquiry → On Call duties."""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.hire_request import HireRequest
from app.models.office_operations import OfficeBooking


def on_call_label(db: Session, row: HireRequest) -> str:
    if not row.office_booking_id:
        return "—"
    booking = (
        db.query(OfficeBooking)
        .filter(OfficeBooking.id == row.office_booking_id)
        .first()
    )
    if not booking:
        return "—"
    return (booking.booking_no or "").strip() or f"#{booking.id}"

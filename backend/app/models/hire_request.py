from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class HireRequest(Base):
    __tablename__ = "hire_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    vehicle_type_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("vehicle_types.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    trip_type: Mapped[str] = mapped_column(String(64), nullable=False)
    passengers: Mapped[int] = mapped_column(Integer, nullable=False)
    pickup: Mapped[str] = mapped_column(String(512), nullable=False)
    destination: Mapped[str] = mapped_column(String(512), nullable=False)
    departure_date: Mapped[date] = mapped_column(Date, nullable=False)
    departure_time: Mapped[str] = mapped_column(String(16), nullable=False)
    return_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(64), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    gender: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    has_gst: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    gst_number: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    use_pickup_billing: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    estimated_fare: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2), nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")

    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending", index=True)
    source: Mapped[str] = mapped_column(String(32), nullable=False, default="website")
    staff_notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    office_booking_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("office_bookings.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    user = relationship("User", back_populates="hire_requests")
    vehicle_type = relationship("VehicleType")

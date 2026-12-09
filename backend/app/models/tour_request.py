from datetime import date, datetime
from typing import Optional

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TourRequest(Base):
    __tablename__ = "tour_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    destination: Mapped[str] = mapped_column(String(255), nullable=False)

    departure_city: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    preferred_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    number_of_days: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    trip_type: Mapped[str] = mapped_column(String(64), nullable=False, default="Leisure")
    travelers: Mapped[int] = mapped_column(Integer, nullable=False, default=2)

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(64), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")

    status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="pending", index=True
    )
    staff_notes: Mapped[str] = mapped_column(Text, nullable=False, default="")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    user = relationship("User", back_populates="tour_requests")

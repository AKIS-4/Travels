from datetime import date, datetime

from sqlalchemy import (
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TicketRequest(Base):
    __tablename__ = "ticket_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    mode: Mapped[str] = mapped_column(String(16), nullable=False, index=True)  # train | bus
    from_city: Mapped[str] = mapped_column(String(255), nullable=False)
    to_city: Mapped[str] = mapped_column(String(255), nullable=False)
    journey_date: Mapped[date] = mapped_column(Date, nullable=False)
    class_or_type: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    passengers: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    train_number: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    train_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    boarding_at: Mapped[str] = mapped_column(String(255), nullable=False, default="")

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

    user = relationship("User", back_populates="ticket_requests")

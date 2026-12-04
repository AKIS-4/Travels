from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    # customer | staff | owner
    role: Mapped[str] = mapped_column(
        String(32), nullable=False, default="customer", server_default="customer", index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    hire_requests = relationship("HireRequest", back_populates="user")
    ticket_requests = relationship("TicketRequest", back_populates="user")
    forex_requests = relationship("ForexRequest", back_populates="user")
    import_export_requests = relationship(
        "ImportExportRequest", back_populates="user"
    )
    tour_requests = relationship("TourRequest", back_populates="user")

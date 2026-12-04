from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class OfficeExpense(Base):
    __tablename__ = "office_expenses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    expense_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True, index=True)
    vendor_name: Mapped[str] = mapped_column(String(255), nullable=False, default="", index=True)
    expense_type: Mapped[str] = mapped_column(String(128), nullable=False, default="", index=True)
    debit_to: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    vehicle_no: Mapped[str] = mapped_column(String(64), nullable=False, default="", index=True)
    driver: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    party_bill_ref: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    duty_slip_ref: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    reading: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    fuel_ltr: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    details: Mapped[str] = mapped_column(Text, nullable=False, default="")
    ledger_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="SET NULL"), nullable=True, index=True
    )
    office_booking_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("office_bookings.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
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


class FinanceVoucher(Base):
    """Vendor payment or client receipt voucher."""

    __tablename__ = "finance_vouchers"
    __table_args__ = (
        UniqueConstraint("kind", "voucher_no", name="uq_finance_vouchers_kind_voucher_no"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    kind: Mapped[str] = mapped_column(
        String(32), nullable=False, index=True
    )  # vendor_payment|client_receipt
    voucher_no: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    voucher_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True, index=True)
    party: Mapped[str] = mapped_column(String(255), nullable=False, default="", index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    mode: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    narration: Mapped[str] = mapped_column(Text, nullable=False, default="")
    credit_account: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    tds: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    status: Mapped[str] = mapped_column(
        String(64), nullable=False, default="Posted", index=True
    )
    ledger_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="SET NULL"), nullable=True, index=True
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

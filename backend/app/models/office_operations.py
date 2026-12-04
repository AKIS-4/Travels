from __future__ import annotations

from datetime import date, datetime, time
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
    Time,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class OfficeBooking(Base):
    """On-call / duty-chart booking (also feeds multi-duty views)."""

    __tablename__ = "office_bookings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ds_no: Mapped[str] = mapped_column(String(64), nullable=False, default="", index=True)
    booking_no: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    date_time: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    client: Mapped[str] = mapped_column(String(255), nullable=False, default="", index=True)
    guest: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    guest_phone: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    reporting: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    trip: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    vehicle_type_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("vehicle_types.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    vehicle_package: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    package_type_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("package_types.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    package_label: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    fix_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    km_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    hr_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    advance: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    veh_no: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    veh_owner: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    driver: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    driver_phone: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    driver_advance: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(128), nullable=False, default="", index=True)
    location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    chart: Mapped[str] = mapped_column(String(32), nullable=False, default="duty", index=True)
    duty_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    closing_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    reporting_time: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    start_time: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    booker: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    reference: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    drop_address: Mapped[str] = mapped_column(String(512), nullable=False, default="")
    guest_email: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    remarks: Mapped[str] = mapped_column(String(512), nullable=False, default="")
    max_km: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    max_hr: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    debit_credit_to: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    payment_mode: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    garage_start_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    start_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    close_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    garage_close_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    garage_start_hrs: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    rep_hrs: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    close_hrs: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    garage_close_hrs: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    close_duty_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    toll: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    parking: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    ledger_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="SET NULL"), nullable=True, index=True
    )
    registered_vehicle_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("registered_vehicles.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    employee_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("employees.id", ondelete="SET NULL"), nullable=True, index=True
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

    payments = relationship(
        "BookingPayment",
        back_populates="booking",
        cascade="all, delete-orphan",
        order_by="BookingPayment.id",
    )


class BookingPayment(Base):
    """Advance or driver payment line on an office booking."""

    __tablename__ = "booking_payments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    office_booking_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("office_bookings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    kind: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    ledger_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="SET NULL"), nullable=True, index=True
    )
    ledger_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    credit_debit_to: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    booking = relationship("OfficeBooking", back_populates="payments")


class BillingLogSheet(Base):
    __tablename__ = "billing_log_sheets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    log_sheet_no: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    booked_by: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    user_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    vehicle_type: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    package_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    driver_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    vehicle_reg_no: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    service_address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    total_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    max_package_km: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    extra_billing_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    total_hrs: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    max_package_hr: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    fix_charges: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    extra_charges: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    ex_km_charges: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    ex_hr_charges: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    total_da: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    total_nh: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    total_toll: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    fuel_surcharge: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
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


class PrintInvoice(Base):
    """Stored invoice (manual print bill or multi-duty batch). Raised on a client ledger."""

    __tablename__ = "print_invoices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    bill_no: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    invoice_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True, index=True)
    party_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    file_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    file_path: Mapped[str] = mapped_column(String(1024), nullable=False, default="")
    total_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    source: Mapped[str] = mapped_column(String(32), nullable=False, default="manual", index=True)
    office_booking_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("office_bookings.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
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

    booking_links = relationship(
        "PrintInvoiceBooking",
        back_populates="invoice",
        cascade="all, delete-orphan",
    )
    allocations = relationship(
        "InvoiceAllocation",
        back_populates="invoice",
        cascade="all, delete-orphan",
    )


class PrintInvoiceBooking(Base):
    """Duties included on a multi-duty (or linked) print invoice."""

    __tablename__ = "print_invoice_bookings"
    __table_args__ = (
        UniqueConstraint(
            "print_invoice_id",
            "office_booking_id",
            name="uq_print_invoice_booking",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    print_invoice_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("print_invoices.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    office_booking_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("office_bookings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)

    invoice = relationship("PrintInvoice", back_populates="booking_links")


class InvoiceAllocation(Base):
    """How much of a client receipt settles a sales invoice."""

    __tablename__ = "invoice_allocations"
    __table_args__ = (
        UniqueConstraint(
            "print_invoice_id",
            "finance_voucher_id",
            name="uq_invoice_allocation",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    print_invoice_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("print_invoices.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    finance_voucher_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("finance_vouchers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)

    invoice = relationship("PrintInvoice", back_populates="allocations")

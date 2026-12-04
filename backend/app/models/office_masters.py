from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PackageType(Base):
    __tablename__ = "package_types"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    max_kms: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    max_hrs: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    __table_args__ = (UniqueConstraint("category", "name", name="uq_package_types_cat_name"),)


class VehicleType(Base):
    __tablename__ = "vehicle_types"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    make: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    kind: Mapped[str] = mapped_column(String(32), nullable=False, default="Car")
    ac: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    fuel: Mapped[str] = mapped_column(String(32), nullable=False, default="Diesel")
    mileage: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False, default=0)
    seating_capacity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    slug: Mapped[Optional[str]] = mapped_column(String(128), nullable=True, unique=True)
    list_on_hire: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class Ledger(Base):
    __tablename__ = "ledgers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ledger_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    telephones: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    email: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    website: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    billing_location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    gstin: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    pan: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    gst_type: Mapped[str] = mapped_column(String(64), nullable=False, default="N/A")
    gst_applicable: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    tax_on_toll_parking: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    bank_details: Mapped[str] = mapped_column(Text, nullable=False, default="")
    gst_note_on_bill: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    contacts = relationship(
        "LedgerContact",
        back_populates="ledger",
        cascade="all, delete-orphan",
        order_by="LedgerContact.slot",
    )


class LedgerContact(Base):
    """Up to two people at a client who place bookings."""

    __tablename__ = "ledger_contacts"
    __table_args__ = (
        UniqueConstraint("ledger_id", "slot", name="uq_ledger_contacts_slot"),
        CheckConstraint("slot IN (1, 2)", name="ck_ledger_contacts_slot"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ledger_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="CASCADE"), nullable=False, index=True
    )
    slot: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    email: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    phone: Mapped[str] = mapped_column(String(64), nullable=False, default="")

    ledger = relationship("Ledger", back_populates="contacts")


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    mobile: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    education: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    employer: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    license_number: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    license_exp_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    batch_no: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    aadhar_no: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    date_of_birth: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class RegisteredVehicle(Base):
    __tablename__ = "registered_vehicles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    reg_number: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    owner: Mapped[str] = mapped_column(String(255), nullable=False, default="Own")
    vehicle_type_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("vehicle_types.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    vehicle_type: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    billing_location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    engine_number: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    chassis_number: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    permit_number: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    rc_owner: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    purchase_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    puc_due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    insurance_due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    passing_due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    tax_due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    permit_due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    servicing_kms: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    vehicle_type_ref = relationship("VehicleType")


class RatePackage(Base):
    __tablename__ = "rate_packages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ledger_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("ledgers.id", ondelete="SET NULL"), nullable=True, index=True
    )
    client_vendor: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    vehicle_type_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("vehicle_types.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    vehicle_type: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    billing_location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    contract_start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    contract_end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    vehicle_type_ref = relationship("VehicleType")
    lines = relationship(
        "RatePackageLine",
        back_populates="rate_package",
        cascade="all, delete-orphan",
        order_by="RatePackageLine.id",
    )


class RatePackageLine(Base):
    """Price for one rental package on a client rate card. Not an On Call duty."""

    __tablename__ = "rate_package_lines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    rate_package_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("rate_packages.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    package_type_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("package_types.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    base_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    extra_km_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    extra_hr_rate: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    night_halt: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    driver_allowance: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)
    min_km: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, default=0)

    rate_package = relationship("RatePackage", back_populates="lines")
    package_type = relationship("PackageType")


class CompanyProfile(Base):
    """Singleton office company profile (use id=1)."""

    __tablename__ = "company_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    telephones: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    email: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    website: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    gstin: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    pan: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    gst_rate: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False, default=5)
    bank_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    branch: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    account_number: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    ifsc: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    upi_id: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

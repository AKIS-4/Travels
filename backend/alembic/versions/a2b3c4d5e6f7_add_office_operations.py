"""add office bookings and billings tables

Revision ID: a2b3c4d5e6f7
Revises: f1a2b3c4d5e6
Create Date: 2026-12-03 11:45:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "a2b3c4d5e6f7"
down_revision: Union[str, None] = "f1a2b3c4d5e6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "office_bookings",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("ds_no", sa.String(length=64), nullable=False),
        sa.Column("booking_no", sa.String(length=64), nullable=False),
        sa.Column("date_time", sa.String(length=64), nullable=False),
        sa.Column("client", sa.String(length=255), nullable=False),
        sa.Column("guest", sa.String(length=255), nullable=False),
        sa.Column("guest_phone", sa.String(length=64), nullable=False),
        sa.Column("reporting", sa.String(length=255), nullable=False),
        sa.Column("trip", sa.String(length=255), nullable=False),
        sa.Column("vehicle_package", sa.String(length=255), nullable=False),
        sa.Column("package_label", sa.String(length=255), nullable=False),
        sa.Column("fix_rate", sa.String(length=64), nullable=False),
        sa.Column("km_rate", sa.String(length=64), nullable=False),
        sa.Column("hr_rate", sa.String(length=64), nullable=False),
        sa.Column("advance", sa.String(length=64), nullable=False),
        sa.Column("veh_no", sa.String(length=64), nullable=False),
        sa.Column("veh_owner", sa.String(length=255), nullable=False),
        sa.Column("driver", sa.String(length=255), nullable=False),
        sa.Column("driver_phone", sa.String(length=64), nullable=False),
        sa.Column("driver_advance", sa.String(length=64), nullable=False),
        sa.Column("status", sa.String(length=128), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column("chart", sa.String(length=32), nullable=False),
        sa.Column("ledger_id", sa.Integer(), nullable=True),
        sa.Column("registered_vehicle_id", sa.Integer(), nullable=True),
        sa.Column("employee_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["employee_id"], ["employees.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["ledger_id"], ["ledgers.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(
            ["registered_vehicle_id"], ["registered_vehicles.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_office_bookings_ds_no", "office_bookings", ["ds_no"])
    op.create_index("ix_office_bookings_booking_no", "office_bookings", ["booking_no"])
    op.create_index("ix_office_bookings_client", "office_bookings", ["client"])
    op.create_index("ix_office_bookings_status", "office_bookings", ["status"])
    op.create_index("ix_office_bookings_chart", "office_bookings", ["chart"])
    op.create_index("ix_office_bookings_ledger_id", "office_bookings", ["ledger_id"])
    op.create_index(
        "ix_office_bookings_registered_vehicle_id",
        "office_bookings",
        ["registered_vehicle_id"],
    )
    op.create_index("ix_office_bookings_employee_id", "office_bookings", ["employee_id"])

    op.create_table(
        "billing_log_sheets",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("log_sheet_no", sa.String(length=64), nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("company_name", sa.String(length=255), nullable=False),
        sa.Column("booked_by", sa.String(length=255), nullable=False),
        sa.Column("user_name", sa.String(length=255), nullable=False),
        sa.Column("vehicle_type", sa.String(length=255), nullable=False),
        sa.Column("package_name", sa.String(length=255), nullable=False),
        sa.Column("driver_name", sa.String(length=255), nullable=False),
        sa.Column("vehicle_reg_no", sa.String(length=64), nullable=False),
        sa.Column("service_address", sa.Text(), nullable=False),
        sa.Column("total_kms", sa.String(length=64), nullable=False),
        sa.Column("max_package_km", sa.String(length=64), nullable=False),
        sa.Column("extra_billing_kms", sa.String(length=64), nullable=False),
        sa.Column("total_hrs", sa.String(length=64), nullable=False),
        sa.Column("max_package_hr", sa.String(length=64), nullable=False),
        sa.Column("fix_charges", sa.String(length=64), nullable=False),
        sa.Column("extra_charges", sa.String(length=64), nullable=False),
        sa.Column("ex_km_charges", sa.String(length=64), nullable=False),
        sa.Column("ex_hr_charges", sa.String(length=64), nullable=False),
        sa.Column("total_da", sa.String(length=64), nullable=False),
        sa.Column("total_nh", sa.String(length=64), nullable=False),
        sa.Column("total_toll", sa.String(length=64), nullable=False),
        sa.Column("fuel_surcharge", sa.String(length=64), nullable=False),
        sa.Column("total_amount", sa.String(length=64), nullable=False),
        sa.Column("office_booking_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(
            ["office_booking_id"], ["office_bookings.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_billing_log_sheets_log_sheet_no", "billing_log_sheets", ["log_sheet_no"]
    )
    op.create_index(
        "ix_billing_log_sheets_office_booking_id",
        "billing_log_sheets",
        ["office_booking_id"],
    )

    op.create_table(
        "print_bills",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("bill_no", sa.String(length=64), nullable=False),
        sa.Column("invoice_date", sa.Date(), nullable=True),
        sa.Column("party_name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("gstin", sa.String(length=64), nullable=False),
        sa.Column("booked_by", sa.String(length=255), nullable=False),
        sa.Column("user_name", sa.String(length=255), nullable=False),
        sa.Column("journey_from", sa.String(length=255), nullable=False),
        sa.Column("package_name", sa.String(length=255), nullable=False),
        sa.Column("vehicle_type", sa.String(length=255), nullable=False),
        sa.Column("vehicle_no", sa.String(length=64), nullable=False),
        sa.Column("driver_name", sa.String(length=255), nullable=False),
        sa.Column("start_kms", sa.String(length=64), nullable=False),
        sa.Column("close_kms", sa.String(length=64), nullable=False),
        sa.Column("start_time", sa.String(length=32), nullable=False),
        sa.Column("close_time", sa.String(length=32), nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("close_date", sa.Date(), nullable=True),
        sa.Column("total_kms", sa.String(length=64), nullable=False),
        sa.Column("total_hrs", sa.String(length=64), nullable=False),
        sa.Column("total_days", sa.String(length=64), nullable=False),
        sa.Column("office_booking_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(
            ["office_booking_id"], ["office_bookings.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("bill_no"),
    )
    op.create_index("ix_print_bills_bill_no", "print_bills", ["bill_no"])
    op.create_index(
        "ix_print_bills_office_booking_id", "print_bills", ["office_booking_id"]
    )

    op.create_table(
        "print_bill_lines",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("print_bill_id", sa.Integer(), nullable=False),
        sa.Column("description", sa.String(length=512), nullable=False),
        sa.Column("unit", sa.String(length=64), nullable=False),
        sa.Column("rate", sa.String(length=64), nullable=False),
        sa.Column("amount", sa.String(length=64), nullable=False),
        sa.ForeignKeyConstraint(
            ["print_bill_id"], ["print_bills.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_print_bill_lines_print_bill_id", "print_bill_lines", ["print_bill_id"]
    )


def downgrade() -> None:
    op.drop_index("ix_print_bill_lines_print_bill_id", table_name="print_bill_lines")
    op.drop_table("print_bill_lines")
    op.drop_index("ix_print_bills_office_booking_id", table_name="print_bills")
    op.drop_index("ix_print_bills_bill_no", table_name="print_bills")
    op.drop_table("print_bills")
    op.drop_index(
        "ix_billing_log_sheets_office_booking_id", table_name="billing_log_sheets"
    )
    op.drop_index("ix_billing_log_sheets_log_sheet_no", table_name="billing_log_sheets")
    op.drop_table("billing_log_sheets")
    op.drop_index("ix_office_bookings_employee_id", table_name="office_bookings")
    op.drop_index(
        "ix_office_bookings_registered_vehicle_id", table_name="office_bookings"
    )
    op.drop_index("ix_office_bookings_ledger_id", table_name="office_bookings")
    op.drop_index("ix_office_bookings_chart", table_name="office_bookings")
    op.drop_index("ix_office_bookings_status", table_name="office_bookings")
    op.drop_index("ix_office_bookings_client", table_name="office_bookings")
    op.drop_index("ix_office_bookings_booking_no", table_name="office_bookings")
    op.drop_index("ix_office_bookings_ds_no", table_name="office_bookings")
    op.drop_table("office_bookings")

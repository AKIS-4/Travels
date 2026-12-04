"""add office master tables

Revision ID: f1a2b3c4d5e6
Revises: e4f5a6b7c8d9
Create Date: 2026-12-03 11:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f1a2b3c4d5e6"
down_revision: Union[str, None] = "e4f5a6b7c8d9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "billing_locations",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.String(length=512), nullable=False),
        sa.Column("accounting_name", sa.String(length=255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )

    op.create_table(
        "package_types",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("max_kms", sa.String(length=32), nullable=False),
        sa.Column("max_hrs", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("category", "name", name="uq_package_types_cat_name"),
    )
    op.create_index("ix_package_types_category", "package_types", ["category"])

    op.create_table(
        "vehicle_types",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("make", sa.String(length=255), nullable=False),
        sa.Column("ac", sa.String(length=32), nullable=False),
        sa.Column("mileage", sa.String(length=32), nullable=False),
        sa.Column("seating_capacity", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("make"),
    )

    op.create_table(
        "company_profiles",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("company_name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("telephones", sa.String(length=255), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("website", sa.String(length=255), nullable=False),
        sa.Column("gstin", sa.String(length=64), nullable=False),
        sa.Column("pan", sa.String(length=64), nullable=False),
        sa.Column("gst_rate", sa.String(length=32), nullable=False),
        sa.Column("bank_name", sa.String(length=255), nullable=False),
        sa.Column("branch", sa.String(length=255), nullable=False),
        sa.Column("account_number", sa.String(length=128), nullable=False),
        sa.Column("ifsc", sa.String(length=64), nullable=False),
        sa.Column("upi_id", sa.String(length=128), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "employees",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=32), nullable=False),
        sa.Column("mobile", sa.String(length=64), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("education", sa.String(length=255), nullable=False),
        sa.Column("employer", sa.String(length=255), nullable=False),
        sa.Column("license_number", sa.String(length=128), nullable=False),
        sa.Column("license_exp_date", sa.Date(), nullable=True),
        sa.Column("batch_no", sa.String(length=128), nullable=False),
        sa.Column("aadhar_no", sa.String(length=64), nullable=False),
        sa.Column("date_of_birth", sa.Date(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_employees_name", "employees", ["name"])
    op.create_index("ix_employees_role", "employees", ["role"])

    op.create_table(
        "ledgers",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("ledger_name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("telephones", sa.String(length=255), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("website", sa.String(length=255), nullable=False),
        sa.Column("booker1_name", sa.String(length=255), nullable=False),
        sa.Column("booker1_email", sa.String(length=255), nullable=False),
        sa.Column("booker2_name", sa.String(length=255), nullable=False),
        sa.Column("booker2_email", sa.String(length=255), nullable=False),
        sa.Column("booker3_name", sa.String(length=255), nullable=False),
        sa.Column("booker3_email", sa.String(length=255), nullable=False),
        sa.Column("type", sa.String(length=64), nullable=False),
        sa.Column("billing_location_id", sa.Integer(), nullable=True),
        sa.Column("billing_location", sa.String(length=255), nullable=False),
        sa.Column("gstin", sa.String(length=64), nullable=False),
        sa.Column("pan", sa.String(length=64), nullable=False),
        sa.Column("gst_type", sa.String(length=64), nullable=False),
        sa.Column("gst_applicable", sa.String(length=8), nullable=False),
        sa.Column("tax_on_toll_parking", sa.String(length=8), nullable=False),
        sa.Column("bank_details", sa.Text(), nullable=False),
        sa.Column("gst_note_on_bill", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["billing_location_id"], ["billing_locations.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_ledgers_ledger_name", "ledgers", ["ledger_name"])
    op.create_index("ix_ledgers_type", "ledgers", ["type"])
    op.create_index("ix_ledgers_billing_location_id", "ledgers", ["billing_location_id"])

    op.create_table(
        "registered_vehicles",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("reg_number", sa.String(length=64), nullable=False),
        sa.Column("owner", sa.String(length=255), nullable=False),
        sa.Column("vehicle_type_id", sa.Integer(), nullable=True),
        sa.Column("vehicle_type", sa.String(length=255), nullable=False),
        sa.Column("billing_location_id", sa.Integer(), nullable=True),
        sa.Column("billing_location", sa.String(length=255), nullable=False),
        sa.Column("engine_number", sa.String(length=128), nullable=False),
        sa.Column("chassis_number", sa.String(length=128), nullable=False),
        sa.Column("permit_number", sa.String(length=128), nullable=False),
        sa.Column("rc_owner", sa.String(length=255), nullable=False),
        sa.Column("purchase_date", sa.Date(), nullable=True),
        sa.Column("puc_due_date", sa.Date(), nullable=True),
        sa.Column("insurance_due_date", sa.Date(), nullable=True),
        sa.Column("passing_due_date", sa.Date(), nullable=True),
        sa.Column("tax_due_date", sa.Date(), nullable=True),
        sa.Column("permit_due_date", sa.Date(), nullable=True),
        sa.Column("servicing_kms", sa.String(length=64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["vehicle_type_id"], ["vehicle_types.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["billing_location_id"], ["billing_locations.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("reg_number"),
    )
    op.create_index("ix_registered_vehicles_vehicle_type_id", "registered_vehicles", ["vehicle_type_id"])
    op.create_index("ix_registered_vehicles_billing_location_id", "registered_vehicles", ["billing_location_id"])

    op.create_table(
        "rate_packages",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("client_vendor", sa.String(length=255), nullable=False),
        sa.Column("vehicle_type_id", sa.Integer(), nullable=True),
        sa.Column("vehicle_type", sa.String(length=255), nullable=False),
        sa.Column("billing_location_id", sa.Integer(), nullable=True),
        sa.Column("billing_location", sa.String(length=255), nullable=False),
        sa.Column("contract_start_date", sa.Date(), nullable=True),
        sa.Column("contract_end_date", sa.Date(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["vehicle_type_id"], ["vehicle_types.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["billing_location_id"], ["billing_locations.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_rate_packages_client_vendor", "rate_packages", ["client_vendor"])
    op.create_index("ix_rate_packages_vehicle_type_id", "rate_packages", ["vehicle_type_id"])
    op.create_index("ix_rate_packages_billing_location_id", "rate_packages", ["billing_location_id"])

    op.create_table(
        "rate_chart_rows",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("rate_package_id", sa.Integer(), nullable=False),
        sa.Column("package_type_id", sa.Integer(), nullable=True),
        sa.Column("package_name", sa.String(length=255), nullable=False),
        sa.Column("rate", sa.String(length=64), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False),
        sa.ForeignKeyConstraint(["rate_package_id"], ["rate_packages.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["package_type_id"], ["package_types.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_rate_chart_rows_rate_package_id", "rate_chart_rows", ["rate_package_id"])
    op.create_index("ix_rate_chart_rows_package_type_id", "rate_chart_rows", ["package_type_id"])


def downgrade() -> None:
    op.drop_table("rate_chart_rows")
    op.drop_table("rate_packages")
    op.drop_table("registered_vehicles")
    op.drop_table("ledgers")
    op.drop_table("employees")
    op.drop_table("company_profiles")
    op.drop_table("vehicle_types")
    op.drop_table("package_types")
    op.drop_table("billing_locations")

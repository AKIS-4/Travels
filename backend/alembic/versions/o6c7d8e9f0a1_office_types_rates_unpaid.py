"""Correct office types, client rate lines, two ledger contacts, unpaid links.

Revision ID: o6c7d8e9f0a1
Revises: n5b6c7d8e9f0
Create Date: 2026-12-03 20:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "o6c7d8e9f0a1"
down_revision: Union[str, None] = "n5b6c7d8e9f0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _numeric(table: str, column: str) -> None:
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} DROP DEFAULT"))
    op.execute(
        sa.text(
            f"""
            ALTER TABLE {table}
            ALTER COLUMN {column} TYPE NUMERIC(14, 2)
            USING COALESCE(
              NULLIF(
                regexp_replace(COALESCE({column}::text, ''), '[^0-9.\\-]', '', 'g'),
                ''
              )::numeric,
              0
            )
            """
        )
    )
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} SET DEFAULT 0"))
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} SET NOT NULL"))


def _date_col(table: str, column: str) -> None:
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} DROP DEFAULT"))
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} DROP NOT NULL"))
    op.execute(
        sa.text(
            f"""
            ALTER TABLE {table}
            ALTER COLUMN {column} TYPE DATE
            USING (
              CASE
                WHEN {column} IS NULL OR btrim({column}::text) = '' THEN NULL
                WHEN {column}::text ~ '^[0-9]{{4}}-[0-9]{{2}}-[0-9]{{2}}'
                  THEN left({column}::text, 10)::date
                WHEN {column}::text ~ '^[0-9]{{1,2}}/[0-9]{{1,2}}/[0-9]{{4}}'
                  THEN to_date(split_part({column}::text, ' ', 1), 'FMDD/FMMM/YYYY')
                ELSE NULL
              END
            )
            """
        )
    )
    op.alter_column(table, column, nullable=True)


def _time_col(table: str, column: str) -> None:
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} DROP DEFAULT"))
    op.execute(sa.text(f"ALTER TABLE {table} ALTER COLUMN {column} DROP NOT NULL"))
    op.execute(
        sa.text(
            f"""
            ALTER TABLE {table}
            ALTER COLUMN {column} TYPE TIME
            USING (
              CASE
                WHEN {column} IS NULL OR btrim({column}::text) = '' THEN NULL
                WHEN {column}::text ~ '^[0-9]{{1,2}}:[0-9]{{2}}'
                  THEN substring({column}::text from '^[0-9]{{1,2}}:[0-9]{{2}}')::time
                ELSE NULL
              END
            )
            """
        )
    )
    op.alter_column(table, column, nullable=True)


def upgrade() -> None:
    for column in (
        "fix_rate",
        "km_rate",
        "hr_rate",
        "advance",
        "driver_advance",
        "max_km",
        "max_hr",
        "amount",
        "garage_start_kms",
        "start_kms",
        "close_kms",
        "garage_close_kms",
        "toll",
        "parking",
    ):
        _numeric("office_bookings", column)
    for column in ("duty_date", "closing_date", "close_duty_date"):
        _date_col("office_bookings", column)
    for column in (
        "reporting_time",
        "start_time",
        "garage_start_hrs",
        "rep_hrs",
        "close_hrs",
        "garage_close_hrs",
    ):
        _time_col("office_bookings", column)

    _numeric("booking_payments", "amount")

    for column in (
        "total_kms",
        "max_package_km",
        "extra_billing_kms",
        "total_hrs",
        "max_package_hr",
        "fix_charges",
        "extra_charges",
        "ex_km_charges",
        "ex_hr_charges",
        "total_da",
        "total_nh",
        "total_toll",
        "fuel_surcharge",
        "total_amount",
    ):
        _numeric("billing_log_sheets", column)

    _numeric("print_invoices", "total_amount")
    _numeric("print_invoice_bookings", "amount")
    op.add_column(
        "print_invoices",
        sa.Column("ledger_id", sa.Integer(), nullable=True),
    )
    op.create_index("ix_print_invoices_ledger_id", "print_invoices", ["ledger_id"])
    op.create_foreign_key(
        "fk_print_invoices_ledger_id",
        "print_invoices",
        "ledgers",
        ["ledger_id"],
        ["id"],
        ondelete="SET NULL",
    )

    for column in ("amount", "fuel_ltr", "reading"):
        _numeric("office_expenses", column)
    _numeric("finance_vouchers", "tds")
    _numeric("package_types", "max_kms")
    _numeric("package_types", "max_hrs")
    _numeric("company_profiles", "gst_rate")

    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN mileage DROP DEFAULT"))
    op.execute(
        sa.text(
            """
            ALTER TABLE vehicle_types
            ALTER COLUMN mileage TYPE NUMERIC(8, 2)
            USING COALESCE(
              NULLIF(regexp_replace(COALESCE(mileage::text, ''), '[^0-9.\\-]', '', 'g'), '')::numeric,
              0
            )
            """
        )
    )
    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN mileage SET DEFAULT 0"))
    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN mileage SET NOT NULL"))

    op.execute(
        sa.text("ALTER TABLE vehicle_types ALTER COLUMN seating_capacity DROP DEFAULT")
    )
    op.execute(
        sa.text(
            """
            ALTER TABLE vehicle_types
            ALTER COLUMN seating_capacity TYPE INTEGER
            USING COALESCE(
              NULLIF(regexp_replace(COALESCE(seating_capacity::text, ''), '[^0-9]', '', 'g'), '')::int,
              0
            )
            """
        )
    )
    op.execute(
        sa.text("ALTER TABLE vehicle_types ALTER COLUMN seating_capacity SET DEFAULT 0")
    )
    op.execute(
        sa.text("ALTER TABLE vehicle_types ALTER COLUMN seating_capacity SET NOT NULL")
    )

    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN ac DROP DEFAULT"))
    op.execute(
        sa.text(
            """
            ALTER TABLE vehicle_types
            ALTER COLUMN ac TYPE BOOLEAN
            USING upper(btrim(COALESCE(ac::text, ''))) IN ('A/C', 'AC', 'YES', 'TRUE', '1')
            """
        )
    )
    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN ac SET DEFAULT true"))
    op.execute(sa.text("ALTER TABLE vehicle_types ALTER COLUMN ac SET NOT NULL"))

    op.add_column(
        "vehicle_types",
        sa.Column("kind", sa.String(length=32), nullable=False, server_default="Car"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column(
            "fuel", sa.String(length=32), nullable=False, server_default="Diesel"
        ),
    )
    op.execute(
        sa.text(
            """
            UPDATE vehicle_types
            SET kind = CASE
              WHEN category ILIKE '%bus%' THEN 'Bus'
              WHEN category ILIKE '%suv%' THEN 'SUV'
              WHEN category ILIKE '%van%' THEN 'Van'
              WHEN category ILIKE '%tempo%' THEN 'Tempo'
              ELSE 'Car'
            END
            """
        )
    )
    for column in (
        "category",
        "variant",
        "tagline",
        "luggage",
        "transmission",
        "starting_from",
        "per_km_rate",
        "image_url",
        "image_alt",
        "highlights_json",
        "included_json",
        "extras_json",
        "best_for_json",
        "sort_order",
    ):
        op.drop_column("vehicle_types", column)

    op.execute(sa.text("ALTER TABLE ledgers ALTER COLUMN gst_applicable DROP DEFAULT"))
    op.execute(
        sa.text(
            """
            ALTER TABLE ledgers
            ALTER COLUMN gst_applicable TYPE BOOLEAN
            USING lower(btrim(COALESCE(gst_applicable::text, ''))) IN ('yes', 'true', '1')
            """
        )
    )
    op.execute(sa.text("ALTER TABLE ledgers ALTER COLUMN gst_applicable SET DEFAULT false"))
    op.execute(sa.text("ALTER TABLE ledgers ALTER COLUMN gst_applicable SET NOT NULL"))

    op.execute(
        sa.text("ALTER TABLE ledgers ALTER COLUMN tax_on_toll_parking DROP DEFAULT")
    )
    op.execute(
        sa.text(
            """
            ALTER TABLE ledgers
            ALTER COLUMN tax_on_toll_parking TYPE BOOLEAN
            USING lower(btrim(COALESCE(tax_on_toll_parking::text, ''))) IN ('yes', 'true', '1')
            """
        )
    )
    op.execute(
        sa.text("ALTER TABLE ledgers ALTER COLUMN tax_on_toll_parking SET DEFAULT false")
    )
    op.execute(
        sa.text("ALTER TABLE ledgers ALTER COLUMN tax_on_toll_parking SET NOT NULL")
    )

    op.create_table(
        "ledger_contacts",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("ledger_id", sa.Integer(), nullable=False),
        sa.Column("slot", sa.SmallInteger(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False, server_default=""),
        sa.Column("email", sa.String(length=255), nullable=False, server_default=""),
        sa.Column("phone", sa.String(length=64), nullable=False, server_default=""),
        sa.CheckConstraint("slot IN (1, 2)", name="ck_ledger_contacts_slot"),
        sa.ForeignKeyConstraint(["ledger_id"], ["ledgers.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("ledger_id", "slot", name="uq_ledger_contacts_slot"),
    )
    op.create_index("ix_ledger_contacts_ledger_id", "ledger_contacts", ["ledger_id"])
    op.execute(
        sa.text(
            """
            INSERT INTO ledger_contacts (ledger_id, slot, name, email, phone)
            SELECT id, 1, booker1_name, booker1_email, '' FROM ledgers
            UNION ALL
            SELECT id, 2, booker2_name, booker2_email, '' FROM ledgers
            """
        )
    )
    for column in (
        "booker1_name",
        "booker1_email",
        "booker2_name",
        "booker2_email",
        "booker3_name",
        "booker3_email",
    ):
        op.drop_column("ledgers", column)

    op.add_column("rate_packages", sa.Column("ledger_id", sa.Integer(), nullable=True))
    op.create_index("ix_rate_packages_ledger_id", "rate_packages", ["ledger_id"])
    op.create_foreign_key(
        "fk_rate_packages_ledger_id",
        "rate_packages",
        "ledgers",
        ["ledger_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_table(
        "rate_package_lines",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("rate_package_id", sa.Integer(), nullable=False),
        sa.Column("package_type_id", sa.Integer(), nullable=True),
        sa.Column("base_rate", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.Column("extra_km_rate", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.Column("extra_hr_rate", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.Column("night_halt", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.Column(
            "driver_allowance", sa.Numeric(14, 2), nullable=False, server_default="0"
        ),
        sa.Column("min_km", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(
            ["package_type_id"], ["package_types.id"], ondelete="SET NULL"
        ),
        sa.ForeignKeyConstraint(
            ["rate_package_id"], ["rate_packages.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_rate_package_lines_rate_package_id",
        "rate_package_lines",
        ["rate_package_id"],
    )
    op.create_index(
        "ix_rate_package_lines_package_type_id",
        "rate_package_lines",
        ["package_type_id"],
    )

    op.create_table(
        "invoice_allocations",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("print_invoice_id", sa.Integer(), nullable=False),
        sa.Column("finance_voucher_id", sa.Integer(), nullable=False),
        sa.Column("amount", sa.Numeric(14, 2), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(
            ["finance_voucher_id"], ["finance_vouchers.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["print_invoice_id"], ["print_invoices.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "print_invoice_id",
            "finance_voucher_id",
            name="uq_invoice_allocation",
        ),
    )
    op.create_index(
        "ix_invoice_allocations_print_invoice_id",
        "invoice_allocations",
        ["print_invoice_id"],
    )
    op.create_index(
        "ix_invoice_allocations_finance_voucher_id",
        "invoice_allocations",
        ["finance_voucher_id"],
    )


def downgrade() -> None:
    op.drop_table("invoice_allocations")
    op.drop_table("rate_package_lines")
    op.drop_constraint("fk_rate_packages_ledger_id", "rate_packages", type_="foreignkey")
    op.drop_index("ix_rate_packages_ledger_id", table_name="rate_packages")
    op.drop_column("rate_packages", "ledger_id")
    op.drop_table("ledger_contacts")
    raise NotImplementedError("Downgrade of type changes is not supported")

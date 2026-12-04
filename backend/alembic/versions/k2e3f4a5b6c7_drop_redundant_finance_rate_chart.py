"""drop finance_bills, finance_voucher_bills, rate_chart_rows

Revision ID: k2e3f4a5b6c7
Revises: j1d2e3f4a5b6
Create Date: 2026-12-03 17:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "k2e3f4a5b6c7"
down_revision: Union[str, None] = "j1d2e3f4a5b6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_index("ix_finance_voucher_bills_bill_id", table_name="finance_voucher_bills")
    op.drop_index(
        "ix_finance_voucher_bills_voucher_id", table_name="finance_voucher_bills"
    )
    op.drop_table("finance_voucher_bills")

    op.drop_index("ix_finance_bills_ledger_id", table_name="finance_bills")
    op.drop_index("ix_finance_bills_print_invoice_id", table_name="finance_bills")
    op.drop_index("ix_finance_bills_status", table_name="finance_bills")
    op.drop_index("ix_finance_bills_party", table_name="finance_bills")
    op.drop_index("ix_finance_bills_bill_date", table_name="finance_bills")
    op.drop_index("ix_finance_bills_bill_no", table_name="finance_bills")
    op.drop_index("ix_finance_bills_kind", table_name="finance_bills")
    op.drop_table("finance_bills")

    op.drop_index("ix_rate_chart_rows_package_type_id", table_name="rate_chart_rows")
    op.drop_index("ix_rate_chart_rows_rate_package_id", table_name="rate_chart_rows")
    op.drop_table("rate_chart_rows")


def downgrade() -> None:
    op.create_table(
        "rate_chart_rows",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("rate_package_id", sa.Integer(), nullable=False),
        sa.Column("package_type_id", sa.Integer(), nullable=True),
        sa.Column("package_name", sa.String(length=255), nullable=False),
        sa.Column("rate", sa.String(length=64), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False),
        sa.ForeignKeyConstraint(
            ["package_type_id"], ["package_types.id"], ondelete="SET NULL"
        ),
        sa.ForeignKeyConstraint(
            ["rate_package_id"], ["rate_packages.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_rate_chart_rows_rate_package_id", "rate_chart_rows", ["rate_package_id"]
    )
    op.create_index(
        "ix_rate_chart_rows_package_type_id", "rate_chart_rows", ["package_type_id"]
    )

    op.create_table(
        "finance_bills",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("kind", sa.String(length=32), nullable=False),
        sa.Column("bill_no", sa.String(length=64), nullable=False),
        sa.Column("bill_date", sa.Date(), nullable=True),
        sa.Column("party", sa.String(length=255), nullable=False),
        sa.Column("amount", sa.Numeric(14, 2), nullable=False),
        sa.Column("balance", sa.Numeric(14, 2), nullable=False),
        sa.Column("status", sa.String(length=64), nullable=False),
        sa.Column("print_invoice_id", sa.Integer(), nullable=True),
        sa.Column("ledger_id", sa.Integer(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["ledger_id"], ["ledgers.id"], ondelete="SET NULL"
        ),
        sa.ForeignKeyConstraint(
            ["print_invoice_id"], ["print_invoices.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("kind", "bill_no", name="uq_finance_bills_kind_bill_no"),
    )
    op.create_index("ix_finance_bills_kind", "finance_bills", ["kind"])
    op.create_index("ix_finance_bills_bill_no", "finance_bills", ["bill_no"])
    op.create_index("ix_finance_bills_bill_date", "finance_bills", ["bill_date"])
    op.create_index("ix_finance_bills_party", "finance_bills", ["party"])
    op.create_index("ix_finance_bills_status", "finance_bills", ["status"])
    op.create_index(
        "ix_finance_bills_print_invoice_id", "finance_bills", ["print_invoice_id"]
    )
    op.create_index("ix_finance_bills_ledger_id", "finance_bills", ["ledger_id"])

    op.create_table(
        "finance_voucher_bills",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("voucher_id", sa.Integer(), nullable=False),
        sa.Column("bill_id", sa.Integer(), nullable=False),
        sa.Column("applied_amount", sa.Numeric(14, 2), nullable=False),
        sa.ForeignKeyConstraint(
            ["bill_id"], ["finance_bills.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["voucher_id"], ["finance_vouchers.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "voucher_id", "bill_id", name="uq_finance_voucher_bills"
        ),
    )
    op.create_index(
        "ix_finance_voucher_bills_voucher_id",
        "finance_voucher_bills",
        ["voucher_id"],
    )
    op.create_index(
        "ix_finance_voucher_bills_bill_id", "finance_voucher_bills", ["bill_id"]
    )

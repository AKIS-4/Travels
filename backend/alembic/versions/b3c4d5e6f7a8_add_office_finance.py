"""add office finance and expenses tables

Revision ID: b3c4d5e6f7a8
Revises: a2b3c4d5e6f7
Create Date: 2026-12-03 12:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "b3c4d5e6f7a8"
down_revision: Union[str, None] = "a2b3c4d5e6f7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "office_expenses",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("expense_date", sa.Date(), nullable=True),
        sa.Column("vendor_name", sa.String(length=255), nullable=False),
        sa.Column("expense_type", sa.String(length=128), nullable=False),
        sa.Column("debit_to", sa.String(length=128), nullable=False),
        sa.Column("vehicle_no", sa.String(length=64), nullable=False),
        sa.Column("driver", sa.String(length=255), nullable=False),
        sa.Column("party_bill_ref", sa.String(length=128), nullable=False),
        sa.Column("duty_slip_ref", sa.String(length=128), nullable=False),
        sa.Column("reading", sa.String(length=64), nullable=False),
        sa.Column("fuel_ltr", sa.String(length=64), nullable=False),
        sa.Column("amount", sa.String(length=64), nullable=False),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("ledger_id", sa.Integer(), nullable=True),
        sa.Column("office_booking_id", sa.Integer(), nullable=True),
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
        sa.ForeignKeyConstraint(["ledger_id"], ["ledgers.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(
            ["office_booking_id"], ["office_bookings.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_office_expenses_expense_date", "office_expenses", ["expense_date"])
    op.create_index("ix_office_expenses_vendor_name", "office_expenses", ["vendor_name"])
    op.create_index("ix_office_expenses_expense_type", "office_expenses", ["expense_type"])
    op.create_index("ix_office_expenses_vehicle_no", "office_expenses", ["vehicle_no"])
    op.create_index("ix_office_expenses_ledger_id", "office_expenses", ["ledger_id"])
    op.create_index(
        "ix_office_expenses_office_booking_id", "office_expenses", ["office_booking_id"]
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
        sa.Column("print_bill_id", sa.Integer(), nullable=True),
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
        sa.ForeignKeyConstraint(["ledger_id"], ["ledgers.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(
            ["print_bill_id"], ["print_bills.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("kind", "bill_no", name="uq_finance_bills_kind_bill_no"),
    )
    op.create_index("ix_finance_bills_kind", "finance_bills", ["kind"])
    op.create_index("ix_finance_bills_bill_no", "finance_bills", ["bill_no"])
    op.create_index("ix_finance_bills_bill_date", "finance_bills", ["bill_date"])
    op.create_index("ix_finance_bills_party", "finance_bills", ["party"])
    op.create_index("ix_finance_bills_status", "finance_bills", ["status"])
    op.create_index("ix_finance_bills_print_bill_id", "finance_bills", ["print_bill_id"])
    op.create_index("ix_finance_bills_ledger_id", "finance_bills", ["ledger_id"])

    op.create_table(
        "finance_vouchers",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("kind", sa.String(length=32), nullable=False),
        sa.Column("voucher_no", sa.String(length=64), nullable=False),
        sa.Column("voucher_date", sa.Date(), nullable=True),
        sa.Column("party", sa.String(length=255), nullable=False),
        sa.Column("amount", sa.Numeric(14, 2), nullable=False),
        sa.Column("mode", sa.String(length=128), nullable=False),
        sa.Column("narration", sa.Text(), nullable=False),
        sa.Column("credit_account", sa.String(length=128), nullable=False),
        sa.Column("tds", sa.String(length=64), nullable=False),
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
        sa.ForeignKeyConstraint(["ledger_id"], ["ledgers.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "kind", "voucher_no", name="uq_finance_vouchers_kind_voucher_no"
        ),
    )
    op.create_index("ix_finance_vouchers_kind", "finance_vouchers", ["kind"])
    op.create_index("ix_finance_vouchers_voucher_no", "finance_vouchers", ["voucher_no"])
    op.create_index(
        "ix_finance_vouchers_voucher_date", "finance_vouchers", ["voucher_date"]
    )
    op.create_index("ix_finance_vouchers_party", "finance_vouchers", ["party"])
    op.create_index("ix_finance_vouchers_ledger_id", "finance_vouchers", ["ledger_id"])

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
        "ix_finance_voucher_bills_voucher_id", "finance_voucher_bills", ["voucher_id"]
    )
    op.create_index(
        "ix_finance_voucher_bills_bill_id", "finance_voucher_bills", ["bill_id"]
    )


def downgrade() -> None:
    op.drop_index("ix_finance_voucher_bills_bill_id", table_name="finance_voucher_bills")
    op.drop_index(
        "ix_finance_voucher_bills_voucher_id", table_name="finance_voucher_bills"
    )
    op.drop_table("finance_voucher_bills")
    op.drop_index("ix_finance_vouchers_ledger_id", table_name="finance_vouchers")
    op.drop_index("ix_finance_vouchers_party", table_name="finance_vouchers")
    op.drop_index("ix_finance_vouchers_voucher_date", table_name="finance_vouchers")
    op.drop_index("ix_finance_vouchers_voucher_no", table_name="finance_vouchers")
    op.drop_index("ix_finance_vouchers_kind", table_name="finance_vouchers")
    op.drop_table("finance_vouchers")
    op.drop_index("ix_finance_bills_ledger_id", table_name="finance_bills")
    op.drop_index("ix_finance_bills_print_bill_id", table_name="finance_bills")
    op.drop_index("ix_finance_bills_status", table_name="finance_bills")
    op.drop_index("ix_finance_bills_party", table_name="finance_bills")
    op.drop_index("ix_finance_bills_bill_date", table_name="finance_bills")
    op.drop_index("ix_finance_bills_bill_no", table_name="finance_bills")
    op.drop_index("ix_finance_bills_kind", table_name="finance_bills")
    op.drop_table("finance_bills")
    op.drop_index("ix_office_expenses_office_booking_id", table_name="office_expenses")
    op.drop_index("ix_office_expenses_ledger_id", table_name="office_expenses")
    op.drop_index("ix_office_expenses_vehicle_no", table_name="office_expenses")
    op.drop_index("ix_office_expenses_expense_type", table_name="office_expenses")
    op.drop_index("ix_office_expenses_vendor_name", table_name="office_expenses")
    op.drop_index("ix_office_expenses_expense_date", table_name="office_expenses")
    op.drop_table("office_expenses")

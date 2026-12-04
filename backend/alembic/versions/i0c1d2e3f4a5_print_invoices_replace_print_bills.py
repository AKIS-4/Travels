"""replace print_bills/lines with print_invoices

Revision ID: i0c1d2e3f4a5
Revises: h9b0c1d2e3f4
Create Date: 2026-12-03 17:05:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "i0c1d2e3f4a5"
down_revision: Union[str, None] = "h9b0c1d2e3f4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    for fk in inspector.get_foreign_keys("finance_bills"):
        cols = fk.get("constrained_columns") or []
        if "print_bill_id" in cols:
            op.drop_constraint(fk["name"], "finance_bills", type_="foreignkey")
            break
    op.drop_index("ix_finance_bills_print_bill_id", table_name="finance_bills")
    op.drop_column("finance_bills", "print_bill_id")

    op.drop_table("print_bill_lines")
    op.drop_index("ix_print_bills_office_booking_id", table_name="print_bills")
    op.drop_index("ix_print_bills_bill_no", table_name="print_bills")
    op.drop_table("print_bills")

    op.create_table(
        "print_invoices",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("bill_no", sa.String(length=64), nullable=False),
        sa.Column("invoice_date", sa.Date(), nullable=True),
        sa.Column("party_name", sa.String(length=255), nullable=False, server_default=""),
        sa.Column("file_name", sa.String(length=255), nullable=False, server_default=""),
        sa.Column("file_path", sa.String(length=1024), nullable=False, server_default=""),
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
        sa.ForeignKeyConstraint(
            ["office_booking_id"], ["office_bookings.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("bill_no"),
    )
    op.create_index("ix_print_invoices_bill_no", "print_invoices", ["bill_no"])
    op.create_index("ix_print_invoices_invoice_date", "print_invoices", ["invoice_date"])
    op.create_index(
        "ix_print_invoices_office_booking_id",
        "print_invoices",
        ["office_booking_id"],
    )
    op.alter_column("print_invoices", "party_name", server_default=None)
    op.alter_column("print_invoices", "file_name", server_default=None)
    op.alter_column("print_invoices", "file_path", server_default=None)

    op.add_column(
        "finance_bills",
        sa.Column("print_invoice_id", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_finance_bills_print_invoice_id",
        "finance_bills",
        ["print_invoice_id"],
    )
    op.create_foreign_key(
        "finance_bills_print_invoice_id_fkey",
        "finance_bills",
        "print_invoices",
        ["print_invoice_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint(
        "finance_bills_print_invoice_id_fkey", "finance_bills", type_="foreignkey"
    )
    op.drop_index("ix_finance_bills_print_invoice_id", table_name="finance_bills")
    op.drop_column("finance_bills", "print_invoice_id")

    op.drop_index("ix_print_invoices_office_booking_id", table_name="print_invoices")
    op.drop_index("ix_print_invoices_invoice_date", table_name="print_invoices")
    op.drop_index("ix_print_invoices_bill_no", table_name="print_invoices")
    op.drop_table("print_invoices")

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

    op.add_column(
        "finance_bills",
        sa.Column("print_bill_id", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_finance_bills_print_bill_id", "finance_bills", ["print_bill_id"]
    )
    op.create_foreign_key(
        "finance_bills_print_bill_id_fkey",
        "finance_bills",
        "print_bills",
        ["print_bill_id"],
        ["id"],
        ondelete="SET NULL",
    )

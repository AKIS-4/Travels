"""multi-duty invoice links + print_invoices source/total

Revision ID: n5b6c7d8e9f0
Revises: m4a5b6c7d8e9
Create Date: 2026-12-03 19:05:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "n5b6c7d8e9f0"
down_revision: Union[str, None] = "m4a5b6c7d8e9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "print_invoices",
        sa.Column(
            "total_amount",
            sa.String(length=64),
            nullable=False,
            server_default="0",
        ),
    )
    op.add_column(
        "print_invoices",
        sa.Column(
            "source",
            sa.String(length=32),
            nullable=False,
            server_default="manual",
        ),
    )
    op.create_index("ix_print_invoices_source", "print_invoices", ["source"])
    op.alter_column("print_invoices", "total_amount", server_default=None)
    op.alter_column("print_invoices", "source", server_default=None)

    op.create_table(
        "print_invoice_bookings",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("print_invoice_id", sa.Integer(), nullable=False),
        sa.Column("office_booking_id", sa.Integer(), nullable=False),
        sa.Column(
            "amount", sa.String(length=64), nullable=False, server_default="0"
        ),
        sa.ForeignKeyConstraint(
            ["print_invoice_id"],
            ["print_invoices.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["office_booking_id"],
            ["office_bookings.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "print_invoice_id",
            "office_booking_id",
            name="uq_print_invoice_booking",
        ),
    )
    op.create_index(
        "ix_print_invoice_bookings_print_invoice_id",
        "print_invoice_bookings",
        ["print_invoice_id"],
    )
    op.create_index(
        "ix_print_invoice_bookings_office_booking_id",
        "print_invoice_bookings",
        ["office_booking_id"],
    )
    op.alter_column("print_invoice_bookings", "amount", server_default=None)


def downgrade() -> None:
    op.drop_index(
        "ix_print_invoice_bookings_office_booking_id",
        table_name="print_invoice_bookings",
    )
    op.drop_index(
        "ix_print_invoice_bookings_print_invoice_id",
        table_name="print_invoice_bookings",
    )
    op.drop_table("print_invoice_bookings")
    op.drop_index("ix_print_invoices_source", table_name="print_invoices")
    op.drop_column("print_invoices", "source")
    op.drop_column("print_invoices", "total_amount")

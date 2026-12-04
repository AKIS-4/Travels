"""add booking_payments for on-call advances/driver pay

Revision ID: l3f4a5b6c7d8
Revises: k2e3f4a5b6c7
Create Date: 2026-12-03 17:55:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "l3f4a5b6c7d8"
down_revision: Union[str, None] = "k2e3f4a5b6c7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "booking_payments",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("office_booking_id", sa.Integer(), nullable=False),
        sa.Column("kind", sa.String(length=32), nullable=False),
        sa.Column("ledger_id", sa.Integer(), nullable=True),
        sa.Column("ledger_name", sa.String(length=255), nullable=False, server_default=""),
        sa.Column("amount", sa.String(length=64), nullable=False, server_default="0"),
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
            ["office_booking_id"], ["office_bookings.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_booking_payments_office_booking_id",
        "booking_payments",
        ["office_booking_id"],
    )
    op.create_index("ix_booking_payments_kind", "booking_payments", ["kind"])
    op.create_index("ix_booking_payments_ledger_id", "booking_payments", ["ledger_id"])
    op.alter_column("booking_payments", "ledger_name", server_default=None)
    op.alter_column("booking_payments", "amount", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_booking_payments_ledger_id", table_name="booking_payments")
    op.drop_index("ix_booking_payments_kind", table_name="booking_payments")
    op.drop_index(
        "ix_booking_payments_office_booking_id", table_name="booking_payments"
    )
    op.drop_table("booking_payments")

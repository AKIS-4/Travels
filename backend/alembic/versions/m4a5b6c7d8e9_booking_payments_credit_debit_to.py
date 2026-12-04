"""add credit_debit_to on booking_payments

Revision ID: m4a5b6c7d8e9
Revises: l3f4a5b6c7d8
Create Date: 2026-12-03 18:05:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "m4a5b6c7d8e9"
down_revision: Union[str, None] = "l3f4a5b6c7d8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "booking_payments",
        sa.Column(
            "credit_debit_to",
            sa.String(length=255),
            nullable=False,
            server_default="",
        ),
    )
    op.alter_column("booking_payments", "credit_debit_to", server_default=None)


def downgrade() -> None:
    op.drop_column("booking_payments", "credit_debit_to")

"""Add train number, name, and boarding fields to ticket requests.

Revision ID: q8e9f0a1b2c3
Revises: p7d8e9f0a1b2
Create Date: 2026-12-04 12:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "q8e9f0a1b2c3"
down_revision: Union[str, None] = "p7d8e9f0a1b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "ticket_requests",
        sa.Column("train_number", sa.String(length=32), nullable=False, server_default=""),
    )
    op.add_column(
        "ticket_requests",
        sa.Column("train_name", sa.String(length=255), nullable=False, server_default=""),
    )
    op.add_column(
        "ticket_requests",
        sa.Column("boarding_at", sa.String(length=255), nullable=False, server_default=""),
    )


def downgrade() -> None:
    op.drop_column("ticket_requests", "boarding_at")
    op.drop_column("ticket_requests", "train_name")
    op.drop_column("ticket_requests", "train_number")

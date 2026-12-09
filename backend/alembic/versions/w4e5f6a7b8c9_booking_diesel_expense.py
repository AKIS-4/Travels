"""Add diesel expense on office bookings.

Revision ID: w4e5f6a7b8c9
Revises: v3d4e5f6a7b8
Create Date: 2026-12-07 16:40:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "w4e5f6a7b8c9"
down_revision: Union[str, None] = "v3d4e5f6a7b8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("office_bookings")}
    if "diesel_expense" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column(
                "diesel_expense",
                sa.Numeric(14, 2),
                nullable=False,
                server_default="0",
            ),
        )
        op.alter_column("office_bookings", "diesel_expense", server_default=None)


def downgrade() -> None:
    op.drop_column("office_bookings", "diesel_expense")

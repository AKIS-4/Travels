"""Store rental form fields in their own columns.

Revision ID: r9f0a1b2c3d4
Revises: q8e9f0a1b2c3
Create Date: 2026-12-04 13:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "r9f0a1b2c3d4"
down_revision: Union[str, None] = "q8e9f0a1b2c3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "hire_requests",
        sa.Column("gender", sa.String(length=16), nullable=False, server_default=""),
    )
    op.add_column(
        "hire_requests",
        sa.Column("has_gst", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "hire_requests",
        sa.Column("gst_number", sa.String(length=32), nullable=False, server_default=""),
    )
    op.add_column(
        "hire_requests",
        sa.Column(
            "use_pickup_billing",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
    )
    op.add_column(
        "hire_requests",
        sa.Column("estimated_fare", sa.Numeric(12, 2), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("hire_requests", "estimated_fare")
    op.drop_column("hire_requests", "use_pickup_billing")
    op.drop_column("hire_requests", "gst_number")
    op.drop_column("hire_requests", "has_gst")
    op.drop_column("hire_requests", "gender")

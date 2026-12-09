"""Replace tour return_date with number_of_days.

Revision ID: t1b2c3d4e5f6
Revises: s0a1b2c3d4e5
Create Date: 2026-12-05 12:30:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "t1b2c3d4e5f6"
down_revision: Union[str, None] = "s0a1b2c3d4e5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("tour_requests")}

    if "number_of_days" not in cols:
        op.add_column(
            "tour_requests",
            sa.Column(
                "number_of_days",
                sa.Integer(),
                nullable=False,
                server_default="1",
            ),
        )
        op.alter_column("tour_requests", "number_of_days", server_default=None)

    cols = {c["name"] for c in inspector.get_columns("tour_requests")}
    if "return_date" in cols:
        op.drop_column("tour_requests", "return_date")


def downgrade() -> None:
    op.add_column(
        "tour_requests",
        sa.Column("return_date", sa.Date(), nullable=True),
    )
    op.drop_column("tour_requests", "number_of_days")

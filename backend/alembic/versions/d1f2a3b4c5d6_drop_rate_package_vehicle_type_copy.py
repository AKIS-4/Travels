"""Drop the copied vehicle type name from rate packages.

Revision ID: d1f2a3b4c5d6
Revises: c0e1f2a3b4c5
Create Date: 2026-12-08 12:55:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "d1f2a3b4c5d6"
down_revision: Union[str, None] = "c0e1f2a3b4c5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "rate_packages" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("rate_packages")}
    if "vehicle_type" in cols:
        op.drop_column("rate_packages", "vehicle_type")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "rate_packages" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("rate_packages")}
    if "vehicle_type" not in cols:
        op.add_column(
            "rate_packages",
            sa.Column("vehicle_type", sa.String(length=255), nullable=False, server_default=""),
        )

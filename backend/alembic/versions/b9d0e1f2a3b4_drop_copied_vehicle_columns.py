"""Drop copied and unused columns from registered vehicles.

Revision ID: b9d0e1f2a3b4
Revises: a8c9d0e1f2a3
Create Date: 2026-12-08 12:30:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "b9d0e1f2a3b4"
down_revision: Union[str, None] = "a8c9d0e1f2a3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_DROP = ("vehicle_type", "seating_capacity", "rc_owner", "servicing_kms")


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "registered_vehicles" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}
    for name in _DROP:
        if name in cols:
            op.drop_column("registered_vehicles", name)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "registered_vehicles" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}
    if "vehicle_type" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column("vehicle_type", sa.String(length=255), nullable=False, server_default=""),
        )
    if "seating_capacity" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column("seating_capacity", sa.Integer(), nullable=False, server_default="0"),
        )
    if "rc_owner" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column("rc_owner", sa.String(length=255), nullable=False, server_default=""),
        )
    if "servicing_kms" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column("servicing_kms", sa.String(length=64), nullable=False, server_default=""),
        )

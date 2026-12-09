"""Drop redundant hire_requests vehicle/vehicle_variant copies.

Revision ID: o2p3q4r5s6t7
Revises: n1j2k3l4m5n6
Create Date: 2026-12-08 17:20:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "o2p3q4r5s6t7"
down_revision: Union[str, None] = "n1j2k3l4m5n6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("hire_requests")}
    if "vehicle_variant" in cols:
        op.drop_column("hire_requests", "vehicle_variant")
    if "vehicle" in cols:
        op.drop_column("hire_requests", "vehicle")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("hire_requests")}
    if "vehicle" not in cols:
        op.add_column(
            "hire_requests",
            sa.Column("vehicle", sa.String(length=64), nullable=False, server_default=""),
        )
        op.alter_column("hire_requests", "vehicle", server_default=None)
    if "vehicle_variant" not in cols:
        op.add_column(
            "hire_requests",
            sa.Column(
                "vehicle_variant", sa.String(length=128), nullable=False, server_default=""
            ),
        )
        op.alter_column("hire_requests", "vehicle_variant", server_default=None)

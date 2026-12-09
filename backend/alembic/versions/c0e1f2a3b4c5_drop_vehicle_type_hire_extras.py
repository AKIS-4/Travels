"""Drop unused mileage, slug, and list_on_hire from vehicle types.

Revision ID: c0e1f2a3b4c5
Revises: b9d0e1f2a3b4
Create Date: 2026-12-08 12:40:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c0e1f2a3b4c5"
down_revision: Union[str, None] = "b9d0e1f2a3b4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "vehicle_types" not in inspector.get_table_names():
        return
    indexes = {idx["name"] for idx in inspector.get_indexes("vehicle_types")}
    for name in ("ix_vehicle_types_slug", "ix_vehicle_types_list_on_hire"):
        if name in indexes:
            op.drop_index(name, table_name="vehicle_types")
    cols = {c["name"] for c in inspector.get_columns("vehicle_types")}
    for name in ("mileage", "slug", "list_on_hire"):
        if name in cols:
            op.drop_column("vehicle_types", name)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "vehicle_types" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("vehicle_types")}
    if "mileage" not in cols:
        op.add_column(
            "vehicle_types",
            sa.Column("mileage", sa.Numeric(8, 2), nullable=False, server_default="0"),
        )
    if "slug" not in cols:
        op.add_column("vehicle_types", sa.Column("slug", sa.String(length=128), nullable=True))
        op.create_index("ix_vehicle_types_slug", "vehicle_types", ["slug"], unique=True)
    if "list_on_hire" not in cols:
        op.add_column(
            "vehicle_types",
            sa.Column("list_on_hire", sa.Boolean(), nullable=False, server_default=sa.true()),
        )
        op.create_index("ix_vehicle_types_list_on_hire", "vehicle_types", ["list_on_hire"])

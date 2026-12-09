"""Publish every vehicle type on the public hire list.

Revision ID: a8c9d0e1f2a3
Revises: z7b8c9d0e1f2
Create Date: 2026-12-08 12:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "a8c9d0e1f2a3"
down_revision: Union[str, None] = "z7b8c9d0e1f2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "vehicle_types" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("vehicle_types")}
    if "list_on_hire" not in cols:
        return
    op.execute(sa.text("UPDATE vehicle_types SET list_on_hire = true"))


def downgrade() -> None:
    pass

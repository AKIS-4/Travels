"""Drop the unused website column from ledgers.

Revision ID: e2a3b4c5d6e7
Revises: d1f2a3b4c5d6
Create Date: 2026-12-08 13:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "e2a3b4c5d6e7"
down_revision: Union[str, None] = "d1f2a3b4c5d6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "ledgers" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("ledgers")}
    if "website" in cols:
        op.drop_column("ledgers", "website")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "ledgers" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("ledgers")}
    if "website" not in cols:
        op.add_column(
            "ledgers",
            sa.Column("website", sa.String(length=255), nullable=False, server_default=""),
        )

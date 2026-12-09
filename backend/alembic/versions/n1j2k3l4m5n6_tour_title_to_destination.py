"""Rename tour_requests.tour_title to destination.

Revision ID: n1j2k3l4m5n6
Revises: m0i1j2k3l4m5
Create Date: 2026-12-08 16:40:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "n1j2k3l4m5n6"
down_revision: Union[str, None] = "m0i1j2k3l4m5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "tour_requests" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("tour_requests")}
    if "tour_title" in cols and "destination" not in cols:
        op.alter_column(
            "tour_requests",
            "tour_title",
            new_column_name="destination",
        )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "tour_requests" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("tour_requests")}
    if "destination" in cols and "tour_title" not in cols:
        op.alter_column(
            "tour_requests",
            "destination",
            new_column_name="tour_title",
        )

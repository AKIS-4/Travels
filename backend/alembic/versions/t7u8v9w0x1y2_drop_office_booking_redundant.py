"""Drop redundant office_bookings columns: guest, location, start_time, debit_credit_to.

Revision ID: t7u8v9w0x1y2
Revises: s6t7u8v9w0x1
Create Date: 2026-12-09 11:35:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "t7u8v9w0x1y2"
down_revision: Union[str, None] = "s6t7u8v9w0x1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

DROP_COLS = ("guest", "location", "start_time", "debit_credit_to")


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "office_bookings" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("office_bookings")}
    for name in DROP_COLS:
        if name in cols:
            op.drop_column("office_bookings", name)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "office_bookings" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("office_bookings")}
    if "guest" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column("guest", sa.String(length=255), nullable=False, server_default=""),
        )
        op.alter_column("office_bookings", "guest", server_default=None)
    if "location" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column("location", sa.String(length=255), nullable=False, server_default=""),
        )
        op.alter_column("office_bookings", "location", server_default=None)
    if "start_time" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column("start_time", sa.Time(), nullable=True),
        )
    if "debit_credit_to" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column(
                "debit_credit_to",
                sa.String(length=255),
                nullable=False,
                server_default="",
            ),
        )
        op.alter_column("office_bookings", "debit_credit_to", server_default=None)

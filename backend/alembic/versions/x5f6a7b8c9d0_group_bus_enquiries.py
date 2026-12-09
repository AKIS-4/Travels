"""Group bus enquiries for the bookings desk.

Revision ID: x5f6a7b8c9d0
Revises: w4e5f6a7b8c9
Create Date: 2026-12-07 17:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "x5f6a7b8c9d0"
down_revision: Union[str, None] = "w4e5f6a7b8c9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "group_bus_enquiries" in inspector.get_table_names():
        return

    op.create_table(
        "group_bus_enquiries",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("source", sa.String(length=32), nullable=False),
        sa.Column("bus_name", sa.String(length=255), nullable=False),
        sa.Column("bus_slug", sa.String(length=128), nullable=False),
        sa.Column("pickup", sa.String(length=512), nullable=False),
        sa.Column("destination", sa.String(length=512), nullable=False),
        sa.Column("trip_type", sa.String(length=32), nullable=False),
        sa.Column("departure_date", sa.Date(), nullable=True),
        sa.Column("departure_time", sa.String(length=16), nullable=False),
        sa.Column("return_date", sa.Date(), nullable=True),
        sa.Column("distance_km", sa.Numeric(12, 2), nullable=False),
        sa.Column("estimated_fare", sa.Numeric(14, 2), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=64), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False),
        sa.Column("office_booking_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["office_booking_id"], ["office_bookings.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_group_bus_enquiries_status", "group_bus_enquiries", ["status"])


def downgrade() -> None:
    op.drop_index("ix_group_bus_enquiries_status", table_name="group_bus_enquiries")
    op.drop_table("group_bus_enquiries")

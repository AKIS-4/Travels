"""Link hire_requests to On Call office_bookings.

Revision ID: q4r5s6t7u8v9
Revises: p3q4r5s6t7u8
Create Date: 2026-12-08 18:45:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "q4r5s6t7u8v9"
down_revision: Union[str, None] = "p3q4r5s6t7u8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("hire_requests")}
    if "office_booking_id" in cols:
        return
    op.add_column(
        "hire_requests",
        sa.Column("office_booking_id", sa.Integer(), nullable=True),
    )
    op.create_foreign_key(
        "hire_requests_office_booking_id_fkey",
        "hire_requests",
        "office_bookings",
        ["office_booking_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return
    fks = {fk["name"] for fk in inspector.get_foreign_keys("hire_requests")}
    if "hire_requests_office_booking_id_fkey" in fks:
        op.drop_constraint(
            "hire_requests_office_booking_id_fkey",
            "hire_requests",
            type_="foreignkey",
        )
    cols = {c["name"] for c in inspector.get_columns("hire_requests")}
    if "office_booking_id" in cols:
        op.drop_column("hire_requests", "office_booking_id")

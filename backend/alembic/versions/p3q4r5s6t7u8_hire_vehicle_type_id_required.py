"""Require hire_requests.vehicle_type_id.

Revision ID: p3q4r5s6t7u8
Revises: o2p3q4r5s6t7
Create Date: 2026-12-08 17:45:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "p3q4r5s6t7u8"
down_revision: Union[str, None] = "o2p3q4r5s6t7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return

    op.execute("DELETE FROM hire_requests WHERE vehicle_type_id IS NULL")

    fks = {fk["name"] for fk in inspector.get_foreign_keys("hire_requests")}
    if "hire_requests_vehicle_type_id_fkey" in fks:
        op.drop_constraint(
            "hire_requests_vehicle_type_id_fkey",
            "hire_requests",
            type_="foreignkey",
        )

    op.alter_column(
        "hire_requests",
        "vehicle_type_id",
        existing_type=sa.Integer(),
        nullable=False,
    )
    op.create_foreign_key(
        "hire_requests_vehicle_type_id_fkey",
        "hire_requests",
        "vehicle_types",
        ["vehicle_type_id"],
        ["id"],
        ondelete="RESTRICT",
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "hire_requests" not in inspector.get_table_names():
        return
    fks = {fk["name"] for fk in inspector.get_foreign_keys("hire_requests")}
    if "hire_requests_vehicle_type_id_fkey" in fks:
        op.drop_constraint(
            "hire_requests_vehicle_type_id_fkey",
            "hire_requests",
            type_="foreignkey",
        )
    op.alter_column(
        "hire_requests",
        "vehicle_type_id",
        existing_type=sa.Integer(),
        nullable=True,
    )
    op.create_foreign_key(
        "hire_requests_vehicle_type_id_fkey",
        "hire_requests",
        "vehicle_types",
        ["vehicle_type_id"],
        ["id"],
        ondelete="SET NULL",
    )

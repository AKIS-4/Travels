"""add hire_requests.vehicle_type_id FK

Revision ID: f7a8b9c0d1e2
Revises: e6f7a8b9c0d1
Create Date: 2026-12-03 12:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f7a8b9c0d1e2"
down_revision: Union[str, None] = "e6f7a8b9c0d1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "hire_requests",
        sa.Column("vehicle_type_id", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_hire_requests_vehicle_type_id",
        "hire_requests",
        ["vehicle_type_id"],
    )
    op.create_foreign_key(
        "hire_requests_vehicle_type_id_fkey",
        "hire_requests",
        "vehicle_types",
        ["vehicle_type_id"],
        ["id"],
        ondelete="SET NULL",
    )

    # Best-effort backfill from published listing rows (variant / make / slug).
    op.execute(
        """
        UPDATE hire_requests AS hr
        SET vehicle_type_id = vt.id
        FROM vehicle_types AS vt
        WHERE hr.vehicle_type_id IS NULL
          AND (
            lower(hr.vehicle_variant) = lower(vt.variant)
            OR lower(hr.vehicle_variant) = lower(vt.make)
            OR lower(hr.vehicle) = lower(vt.make)
            OR lower(hr.vehicle_variant) = lower(vt.slug)
          )
        """
    )


def downgrade() -> None:
    op.drop_constraint(
        "hire_requests_vehicle_type_id_fkey",
        "hire_requests",
        type_="foreignkey",
    )
    op.drop_index("ix_hire_requests_vehicle_type_id", table_name="hire_requests")
    op.drop_column("hire_requests", "vehicle_type_id")

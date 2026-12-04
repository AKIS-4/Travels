"""Link an On Call duty to a vehicle type and a package type.

Revision ID: p7d8e9f0a1b2
Revises: o6c7d8e9f0a1
Create Date: 2026-12-04 00:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "p7d8e9f0a1b2"
down_revision: Union[str, None] = "o6c7d8e9f0a1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "office_bookings",
        sa.Column("vehicle_type_id", sa.Integer(), nullable=True),
    )
    op.add_column(
        "office_bookings",
        sa.Column("package_type_id", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_office_bookings_vehicle_type_id",
        "office_bookings",
        ["vehicle_type_id"],
    )
    op.create_index(
        "ix_office_bookings_package_type_id",
        "office_bookings",
        ["package_type_id"],
    )
    op.create_foreign_key(
        "fk_office_bookings_vehicle_type_id",
        "office_bookings",
        "vehicle_types",
        ["vehicle_type_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_foreign_key(
        "fk_office_bookings_package_type_id",
        "office_bookings",
        "package_types",
        ["package_type_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_office_bookings_package_type_id", "office_bookings", type_="foreignkey"
    )
    op.drop_constraint(
        "fk_office_bookings_vehicle_type_id", "office_bookings", type_="foreignkey"
    )
    op.drop_index("ix_office_bookings_package_type_id", table_name="office_bookings")
    op.drop_index("ix_office_bookings_vehicle_type_id", table_name="office_bookings")
    op.drop_column("office_bookings", "package_type_id")
    op.drop_column("office_bookings", "vehicle_type_id")

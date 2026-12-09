"""Vehicle register: seating capacity + registration date.

Revision ID: u2c3d4e5f6a7
Revises: t1b2c3d4e5f6
Create Date: 2026-12-07 12:40:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "u2c3d4e5f6a7"
down_revision: Union[str, None] = "t1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}

    if "seating_capacity" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column(
                "seating_capacity",
                sa.Integer(),
                nullable=False,
                server_default="0",
            ),
        )
        op.alter_column(
            "registered_vehicles",
            "seating_capacity",
            server_default=None,
        )

    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}
    if "registration_date" not in cols and "purchase_date" in cols:
        op.alter_column(
            "registered_vehicles",
            "purchase_date",
            new_column_name="registration_date",
        )
    elif "registration_date" not in cols:
        op.add_column(
            "registered_vehicles",
            sa.Column("registration_date", sa.Date(), nullable=True),
        )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}

    if "registration_date" in cols and "purchase_date" not in cols:
        op.alter_column(
            "registered_vehicles",
            "registration_date",
            new_column_name="purchase_date",
        )

    cols = {c["name"] for c in inspector.get_columns("registered_vehicles")}
    if "seating_capacity" in cols:
        op.drop_column("registered_vehicles", "seating_capacity")

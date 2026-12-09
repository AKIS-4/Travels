"""Log sent vehicle compliance emails.

Revision ID: v3d4e5f6a7b8
Revises: u2c3d4e5f6a7
Create Date: 2026-12-07 15:30:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "v3d4e5f6a7b8"
down_revision: Union[str, None] = "u2c3d4e5f6a7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "vehicle_compliance_alerts" in inspector.get_table_names():
        return

    op.create_table(
        "vehicle_compliance_alerts",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("registered_vehicle_id", sa.Integer(), nullable=False),
        sa.Column("document", sa.String(length=32), nullable=False),
        sa.Column("due_date", sa.Date(), nullable=False),
        sa.Column(
            "sent_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["registered_vehicle_id"],
            ["registered_vehicles.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "registered_vehicle_id",
            "document",
            "due_date",
            name="uq_vehicle_compliance_alert",
        ),
    )
    op.create_index(
        "ix_vehicle_compliance_alerts_registered_vehicle_id",
        "vehicle_compliance_alerts",
        ["registered_vehicle_id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_vehicle_compliance_alerts_registered_vehicle_id",
        table_name="vehicle_compliance_alerts",
    )
    op.drop_table("vehicle_compliance_alerts")

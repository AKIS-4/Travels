"""drop billing_locations master and FK ids

Revision ID: g8a9b0c1d2e3
Revises: f7a8b9c0d1e2
Create Date: 2026-12-03 14:50:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "g8a9b0c1d2e3"
down_revision: Union[str, None] = "f7a8b9c0d1e2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _drop_billing_fk(table: str) -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    for fk in inspector.get_foreign_keys(table):
        referred = fk.get("referred_table")
        cols = fk.get("constrained_columns") or []
        if referred == "billing_locations" and "billing_location_id" in cols:
            op.drop_constraint(fk["name"], table, type_="foreignkey")
            return


def upgrade() -> None:
    for table in ("ledgers", "registered_vehicles", "rate_packages"):
        _drop_billing_fk(table)
        op.drop_index(f"ix_{table}_billing_location_id", table_name=table)
        op.drop_column(table, "billing_location_id")

    op.drop_table("billing_locations")


def downgrade() -> None:
    op.create_table(
        "billing_locations",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.String(length=512), nullable=False),
        sa.Column("accounting_name", sa.String(length=255), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )

    for table in ("ledgers", "registered_vehicles", "rate_packages"):
        op.add_column(
            table,
            sa.Column("billing_location_id", sa.Integer(), nullable=True),
        )
        op.create_index(
            f"ix_{table}_billing_location_id",
            table,
            ["billing_location_id"],
        )
        op.create_foreign_key(
            f"{table}_billing_location_id_fkey",
            table,
            "billing_locations",
            ["billing_location_id"],
            ["id"],
            ondelete="SET NULL",
        )

"""add_tour_requests

Revision ID: c2d3e4f5a6b7
Revises: b1c2d3e4f5a6
Create Date: 2026-12-01 15:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c2d3e4f5a6b7"
down_revision: Union[str, None] = "b1c2d3e4f5a6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "tour_requests",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("tour_id", sa.Integer(), nullable=True),
        sa.Column("tour_slug", sa.String(length=160), nullable=False),
        sa.Column("tour_title", sa.String(length=255), nullable=False),
        sa.Column("preferred_date", sa.Date(), nullable=True),
        sa.Column("travelers", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=64), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("staff_notes", sa.Text(), nullable=False),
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
        sa.ForeignKeyConstraint(["tour_id"], ["tours.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_tour_requests_status"), "tour_requests", ["status"], unique=False
    )
    op.create_index(
        op.f("ix_tour_requests_tour_id"), "tour_requests", ["tour_id"], unique=False
    )
    op.create_index(
        op.f("ix_tour_requests_tour_slug"), "tour_requests", ["tour_slug"], unique=False
    )
    op.create_index(
        op.f("ix_tour_requests_user_id"), "tour_requests", ["user_id"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_tour_requests_user_id"), table_name="tour_requests")
    op.drop_index(op.f("ix_tour_requests_tour_slug"), table_name="tour_requests")
    op.drop_index(op.f("ix_tour_requests_tour_id"), table_name="tour_requests")
    op.drop_index(op.f("ix_tour_requests_status"), table_name="tour_requests")
    op.drop_table("tour_requests")

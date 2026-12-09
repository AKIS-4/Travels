"""Staff follow-up activity log for enquiries.

Revision ID: y6a7b8c9d0e1
Revises: x5f6a7b8c9d0
Create Date: 2026-12-08 10:50:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "y6a7b8c9d0e1"
down_revision: Union[str, None] = "x5f6a7b8c9d0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "enquiry_activities" in inspector.get_table_names():
        return

    op.create_table(
        "enquiry_activities",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("enquiry_type", sa.String(length=32), nullable=False),
        sa.Column("enquiry_id", sa.Integer(), nullable=False),
        sa.Column("action", sa.String(length=32), nullable=False),
        sa.Column("actor_user_id", sa.Integer(), nullable=True),
        sa.Column("actor_name", sa.String(length=255), nullable=False),
        sa.Column("follow_up_text", sa.Text(), nullable=True),
        sa.Column("status_snapshot", sa.String(length=64), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["actor_user_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_enquiry_activities_enquiry",
        "enquiry_activities",
        ["enquiry_type", "enquiry_id"],
    )
    op.create_index(
        "ix_enquiry_activities_actor_user_id",
        "enquiry_activities",
        ["actor_user_id"],
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "enquiry_activities" not in inspector.get_table_names():
        return
    op.drop_index("ix_enquiry_activities_actor_user_id", table_name="enquiry_activities")
    op.drop_index("ix_enquiry_activities_enquiry", table_name="enquiry_activities")
    op.drop_table("enquiry_activities")

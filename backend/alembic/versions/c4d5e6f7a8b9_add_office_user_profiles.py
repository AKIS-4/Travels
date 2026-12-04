"""add office user profiles

Revision ID: c4d5e6f7a8b9
Revises: b3c4d5e6f7a8
Create Date: 2026-12-03 12:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c4d5e6f7a8b9"
down_revision: Union[str, None] = "b3c4d5e6f7a8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "office_user_profiles",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_name", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=32), nullable=False),
        sa.Column("billing_location", sa.String(length=128), nullable=False),
        sa.Column("mobile", sa.String(length=64), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("connected_account", sa.String(length=255), nullable=False),
        sa.Column("access", sa.JSON(), nullable=False),
        sa.Column("has_password", sa.Boolean(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=True),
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
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_office_user_profiles_user_name", "office_user_profiles", ["user_name"]
    )
    op.create_index("ix_office_user_profiles_role", "office_user_profiles", ["role"])
    op.create_index(
        "ix_office_user_profiles_user_id", "office_user_profiles", ["user_id"]
    )


def downgrade() -> None:
    op.drop_index("ix_office_user_profiles_user_id", table_name="office_user_profiles")
    op.drop_index("ix_office_user_profiles_role", table_name="office_user_profiles")
    op.drop_index("ix_office_user_profiles_user_name", table_name="office_user_profiles")
    op.drop_table("office_user_profiles")

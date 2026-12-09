"""Allow Google auth users (nullable password_hash + provider fields).

Revision ID: u8v9w0x1y2z3
Revises: t7u8v9w0x1y2
Create Date: 2026-12-09 11:40:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "u8v9w0x1y2z3"
down_revision: Union[str, None] = "t7u8v9w0x1y2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "users" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("users")}
    if "password_hash" in cols:
        op.alter_column(
            "users",
            "password_hash",
            existing_type=sa.String(length=255),
            nullable=True,
        )
    if "auth_provider" not in cols:
        op.add_column(
            "users",
            sa.Column(
                "auth_provider",
                sa.String(length=32),
                nullable=False,
                server_default="password",
            ),
        )
        op.alter_column("users", "auth_provider", server_default=None)
    if "google_sub" not in cols:
        op.add_column(
            "users",
            sa.Column("google_sub", sa.String(length=255), nullable=True),
        )
        op.create_index("ix_users_google_sub", "users", ["google_sub"], unique=True)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "users" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("users")}
    indexes = {ix["name"] for ix in inspector.get_indexes("users")}
    if "ix_users_google_sub" in indexes:
        op.drop_index("ix_users_google_sub", table_name="users")
    if "google_sub" in cols:
        op.drop_column("users", "google_sub")
    if "auth_provider" in cols:
        op.drop_column("users", "auth_provider")
    if "password_hash" in cols:
        op.execute(
            sa.text(
                "UPDATE users SET password_hash = '' WHERE password_hash IS NULL"
            )
        )
        op.alter_column(
            "users",
            "password_hash",
            existing_type=sa.String(length=255),
            nullable=False,
        )

"""Drop leftover users.role. Backoffice access lives on employees.

Revision ID: k8g9h0i1j2k3
Revises: j7f8a9b0c1d2
Create Date: 2026-12-08 15:40:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "k8g9h0i1j2k3"
down_revision: Union[str, None] = "j7f8a9b0c1d2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {col["name"] for col in inspector.get_columns("users")}
    indexes = {idx["name"] for idx in inspector.get_indexes("users")}
    if "ix_users_role" in indexes:
        op.drop_index("ix_users_role", table_name="users")
    if "role" in cols:
        op.drop_column("users", "role")


def downgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "role",
            sa.String(length=32),
            nullable=False,
            server_default="customer",
        ),
    )
    op.create_index("ix_users_role", "users", ["role"], unique=False)

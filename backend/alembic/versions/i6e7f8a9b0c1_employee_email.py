"""Add email on employees for backoffice login matching.

Revision ID: i6e7f8a9b0c1
Revises: h5d6e7f8a9b0
Create Date: 2026-12-08 15:10:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "i6e7f8a9b0c1"
down_revision: Union[str, None] = "h5d6e7f8a9b0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "email" not in cols:
        op.add_column(
            "employees",
            sa.Column("email", sa.String(length=255), nullable=False, server_default=""),
        )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "email" in cols:
        op.drop_column("employees", "email")

"""Drop the unused education column from employees.

Revision ID: f3b4c5d6e7f8
Revises: e2a3b4c5d6e7
Create Date: 2026-12-08 13:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f3b4c5d6e7f8"
down_revision: Union[str, None] = "e2a3b4c5d6e7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "education" in cols:
        op.drop_column("employees", "education")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "education" not in cols:
        op.add_column(
            "employees",
            sa.Column("education", sa.String(length=255), nullable=False, server_default=""),
        )

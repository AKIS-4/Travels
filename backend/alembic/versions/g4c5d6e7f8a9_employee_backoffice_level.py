"""Replace office user profiles with an employee backoffice level.

Revision ID: g4c5d6e7f8a9
Revises: f3b4c5d6e7f8
Create Date: 2026-12-08 14:50:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "g4c5d6e7f8a9"
down_revision: Union[str, None] = "f3b4c5d6e7f8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" in inspector.get_table_names():
        cols = {c["name"] for c in inspector.get_columns("employees")}
        if "backoffice_level" not in cols:
            op.add_column(
                "employees",
                sa.Column("backoffice_level", sa.String(length=32), nullable=True),
            )
            op.create_check_constraint(
                "ck_employees_backoffice_level",
                "employees",
                "backoffice_level IS NULL OR backoffice_level IN ('master', 'executive')",
            )
    if "office_user_profiles" in inspector.get_table_names():
        op.drop_table("office_user_profiles")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" in inspector.get_table_names():
        cols = {c["name"] for c in inspector.get_columns("employees")}
        if "backoffice_level" in cols:
            op.drop_constraint(
                "ck_employees_backoffice_level", "employees", type_="check"
            )
            op.drop_column("employees", "backoffice_level")

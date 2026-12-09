"""Allow owner level on employees and link a login user.

Revision ID: h5d6e7f8a9b0
Revises: g4c5d6e7f8a9
Create Date: 2026-12-08 15:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "h5d6e7f8a9b0"
down_revision: Union[str, None] = "g4c5d6e7f8a9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    op.execute(
        sa.text(
            "UPDATE employees SET backoffice_level = 'master' "
            "WHERE backoffice_level = 'executive'"
        )
    )
    op.drop_constraint("ck_employees_backoffice_level", "employees", type_="check")
    op.create_check_constraint(
        "ck_employees_backoffice_level",
        "employees",
        "backoffice_level IS NULL OR backoffice_level IN ('master', 'owner')",
    )
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "user_id" not in cols:
        op.add_column("employees", sa.Column("user_id", sa.Integer(), nullable=True))
        op.create_foreign_key(
            "fk_employees_user_id",
            "employees",
            "users",
            ["user_id"],
            ["id"],
            ondelete="SET NULL",
        )
        op.create_index("ix_employees_user_id", "employees", ["user_id"], unique=True)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "employees" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("employees")}
    if "user_id" in cols:
        op.drop_index("ix_employees_user_id", table_name="employees")
        op.drop_constraint("fk_employees_user_id", "employees", type_="foreignkey")
        op.drop_column("employees", "user_id")
    op.drop_constraint("ck_employees_backoffice_level", "employees", type_="check")
    op.create_check_constraint(
        "ck_employees_backoffice_level",
        "employees",
        "backoffice_level IS NULL OR backoffice_level IN ('master', 'executive')",
    )

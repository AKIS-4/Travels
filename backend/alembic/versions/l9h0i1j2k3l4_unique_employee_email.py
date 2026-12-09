"""Unique non-empty employee emails.

Revision ID: l9h0i1j2k3l4
Revises: k8g9h0i1j2k3
Create Date: 2026-12-08 15:50:00.000000
"""

from typing import Sequence, Union

from alembic import op

revision: str = "l9h0i1j2k3l4"
down_revision: Union[str, None] = "k8g9h0i1j2k3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "UPDATE employees SET email = lower(btrim(email)) WHERE email IS NOT NULL"
    )
    op.execute(
        "UPDATE employees SET backoffice_level = NULL WHERE role <> 'STAFF'"
    )
    op.execute(
        """
        CREATE UNIQUE INDEX IF NOT EXISTS uq_employees_email_nonempty
        ON employees (email)
        WHERE email <> ''
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS uq_employees_email_nonempty")

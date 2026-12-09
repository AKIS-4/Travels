"""Give each existing owner login an employee row with owner access.

Revision ID: j7f8a9b0c1d2
Revises: i6e7f8a9b0c1
Create Date: 2026-12-08 15:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "j7f8a9b0c1d2"
down_revision: Union[str, None] = "i6e7f8a9b0c1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        sa.text(
            """
            INSERT INTO employees (
                name, role, mobile, email, address, employer,
                license_number, batch_no, aadhar_no,
                backoffice_level, user_id
            )
            SELECT
                u.name, 'STAFF', '', u.email, '', '',
                '', '', '',
                'owner', u.id
            FROM users AS u
            WHERE u.role = 'owner'
              AND NOT EXISTS (
                  SELECT 1 FROM employees AS e
                  WHERE e.user_id = u.id
                     OR lower(e.email) = lower(u.email)
              )
            """
        )
    )


def downgrade() -> None:
    op.execute(
        sa.text(
            """
            DELETE FROM employees
            WHERE backoffice_level = 'owner'
              AND user_id IN (SELECT id FROM users WHERE role = 'owner')
            """
        )
    )

"""add_hire_staff_notes

Revision ID: b1c2d3e4f5a6
Revises: 97fb1e89e9e0
Create Date: 2026-12-01 15:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "b1c2d3e4f5a6"
down_revision: Union[str, None] = "97fb1e89e9e0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "hire_requests",
        sa.Column("staff_notes", sa.Text(), nullable=False, server_default=""),
    )


def downgrade() -> None:
    op.drop_column("hire_requests", "staff_notes")

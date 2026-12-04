"""add status to finance_vouchers

Revision ID: j1d2e3f4a5b6
Revises: i0c1d2e3f4a5
Create Date: 2026-12-03 17:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "j1d2e3f4a5b6"
down_revision: Union[str, None] = "i0c1d2e3f4a5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "finance_vouchers",
        sa.Column(
            "status",
            sa.String(length=64),
            nullable=False,
            server_default="Posted",
        ),
    )
    op.create_index("ix_finance_vouchers_status", "finance_vouchers", ["status"])
    op.alter_column("finance_vouchers", "status", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_finance_vouchers_status", table_name="finance_vouchers")
    op.drop_column("finance_vouchers", "status")

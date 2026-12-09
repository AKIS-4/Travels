"""Drop import_export_requests. Cargo is no longer a product.

Revision ID: m0i1j2k3l4m5
Revises: l9h0i1j2k3l4
Create Date: 2026-12-08 16:20:00.000000
"""

from typing import Sequence, Union

from alembic import op

revision: str = "m0i1j2k3l4m5"
down_revision: Union[str, None] = "l9h0i1j2k3l4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "DELETE FROM enquiry_activities WHERE enquiry_type = 'import_export'"
    )
    op.execute("DROP TABLE IF EXISTS import_export_requests CASCADE")


def downgrade() -> None:
    pass

"""tour_request_enquiry_fields

Revision ID: d3e4f5a6b7c8
Revises: c2d3e4f5a6b7
Create Date: 2026-12-01 15:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "d3e4f5a6b7c8"
down_revision: Union[str, None] = "c2d3e4f5a6b7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "tour_requests",
        sa.Column("departure_city", sa.String(length=255), nullable=False, server_default=""),
    )
    op.add_column("tour_requests", sa.Column("return_date", sa.Date(), nullable=True))
    op.add_column(
        "tour_requests",
        sa.Column("trip_type", sa.String(length=64), nullable=False, server_default="Leisure"),
    )


def downgrade() -> None:
    op.drop_column("tour_requests", "trip_type")
    op.drop_column("tour_requests", "return_date")
    op.drop_column("tour_requests", "departure_city")

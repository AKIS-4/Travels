"""extend office_bookings with detail and closing fields

Revision ID: h9b0c1d2e3f4
Revises: g8a9b0c1d2e3
Create Date: 2026-12-03 15:35:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "h9b0c1d2e3f4"
down_revision: Union[str, None] = "g8a9b0c1d2e3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_COLS: list[tuple[str, sa.types.TypeEngine]] = [
    ("duty_date", sa.String(32)),
    ("closing_date", sa.String(32)),
    ("reporting_time", sa.String(16)),
    ("start_time", sa.String(16)),
    ("booker", sa.String(255)),
    ("reference", sa.String(255)),
    ("drop_address", sa.String(512)),
    ("guest_email", sa.String(255)),
    ("remarks", sa.String(512)),
    ("max_km", sa.String(64)),
    ("max_hr", sa.String(64)),
    ("amount", sa.String(64)),
    ("debit_credit_to", sa.String(255)),
    ("payment_mode", sa.String(128)),
    ("garage_start_kms", sa.String(64)),
    ("start_kms", sa.String(64)),
    ("close_kms", sa.String(64)),
    ("garage_close_kms", sa.String(64)),
    ("garage_start_hrs", sa.String(16)),
    ("rep_hrs", sa.String(16)),
    ("close_hrs", sa.String(16)),
    ("garage_close_hrs", sa.String(16)),
    ("close_duty_date", sa.String(32)),
    ("toll", sa.String(64)),
    ("parking", sa.String(64)),
]


def upgrade() -> None:
    for name, col_type in _COLS:
        server_default = "" if "String(16)" in str(col_type) or "String(32)" in str(col_type) or "String(128)" in str(col_type) or "String(255)" in str(col_type) or "String(512)" in str(col_type) else "0"
        if name in {
            "max_km",
            "max_hr",
            "amount",
            "garage_start_kms",
            "start_kms",
            "close_kms",
            "garage_close_kms",
            "toll",
            "parking",
        }:
            server_default = "0"
        else:
            server_default = ""
        op.add_column(
            "office_bookings",
            sa.Column(name, col_type, nullable=False, server_default=server_default),
        )
    # Drop server defaults after backfill
    for name, _ in _COLS:
        op.alter_column("office_bookings", name, server_default=None)


def downgrade() -> None:
    for name, _ in reversed(_COLS):
        op.drop_column("office_bookings", name)

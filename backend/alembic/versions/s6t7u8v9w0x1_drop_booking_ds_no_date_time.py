"""Drop redundant office_bookings ds_no and date_time; unique booking_no.

Revision ID: s6t7u8v9w0x1
Revises: r5s6t7u8v9w0
Create Date: 2026-12-09 00:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "s6t7u8v9w0x1"
down_revision: Union[str, None] = "r5s6t7u8v9w0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _next_booking_no(used: set[str]) -> str:
    best = 0
    for value in used:
        text = value.strip().upper()
        if not text.startswith("BK"):
            continue
        tail = text[2:].lstrip("-")
        if tail.isdigit():
            best = max(best, int(tail))
    while True:
        best += 1
        candidate = f"BK-{best:04d}"
        if candidate not in used:
            return candidate


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "office_bookings" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("office_bookings")}
    if "booking_no" not in cols:
        return

    rows = bind.execute(
        sa.text("SELECT id, booking_no FROM office_bookings ORDER BY id")
    ).fetchall()
    used: set[str] = set()
    for _id, booking_no in rows:
        text = (booking_no or "").strip()
        if text:
            used.add(text)

    seen: set[str] = set()
    for _id, booking_no in rows:
        text = (booking_no or "").strip()
        if not text or text in seen:
            next_no = _next_booking_no(used)
            bind.execute(
                sa.text(
                    "UPDATE office_bookings SET booking_no = :no WHERE id = :id"
                ),
                {"no": next_no, "id": _id},
            )
            used.add(next_no)
            seen.add(next_no)
        else:
            seen.add(text)

    indexes = {ix["name"] for ix in inspector.get_indexes("office_bookings")}
    if "ix_office_bookings_ds_no" in indexes:
        op.drop_index("ix_office_bookings_ds_no", table_name="office_bookings")
    if "ds_no" in cols:
        op.drop_column("office_bookings", "ds_no")
    if "date_time" in cols:
        op.drop_column("office_bookings", "date_time")

    indexes = {
        ix["name"] for ix in sa.inspect(bind).get_indexes("office_bookings")
    }
    if "ix_office_bookings_booking_no" in indexes:
        op.drop_index("ix_office_bookings_booking_no", table_name="office_bookings")
    op.create_index(
        "ix_office_bookings_booking_no",
        "office_bookings",
        ["booking_no"],
        unique=True,
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "office_bookings" not in inspector.get_table_names():
        return
    indexes = {ix["name"] for ix in inspector.get_indexes("office_bookings")}
    if "ix_office_bookings_booking_no" in indexes:
        op.drop_index("ix_office_bookings_booking_no", table_name="office_bookings")
    op.create_index(
        "ix_office_bookings_booking_no", "office_bookings", ["booking_no"]
    )
    cols = {c["name"] for c in inspector.get_columns("office_bookings")}
    if "ds_no" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column(
                "ds_no",
                sa.String(length=64),
                nullable=False,
                server_default="",
            ),
        )
        op.alter_column("office_bookings", "ds_no", server_default=None)
        op.create_index("ix_office_bookings_ds_no", "office_bookings", ["ds_no"])
    if "date_time" not in cols:
        op.add_column(
            "office_bookings",
            sa.Column(
                "date_time",
                sa.String(length=64),
                nullable=False,
                server_default="",
            ),
        )
        op.alter_column("office_bookings", "date_time", server_default=None)

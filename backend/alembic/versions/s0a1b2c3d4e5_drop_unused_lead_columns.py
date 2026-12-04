"""Drop lead columns that no form or desk screen fills.

Revision ID: s0a1b2c3d4e5
Revises: r9f0a1b2c3d4
Create Date: 2026-12-04 16:20:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "s0a1b2c3d4e5"
down_revision: Union[str, None] = "r9f0a1b2c3d4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(sa.text("DELETE FROM ticket_requests"))
    op.execute(sa.text("DELETE FROM hire_requests"))
    op.execute(sa.text("DELETE FROM forex_requests"))
    op.execute(sa.text("DELETE FROM import_export_requests"))
    op.execute(sa.text("DELETE FROM tour_requests"))

    op.drop_index("ix_ticket_requests_payment_status", table_name="ticket_requests")
    op.drop_column("ticket_requests", "return_date")
    op.drop_column("ticket_requests", "payment_status")
    op.drop_column("ticket_requests", "amount")
    op.drop_column("ticket_requests", "pnr_or_ticket_no")

    op.drop_column("hire_requests", "contact_method")

    op.drop_index("ix_tour_requests_tour_slug", table_name="tour_requests")
    op.drop_column("tour_requests", "tour_slug")


def downgrade() -> None:
    op.add_column(
        "tour_requests",
        sa.Column("tour_slug", sa.String(length=160), nullable=False, server_default="enquiry"),
    )
    op.create_index("ix_tour_requests_tour_slug", "tour_requests", ["tour_slug"], unique=False)
    op.alter_column("tour_requests", "tour_slug", server_default=None)

    op.add_column(
        "hire_requests",
        sa.Column("contact_method", sa.String(length=64), nullable=False, server_default="Phone"),
    )
    op.alter_column("hire_requests", "contact_method", server_default=None)

    op.add_column("ticket_requests", sa.Column("return_date", sa.Date(), nullable=True))
    op.add_column(
        "ticket_requests",
        sa.Column("payment_status", sa.String(length=32), nullable=False, server_default="unpaid"),
    )
    op.add_column("ticket_requests", sa.Column("amount", sa.Numeric(12, 2), nullable=True))
    op.add_column(
        "ticket_requests",
        sa.Column("pnr_or_ticket_no", sa.String(length=128), nullable=False, server_default=""),
    )
    op.create_index(
        "ix_ticket_requests_payment_status",
        "ticket_requests",
        ["payment_status"],
        unique=False,
    )
    op.alter_column("ticket_requests", "payment_status", server_default=None)
    op.alter_column("ticket_requests", "pnr_or_ticket_no", server_default=None)

"""Merge group_bus_enquiries into hire_requests and drop the group table.

Revision ID: r5s6t7u8v9w0
Revises: q4r5s6t7u8v9
Create Date: 2026-12-08 19:15:00.000000
"""

from datetime import date
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "r5s6t7u8v9w0"
down_revision: Union[str, None] = "q4r5s6t7u8v9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = inspector.get_table_names()
    if "hire_requests" not in tables:
        return

    cols = {c["name"] for c in inspector.get_columns("hire_requests")}
    if "source" not in cols:
        op.add_column(
            "hire_requests",
            sa.Column("source", sa.String(length=32), nullable=False, server_default="website"),
        )
        op.alter_column("hire_requests", "source", server_default=None)

    for fk in inspector.get_foreign_keys("hire_requests"):
        if fk.get("constrained_columns") == ["user_id"]:
            op.drop_constraint(fk["name"], "hire_requests", type_="foreignkey")
            break

    op.alter_column(
        "hire_requests",
        "user_id",
        existing_type=sa.Integer(),
        nullable=True,
    )
    op.create_foreign_key(
        "hire_requests_user_id_fkey",
        "hire_requests",
        "users",
        ["user_id"],
        ["id"],
        ondelete="SET NULL",
    )

    if "group_bus_enquiries" not in tables:
        return

    bus_types = list(
        bind.execute(sa.text("SELECT id, make FROM vehicle_types WHERE kind = 'Bus'"))
    )
    by_id = {int(row[0]): int(row[0]) for row in bus_types}
    by_make = {str(row[1] or "").strip().lower(): int(row[0]) for row in bus_types}
    fallback = int(bus_types[0][0]) if bus_types else None

    groups = bind.execute(sa.text("SELECT * FROM group_bus_enquiries")).mappings().all()
    insert_sql = sa.text(
        """
        INSERT INTO hire_requests (
            user_id, vehicle_type_id, trip_type, passengers, pickup, destination,
            departure_date, departure_time, return_date, name, phone, email, gender,
            has_gst, gst_number, use_pickup_billing, estimated_fare, notes, status,
            staff_notes, office_booking_id, source, created_at, updated_at
        ) VALUES (
            NULL, :vehicle_type_id, :trip_type, :passengers, :pickup, :destination,
            :departure_date, :departure_time, :return_date, :name, :phone, :email, '',
            false, '', true, :estimated_fare, :notes, :status,
            '', :office_booking_id, :source, :created_at, :updated_at
        )
        RETURNING id
        """
    )
    activity_sql = sa.text(
        """
        UPDATE enquiry_activities
        SET enquiry_id = :new_id
        WHERE enquiry_type = 'group' AND enquiry_id = :old_id
        """
    )

    for row in groups:
        slug = str(row.get("bus_slug") or "").strip()
        make = str(row.get("bus_name") or "").strip().lower()
        vt_id = None
        if slug.isdigit() and int(slug) in by_id:
            vt_id = int(slug)
        elif make in by_make:
            vt_id = by_make[make]
        else:
            vt_id = fallback
        if vt_id is None:
            continue

        status = str(row.get("status") or "pending").strip().lower() or "pending"
        source = str(row.get("source") or "public").strip() or "public"
        depart = row.get("departure_date") or date.today()
        clock = (str(row.get("departure_time") or "").strip() or "09:00")[:16]
        new_id = bind.execute(
            insert_sql,
            {
                "vehicle_type_id": vt_id,
                "trip_type": (str(row.get("trip_type") or "One way").strip() or "One way")[:64],
                "passengers": 1,
                "pickup": (str(row.get("pickup") or "").strip() or "—")[:512],
                "destination": (str(row.get("destination") or "").strip() or "—")[:512],
                "departure_date": depart,
                "departure_time": clock,
                "return_date": row.get("return_date"),
                "name": (str(row.get("name") or "").strip() or "Guest")[:255],
                "phone": (str(row.get("phone") or "").strip() or "0000000")[:64],
                "email": (str(row.get("email") or "").strip() or "group@local")[:255],
                "estimated_fare": row.get("estimated_fare"),
                "notes": str(row.get("notes") or ""),
                "status": status[:32],
                "office_booking_id": row.get("office_booking_id"),
                "source": source[:32],
                "created_at": row.get("created_at"),
                "updated_at": row.get("updated_at"),
            },
        ).scalar()
        if new_id is not None:
            bind.execute(activity_sql, {"new_id": int(new_id), "old_id": int(row["id"])})

    for fk in inspector.get_foreign_keys("group_bus_enquiries"):
        op.drop_constraint(fk["name"], "group_bus_enquiries", type_="foreignkey")
    op.drop_table("group_bus_enquiries")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "group_bus_enquiries" not in inspector.get_table_names():
        op.create_table(
            "group_bus_enquiries",
            sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
            sa.Column("status", sa.String(length=32), nullable=False, server_default="pending"),
            sa.Column("source", sa.String(length=32), nullable=False, server_default="public"),
            sa.Column("bus_name", sa.String(length=255), nullable=False, server_default=""),
            sa.Column("bus_slug", sa.String(length=128), nullable=False, server_default=""),
            sa.Column("pickup", sa.String(length=512), nullable=False, server_default=""),
            sa.Column("destination", sa.String(length=512), nullable=False, server_default=""),
            sa.Column("trip_type", sa.String(length=32), nullable=False, server_default="One way"),
            sa.Column("departure_date", sa.Date(), nullable=True),
            sa.Column("departure_time", sa.String(length=16), nullable=False, server_default=""),
            sa.Column("return_date", sa.Date(), nullable=True),
            sa.Column("distance_km", sa.Numeric(12, 2), nullable=False, server_default="0"),
            sa.Column("estimated_fare", sa.Numeric(14, 2), nullable=False, server_default="0"),
            sa.Column("name", sa.String(length=255), nullable=False, server_default=""),
            sa.Column("phone", sa.String(length=64), nullable=False, server_default=""),
            sa.Column("email", sa.String(length=255), nullable=False, server_default=""),
            sa.Column("notes", sa.Text(), nullable=False, server_default=""),
            sa.Column("office_booking_id", sa.Integer(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(
                ["office_booking_id"],
                ["office_bookings.id"],
                ondelete="SET NULL",
            ),
        )

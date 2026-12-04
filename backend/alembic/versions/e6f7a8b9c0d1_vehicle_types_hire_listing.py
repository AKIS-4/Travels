"""add hire listing fields to vehicle_types + seed fleet

Revision ID: e6f7a8b9c0d1
Revises: d5e6f7a8b9c0
Create Date: 2026-12-03 12:15:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "e6f7a8b9c0d1"
down_revision: Union[str, None] = "d5e6f7a8b9c0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SEED = [
    {
        "make": "Sedan",
        "ac": "A/C",
        "mileage": "14",
        "seating_capacity": "4",
        "slug": "sedan",
        "category": "Car",
        "variant": "Sedan",
        "tagline": "Comfortable city and airport transfers for small groups.",
        "luggage": "2–3 bags",
        "transmission": "Automatic / Manual",
        "starting_from": 1800,
        "per_km_rate": 14,
        "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "White sedan parked outdoors",
        "highlights_json": '["Airport ready","Chauffeur included","AC cabin"]',
        "included_json": '["Professional chauffeur","Fuel for the quoted package","Door-to-door pickup & drop","Basic waiting as per package","Clean AC vehicle"]',
        "extras_json": '[{"label":"Night charges","value":"₹300 / night (10 PM – 6 AM)"},{"label":"Waiting charges","value":"After 45 mins · ₹100 / 30 mins"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Airport transfers","Local city rides","1–3 passengers"]',
        "list_on_hire": True,
        "sort_order": 10,
    },
    {
        "make": "SUV / MUV",
        "ac": "A/C",
        "mileage": "12",
        "seating_capacity": "6",
        "slug": "suv-muv",
        "category": "Car",
        "variant": "SUV / MUV",
        "tagline": "Spacious family and corporate travel with extra luggage room.",
        "luggage": "4–5 bags",
        "transmission": "Automatic / Manual",
        "starting_from": 2800,
        "per_km_rate": 18,
        "image_url": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "Silver SUV on the road",
        "highlights_json": '["Family friendly","Extra boot space","Outstation capable"]',
        "included_json": '["Professional chauffeur","Fuel for the quoted package","Door-to-door pickup & drop","AC cabin","Suitable for local & outstation"]',
        "extras_json": '[{"label":"Night charges","value":"₹300 / night (10 PM – 6 AM)"},{"label":"Waiting charges","value":"After 45 mins · ₹100 / 30 mins"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Family trips","Corporate local use","Light outstation"]',
        "list_on_hire": True,
        "sort_order": 20,
    },
    {
        "make": "Innova Crysta",
        "ac": "A/C",
        "mileage": "10",
        "seating_capacity": "7",
        "slug": "innova-crysta",
        "category": "Car",
        "variant": "Premium SUV",
        "tagline": "Premium MUV for executives, families and longer journeys.",
        "luggage": "4–6 bags",
        "transmission": "Automatic / Manual",
        "starting_from": 3500,
        "per_km_rate": 20,
        "image_url": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "Premium MUV vehicle",
        "highlights_json": '["Most booked","Premium cabin","Ideal outstation"]',
        "included_json": '["Professional chauffeur","Fuel for the quoted package","Door-to-door pickup & drop","Premium AC cabin","Outstation-ready packaging"]',
        "extras_json": '[{"label":"Night charges","value":"₹300 / night (10 PM – 6 AM)"},{"label":"Waiting charges","value":"After 45 mins · ₹100 / 30 mins"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Outstation","Corporate travel","Airport with luggage"]',
        "list_on_hire": True,
        "sort_order": 30,
    },
    {
        "make": "Mini Bus",
        "ac": "A/C",
        "mileage": "6",
        "seating_capacity": "20",
        "slug": "mini-bus",
        "category": "Bus",
        "variant": "Mini Bus · 8–20 seats",
        "tagline": "Compact coach for teams, weddings and medium group trips.",
        "luggage": "Under-seat + boot",
        "transmission": "Manual",
        "starting_from": 6500,
        "per_km_rate": 32,
        "image_url": "https://images.unsplash.com/photo-1544620341-1adc2ba225b3?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "Mini bus on highway",
        "highlights_json": '["Group travel","AC coach","Event ready"]',
        "included_json": '["Experienced coach driver","Fuel for the quoted package","AC seating","Pickup & drop coordination","Suitable for local & outstation groups"]',
        "extras_json": '[{"label":"Night charges","value":"As per coach rate card"},{"label":"Waiting charges","value":"After free waiting · billed in slabs"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Office outings","Weddings","8–20 guests"]',
        "list_on_hire": True,
        "sort_order": 40,
    },
    {
        "make": "Coach · 21–35 seats",
        "ac": "A/C",
        "mileage": "5",
        "seating_capacity": "35",
        "slug": "coach-35",
        "category": "Bus",
        "variant": "Coach · 21–35 seats",
        "tagline": "Mid-size coach for tours, pilgrimages and corporate movements.",
        "luggage": "Dedicated luggage bay",
        "transmission": "Manual",
        "starting_from": 9500,
        "per_km_rate": 42,
        "image_url": "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "Tour coach bus",
        "highlights_json": '["Tour groups","Luggage bay","Long distance"]',
        "included_json": '["Experienced coach driver","Fuel for the quoted package","AC coach seating","Luggage bay access","Route coordination support"]',
        "extras_json": '[{"label":"Night charges","value":"As per coach rate card"},{"label":"Waiting charges","value":"After free waiting · billed in slabs"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Temple tours","School / college trips","21–35 guests"]',
        "list_on_hire": True,
        "sort_order": 50,
    },
    {
        "make": "Large Coach · 36–50 seats",
        "ac": "A/C",
        "mileage": "4",
        "seating_capacity": "50",
        "slug": "large-coach",
        "category": "Bus",
        "variant": "Large Coach · 36–50 seats",
        "tagline": "Full-size coach for large groups and multi-day movements.",
        "luggage": "Large luggage bay",
        "transmission": "Manual",
        "starting_from": 14000,
        "per_km_rate": 55,
        "image_url": "https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?auto=format&fit=crop&w=1400&q=80",
        "image_alt": "Large passenger coach",
        "highlights_json": '["Max capacity","Multi-day ready","Fleet flagship"]',
        "included_json": '["Experienced coach driver","Fuel for the quoted package","Full AC coach","Large luggage bay","Group boarding coordination"]',
        "extras_json": '[{"label":"Night charges","value":"As per coach rate card"},{"label":"Waiting charges","value":"After free waiting · billed in slabs"},{"label":"Extra km","value":"As per vehicle rate card"},{"label":"Toll / parking / state tax","value":"Quoted in fare or as actuals"}]',
        "best_for_json": '["Large events","Intercity groups","36–50 guests"]',
        "list_on_hire": True,
        "sort_order": 60,
    },
]


def upgrade() -> None:
    op.add_column("vehicle_types", sa.Column("slug", sa.String(length=128), nullable=True))
    op.add_column(
        "vehicle_types",
        sa.Column("category", sa.String(length=32), nullable=False, server_default="Car"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("variant", sa.String(length=128), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("tagline", sa.String(length=512), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("luggage", sa.String(length=128), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("transmission", sa.String(length=64), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("starting_from", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("per_km_rate", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("image_url", sa.String(length=1024), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("image_alt", sa.String(length=255), nullable=False, server_default=""),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("highlights_json", sa.Text(), nullable=False, server_default="[]"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("included_json", sa.Text(), nullable=False, server_default="[]"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("extras_json", sa.Text(), nullable=False, server_default="[]"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("best_for_json", sa.Text(), nullable=False, server_default="[]"),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("list_on_hire", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "vehicle_types",
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
    )
    op.create_index("ix_vehicle_types_slug", "vehicle_types", ["slug"], unique=True)
    op.create_index("ix_vehicle_types_list_on_hire", "vehicle_types", ["list_on_hire"])

    vehicle_types = sa.table(
        "vehicle_types",
        sa.column("make", sa.String),
        sa.column("ac", sa.String),
        sa.column("mileage", sa.String),
        sa.column("seating_capacity", sa.String),
        sa.column("slug", sa.String),
        sa.column("category", sa.String),
        sa.column("variant", sa.String),
        sa.column("tagline", sa.String),
        sa.column("luggage", sa.String),
        sa.column("transmission", sa.String),
        sa.column("starting_from", sa.Integer),
        sa.column("per_km_rate", sa.Integer),
        sa.column("image_url", sa.String),
        sa.column("image_alt", sa.String),
        sa.column("highlights_json", sa.Text),
        sa.column("included_json", sa.Text),
        sa.column("extras_json", sa.Text),
        sa.column("best_for_json", sa.Text),
        sa.column("list_on_hire", sa.Boolean),
        sa.column("sort_order", sa.Integer),
    )
    op.bulk_insert(vehicle_types, SEED)


def downgrade() -> None:
    conn = op.get_bind()
    slugs = [row["slug"] for row in SEED]
    conn.execute(
        sa.text("DELETE FROM vehicle_types WHERE slug = ANY(:slugs)"),
        {"slugs": slugs},
    )
    op.drop_index("ix_vehicle_types_list_on_hire", table_name="vehicle_types")
    op.drop_index("ix_vehicle_types_slug", table_name="vehicle_types")
    for col in (
        "sort_order",
        "list_on_hire",
        "best_for_json",
        "extras_json",
        "included_json",
        "highlights_json",
        "image_alt",
        "image_url",
        "per_km_rate",
        "starting_from",
        "transmission",
        "luggage",
        "tagline",
        "variant",
        "category",
        "slug",
    ):
        op.drop_column("vehicle_types", col)

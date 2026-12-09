"""Seed cab vehicle types for public /hire testing.

Veena World is form-only (`tour_requests`). There is no tours catalog table.

Usage (from backend/ with venv active):
  python -m scripts.seed
"""

from __future__ import annotations

from sqlalchemy import text

from app.core.config import get_settings
from app.db.session import engine


CAB_TYPES = [
    ("Swift Dzire", "Car", True, "Petrol", 4),
    ("Hyundai Aura", "Car", True, "CNG", 4),
    ("Maruti Ertiga", "SUV", True, "Petrol", 6),
    ("Toyota Innova Crysta", "SUV", True, "Diesel", 7),
    ("Kia Carens", "SUV", True, "Petrol", 6),
]


def main() -> None:
    settings = get_settings()
    with engine.begin() as conn:
        conn.execute(text("UPDATE vehicle_types SET kind = 'Van' WHERE kind = 'Tempo'"))
        existing = {
            row[0].lower()
            for row in conn.execute(text("SELECT lower(make) FROM vehicle_types"))
        }
        for make, kind, ac, fuel, seats in CAB_TYPES:
            if make.lower() in existing:
                conn.execute(
                    text(
                        """
                        UPDATE vehicle_types
                        SET kind = :kind, ac = :ac, fuel = :fuel,
                            seating_capacity = :seats
                        WHERE lower(make) = lower(:make)
                        """
                    ),
                    {
                        "make": make,
                        "kind": kind,
                        "ac": ac,
                        "fuel": fuel,
                        "seats": seats,
                    },
                )
                print(f"updated {make}")
                continue
            conn.execute(
                text(
                    """
                    INSERT INTO vehicle_types (make, kind, ac, fuel, seating_capacity)
                    VALUES (:make, :kind, :ac, :fuel, :seats)
                    """
                ),
                {
                    "make": make,
                    "kind": kind,
                    "ac": ac,
                    "fuel": fuel,
                    "seats": seats,
                },
            )
            print(f"inserted {make}")
        print("Cab types ready. Database:", settings.database_url.split("@")[-1])


if __name__ == "__main__":
    main()

"""Serialize vehicle_types rows for office CRUD and public /hire fleet."""

from __future__ import annotations

import re

from app.models.office_masters import VehicleType
from app.schemas.office_masters import HireFleetVehicleOut, VehicleTypeIn, VehicleTypeOut


def slugify(value: str) -> str:
    text = value.strip().lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")[:128]


def apply_vehicle_type_input(row: VehicleType, payload: VehicleTypeIn) -> None:
    row.make = payload.make.strip()
    kind = (payload.kind or "Car").strip()
    row.kind = kind if kind in {"Car", "SUV", "Van", "Bus", "Tempo"} else "Car"
    row.ac = bool(payload.ac)
    fuel = (payload.fuel or "Diesel").strip()
    row.fuel = fuel if fuel in {"Petrol", "Diesel", "CNG", "Electric"} else "Diesel"
    row.mileage = payload.mileage or 0
    row.seating_capacity = int(payload.seatingCapacity or 0)
    slug = (payload.slug or "").strip() or slugify(row.make)
    row.slug = slug or None
    row.list_on_hire = bool(payload.listOnHire)


def vehicle_type_out(row: VehicleType) -> VehicleTypeOut:
    return VehicleTypeOut.model_validate(
        {
            "id": row.id,
            "make": row.make,
            "kind": row.kind or "Car",
            "ac": bool(row.ac),
            "fuel": row.fuel or "Diesel",
            "mileage": float(row.mileage or 0),
            "seatingCapacity": int(row.seating_capacity or 0),
            "slug": row.slug,
            "listOnHire": bool(row.list_on_hire),
        }
    )


def hire_fleet_out(row: VehicleType) -> HireFleetVehicleOut:
    kind = row.kind or "Car"
    return HireFleetVehicleOut(
        id=row.id,
        slug=row.slug or slugify(row.make),
        name=row.make,
        category="Bus" if kind == "Bus" else "Car",
        variant=row.make,
        tagline="",
        seats=int(row.seating_capacity or 0),
        luggage="—",
        ac=bool(row.ac),
        transmission="—",
        startingFrom=0,
        perKmRate=0,
        image="",
        imageAlt=row.make,
        highlights=[],
        included=[],
        extras=[],
        bestFor=[],
    )

"""Serialize vehicle_types rows for office CRUD and public /hire fleet."""

from __future__ import annotations

from app.models.office_masters import VehicleType
from app.schemas.office_masters import HireFleetVehicleOut, VehicleTypeIn, VehicleTypeOut


def apply_vehicle_type_input(row: VehicleType, payload: VehicleTypeIn) -> None:
    row.make = payload.make.strip()
    row.kind = normalize_kind(payload.kind)
    row.ac = bool(payload.ac)
    fuel = (payload.fuel or "Diesel").strip()
    row.fuel = fuel if fuel in {"Petrol", "Diesel", "CNG", "Electric"} else "Diesel"
    row.seating_capacity = int(payload.seatingCapacity or 0)


def vehicle_type_out(row: VehicleType) -> VehicleTypeOut:
    return VehicleTypeOut.model_validate(
        {
            "id": row.id,
            "make": row.make,
            "kind": row.kind or "Car",
            "ac": bool(row.ac),
            "fuel": row.fuel or "Diesel",
            "seatingCapacity": int(row.seating_capacity or 0),
        }
    )


CAB_KINDS = ("Car", "SUV", "Van")
COACH_KINDS = ("Bus", "Mini bus")
HIRE_KINDS = (*CAB_KINDS, *COACH_KINDS)

_KIND_ALIASES = {
    "car": "Car",
    "suv": "SUV",
    "van": "Van",
    "bus": "Bus",
    "mini bus": "Mini bus",
    "minibus": "Mini bus",
    "mini-bus": "Mini bus",
}


def normalize_kind(raw: str | None) -> str:
    key = " ".join((raw or "").strip().lower().replace("-", " ").split())
    return _KIND_ALIASES.get(key, "Car")


def is_coach_kind(kind: str | None) -> bool:
    return (kind or "").strip() in COACH_KINDS


# Indicative public /hire quotes. Client rate cards (rate_packages) stay internal.
_PUBLIC_HIRE_RATES = {
    "Car": (1499, 14),
    "SUV": (2199, 18),
    "Van": (2499, 20),
    "Mini bus": (3499, 28),
    "Bus": (4999, 38),
}


def hire_fleet_out(row: VehicleType) -> HireFleetVehicleOut:
    kind = row.kind or "Car"
    starting_from, per_km = _PUBLIC_HIRE_RATES.get(kind, _PUBLIC_HIRE_RATES["Car"])
    return HireFleetVehicleOut(
        id=row.id,
        name=row.make,
        kind=kind,
        seats=int(row.seating_capacity or 0),
        ac=bool(row.ac),
        fuel=row.fuel or "Diesel",
        startingFrom=starting_from,
        perKmRate=per_km,
    )

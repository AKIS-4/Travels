from __future__ import annotations

import logging
from dataclasses import dataclass

import httpx

from app.core.config import Settings

logger = logging.getLogger(__name__)

ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes"
FIELD_MASK = ",".join(
    [
        "routes.distanceMeters",
        "routes.duration",
        "routes.travelAdvisory.tollInfo",
    ]
)


@dataclass
class RouteEstimate:
    distance_meters: int
    duration_seconds: int
    toll_inr: float | None
    tolls_present: bool
    toll_source: str
    provider: str


class GoogleRoutesError(Exception):
    def __init__(self, message: str, status_code: int | None = None):
        super().__init__(message)
        self.status_code = status_code


def _money_to_inr(amount: dict) -> float:
    units = float(amount.get("units") or 0)
    nanos = float(amount.get("nanos") or 0)
    return units + nanos / 1_000_000_000


def _parse_duration_seconds(value: str | None) -> int:
    if not value:
        return 0
    # Google returns values like "3723s"
    if value.endswith("s"):
        try:
            return int(float(value[:-1]))
        except ValueError:
            return 0
    return 0


def _fallback_toll(settings: Settings, distance_km: float, tolls_present: bool) -> tuple[float, str]:
    if tolls_present:
        amount = max(
            settings.hire_toll_fallback_inr,
            round(distance_km * settings.hire_toll_fallback_per_km_inr, 2),
        )
        return amount, "fallback_unknown_price"
    # No toll signal from Google — still apply a small buffer for inclusive quotes
    amount = round(
        min(2500.0, max(0.0, distance_km * settings.hire_toll_fallback_per_km_inr * 0.35)),
        2,
    )
    return amount, "fallback_buffer"


async def estimate_route(
    *,
    origin: str,
    destination: str,
    settings: Settings,
) -> RouteEstimate:
    api_key = (settings.google_maps_api_key or "").strip()
    if not api_key:
        raise GoogleRoutesError("GOOGLE_MAPS_API_KEY is not configured")

    payload = {
        "origin": {"address": origin},
        "destination": {"address": destination},
        "travelMode": "DRIVE",
        "routingPreference": "TRAFFIC_UNAWARE",
        "extraComputations": ["TOLLS"],
        "routeModifiers": {
            "tollPasses": ["IN_FASTAG"],
            "vehicleInfo": {"emissionType": "GASOLINE"},
        },
        "languageCode": "en-IN",
        "units": "METRIC",
        "regionCode": "IN",
    }

    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": api_key,
        "X-Goog-FieldMask": FIELD_MASK,
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(ROUTES_URL, json=payload, headers=headers)
    except httpx.HTTPError as exc:
        logger.exception("Google Routes request failed")
        raise GoogleRoutesError("Could not reach Google Routes API") from exc

    if response.status_code >= 400:
        detail = "Google Routes request failed"
        try:
            data = response.json()
            detail = data.get("error", {}).get("message") or detail
        except Exception:
            pass
        raise GoogleRoutesError(detail, status_code=response.status_code)

    data = response.json()
    routes = data.get("routes") or []
    if not routes:
        raise GoogleRoutesError("No driving route found for this pickup and drop")

    route = routes[0]
    distance_meters = int(route.get("distanceMeters") or 0)
    duration_seconds = _parse_duration_seconds(route.get("duration"))
    distance_km = distance_meters / 1000.0

    toll_info = (route.get("travelAdvisory") or {}).get("tollInfo")
    tolls_present = bool(toll_info)
    toll_inr: float | None = None
    toll_source = "none"

    if toll_info:
        prices = toll_info.get("estimatedPrice") or []
        inr_prices = [
            _money_to_inr(item)
            for item in prices
            if (item.get("currencyCode") or "").upper() in ("INR", "")
        ]
        if not inr_prices and prices:
            inr_prices = [_money_to_inr(item) for item in prices]
        if inr_prices:
            toll_inr = round(sum(inr_prices), 2)
            toll_source = "google_fastag"
        else:
            toll_inr, toll_source = _fallback_toll(settings, distance_km, True)
    else:
        toll_inr, toll_source = _fallback_toll(settings, distance_km, False)

    return RouteEstimate(
        distance_meters=distance_meters,
        duration_seconds=duration_seconds,
        toll_inr=toll_inr,
        tolls_present=tolls_present,
        toll_source=toll_source,
        provider="google_routes",
    )

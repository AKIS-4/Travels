from fastapi import APIRouter, HTTPException, status

from app.core.config import get_settings
from app.schemas.hire_quote import HireRouteEstimateOut, HireRouteEstimateRequest
from app.services.google_routes import GoogleRoutesError, estimate_route

router = APIRouter(prefix="/hire-quotes", tags=["hire-quotes"])


def _format_duration(seconds: int) -> str:
    if seconds <= 0:
        return "—"
    hours, rem = divmod(seconds, 3600)
    minutes = rem // 60
    if hours and minutes:
        return f"{hours}h {minutes}m"
    if hours:
        return f"{hours}h"
    return f"{max(1, minutes)}m"


@router.post("/route-estimate", response_model=HireRouteEstimateOut)
async def create_route_estimate(payload: HireRouteEstimateRequest) -> HireRouteEstimateOut:
    settings = get_settings()
    pickup = payload.pickup.strip()
    destination = payload.destination.strip()

    try:
        estimate = await estimate_route(
            origin=pickup,
            destination=destination,
            settings=settings,
        )
    except GoogleRoutesError as exc:
        status_code = (
            status.HTTP_502_BAD_GATEWAY
            if (exc.status_code or 500) >= 500 or exc.status_code is None
            else status.HTTP_400_BAD_REQUEST
        )
        if exc.status_code == 403:
            status_code = status.HTTP_502_BAD_GATEWAY
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc

    distance_km = round(estimate.distance_meters / 1000.0, 1)
    return HireRouteEstimateOut(
        pickup=pickup,
        destination=destination,
        distance_meters=estimate.distance_meters,
        distance_km=distance_km,
        duration_seconds=estimate.duration_seconds,
        duration_text=_format_duration(estimate.duration_seconds),
        toll_inr=float(estimate.toll_inr or 0),
        tolls_present=estimate.tolls_present,
        toll_source=estimate.toll_source,
        provider=estimate.provider,
    )

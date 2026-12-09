from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app.services.vehicle_alerts import run_vehicle_compliance_alerts

router = APIRouter(prefix="/internal", tags=["internal"])


@router.post("/vehicle-compliance-alerts")
def trigger_vehicle_compliance_alerts(
    db: Session = Depends(get_db),
    x_alert_secret: str = Header(default=""),
) -> dict:
    """Manual or cron trigger. Header X-Alert-Secret must match ALERT_CRON_SECRET."""
    settings = get_settings()
    if not settings.alert_cron_secret or x_alert_secret != settings.alert_cron_secret:
        raise HTTPException(status_code=401, detail="Invalid alert secret")
    try:
        return run_vehicle_compliance_alerts(db)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

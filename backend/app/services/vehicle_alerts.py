"""Daily vehicle compliance emails via Resend.

Insurance, PUC and tax: within 30 days.
Permit and fitness: within 60 days.
Each run emails every item still inside that window until the due date is updated.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import date, datetime, timezone

import httpx
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.office_masters import RegisteredVehicle

logger = logging.getLogger(__name__)

RULES: tuple[tuple[str, str, str, int], ...] = (
    ("insurance", "Insurance", "insurance_due_date", 30),
    ("puc", "PUC", "puc_due_date", 30),
    ("tax", "Tax", "tax_due_date", 30),
    ("permit", "Permit", "permit_due_date", 60),
    ("fitness", "Fitness / passing", "passing_due_date", 60),
)


@dataclass
class DueItem:
    vehicle_id: int
    reg_number: str
    document: str
    label: str
    due: date
    days_left: int


def _pending(db: Session, today: date) -> list[DueItem]:
    vehicles = db.query(RegisteredVehicle).order_by(RegisteredVehicle.reg_number).all()
    items: list[DueItem] = []
    for vehicle in vehicles:
        for key, label, attr, lead in RULES:
            due = getattr(vehicle, attr)
            if due is None:
                continue
            days_left = (due - today).days
            if days_left > lead:
                continue
            items.append(
                DueItem(
                    vehicle_id=vehicle.id,
                    reg_number=vehicle.reg_number,
                    document=key,
                    label=label,
                    due=due,
                    days_left=days_left,
                )
            )
    return items


def _email_body(items: list[DueItem], today: date) -> tuple[str, str]:
    lines = [
        f"Vehicle compliance reminders for {today.isoformat()}.",
        "",
        "Insurance, PUC and tax are flagged from 1 month out.",
        "Permit and fitness are flagged from 2 months out.",
        "",
    ]
    html_rows = []
    for item in items:
        if item.days_left < 0:
            when = "OVERDUE"
        elif item.days_left == 0:
            when = "due today"
        else:
            when = f"{item.days_left} day(s) left"
        lines.append(
            f"- {item.reg_number} · {item.label} · due {item.due.isoformat()} · {when}"
        )
        html_rows.append(
            "<tr>"
            f"<td>{item.reg_number}</td>"
            f"<td>{item.label}</td>"
            f"<td>{item.due.isoformat()}</td>"
            f"<td>{when}</td>"
            "</tr>"
        )
    text = "\n".join(lines)
    html = (
        "<p>Vehicle compliance reminders.</p>"
        "<table border='1' cellpadding='6' cellspacing='0'>"
        "<thead><tr><th>Vehicle</th><th>Document</th><th>Due</th><th>Status</th></tr></thead>"
        f"<tbody>{''.join(html_rows)}</tbody></table>"
    )
    return text, html


def _send_resend(to: list[str], subject: str, text: str, html: str) -> None:
    settings = get_settings()
    response = httpx.post(
        "https://api.resend.com/emails",
        headers={
            "Authorization": f"Bearer {settings.resend_api_key}",
            "Content-Type": "application/json",
        },
        json={
            "from": settings.email_from,
            "to": to,
            "subject": subject,
            "text": text,
            "html": html,
        },
        timeout=20,
    )
    if response.status_code >= 400:
        raise RuntimeError(
            f"Resend failed ({response.status_code}): {response.text[:400]}"
        )


def run_vehicle_compliance_alerts(db: Session) -> dict:
    settings = get_settings()
    today = datetime.now(timezone.utc).date()
    items = _pending(db, today)
    if not items:
        return {"sent": False, "count": 0, "reason": "nothing_due"}

    recipients = settings.email_alert_recipients
    if not settings.resend_api_key or not settings.email_from or not recipients:
        logger.warning(
            "Vehicle alerts skipped: set RESEND_API_KEY, EMAIL_FROM and EMAIL_ALERT_TO"
        )
        return {"sent": False, "count": len(items), "reason": "email_not_configured"}

    text, html = _email_body(items, today)
    subject = f"Vehicle due dates — {len(items)} item(s) · Anand Travels"
    _send_resend(recipients, subject, text, html)
    logger.info("Sent vehicle compliance email for %s item(s)", len(items))
    return {"sent": True, "count": len(items), "reason": "ok"}

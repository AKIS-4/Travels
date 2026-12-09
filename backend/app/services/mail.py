"""Transactional email via Resend (customer booking notices + shared send)."""

from __future__ import annotations

import logging

import httpx

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_email(*, to: str, subject: str, text: str, html: str) -> bool:
    """Send one email. Returns False when mail is not configured or address empty."""
    settings = get_settings()
    recipient = (to or "").strip()
    if not recipient or "@" not in recipient:
        return False
    if not settings.resend_api_key or not settings.email_from:
        logger.warning(
            "Email skipped (to=%s): set RESEND_API_KEY and EMAIL_FROM", recipient
        )
        return False
    try:
        response = httpx.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {settings.resend_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": settings.email_from,
                "to": [recipient],
                "subject": subject,
                "text": text,
                "html": html,
            },
            timeout=20,
        )
        if response.status_code >= 400:
            logger.error(
                "Resend failed (%s): %s",
                response.status_code,
                response.text[:400],
            )
            return False
        return True
    except Exception:
        logger.exception("Resend request failed for %s", recipient)
        return False


def notify_customer_booking(
    *,
    to: str,
    customer_name: str,
    kind: str,
    status: str,
    reference: str = "",
    summary: str = "",
) -> bool:
    """
    Email the customer when an enquiry or On Call duty is booked / cancelled.
    kind: Ticket | Cab | Group | Forex | Tour | On Call
    status: booked | cancelled (case-insensitive)
    """
    status_key = (status or "").strip().lower()
    if status_key not in {"booked", "cancelled"}:
        return False

    name = (customer_name or "").strip() or "there"
    label = (kind or "Booking").strip() or "Booking"
    ref = (reference or "").strip()
    detail = (summary or "").strip()

    if status_key == "booked":
        subject = f"{label} confirmed — Anand Travels"
        headline = f"Your {label.lower()} is confirmed"
        lead = (
            f"Hi {name},\n\n"
            f"Good news — your {label.lower()} with Anand Travels is booked."
        )
        html_lead = (
            f"<p>Hi {name},</p>"
            f"<p>Good news — your <strong>{label.lower()}</strong> with "
            f"Anand Travels is <strong>booked</strong>.</p>"
        )
    else:
        subject = f"{label} cancelled — Anand Travels"
        headline = f"Your {label.lower()} was cancelled"
        lead = (
            f"Hi {name},\n\n"
            f"Your {label.lower()} with Anand Travels has been cancelled."
        )
        html_lead = (
            f"<p>Hi {name},</p>"
            f"<p>Your <strong>{label.lower()}</strong> with Anand Travels "
            f"has been <strong>cancelled</strong>.</p>"
        )

    lines = [lead]
    if ref:
        lines.append(f"Reference: {ref}")
    if detail:
        lines.append(detail)
    lines.extend(
        [
            "",
            "If you have questions, reply to this email or WhatsApp the Bibwewadi desk.",
            "",
            "— Anand Travels",
            "Opp. Sahyadri Hospital, Bibwewadi, Pune",
            "+91 95522 11211",
        ]
    )
    text = "\n".join(lines)

    html_bits = [
        html_lead,
        f"<p><strong>{headline}</strong></p>",
    ]
    if ref:
        html_bits.append(f"<p>Reference: <strong>{ref}</strong></p>")
    if detail:
        html_bits.append(f"<p>{detail}</p>")
    html_bits.append(
        "<p style='color:#78716c;font-size:13px'>"
        "Questions? Reply to this email or WhatsApp "
        "<a href='https://wa.me/919552211211'>+91 95522 11211</a>."
        "<br/>— Anand Travels · Bibwewadi, Pune"
        "</p>"
    )
    html = "".join(html_bits)
    return send_email(to=to, subject=subject, text=text, html=html)

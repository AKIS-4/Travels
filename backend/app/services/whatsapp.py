from __future__ import annotations

import logging
import re

import httpx

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)

GRAPH_API_BASE = "https://graph.facebook.com"


def _digits_only(value: str) -> str:
    return re.sub(r"\D", "", value or "")


def _staff_numbers(settings: Settings) -> list[str]:
    raw = (settings.whatsapp_staff_number or "").strip()
    if not raw:
        return []
    numbers: list[str] = []
    for part in raw.split(","):
        phone = _digits_only(part)
        if phone and phone not in numbers:
            numbers.append(phone)
    return numbers


def _client_headers(token: str) -> dict[str, str]:
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }


def send_whatsapp_text(
    to: str,
    body: str,
    settings: Settings | None = None,
) -> bool:
    """Send a free-form text message. Only delivers inside an open 24h customer window."""
    cfg = settings or get_settings()
    token = (cfg.whatsapp_token or "").strip()
    phone_id = (cfg.whatsapp_phone_number_id or "").strip()
    to_phone = _digits_only(to)
    if not token or not phone_id or not to_phone:
        logger.warning("WhatsApp not configured — skipping staff alert")
        return False

    version = (cfg.whatsapp_api_version or "v21.0").strip() or "v21.0"
    url = f"{GRAPH_API_BASE}/{version}/{phone_id}/messages"
    text = (body or "").strip()[:4096]
    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.post(
                url,
                headers=_client_headers(token),
                json={
                    "messaging_product": "whatsapp",
                    "recipient_type": "individual",
                    "to": to_phone,
                    "type": "text",
                    "text": {"preview_url": False, "body": text},
                },
            )
        if response.status_code >= 400:
            logger.error(
                "WhatsApp text failed to %s: %s %s",
                to_phone,
                response.status_code,
                response.text[:400],
            )
            return False
        logger.info("WhatsApp text accepted by Meta for %s", to_phone)
        return True
    except Exception:
        logger.exception("WhatsApp text send error")
        return False


def send_whatsapp_template(
    to: str,
    body_params: list[str],
    template_name: str,
    settings: Settings | None = None,
) -> bool:
    """Send an approved template (works for business-initiated alerts)."""
    cfg = settings or get_settings()
    token = (cfg.whatsapp_token or "").strip()
    phone_id = (cfg.whatsapp_phone_number_id or "").strip()
    template = (template_name or "").strip()
    lang = (cfg.whatsapp_template_lang or "en").strip() or "en"
    to_phone = _digits_only(to)
    if not token or not phone_id or not to_phone or not template:
        logger.warning("WhatsApp template not configured — skipping")
        return False

    version = (cfg.whatsapp_api_version or "v21.0").strip() or "v21.0"
    url = f"{GRAPH_API_BASE}/{version}/{phone_id}/messages"
    params = [
        {"type": "text", "text": (p or "None")[:1024]} for p in body_params
    ]
    payload: dict = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": to_phone,
        "type": "template",
        "template": {
            "name": template,
            "language": {"code": lang},
        },
    }
    if params:
        payload["template"]["components"] = [
            {"type": "body", "parameters": params}
        ]

    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.post(
                url,
                headers=_client_headers(token),
                json=payload,
            )
        if response.status_code >= 400:
            logger.error(
                "WhatsApp template failed to %s: %s %s",
                to_phone,
                response.status_code,
                response.text[:400],
            )
            return False
        logger.info(
            "WhatsApp template %s accepted by Meta for %s",
            template,
            to_phone,
        )
        return True
    except Exception:
        logger.exception("WhatsApp template send error")
        return False


def _template_text(value: str, limit: int = 1024) -> str:
    """Meta rejects newlines, tabs, and more than four spaces in a row."""
    text = re.sub(r"[\r\n\t]+", " ", value or "")
    text = re.sub(r" {5,}", "    ", text).strip()
    return (text or "None")[:limit]


def notify_template(template_name: str, params: list[str]) -> bool:
    """Alert every staff number with one approved template and its body variables."""
    cfg = get_settings()
    recipients = _staff_numbers(cfg)
    name = (template_name or "").strip()
    if not recipients:
        logger.warning("WHATSAPP_STAFF_NUMBER empty — skipping staff alert")
        return False
    if not name:
        logger.warning("WhatsApp template name empty — skipping staff alert")
        return False

    body = [_template_text(param) for param in params]
    ok_any = False
    for phone in recipients:
        ok = send_whatsapp_template(phone, body, name, settings=cfg)
        if ok:
            ok_any = True
        else:
            logger.error("WhatsApp alert failed for staff %s (%s)", phone, name)
    return ok_any

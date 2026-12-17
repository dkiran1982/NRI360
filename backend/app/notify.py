"""Email notifications to the site owner/admin. They go through the same SMTP account as the client sign-in codes.

Only the owner's own inbox receives these. They carry contact details and the service requested so the admin can
act quickly, but never the free-text message: that stays behind the admin login.
"""
import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr

from .config import Settings, get_settings

log = logging.getLogger("nri360.notify")


def _clean(value: str, limit: int = 200) -> str:
    """One line, no control characters (keeps user-typed text out of mail headers)."""
    return " ".join(str(value).split())[:limit]


def send_admin_email(subject: str, body: str, settings: Settings | None = None) -> bool:
    """Send one message to the admin address. Never raises: a mail problem must not break a client's submission."""
    s = settings or get_settings()
    to = (s.admin_notify_email or "").strip()
    if not to or not s.smtp_host or not s.smtp_from_email:
        log.warning("Admin notification skipped: ADMIN_NOTIFY_EMAIL or SMTP is not configured")
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = _clean(subject, 150)
        msg["From"] = formataddr((s.smtp_from_name, s.smtp_from_email))
        msg["To"] = to
        msg.set_content(body)
        ctx = ssl.create_default_context()
        if s.smtp_use_ssl:
            with smtplib.SMTP_SSL(s.smtp_host, s.smtp_port, context=ctx, timeout=15) as smtp:
                if s.smtp_username:
                    smtp.login(s.smtp_username, s.smtp_password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=15) as smtp:
                smtp.starttls(context=ctx)
                if s.smtp_username:
                    smtp.login(s.smtp_username, s.smtp_password)
                smtp.send_message(msg)
        return True
    except Exception:  # noqa: BLE001 - deliberately broad, see docstring
        log.exception("Admin notification email failed")
        return False


def _link(settings: Settings) -> str:
    base = (settings.site_url or "").rstrip("/")
    return f"{base}/admin/consultations" if base else "the admin area (Consultations)"


def notify_new_request(*, name: str, email: str, phone: str, contact_pref: str, visa_status: str, urgency: str,
                       plan: str, source: str, services: list[str], existing_client: bool) -> None:
    s = get_settings()
    who = _clean(name, 80)
    subject = f"[NRI360] New service request from {who}"
    lines = [
        f"{'An existing client' if existing_client else 'A new client'} just submitted a request on the website.",
        "",
        f"Name: {who}",
        f"Email: {_clean(email)}",
        f"Phone: {_clean(phone, 40)}",
        f"Preferred contact: {_clean(contact_pref, 40)}",
        f"Immigration status: {_clean(visa_status, 60)}",
        f"Urgency: {_clean(urgency, 40)}",
        f"Plan: {_clean(plan, 60) or '-'}",
        f"Came from: {_clean(source, 80) or '-'}",
        "",
        "Services requested:",
        *[f"  - {_clean(x, 80)}" for x in services],
        "",
        f"Open it here: {_link(s)}",
        "(Their message and details are in the admin area, not in this email.)",
    ]
    send_admin_email(subject, "\n".join(lines), s)


def notify_client_message(*, name: str, service: str) -> None:
    s = get_settings()
    who = _clean(name, 80)
    body = f"{who} sent a new message on their {_clean(service, 80)} case.\n\nRead and reply here: {_link(s)}\n"
    send_admin_email(f"[NRI360] New message from {who}", body, s)

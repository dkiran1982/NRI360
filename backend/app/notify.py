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


SERVICE_LABELS = {
    "career-orchestration": "Career orchestration",
    "training-and-job-search": "Training and job search",
    "pr-and-digital-marketing": "PR and digital marketing",
    "admissions": "Undergraduate, master's, and PhD admissions",
    "research-academic-projects": "Research and academic projects",
    "ivy-league-pathway": "Pathway to Ivy League and top universities",
    "wealth-management": "Wealth management (registered adviser partner)",
    "financial-advocacy": "Financial advocacy",
    "financial-management": "NRI accounts and tax coordination (CPA partner)",
    "property-rental": "Rental management",
    "property-buy": "Buying a property",
    "property-sell": "Selling a property",
    "property-maintenance": "Maintenance and inspections",
    "immigration-coordination": "Immigration coordination (attorney-led)",
    "visitor-visa": "B1/B2 visitor visa coordination (attorney-led)",
    "eb1a-profile-orchestration": "EB-1A Profile Orchestration",
    "niw-profile-building": "NIW Profile Building (green card, national interest waiver)",
}


def service_label(slug: str) -> str:
    return SERVICE_LABELS.get(slug, slug)


def _send(to: str, subject: str, body: str, settings: Settings, reply_to: str = "") -> bool:
    """Send one plain-text email. Never raises."""
    if not to or not settings.smtp_host or not settings.smtp_from_email:
        log.warning("Email skipped: SMTP is not configured")
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = _clean(subject, 150)
        msg["From"] = formataddr((settings.smtp_from_name, settings.smtp_from_email))
        msg["To"] = to
        if reply_to:
            msg["Reply-To"] = reply_to
        msg.set_content(body)
        ctx = ssl.create_default_context()
        if settings.smtp_use_ssl:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=ctx, timeout=15) as smtp:
                if settings.smtp_username:
                    smtp.login(settings.smtp_username, settings.smtp_password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.starttls(context=ctx)
                if settings.smtp_username:
                    smtp.login(settings.smtp_username, settings.smtp_password)
                smtp.send_message(msg)
        return True
    except Exception:  # noqa: BLE001 - a mail problem must never break a client's submission
        log.exception("Email failed")
        return False


def send_admin_email(subject: str, body: str, settings: Settings | None = None) -> bool:
    """Send one message to the admin address. Never raises."""
    s = settings or get_settings()
    to = (s.admin_notify_email or "").strip()
    if not to:
        log.warning("Admin notification skipped: ADMIN_NOTIFY_EMAIL is not configured")
        return False
    return _send(to, subject, body, s)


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
        *[f"  - {service_label(x)}" for x in services],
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


def whatsapp_link(settings: Settings, services: list[str]) -> str:
    number = "".join(ch for ch in (settings.whatsapp_number or "") if ch.isdigit())
    if not number:
        return ""
    from urllib.parse import quote

    names = ", ".join(service_label(x) for x in services)
    return f"https://wa.me/{number}?text=" + quote(f"Hello NRI360, I just requested a consultation about: {names}.")


def notify_client_confirmation(*, name: str, email: str, services: list[str]) -> None:
    """Confirmation to the client who just submitted the form: their chosen services and how to reach NRI360."""
    s = get_settings()
    first = _clean(name, 80).split(" ")[0] or "there"
    contact = (s.contact_email or s.admin_notify_email or "").strip()
    wa = whatsapp_link(s, services)
    lines = [
        f"Hello {first},",
        "",
        "Thank you for contacting NRI360. We received your request and will reply within one business day.",
        "",
        "Services you selected:",
        *[f"  - {service_label(x)}" for x in services],
        "",
        "What happens next: a member of our team reviews your profile and contacts you by your preferred method to plan a consultation.",
        "",
        "Need us sooner?",
    ]
    if wa:
        lines.append(f"  WhatsApp: {wa}")
    if contact:
        lines.append(f"  Email: {contact}")
    lines += [
        "",
        "Please do not send ID, card or account numbers by email or message. We will request documents securely if they are needed.",
        "",
        "If you did not submit this request, you can ignore this email.",
        "",
        "NRI360",
        "NRI360 coordinates services with licensed professional partners. It does not give legal, tax or investment advice.",
    ]
    _send(_clean(email), "We received your request | NRI360", "\n".join(lines), s, reply_to=contact)


def notify_service_decision(*, name: str, email: str, service: str, decision: str) -> None:
    """Tell the client when staff approve or decline one of the services they requested. The staff note is never included."""
    s = get_settings()
    first = _clean(name, 80).split(" ")[0] or "there"
    label = service_label(service)
    contact = (s.contact_email or s.admin_notify_email or "").strip()
    wa = whatsapp_link(s, [service])
    portal = f"{(s.site_url or '').rstrip('/')}/portal" if s.site_url else ""
    if decision == "approved":
        subject = f"Your request was approved: {label} | NRI360"
        lines = [
            f"Hello {first},",
            "",
            f"Good news: your request for {label} has been approved.",
            "",
            "What happens next: your NRI360 coordinator will contact you to plan the next step.",
        ]
        if portal:
            lines.append(f"You can also sign in to your client portal and message your team about this service: {portal}")
    else:
        subject = f"An update on your request: {label} | NRI360"
        lines = [
            f"Hello {first},",
            "",
            f"Thank you for your interest in {label}. We are not able to take this request forward as submitted.",
            "",
            "If you would like to talk it through or consider other options, please contact us.",
        ]
    lines += ["", "Reach us:"]
    if wa:
        lines.append(f"  WhatsApp: {wa}")
    if contact:
        lines.append(f"  Email: {contact}")
    lines += ["", "Please do not send ID, card or account numbers by email or message.", "", "NRI360"]
    _send(_clean(email), subject, "\n".join(lines), s, reply_to=contact)


def notify_client_of_reply(*, name: str, email: str, service: str) -> None:
    """Tell the client there is a new message from the team. The message text stays in the portal."""
    s = get_settings()
    first = _clean(name, 80).split(" ")[0] or "there"
    label = service_label(service)
    portal = f"{(s.site_url or '').rstrip('/')}/portal" if s.site_url else ""
    contact = (s.contact_email or s.admin_notify_email or "").strip()
    lines = [
        f"Hello {first},",
        "",
        f"You have a new message from your NRI360 team about {label}.",
        "",
        f"Read it and reply in your client portal: {portal}" if portal else "Sign in to your client portal to read it and reply.",
        "(Sign in with this email address. We will send you a one-time code.)",
        "",
        "For your security, we do not put the message itself in this email.",
    ]
    if contact:
        lines += ["", f"Questions? Email {contact}"]
    lines += ["", "NRI360"]
    _send(_clean(email), f"New message about {label} | NRI360", "\n".join(lines), s, reply_to=contact)


def notify_client_password_changed(*, name: str, email: str) -> None:
    """Security notice: the portal password was created or changed."""
    s = get_settings()
    first = _clean(name, 80).split(" ")[0] or "there"
    contact = (s.contact_email or s.admin_notify_email or "").strip()
    lines = [
        f"Hello {first},",
        "",
        "The password for your NRI360 client portal was just created or changed, and other devices were signed out.",
        "",
        "If this was you, no action is needed.",
        "If it was not you, sign in with an email code on the portal and set a new password, then contact us.",
    ]
    if contact:
        lines += ["", f"Contact: {contact}"]
    lines += ["", "NRI360"]
    _send(_clean(email), "Your NRI360 portal password was changed", "\n".join(lines), s, reply_to=contact)


def notify_document_uploaded(*, name: str, service: str, filename_count: int = 1) -> None:
    """Tell the admin a client uploaded document(s). File names stay in the admin area."""
    s = get_settings()
    who = _clean(name, 80)
    body = (
        f"{who} uploaded {filename_count} document(s) for {service_label(service)}.\n\n"
        f"Review them here: {_link(s)}\n(Open the request, then Documents. Files are only available after you sign in.)\n"
    )
    send_admin_email(f"[NRI360] New document from {who}", body, s)

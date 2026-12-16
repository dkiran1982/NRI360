#!/usr/bin/env python3
"""Email helper for watchdog.sh. Reads SMTP settings from the app's .env (never printed) and sends one message.

usage: watchdog_mail.py "<subject>" < body
"""
import os
import smtplib
import ssl
import sys
from email.message import EmailMessage

ENV_FILE = os.environ.get("WATCHDOG_ENV_FILE", "/opt/nri360/.env")


def load_env(path):
    values = {}
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, val = line.partition("=")
            values[key.strip()] = val.strip().strip('"').strip("'")
    return values


def main():
    subject = sys.argv[1] if len(sys.argv) > 1 else "NRI360 watchdog"
    body = sys.stdin.read()
    env = load_env(ENV_FILE)
    host, user, password = env.get("SMTP_HOST", ""), env.get("SMTP_USERNAME", ""), env.get("SMTP_PASSWORD", "")
    sender = env.get("SMTP_FROM_EMAIL") or user
    to = os.environ.get("WATCHDOG_TO") or env.get("NEXT_PUBLIC_CONTACT_EMAIL", "")
    if not (host and sender and to):
        print("watchdog_mail: SMTP_HOST, a sender and a recipient are required", file=sys.stderr)
        return 2
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = subject, f"NRI360 watchdog <{sender}>", to
    msg.set_content(body)
    port = int(env.get("SMTP_PORT", "587") or 587)
    use_ssl = env.get("SMTP_USE_SSL", "false").lower() in ("1", "true", "yes")
    ctx = ssl.create_default_context()
    if use_ssl:
        server = smtplib.SMTP_SSL(host, port, context=ctx, timeout=20)
    else:
        server = smtplib.SMTP(host, port, timeout=20)
        server.starttls(context=ctx)
    with server:
        if user and password:
            server.login(user, password)
        server.send_message(msg)
    print(f"sent to {to}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

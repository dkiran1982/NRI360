#!/usr/bin/env bash
# One-time (idempotent) installer, run as root on the server:
#   bash install-watchdog.sh
# It installs the watchdog and a 10-minute cron job. It does not touch SSH, the firewall or the app.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
install -m 0750 "$here/watchdog.sh" /usr/local/sbin/nri360-watchdog.sh
install -m 0750 "$here/watchdog_mail.py" /usr/local/sbin/nri360-watchdog-mail.py
install -d -m 0750 /var/lib/nri360-watchdog
cat >/etc/cron.d/nri360-watchdog <<'CRON'
# NRI360 watchdog: health, containers, disk, memory, backup age, certificate. Emails on problems.
*/10 * * * * root /usr/local/sbin/nri360-watchdog.sh
CRON
chmod 0644 /etc/cron.d/nri360-watchdog
echo "Installed. Try: nri360-watchdog.sh --dry-run   and   nri360-watchdog.sh --test-email"

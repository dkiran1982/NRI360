#!/usr/bin/env bash
# Root, on the server. Installs rclone (Ubuntu package), the upload script and a 03:15 IST cron job (after the 02:30 nightly backup).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
command -v rclone >/dev/null || { DEBIAN_FRONTEND=noninteractive apt-get install -y rclone >/dev/null; }
install -m 0750 "$here/offsite-backup.sh" /usr/local/sbin/offsite-backup.sh
cat >/etc/cron.d/offsite-backup <<'CRON'
# Encrypted off-site copy of the nightly backups to Backblaze B2.
15 3 * * * root /usr/local/sbin/offsite-backup.sh
CRON
chmod 0644 /etc/cron.d/offsite-backup
echo "Installed rclone $(rclone version | head -1 | awk '{print $2}') and the off-site cron job."

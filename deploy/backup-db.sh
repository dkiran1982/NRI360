#!/usr/bin/env bash
# Nightly Postgres backup, keeps 14 days. Install on the server:
#   crontab -e   then add:   30 3 * * * /opt/nri360/backup-db.sh >> /opt/nri360/backups/backup.log 2>&1
set -euo pipefail
cd /opt/nri360
mkdir -p backups
file="backups/nri360-$(date +%Y%m%d-%H%M%S).sql.gz"
docker compose exec -T db pg_dump -U nri360 -d nri360 | gzip > "$file"
chmod 600 "$file"
find backups -name 'nri360-*.sql.gz' -mtime +14 -delete
echo "Saved $file"
# Copy offsite too (Linode Object Storage, S3 or similar), e.g.:  rclone copy backups remote:nri360-backups

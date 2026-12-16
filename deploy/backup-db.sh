#!/usr/bin/env bash
set -euo pipefail
umask 077

APP_DIR="/opt/nri360"
ENV_FILE="$APP_DIR/backup.env"
APP_ENV_FILE="$APP_DIR/.env"
cd "$APP_DIR"

if [[ ! -r "$APP_ENV_FILE" ]]; then
  echo "Cannot read $APP_ENV_FILE" >&2
  exit 1
fi

if [[ ! -r "$ENV_FILE" ]]; then
  echo "Cannot read $ENV_FILE" >&2
  exit 1
fi

set -a
. "$ENV_FILE"
set +a
: "${RESTIC_REPOSITORY:?Set RESTIC_REPOSITORY in /opt/nri360/backup.env}"
: "${RESTIC_PASSWORD:?Set RESTIC_PASSWORD in /opt/nri360/backup.env}"
BACKUP_DB_PASSWORD="$(awk -F= '$1 == "BACKUP_DB_PASSWORD" { sub(/^[^=]*=/, ""); print; exit }' "$APP_ENV_FILE")"
: "${BACKUP_DB_PASSWORD:?Missing BACKUP_DB_PASSWORD in /opt/nri360/.env}"
export PGPASSWORD="$BACKUP_DB_PASSWORD"

mkdir -p backups
timestamp="$(date -u +%Y%m%d-%H%M%S)"
file="backups/nri360-${timestamp}-$$.sql.gz"
temporary="${file}.tmp"
trap 'rm -f -- "$temporary"' EXIT

pg_dump --host=127.0.0.1 --username=nri360_backup --no-owner --no-acl -d nri360 \
  | gzip -c > "$temporary"
gzip -t "$temporary"
mv -- "$temporary" "$file"
chmod 600 "$file"

restic backup --tag nri360-postgres "$file"
restic forget --tag nri360-postgres \
  --keep-daily 7 \
  --keep-weekly 4 \
  --keep-monthly 12 \
  --prune

find backups -type f -name 'nri360-*.sql.gz' -mtime +14 -delete
echo "Encrypted off-site database backup saved: $file"

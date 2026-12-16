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

restic snapshots --json --tag nri360-postgres |
  python3 -c '
import datetime as dt
import json
import sys

snapshots = json.load(sys.stdin)
if not snapshots:
    sys.exit("No database backup snapshots were found.")
latest = max(dt.datetime.fromisoformat(item["time"].replace("Z", "+00:00")) for item in snapshots)
age = (dt.datetime.now(dt.timezone.utc) - latest.astimezone(dt.timezone.utc)).total_seconds()
if age > 26 * 60 * 60:
    sys.exit("The latest database backup is older than 26 hours.")
'

restore_dir="$(mktemp -d)"
restore_db="nri360_restore_test_$(date +%Y%m%d%H%M%S)_$$"

cleanup() {
  dropdb --host=127.0.0.1 --username=nri360_backup --if-exists "$restore_db" >/dev/null 2>&1 || true
  rm -rf -- "$restore_dir"
}
trap cleanup EXIT

restic check
restic restore latest --tag nri360-postgres --target "$restore_dir"

dump="$(find "$restore_dir" -type f -name 'nri360-*.sql.gz' -print -quit)"
if [[ -z "$dump" ]]; then
  echo "The latest restic snapshot did not contain a database dump." >&2
  exit 1
fi
gzip -t "$dump"

createdb --host=127.0.0.1 --username=nri360_backup --owner=nri360_backup "$restore_db"
gzip -dc "$dump" |
  psql --host=127.0.0.1 --username=nri360_backup -v ON_ERROR_STOP=1 --dbname "$restore_db" >/dev/null

tables_present="$(
  psql --host=127.0.0.1 --username=nri360_backup -v ON_ERROR_STOP=1 --dbname "$restore_db" -Atqc \
    "SELECT count(*) = 12
     FROM unnest(ARRAY[
       'alembic_version', 'admin_sessions', 'admin_users', 'blog_comments',
       'blog_posts', 'case_activity', 'case_messages', 'client_login_codes',
       'client_sessions', 'clients', 'intake_services', 'intakes'
     ]) AS required(table_name)
     WHERE to_regclass('public.' || required.table_name) IS NOT NULL"
)"
if [[ "$tables_present" != "t" ]]; then
  echo "Restored database is missing one or more required tables." >&2
  exit 1
fi

row_counts="$(
  psql --host=127.0.0.1 --username=nri360_backup -v ON_ERROR_STOP=1 --dbname "$restore_db" -Atqc \
    "SELECT 'clients=' || count(*) FROM clients
     UNION ALL SELECT 'intakes=' || count(*) FROM intakes"
)"
printf 'Restore verification passed for %s\n%s\n' "$(basename "$dump")" "$row_counts"

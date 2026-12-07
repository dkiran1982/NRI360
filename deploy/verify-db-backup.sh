#!/usr/bin/env bash
set -euo pipefail
umask 077

APP_DIR="/opt/nri360"
ENV_FILE="$APP_DIR/backup.env"
cd "$APP_DIR"

if [[ ! -r "$ENV_FILE" ]]; then
  echo "Cannot read $ENV_FILE" >&2
  exit 1
fi

set -a
. "$ENV_FILE"
set +a
: "${RESTIC_REPOSITORY:?Set RESTIC_REPOSITORY in /opt/nri360/backup.env}"
: "${RESTIC_PASSWORD:?Set RESTIC_PASSWORD in /opt/nri360/backup.env}"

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
container="nri360-restore-test-$(date +%s)-$$"

cleanup() {
  docker rm -f "$container" >/dev/null 2>&1 || true
  rm -rf -- "$restore_dir"
}
trap cleanup EXIT

restic check
restic restore latest --target "$restore_dir"

dump="$(find "$restore_dir" -type f -name 'nri360-*.sql.gz' -print -quit)"
if [[ -z "$dump" ]]; then
  echo "The latest restic snapshot did not contain a database dump." >&2
  exit 1
fi
gzip -t "$dump"

docker run --detach \
  --name "$container" \
  --network none \
  --env POSTGRES_USER=nri360 \
  --env POSTGRES_PASSWORD=restore-test-only \
  --env POSTGRES_DB=nri360 \
  postgres:16-alpine >/dev/null

ready=0
for attempt in $(seq 1 30); do
  if docker exec "$container" pg_isready -q -U nri360 -d nri360; then
    ready=1
    break
  fi
  sleep 2
done
if [[ "$ready" != "1" ]]; then
  docker logs "$container" >&2
  echo "Temporary PostgreSQL did not become ready." >&2
  exit 1
fi

gzip -dc "$dump" |
  docker exec -i "$container" psql -v ON_ERROR_STOP=1 -U nri360 -d nri360 >/dev/null

tables_present="$(
  docker exec "$container" psql -v ON_ERROR_STOP=1 -U nri360 -d nri360 -Atqc \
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
  docker exec "$container" psql -v ON_ERROR_STOP=1 -U nri360 -d nri360 -Atqc \
    "SELECT 'clients=' || count(*) FROM clients
     UNION ALL SELECT 'intakes=' || count(*) FROM intakes"
)"
printf 'Restore verification passed for %s\n%s\n' "$(basename "$dump")" "$row_counts"

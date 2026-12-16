#!/usr/bin/env bash
# Runs ON the server (as the `deploy` user), streamed by the GitHub Actions workflow:
#   ssh deploy@host bash -s -- <web-image> <api-image> < deploy/remote-deploy.sh
# Backs up Postgres, switches web+api to the new images, waits for health, and rolls back on failure.
# The database container is never recreated.
set -euo pipefail
umask 077

WEB_IMAGE="${1:?usage: remote-deploy.sh <web-image> <api-image>}"
API_IMAGE="${2:?usage: remote-deploy.sh <web-image> <api-image>}"
APP_DIR="${APP_DIR:-/opt/nri360}"
COMPOSE_FILE_NAME="docker-compose.vps.yml"
KEEP_BACKUPS=7

ref_re='^[a-z0-9][a-z0-9./_-]*:[A-Za-z0-9._-]+$'
[[ "$WEB_IMAGE" =~ $ref_re && "$API_IMAGE" =~ $ref_re ]] || { echo "Refusing odd image reference" >&2; exit 2; }

cd "$APP_DIR"
[[ -r .env && -r "$COMPOSE_FILE_NAME" ]] || { echo "Missing $APP_DIR/.env or $COMPOSE_FILE_NAME" >&2; exit 1; }
dc() { docker compose -f "$COMPOSE_FILE_NAME" "$@"; }

getenv() { awk -F= -v k="$1" '$1 == k { sub(/^[^=]*=/, ""); print; exit }' .env; }
setenv() {  # setenv KEY [VALUE]; no VALUE removes the key
  local tmp; tmp="$(mktemp .env.XXXXXX)"
  grep -v "^$1=" .env > "$tmp" || true
  [[ $# -ge 2 ]] && printf '%s=%s\n' "$1" "$2" >> "$tmp"
  chmod 600 "$tmp"; mv -f "$tmp" .env
}

healthy() {
  for _ in $(seq 1 45); do
    if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1 && curl -fsS -o /dev/null http://127.0.0.1:3000/ >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  return 1
}

echo "==> Backing up Postgres before deploy"
mkdir -p backups
backup="backups/predeploy-$(date +%Y%m%d-%H%M%S).sql.gz"
dc exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' </dev/null | gzip > "$backup"
gzip -t "$backup"
ls -1t backups/predeploy-*.sql.gz | tail -n +$((KEEP_BACKUPS + 1)) | xargs -r rm -f --
echo "    saved $backup"

prev_web="$(getenv IMAGE)"; prev_api="$(getenv API_IMAGE)"

rollback() {
  echo "!! Deployment failed; restoring previous images" >&2
  if [[ -n "$prev_web" ]]; then setenv IMAGE "$prev_web"; else setenv IMAGE; fi
  if [[ -n "$prev_api" ]]; then setenv API_IMAGE "$prev_api"; else setenv API_IMAGE; fi
  dc up -d --no-build --no-deps api web || true
  if healthy; then echo "!! Rolled back; site is healthy on the previous release" >&2; else echo "!! Rollback is NOT healthy: check 'docker compose logs'" >&2; fi
  exit 1
}

echo "==> Pulling $WEB_IMAGE and $API_IMAGE"
setenv IMAGE "$WEB_IMAGE"
setenv API_IMAGE "$API_IMAGE"
dc pull web api || rollback

echo "==> Restarting api and web (database untouched; API runs migrations on start)"
dc up -d --no-build --no-deps api web || rollback

echo "==> Waiting for health checks"
healthy || rollback

echo "==> Cleaning up old images (keeping the 3 newest per repository)"
for ref in "$WEB_IMAGE" "$API_IMAGE"; do
  repo="${ref%:*}"
  docker images --format '{{.Repository}}:{{.Tag}}' | grep -F "$repo:" | tail -n +4 | xargs -r docker rmi >/dev/null 2>&1 || true
done
docker image prune -f >/dev/null 2>&1 || true
echo "Deployed $WEB_IMAGE and $API_IMAGE"

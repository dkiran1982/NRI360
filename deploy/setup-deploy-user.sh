#!/usr/bin/env bash
# One-time, as root, on the Docker + Apache VPS: create the `deploy` user GitHub Actions logs in as.
# Does NOT touch sshd settings (root login and password login are left exactly as they are).
#   DEPLOY_SSH_PUBLIC_KEY="ssh-ed25519 AAAA... github-actions" bash deploy/setup-deploy-user.sh
set -euo pipefail
[[ "$(id -u)" -eq 0 ]] || { echo "Run as root" >&2; exit 1; }
KEY="${DEPLOY_SSH_PUBLIC_KEY:?Set DEPLOY_SSH_PUBLIC_KEY to the public key whose private half is the LINODE_SSH_KEY secret}"
[[ "$KEY" =~ ^ssh-(ed25519|rsa)\ [A-Za-z0-9+/=]+ ]] || { echo "That does not look like a public key" >&2; exit 1; }
APP_DIR=/opt/nri360

id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
# Note: membership of the docker group is effectively root on this host. The key must stay secret.
usermod -aG docker deploy

install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
OPTS="no-port-forwarding,no-agent-forwarding,no-X11-forwarding,no-pty"
LINE="$OPTS $KEY"
grep -qxF -- "$LINE" /home/deploy/.ssh/authorized_keys 2>/dev/null || echo "$LINE" >> /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys; chmod 600 /home/deploy/.ssh/authorized_keys

chown deploy:deploy "$APP_DIR"
[[ -f "$APP_DIR/.env" ]] && chown deploy:deploy "$APP_DIR/.env" && chmod 600 "$APP_DIR/.env"
[[ -f "$APP_DIR/docker-compose.vps.yml" ]] && chown deploy:deploy "$APP_DIR/docker-compose.vps.yml"
# Make a bare `docker compose` use the VPS file, never the Caddy one in docker-compose.yml.
grep -q '^COMPOSE_FILE=' "$APP_DIR/.env" || echo 'COMPOSE_FILE=docker-compose.vps.yml' >> "$APP_DIR/.env"
echo "deploy user ready. Next: docker login ghcr.io as deploy (see README), then add the GitHub secrets."

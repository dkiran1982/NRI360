#!/usr/bin/env bash
# One-time native setup for an Ubuntu Linode. Run as root on the server.
set -euo pipefail

DEPLOY_USER="${DEPLOY_USER:-deploy}"
DEPLOY_SSH_PUBLIC_KEY="${DEPLOY_SSH_PUBLIC_KEY:-}"
APP_DIR="/opt/nri360"
ENV_FILE="$APP_DIR/.env"

if [[ "$EUID" -ne 0 ]]; then
  echo "Run this script as root." >&2
  exit 1
fi

if [[ ! -r /etc/os-release ]]; then
  echo "Cannot determine the operating system." >&2
  exit 1
fi

# shellcheck disable=SC1091
source /etc/os-release
if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "This setup supports Ubuntu Server; found ${PRETTY_NAME:-unknown}." >&2
  exit 1
fi

if [[ -n "$DEPLOY_SSH_PUBLIC_KEY" ]] \
  && [[ ! "$DEPLOY_SSH_PUBLIC_KEY" =~ ^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp[0-9]+)[[:space:]] ]]; then
  echo "DEPLOY_SSH_PUBLIC_KEY does not look like a supported public key." >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get upgrade -y
apt-get install -y \
  ca-certificates curl gpg ufw fail2ban unattended-upgrades restic openssl sudo openssh-server \
  python3 python3-venv python3-pip postgresql postgresql-contrib

if ! command -v node >/dev/null 2>&1 || [[ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
if [[ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]]; then
  echo "Node.js 22 or newer is required; found $(node --version)." >&2
  exit 1
fi
if ! python3 -c 'import sys; raise SystemExit(sys.version_info < (3, 12))'; then
  echo "Python 3.12 or newer is required; found $(python3 --version)." >&2
  exit 1
fi

install -d -m 0755 /usr/share/keyrings
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
  | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
  | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
apt-get update
apt-get install -y caddy

if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$DEPLOY_USER"
fi
if ! getent group "$DEPLOY_USER" >/dev/null 2>&1; then
  groupadd --system "$DEPLOY_USER"
fi
usermod --gid "$DEPLOY_USER" --shell /bin/bash "$DEPLOY_USER"
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 0700 "/home/$DEPLOY_USER/.ssh"
touch "/home/$DEPLOY_USER/.ssh/authorized_keys"
if [[ -n "$DEPLOY_SSH_PUBLIC_KEY" ]]; then
  grep -qxF "$DEPLOY_SSH_PUBLIC_KEY" "/home/$DEPLOY_USER/.ssh/authorized_keys" \
    || printf '%s\n' "$DEPLOY_SSH_PUBLIC_KEY" >>"/home/$DEPLOY_USER/.ssh/authorized_keys"
fi
chown "$DEPLOY_USER:$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh/authorized_keys"
chmod 0600 "/home/$DEPLOY_USER/.ssh/authorized_keys"

install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 0755 \
  "$APP_DIR" "$APP_DIR/releases"
touch "$ENV_FILE"
chown root:"$DEPLOY_USER" "$ENV_FILE"
chmod 0640 "$ENV_FILE"

env_value() {
  awk -F= -v key="$1" '$1 == key { sub(/^[^=]*=/, ""); print; exit }' "$ENV_FILE"
}

set_env_value() {
  local key="$1"
  local value="$2"
  local temp_file
  temp_file="$(mktemp "$APP_DIR/.env.XXXXXX")"
  if [[ -f "$ENV_FILE" ]]; then
    grep -v "^${key}=" "$ENV_FILE" >"$temp_file" || true
  fi
  printf '%s=%s\n' "$key" "$value" >>"$temp_file"
  chown root:"$DEPLOY_USER" "$temp_file"
  chmod 0640 "$temp_file"
  mv "$temp_file" "$ENV_FILE"
}

ensure_secret() {
  local key="$1"
  local current
  current="$(env_value "$key")"
  if [[ -z "$current" ]]; then
    set_env_value "$key" "$(openssl rand -hex 32)"
  fi
}

if [[ -z "$(env_value DOMAIN)" ]]; then
  set_env_value DOMAIN "${DOMAIN:-nri360hub.com}"
fi
if [[ ! "$(env_value DOMAIN)" =~ ^[A-Za-z0-9.-]+$ ]]; then
  echo "DOMAIN in $ENV_FILE must be a hostname without a scheme or path." >&2
  exit 1
fi

ensure_secret POSTGRES_PASSWORD
ensure_secret BACKUP_DB_PASSWORD
ensure_secret INTERNAL_TOKEN
ensure_secret IP_HASH_SALT
ensure_secret CLIENT_AUTH_SECRET
set_env_value ENVIRONMENT production

POSTGRES_PASSWORD="$(env_value POSTGRES_PASSWORD)"
if [[ ! "$POSTGRES_PASSWORD" =~ ^[A-Fa-f0-9]{32,128}$ ]]; then
  echo "POSTGRES_PASSWORD must be a 32- to 128-character hexadecimal secret." >&2
  exit 1
fi
BACKUP_DB_PASSWORD="$(env_value BACKUP_DB_PASSWORD)"
if [[ ! "$BACKUP_DB_PASSWORD" =~ ^[A-Fa-f0-9]{32,128}$ ]]; then
  echo "BACKUP_DB_PASSWORD must be a 32- to 128-character hexadecimal secret." >&2
  exit 1
fi
INTERNAL_TOKEN="$(env_value INTERNAL_TOKEN)"
if [[ ! "$INTERNAL_TOKEN" =~ ^[A-Za-z0-9_-]+$ ]]; then
  echo "INTERNAL_TOKEN must contain only letters, numbers, underscores, or hyphens." >&2
  exit 1
fi
DOMAIN="$(env_value DOMAIN)"
set_env_value DATABASE_URL \
  "postgresql+asyncpg://nri360:${POSTGRES_PASSWORD}@127.0.0.1:5432/nri360"

systemctl enable --now postgresql
if runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'nri360'" | grep -q 1; then
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 <<SQL
ALTER ROLE nri360 WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD '${POSTGRES_PASSWORD}';
SQL
else
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 <<SQL
CREATE ROLE nri360 LOGIN PASSWORD '${POSTGRES_PASSWORD}';
SQL
fi
if runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'nri360_backup'" | grep -q 1; then
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 <<SQL
ALTER ROLE nri360_backup WITH LOGIN CREATEDB NOSUPERUSER NOCREATEROLE NOREPLICATION PASSWORD '${BACKUP_DB_PASSWORD}';
SQL
else
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 <<SQL
CREATE ROLE nri360_backup LOGIN CREATEDB PASSWORD '${BACKUP_DB_PASSWORD}';
SQL
fi
if ! runuser -u postgres -- psql -tAc \
  "SELECT 1 FROM pg_database WHERE datname = 'nri360'" | grep -q 1; then
  runuser -u postgres -- createdb --owner=nri360 nri360
fi
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "ALTER DATABASE nri360 OWNER TO nri360"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "GRANT CONNECT ON DATABASE nri360 TO nri360_backup"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "GRANT USAGE ON SCHEMA public TO nri360_backup"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "GRANT SELECT ON ALL TABLES IN SCHEMA public TO nri360_backup"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO nri360_backup"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "ALTER DEFAULT PRIVILEGES FOR ROLE nri360 IN SCHEMA public GRANT SELECT ON TABLES TO nri360_backup"
runuser -u postgres -- psql -v ON_ERROR_STOP=1 -d nri360 \
  -c "ALTER DEFAULT PRIVILEGES FOR ROLE nri360 IN SCHEMA public GRANT SELECT ON SEQUENCES TO nri360_backup"

cat >"$APP_DIR/web.env" <<EOF
NODE_ENV=production
HOSTNAME=127.0.0.1
PORT=3000
NRI360_API_URL=http://127.0.0.1:8000
INTERNAL_TOKEN=${INTERNAL_TOKEN}
EOF
chown root:"$DEPLOY_USER" "$APP_DIR/web.env"
chmod 0640 "$APP_DIR/web.env"

cat >/etc/systemd/system/nri360-api.service <<EOF
[Unit]
Description=NRI360 FastAPI service
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=${DEPLOY_USER}
Group=${DEPLOY_USER}
WorkingDirectory=/opt/nri360/current/api
EnvironmentFile=/opt/nri360/.env
ExecStart=/opt/nri360/current/api/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 2
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/nri360

[Install]
WantedBy=multi-user.target
EOF

cat >/etc/systemd/system/nri360-web.service <<EOF
[Unit]
Description=NRI360 Next.js service
After=network.target nri360-api.service

[Service]
Type=simple
User=${DEPLOY_USER}
Group=${DEPLOY_USER}
WorkingDirectory=/opt/nri360/current/web
EnvironmentFile=/opt/nri360/web.env
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/nri360

[Install]
WantedBy=multi-user.target
EOF

cat >/etc/caddy/Caddyfile <<'EOF'
{$DOMAIN}, www.{$DOMAIN}, careerorch.{$DOMAIN}, edu.{$DOMAIN}, wealth.{$DOMAIN}, immi.{$DOMAIN} {
	encode zstd gzip
	@www host www.{$DOMAIN}
	redir @www https://{$DOMAIN}{uri} permanent
	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
		X-Content-Type-Options "nosniff"
		X-Frame-Options "SAMEORIGIN"
		Referrer-Policy "strict-origin-when-cross-origin"
		-Server
	}
	reverse_proxy 127.0.0.1:3000
}
EOF
cat >/etc/caddy/nri360.env <<EOF
DOMAIN=${DOMAIN}
EOF
chmod 0644 /etc/caddy/nri360.env
install -d -m 0755 /etc/systemd/system/caddy.service.d
cat >/etc/systemd/system/caddy.service.d/nri360.conf <<'EOF'
[Service]
EnvironmentFile=/etc/caddy/nri360.env
EOF
DOMAIN="$DOMAIN" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile

SYSTEMCTL="$(command -v systemctl)"
JOURNALCTL="$(command -v journalctl)"
cat >/etc/sudoers.d/nri360-deploy <<EOF
${DEPLOY_USER} ALL=(root) NOPASSWD: ${SYSTEMCTL} restart nri360-api.service, ${SYSTEMCTL} restart nri360-web.service, ${SYSTEMCTL} stop nri360-api.service, ${SYSTEMCTL} stop nri360-web.service, ${JOURNALCTL} -u nri360-api.service -f, ${JOURNALCTL} -u nri360-web.service -f, ${JOURNALCTL} -u caddy.service -f, /usr/bin/sudoedit /opt/nri360/.env
EOF
chmod 0440 /etc/sudoers.d/nri360-deploy
visudo -cf /etc/sudoers.d/nri360-deploy

systemctl daemon-reload
systemctl enable nri360-api.service nri360-web.service
systemctl enable --now caddy
systemctl restart caddy

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

if [[ -d /etc/ssh/sshd_config.d ]]; then
  cat >/etc/ssh/sshd_config.d/99-nri360-hardening.conf <<'EOF'
PasswordAuthentication no
PermitRootLogin no
EOF
  sshd -t
  systemctl reload ssh
fi

echo "Native NRI360 server setup complete."
echo "Edit $ENV_FILE to configure optional email settings, then deploy from the Linode Actions runner."
if [[ -z "$DEPLOY_SSH_PUBLIC_KEY" ]]; then
  echo "No deploy SSH key was added; use the Linode console for server administration."
fi

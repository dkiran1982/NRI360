#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 Linode. Run as root:
#   curl -fsSL <raw-url-of-this-file> | bash   (or copy it over and run: bash setup-server.sh)
set -euo pipefail

DEPLOY_USER="${DEPLOY_USER:-deploy}"
DEPLOY_SSH_PUBLIC_KEY="${DEPLOY_SSH_PUBLIC_KEY:-}"
APP_DIR="/opt/nri360"

if [ -n "$DEPLOY_SSH_PUBLIC_KEY" ] && ! ssh-keygen -l -f <(printf '%s\n' "$DEPLOY_SSH_PUBLIC_KEY") >/dev/null 2>&1; then
  echo "DEPLOY_SSH_PUBLIC_KEY is not a valid public SSH key." >&2
  exit 1
fi

echo "==> Updating packages"
apt-get update -y && DEBIAN_FRONTEND=noninteractive apt-get upgrade -y
apt-get install -y ca-certificates curl ufw fail2ban unattended-upgrades restic python3

echo "==> Automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Firewall: SSH, HTTP, HTTPS only"
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sh
fi

echo "==> Swap (helps 1 GB and 2 GB plans)"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Deploy user (SSH key login only)"
if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$DEPLOY_USER"
fi
usermod -aG docker "$DEPLOY_USER"
mkdir -p "/home/$DEPLOY_USER/.ssh"
if [ -f /root/.ssh/authorized_keys ]; then
  cp /root/.ssh/authorized_keys "/home/$DEPLOY_USER/.ssh/authorized_keys"
fi
if [ -n "$DEPLOY_SSH_PUBLIC_KEY" ]; then
  touch "/home/$DEPLOY_USER/.ssh/authorized_keys"
  if ! grep -qxF -- "$DEPLOY_SSH_PUBLIC_KEY" "/home/$DEPLOY_USER/.ssh/authorized_keys"; then
    printf '%s\n' "$DEPLOY_SSH_PUBLIC_KEY" >> "/home/$DEPLOY_USER/.ssh/authorized_keys"
  fi
fi
if [ ! -s "/home/$DEPLOY_USER/.ssh/authorized_keys" ]; then
  echo "No SSH public keys found for $DEPLOY_USER. Add one to /root/.ssh/authorized_keys or set DEPLOY_SSH_PUBLIC_KEY." >&2
  exit 1
fi
chown -R "$DEPLOY_USER:$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
chmod 700 "/home/$DEPLOY_USER/.ssh"
chmod 600 "/home/$DEPLOY_USER/.ssh/authorized_keys"

echo "==> Disable password and root SSH login"
sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config
sed -i 's/^#\?PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config
systemctl restart ssh || systemctl restart sshd

echo "==> App folder"
mkdir -p "$APP_DIR"
chown "$DEPLOY_USER:$DEPLOY_USER" "$APP_DIR"

cat <<MSG

Done. Next steps:
  1. From your computer, test:  ssh $DEPLOY_USER@<linode-ip>
  2. Copy docker-compose.yml and Caddyfile into $APP_DIR
  3. Create $APP_DIR/.env with INTAKE_WEBHOOK_URL=... (server-only secrets)
  4. Push to GitHub: the workflow builds the image and deploys it here.
MSG

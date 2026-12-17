#!/usr/bin/env bash
# Run ONCE by you, interactively, on the server:  ssh -t root@<server> 'bash /root/offsite-install/offsite-setup.sh'
# Asks for the Backblaze key ID, application key and bucket name (typed hidden, saved only in /root/.offsite.env, mode 600),
# creates the encryption passphrase if it does not exist, and tests the connection. Nothing is echoed back.
set -euo pipefail
umask 077
ENV_FILE=/root/.offsite.env; PASS_FILE=/root/.offsite-passphrase
read -r -p "Backblaze keyID: " B2_KEY_ID
read -r -s -p "Backblaze applicationKey (hidden): " B2_APP_KEY; echo
read -r -p "Bucket name: " B2_BUCKET
printf 'B2_KEY_ID=%q\nB2_APP_KEY=%q\nB2_BUCKET=%q\n' "$B2_KEY_ID" "$B2_APP_KEY" "$B2_BUCKET" >"$ENV_FILE"; chmod 600 "$ENV_FILE"
if [ ! -s "$PASS_FILE" ]; then head -c 36 /dev/urandom | base64 | tr -d '\n=' >"$PASS_FILE"; chmod 600 "$PASS_FILE"; echo "Created a new encryption passphrase at $PASS_FILE"; fi
export RCLONE_B2_ACCOUNT="$B2_KEY_ID" RCLONE_B2_KEY="$B2_APP_KEY"
if rclone lsd ":b2:$B2_BUCKET" >/dev/null 2>&1 || rclone lsf ":b2:$B2_BUCKET" >/dev/null 2>&1; then echo "Connection to bucket OK."; else echo "Could not reach the bucket. Check the key ID, key and bucket name, then run this again."; exit 1; fi

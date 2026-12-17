#!/usr/bin/env bash
# Encrypts the newest local backups and uploads them to a private Backblaze B2 bucket. Run from cron after the
# nightly backup. Files are encrypted on the server (GPG, AES-256) BEFORE upload, so B2 only ever sees ciphertext.
#   offsite-backup.sh            upload recent backups, prune remote copies older than $KEEP_DAYS
#   offsite-backup.sh --list     list what is in the bucket
# Settings live in /root/.offsite.env (mode 600): B2_KEY_ID, B2_APP_KEY, B2_BUCKET. Never printed or logged.
set -uo pipefail
SRC="${OFFSITE_SRC:-/root/backups}"
ENV_FILE="${OFFSITE_ENV:-/root/.offsite.env}"
PASS_FILE="${OFFSITE_PASS:-/root/.offsite-passphrase}"
LOG="${OFFSITE_LOG:-/var/log/offsite-backup.log}"
STATE="${OFFSITE_STATE:-/var/lib/nri360-watchdog/offsite-last-ok}"
KEEP_DAYS="${OFFSITE_KEEP_DAYS:-30}"
MAIL="${WATCHDOG_MAIL:-/usr/local/sbin/nri360-watchdog-mail.py}"

log() { echo "$(date -Is) $*" >>"$LOG"; }
fail() {
  log "FAILED: $1"
  printf 'The off-site backup to Backblaze B2 failed:\n\n%s\n\nLog: %s\n' "$1" "$LOG" | python3 "$MAIL" "[NRI360] ALERT: off-site backup failed" 2>>"$LOG" || true
  exit 1
}

[ -r "$ENV_FILE" ] && [ -r "$PASS_FILE" ] || fail "missing $ENV_FILE or $PASS_FILE (run offsite-setup.sh)"
# shellcheck disable=SC1090
. "$ENV_FILE"
export RCLONE_B2_ACCOUNT="$B2_KEY_ID" RCLONE_B2_KEY="$B2_APP_KEY"
REMOTE=":b2:${B2_BUCKET}/nri360"

if [ "${1:-}" = "--list" ]; then rclone lsl "$REMOTE" 2>&1 | awk '{print $1, $4}'; exit 0; fi

stage="$(mktemp -d /var/tmp/offsite.XXXXXX)"; chmod 700 "$stage"
trap 'rm -rf "$stage"' EXIT

# Everything written to the backup folder in the last 30 hours (the nightly run plus any manual/pre-deploy dumps).
count=0
while IFS= read -r -d '' f; do
  gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-file "$PASS_FILE" \
      --symmetric --cipher-algo AES256 -o "$stage/$(basename "$f").gpg" "$f" 2>>"$LOG" || fail "encrypting $(basename "$f") failed"
  count=$((count + 1))
done < <(find "$SRC" -maxdepth 1 -type f -mmin -1800 -print0)
[ "$count" -gt 0 ] || fail "no backup files newer than 30 hours in $SRC"

out="$(rclone copy "$stage" "$REMOTE" --transfers 2 --checksum 2>&1)" || fail "upload failed: $(echo "$out" | tail -2 | cut -c1-300)"
rclone delete "$REMOTE" --min-age "${KEEP_DAYS}d" >>"$LOG" 2>&1 || log "remote prune warning"

# Verify what we uploaded is really there with the right size.
for f in "$stage"/*.gpg; do
  want="$(stat -c %s "$f")"
  got="$(rclone size --json "$REMOTE/$(basename "$f")" 2>/dev/null | python3 -c 'import sys,json;print(json.load(sys.stdin)["bytes"])' 2>/dev/null || echo 0)"
  [ "$got" = "$want" ] || fail "verification failed for $(basename "$f") (uploaded $got of $want bytes)"
done
date +%s >"$STATE"
log "ok: $count file(s) encrypted and uploaded, remote copies older than ${KEEP_DAYS}d pruned"
[ -f "$LOG" ] && [ "$(stat -c %s "$LOG")" -gt 1048576 ] && tail -n 500 "$LOG" >"$LOG.tmp" && mv "$LOG.tmp" "$LOG"
exit 0

#!/usr/bin/env bash
# NRI360 watchdog: run every 10 minutes from cron (see install-watchdog.sh).
# Checks the public site, containers, disk, memory, backup age and TLS certificate, and emails once when a check
# starts failing (then again every 6 hours while it still fails) and once when it recovers.
#
#   watchdog.sh              normal run (cron)
#   watchdog.sh --dry-run    print every check result; send nothing, change no state
#   watchdog.sh --test-email send one test message to prove email works
set -u

SITE_URL="${WATCHDOG_SITE_URL:-https://nri360hub.com}"
DOMAIN="${WATCHDOG_DOMAIN:-nri360hub.com}"
BACKUP_DIR="${WATCHDOG_BACKUP_DIR:-/root/backups}"
STATE_DIR="${WATCHDOG_STATE_DIR:-/var/lib/nri360-watchdog}"
LOG="${WATCHDOG_LOG:-/var/log/nri360-watchdog.log}"
MAIL="${WATCHDOG_MAIL:-/usr/local/sbin/nri360-watchdog-mail.py}"
DISK_MAX_PCT="${WATCHDOG_DISK_MAX_PCT:-85}"
MEM_MIN_MB="${WATCHDOG_MEM_MIN_MB:-150}"
BACKUP_MAX_HOURS="${WATCHDOG_BACKUP_MAX_HOURS:-26}"
CERT_MIN_DAYS="${WATCHDOG_CERT_MIN_DAYS:-14}"
REALERT_SECONDS=$((6 * 3600))

DRY=0; TEST=0
case "${1:-}" in --dry-run) DRY=1 ;; --test-email) TEST=1 ;; esac
now=$(date +%s)
host="${WATCHDOG_NAME:-$DOMAIN}"

send() { # subject, body (stdin)
  if [ "$DRY" = 1 ]; then echo "--- would email: $1"; cat; return 0; fi
  python3 "$MAIL" "$1" 2>>"$LOG" || echo "$(date -Is) email failed" >>"$LOG"
}

if [ "$TEST" = 1 ]; then
  printf 'This is a test message from the NRI360 watchdog on %s.\nIf you can read this, alert emails work.\n' "$host" | send "NRI360 watchdog test"
  exit 0
fi

[ "$DRY" = 1 ] || mkdir -p "$STATE_DIR"
alerts=""; recoveries=""
# check <id> <ok:0|1> <message>
check() {
  local id="$1" ok="$2" msg="$3" f="$STATE_DIR/$1"
  if [ "$DRY" = 1 ]; then printf '%-12s %s  %s\n' "$id" "$([ "$ok" = 0 ] && echo OK  || echo FAIL)" "$msg"; return; fi
  if [ "$ok" = 0 ]; then
    if [ -f "$f" ]; then recoveries="${recoveries}- ${id}: back to normal (${msg})\n"; rm -f "$f"; fi
  else
    local last=0; [ -f "$f" ] && last=$(cat "$f")
    if [ ! -f "$f" ] || [ $((now - last)) -ge "$REALERT_SECONDS" ]; then
      alerts="${alerts}- ${id}: ${msg}\n"; echo "$now" >"$f"
    fi
  fi
}

# 1. public site + API + database, as a visitor reaches it
body=$(curl -fsS --max-time 20 "$SITE_URL/api/health" 2>&1); rc=$?
if [ $rc = 0 ] && printf '%s' "$body" | grep -q '"ok":true'; then check site 0 "health ok"
else check site 1 "$SITE_URL/api/health failed (curl exit $rc): $(printf '%s' "$body" | head -c 160)"; fi

# 2. containers healthy
bad=""
for c in web api db; do
  st=$(docker inspect --format '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}-{{end}}' "nri360-$c-1" 2>/dev/null || echo "missing")
  [ "$st" = "running healthy" ] || bad="$bad $c($st)"
done
[ -z "$bad" ] && check containers 0 "web api db healthy" || check containers 1 "not healthy:$bad"

# 3. disk
pct=$(df --output=pcent / | tail -1 | tr -dc '0-9')
[ "${pct:-100}" -lt "$DISK_MAX_PCT" ] && check disk 0 "${pct}% used" || check disk 1 "root disk ${pct}% full (limit ${DISK_MAX_PCT}%)"

# 4. memory (available RAM)
avail=$(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo)
[ "${avail:-0}" -ge "$MEM_MIN_MB" ] && check memory 0 "${avail} MB available" || check memory 1 "only ${avail} MB RAM available (min ${MEM_MIN_MB}); the server may start killing processes"

# 5. newest database backup
newest=$(ls -t "$BACKUP_DIR"/nri360-pg_*.sql.gz 2>/dev/null | head -1)
if [ -z "$newest" ]; then check backup 1 "no database backup found in $BACKUP_DIR"
else
  age_h=$(( (now - $(stat -c %Y "$newest")) / 3600 ))
  [ "$age_h" -lt "$BACKUP_MAX_HOURS" ] && check backup 0 "newest backup ${age_h}h old" || check backup 1 "newest backup is ${age_h}h old (limit ${BACKUP_MAX_HOURS}h): $(basename "$newest")"
fi

# 6. certificate expiry
end=$(echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
if [ -n "$end" ]; then
  days=$(( ($(date -d "$end" +%s) - now) / 86400 ))
  [ "$days" -ge "$CERT_MIN_DAYS" ] && check cert 0 "${days} days left" || check cert 1 "TLS certificate expires in ${days} days (auto-renewal should have run)"
else check cert 1 "could not read the TLS certificate on port 443"; fi

[ "$DRY" = 1 ] && exit 0
if [ -n "$alerts" ]; then
  printf 'Problems on %s at %s:\n\n%b\nThis repeats every 6 hours until fixed. Recovered checks are reported once.\n' "$host" "$(date '+%Y-%m-%d %H:%M %Z')" "$alerts" | send "[NRI360] ALERT: problem on $host"
  echo "$(date -Is) alert: $(printf '%b' "$alerts" | tr '\n' ' ')" >>"$LOG"
fi
if [ -n "$recoveries" ]; then
  printf 'Recovered on %s at %s:\n\n%b' "$host" "$(date '+%Y-%m-%d %H:%M %Z')" "$recoveries" | send "[NRI360] Recovered on $host"
  echo "$(date -Is) recovered: $(printf '%b' "$recoveries" | tr '\n' ' ')" >>"$LOG"
fi
# keep the log small
[ -f "$LOG" ] && [ "$(stat -c %s "$LOG")" -gt 1048576 ] && tail -n 500 "$LOG" >"$LOG.tmp" && mv "$LOG.tmp" "$LOG"
exit 0

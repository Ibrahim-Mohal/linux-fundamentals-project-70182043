#!/usr/bin/env bash
# Checks HTTP status of /health.txt, logs the timestamped result, and exits 0 on 200 or 1 otherwise.

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

URL="${1:-http://localhost/health.txt}"
LOG_DIR="$HOME/logs"
LOG_FILE="$LOG_DIR/healthcheck.log"

# Validate input URL format
if [[ ! "$URL" =~ ^https?:// ]]; then
  echo "Error: Invalid URL '$URL'. Usage: $0 [http://host/health.txt]" >&2
  exit 2
fi

mkdir -p "$LOG_DIR" || {
  echo "Error: Could not create log directory '$LOG_DIR'." >&2
  exit 1
}

TIMESTAMP="$(date '+%Y-%m-%d %H:%M:%S')"
STATUS_CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$URL")" || STATUS_CODE="000"

if [[ "$STATUS_CODE" == "200" ]]; then
  echo "$TIMESTAMP | OK | HTTP $STATUS_CODE | $URL" >> "$LOG_FILE"
  echo "Health check passed (HTTP 200)."
  exit 0
else
  echo "$TIMESTAMP | FAIL | HTTP $STATUS_CODE | $URL" >> "$LOG_FILE"
  echo "Error: Health check failed for $URL (HTTP status: $STATUS_CODE)." >&2
  exit 1
fi
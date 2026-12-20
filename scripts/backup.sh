#!/usr/bin/env bash
# Creates a timestamped tar.gz backup of the site/ folder in ~/backups and keeps only the latest 3 backups.

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
SOURCE_DIR="${1:-$PROJECT_DIR/site}"
BACKUP_DIR="$HOME/backups"

# Validate source folder input
if [[ ! -d "$SOURCE_DIR" ]]; then
  echo "Error: Source directory '$SOURCE_DIR' does not exist." >&2
  exit 2
fi

mkdir -p "$BACKUP_DIR" || {
  echo "Error: Could not create backup directory '$BACKUP_DIR'." >&2
  exit 1
}

TIMESTAMP="$(date '+%Y%m%d_%H%M%S')"
ARCHIVE="$BACKUP_DIR/site_backup_${TIMESTAMP}.tar.gz"

if ! tar -czf "$ARCHIVE" -C "$(dirname "$SOURCE_DIR")" "$(basename "$SOURCE_DIR")"; then
  echo "Error: Failed to create backup archive '$ARCHIVE'." >&2
  exit 1
fi

# Retain only the 3 most recent backups
ls -1t "$BACKUP_DIR"/site_backup_*.tar.gz 2>/dev/null | tail -n +4 | xargs -r rm -f

echo "$(date '+%Y-%m-%d %H:%M:%S') | Backup created: $ARCHIVE"
exit 0
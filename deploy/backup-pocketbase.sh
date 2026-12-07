#!/usr/bin/env bash
# Daily PocketBase backup script for Zone.ee VPS (SQLite + uploaded files).
# Uses PocketBase's built-in backup API or volume snapshot; retains 30 days locally.
#
# Install via crontab -e:
#   30 3 * * * /opt/estplast/deploy/backup-pocketbase.sh >> /var/log/estplast-backup.log 2>&1
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/estplast}"
CONTAINER_ENGINE="${CONTAINER_ENGINE:-podman}"
VOLUME_NAME="${VOLUME_NAME:-deploy_pb_data}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
STAMP="$(date +%Y-%m-%d_%H%M%S)"
ARCHIVE="${BACKUP_DIR}/estplast-pb-${STAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -Iseconds)] Starting PocketBase backup -> ${ARCHIVE}"
"${CONTAINER_ENGINE}" run --rm \
  -v "${VOLUME_NAME}:/data:ro" \
  -v "${BACKUP_DIR}:/backup" \
  docker.io/library/alpine:3.21 \
  sh -c "tar -czf /backup/$(basename "${ARCHIVE}") -C /data ."

find "${BACKUP_DIR}" -name "estplast-pb-*.tar.gz" -type f -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -Iseconds)] Backup complete ($(du -h "${ARCHIVE}" | cut -f1))."

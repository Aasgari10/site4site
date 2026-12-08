#!/usr/bin/env bash
# A backup of site4site: the whole database (pg_dump, custom format) and the uploaded files, in one
# .tar.gz in /srv/site4site/backups. Keeps 14 days of nightly backups and the 10 newest pre-deploy ones;
# "latest.tar.gz" always points at the newest. Run as the user "site4site" (systemd timer, or deploy.sh).
#
#   backup.sh [nightly|predeploy|manual]

set -euo pipefail

APP=site4site
ROOT=${SITE4SITE_ROOT:-/srv/$APP}
ENV_FILE=${SITE4SITE_ENV:-/etc/$APP/api.env}
KIND="${1:-manual}"
DIR="$ROOT/backups"

if [ -z "${DATABASE_URL:-}" ]; then
  set -a
  . "$ENV_FILE"
  set +a
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
NAME="$APP-$KIND-$STAMP"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# pg_dump does not accept Prisma's "?schema=" parameter.
pg_dump --format=custom --no-owner --dbname="${DATABASE_URL%%\?*}" --file="$WORK/database.dump"
tar -C "$ROOT/shared" -cf "$WORK/uploads.tar" uploads
printf 'site4site backup\nkind: %s\ndate: %s\nhost: %s\n' "$KIND" "$(date -Iseconds)" "$(hostname)" > "$WORK/README.txt"

umask 077
tar -C "$WORK" -czf "$DIR/$NAME.tar.gz" database.dump uploads.tar README.txt
ln -sfn "$NAME.tar.gz" "$DIR/latest.tar.gz"

find "$DIR" -name "$APP-nightly-*.tar.gz" -mtime +14 -delete
ls -1t "$DIR"/$APP-predeploy-*.tar.gz 2>/dev/null | tail -n +11 | xargs -r rm -f --

echo "Backup: $DIR/$NAME.tar.gz ($(du -h "$DIR/$NAME.tar.gz" | cut -f1))"

#!/usr/bin/env bash
# Puts a backup (from backup.sh) back: the database is replaced by the one in the backup and the
# uploaded files by its files. The site is stopped meanwhile. Run as root.
#
#   restore.sh /srv/site4site/backups/site4site-nightly-20261209-033000.tar.gz
#
# Everything written after that backup is lost, so it first takes a backup of the present state.

set -euo pipefail

APP=site4site
ROOT=${SITE4SITE_ROOT:-/srv/$APP}
ENV_FILE=${SITE4SITE_ENV:-/etc/$APP/api.env}
FILE="${1:?usage: restore.sh <backup .tar.gz>}"
[ -f "$FILE" ] || { echo "✗ $FILE not found"; exit 1; }
[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }

read -r -p "The database and uploads will be replaced by $(basename "$FILE"). Type yes to go on: " ok
[ "$ok" = yes ] || { echo "Stopped."; exit 1; }

set -a
. "$ENV_FILE"
set +a
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
tar -C "$WORK" -xzf "$FILE"
[ -f "$WORK/database.dump" ] && [ -f "$WORK/uploads.tar" ] || { echo "✗ Not a site4site backup"; exit 1; }

echo "▶ Backup of the present state first"
sudo -u $APP --preserve-env=DATABASE_URL "$ROOT/bin/backup.sh" before-restore

# The backup goes into a new database first; the live one is replaced only once that has fully worked,
# so a failed restore leaves the site as it was.
echo "▶ Loading the backup into a new database"
sudo -u postgres dropdb --if-exists ${APP}_restore
sudo -u postgres createdb -O $APP ${APP}_restore
# pg_restore reads the file from stdin: the postgres user cannot open root's temporary folder.
if ! sudo -u postgres pg_restore --no-owner --role=$APP --exit-on-error --dbname=${APP}_restore < "$WORK/database.dump"; then
  sudo -u postgres dropdb --if-exists ${APP}_restore
  echo "✗ The backup could not be loaded; nothing was changed."
  exit 1
fi
mkdir "$WORK/files" && tar -C "$WORK/files" -xf "$WORK/uploads.tar"

echo "▶ Stopping the site and swapping"
systemctl stop $APP-api
# Connections can take a moment to close after the service stops: try the rename a few times.
for i in $(seq 1 15); do
  sudo -u postgres psql -q -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$APP' AND pid <> pg_backend_pid()" >/dev/null
  sudo -u postgres psql -q -c "ALTER DATABASE $APP RENAME TO ${APP}_old" 2>/dev/null && break
  [ "$i" = 15 ] && { echo "✗ The database is still in use; nothing was changed."; systemctl start $APP-api; exit 1; }
  sleep 1
done
sudo -u postgres psql -q -c "ALTER DATABASE ${APP}_restore RENAME TO $APP"
sudo -u postgres dropdb ${APP}_old
rm -rf "$ROOT/shared/uploads"
mv "$WORK/files/uploads" "$ROOT/shared/uploads"
chown -R $APP:$APP "$ROOT/shared/uploads"

echo "▶ Starting the site"
systemctl start $APP-api
sleep 3
systemctl is-active --quiet $APP-api && echo "✓ Restored from $(basename "$FILE")" || echo "✗ The service did not start: journalctl -u $APP-api -n 50"

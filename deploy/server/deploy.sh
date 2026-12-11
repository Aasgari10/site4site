#!/usr/bin/env bash
# Puts a release live. Run by GitHub Actions as the user "site4site", after it has copied the release
# to /srv/site4site/releases/<id>/ (the built app, its production node_modules and its own Node).
#
#   deploy.sh <id>
#
# 1. backs up the database and uploads (the deploy stops if that fails);
# 2. applies new database migrations and adds new templates (seed);
# 3. points /srv/site4site/current at the release and restarts the service;
# 4. checks /api/health; if it does not answer within a minute, points back at the previous release
#    and restarts it (migrations are not undone: the backup of step 1 is there for that);
# 5. keeps the five newest releases.

set -euo pipefail

APP=site4site
ROOT=${SITE4SITE_ROOT:-/srv/$APP}
ENV_FILE=${SITE4SITE_ENV:-/etc/$APP/api.env}
KEEP=5
HEALTH_URL=http://127.0.0.1:4000/api/health
# Tests replace the restart (there is no systemd in a container).
RESTART=${SITE4SITE_RESTART:-"sudo /usr/bin/systemctl restart $APP-api"}

ID="${1:?usage: deploy.sh <release id>}"
REL="$ROOT/releases/$ID"
[ -x "$REL/node/bin/node" ] && [ -f "$REL/apps/api/dist/index.js" ] || { echo "✗ $REL is not a complete release"; exit 1; }

say() { printf '\033[1;36m▶ %s\033[0m\n' "$*"; }
NODE="$REL/node/bin/node"

set -a
. "$ENV_FILE"
set +a

# The server's helper scripts follow the release (setup.sh installed the first copies).
install -m 755 "$REL/deploy/server/deploy.sh" "$REL/deploy/server/backup.sh" "$ROOT/bin/"

say "Backup before deploy"
"$ROOT/bin/backup.sh" predeploy

say "Database migrations"
(cd "$REL/apps/api" && "$NODE" "$REL/node_modules/prisma/build/index.js" migrate deploy --schema prisma/schema.prisma)

say "Templates (seed)"
(cd "$REL/apps/api" && "$NODE" dist/seed.js)

# Uploads live outside the releases, so every release sees the same files.
ln -sfn "$ROOT/shared/uploads" "$REL/apps/api/uploads"

PREV="$(readlink -f "$ROOT/current" 2>/dev/null || true)"
switch() {
  ln -sfn "$1" "$ROOT/current.next"
  mv -T "$ROOT/current.next" "$ROOT/current"
}

say "Switch to $ID and restart"
switch "$REL"
$RESTART

healthy() {
  for _ in $(seq 1 30); do
    curl -fsS --max-time 3 "$HEALTH_URL" >/dev/null 2>&1 && return 0
    sleep 2
  done
  return 1
}

if healthy; then
  say "Live: $ID"
else
  echo "✗ The new release did not answer $HEALTH_URL."
  if [ -n "$PREV" ] && [ -d "$PREV" ] && [ "$PREV" != "$REL" ]; then
    say "Rolling back to $(basename "$PREV")"
    switch "$PREV"
    $RESTART
    healthy && echo "Back on $(basename "$PREV")." || echo "✗ The previous release does not answer either; check: journalctl -u $APP-api -n 100"
  fi
  exit 1
fi

# nginx settings are installed by root (setup.sh), not by this script: say when the release has newer ones.
NGINX_SNIPPET=/etc/nginx/snippets/$APP-app.conf
if [ -f "$NGINX_SNIPPET" ] && ! cmp -s "$REL/deploy/server/nginx-site4site.conf" "$NGINX_SNIPPET"; then
  echo "⚠ This release has new nginx settings. Install them once as root:"
  echo "  install -m 644 $ROOT/current/deploy/server/nginx-site4site.conf $NGINX_SNIPPET && nginx -t && systemctl reload nginx"
fi

say "Keep the $KEEP newest releases"
cd "$ROOT/releases"
LIVE="$(basename "$(readlink -f "$ROOT/current")")"
# (grep finds nothing on the first deploy: that is fine, not a failure)
{ ls -1t | grep -vxF "$LIVE" || true; } | tail -n +"$KEEP" | while read -r old; do rm -rf -- "$old"; done
ls -1t

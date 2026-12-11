#!/usr/bin/env bash
# One-time preparation of an Ubuntu 24.04 server for site4site. Safe to run again: every step checks
# what is already there and keeps it (the database password and session secret are never replaced).
#
#   Run as root, from this folder copied to the server:
#     bash setup.sh "ssh-ed25519 AAAA… github-deploy"      the public deploy key GitHub Actions uses
#
# It sets up:
#   - a user "site4site" that owns the site and is the only one GitHub deploys as (with the key above);
#   - PostgreSQL with a database and user "site4site" (random password);
#   - /etc/site4site/api.env with the production settings (read by the service and the deploy);
#   - /srv/site4site: releases/, shared/uploads/, backups/, bin/ (scripts), current -> the live release;
#   - the systemd service "site4site-api" (Node on 127.0.0.1:4000) and nightly backups (systemd timer);
#   - nginx in front: the built web app, and /api, /s, /_assets, /_uploads and the pages passed to Node;
#   - automatic security updates, a 2 GB swap file, Tehran time.
# The domain and HTTPS come later, with domain.sh.

set -euo pipefail

[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }
. /etc/os-release
[ "${ID:-}" = ubuntu ] || echo "Warning: written for Ubuntu 24.04, this is ${PRETTY_NAME:-unknown}."

HERE="$(cd "$(dirname "$0")" && pwd)"
APP=site4site
ROOT=/srv/$APP
ENV_FILE=/etc/$APP/api.env
DEPLOY_KEY="${1:-}"

ipv6() { python3 -c "import socket; socket.socket(socket.AF_INET6)" 2>/dev/null; }
step() { printf '\n\033[1;36m▶ %s\033[0m\n' "$*"; }

step "Packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q nginx postgresql postgresql-client rsync curl ca-certificates certbot python3-certbot-nginx unattended-upgrades
dpkg-reconfigure -f noninteractive unattended-upgrades

step "Time zone and swap"
timedatectl set-timezone Asia/Tehran 2>/dev/null || ln -sf /usr/share/zoneinfo/Asia/Tehran /etc/localtime
if ! swapon --show 2>/dev/null | grep -q .; then
  if fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile; then
    grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  else
    echo "⚠ No swap file (not allowed here); going on without it."
    rm -f /swapfile
  fi
fi

step "User $APP and folders"
id -u $APP >/dev/null 2>&1 || useradd --system --create-home --home-dir $ROOT --shell /bin/bash $APP
install -d -o $APP -g $APP -m 755 $ROOT $ROOT/releases $ROOT/shared $ROOT/shared/uploads $ROOT/bin
install -d -o $APP -g $APP -m 750 $ROOT/backups
install -d -o $APP -g $APP -m 700 $ROOT/.ssh
if [ -n "$DEPLOY_KEY" ]; then
  touch $ROOT/.ssh/authorized_keys
  grep -qxF "$DEPLOY_KEY" $ROOT/.ssh/authorized_keys || echo "$DEPLOY_KEY" >> $ROOT/.ssh/authorized_keys
  chown $APP:$APP $ROOT/.ssh/authorized_keys && chmod 600 $ROOT/.ssh/authorized_keys
fi
install -o $APP -g $APP -m 755 "$HERE"/deploy.sh "$HERE"/backup.sh $ROOT/bin/
install -o root -g root -m 755 "$HERE"/restore.sh "$HERE"/domain.sh $ROOT/bin/
# The deploy may restart only this one service, nothing else.
cat > /etc/sudoers.d/$APP <<EOF
$APP ALL=(root) NOPASSWD: /usr/bin/systemctl restart $APP-api, /usr/bin/systemctl is-active $APP-api
EOF
chmod 440 /etc/sudoers.d/$APP
visudo -cf /etc/sudoers.d/$APP >/dev/null

step "PostgreSQL"
systemctl enable --now postgresql
install -d -o root -g $APP -m 750 /etc/$APP
if [ ! -f $ENV_FILE ]; then
  DB_PASS="$(openssl rand -hex 24)"
  SECRET="$(openssl rand -hex 32)"
  IP="$(curl -s4 --max-time 5 https://ifconfig.co || hostname -I | awk '{print $1}')"
  cat > $ENV_FILE <<EOF
# site4site production settings. Read by the service (systemd) and by each deploy.
# Change a value, then: systemctl restart site4site-api
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://$APP:$DB_PASS@127.0.0.1:5432/$APP
SESSION_SECRET=$SECRET
# The site's public address; domain.sh sets it to https://<domain>.
APP_URL=http://$IP
UPLOAD_DIR=$ROOT/shared/uploads
# No payment gateway yet: deposits are paid by card transfer.
PAYMENT_PROVIDER=none
AI_ENABLED=false
# Customers' sites on subdomains (<name>.<domain>) once a wildcard certificate exists; empty: /s/<name> only.
ROOT_DOMAIN=
EOF
  chown root:$APP $ENV_FILE && chmod 640 $ENV_FILE
fi
DB_PASS="$(sed -n 's#^DATABASE_URL=postgresql://[^:]*:\([^@]*\)@.*#\1#p' $ENV_FILE)"
sudo -u postgres psql -qtAc "SELECT 1 FROM pg_roles WHERE rolname='$APP'" | grep -q 1 ||
  sudo -u postgres psql -qc "CREATE ROLE $APP LOGIN PASSWORD '$DB_PASS'"
sudo -u postgres psql -qtAc "SELECT 1 FROM pg_database WHERE datname='$APP'" | grep -q 1 ||
  sudo -u postgres createdb -O $APP $APP

step "Service site4site-api"
cat > /etc/systemd/system/$APP-api.service <<EOF
[Unit]
Description=site4site API and site renderer
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
User=$APP
Group=$APP
WorkingDirectory=$ROOT/current/apps/api
EnvironmentFile=$ENV_FILE
ExecStart=$ROOT/current/node/bin/node dist/index.js
Restart=always
RestartSec=3
# Hardening: the app writes only to its uploads; the rest of the system is read-only to it.
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$ROOT/shared/uploads
ProtectKernelTunables=true
ProtectControlGroups=true

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/$APP-backup.service <<EOF
[Unit]
Description=site4site nightly backup (database and uploads)

[Service]
Type=oneshot
User=$APP
EnvironmentFile=$ENV_FILE
ExecStart=$ROOT/bin/backup.sh nightly
EOF
cat > /etc/systemd/system/$APP-backup.timer <<EOF
[Unit]
Description=site4site nightly backup

[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable $APP-api >/dev/null
systemctl enable --now $APP-backup.timer >/dev/null

step "nginx"
install -m 644 "$HERE"/nginx-site4site.conf /etc/nginx/snippets/$APP-app.conf
if [ ! -f /etc/nginx/sites-available/$APP ]; then
  cat > /etc/nginx/sites-available/$APP <<EOF
# Until a domain is set (domain.sh), the site answers on the server's IP.
server {
    listen 80 default_server;
$( ipv6 && echo "    listen [::]:80 default_server;")
    server_name _;
    include snippets/$APP-app.conf;
}
EOF
fi
ln -sf /etc/nginx/sites-available/$APP /etc/nginx/sites-enabled/$APP
rm -f /etc/nginx/sites-enabled/default
nginx -t -q || { echo "✗ nginx settings are not valid (nginx -t)"; exit 1; }
systemctl reload nginx

step "Done"
echo "Settings:   $ENV_FILE"
echo "Releases:   $ROOT/releases  (live: $ROOT/current)"
echo "Backups:    $ROOT/backups  (nightly at 03:30)"
[ -n "$DEPLOY_KEY" ] && echo "Deploy key: added for user $APP" || echo "Deploy key: none given; run again with the public key as the first argument."
echo "Next: run the first deploy from GitHub (Actions → Deploy → Run workflow)."

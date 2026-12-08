#!/usr/bin/env bash
# Puts the site on its domain with HTTPS (Let's Encrypt, renewed automatically). The first domain is the
# main one; "www." of it and every other domain given redirect to it (301). Run as root, once the domains'
# DNS A records point at this server.
#
#   domain.sh site4site.ir siteforsite.ir            [EMAIL=you@example.com for expiry notices]

set -euo pipefail

APP=site4site
ENV_FILE=/etc/$APP/api.env
MAIN="${1:?usage: domain.sh <main domain> [other domains…]}"
shift
OTHERS=("www.$MAIN")
for d in "$@"; do OTHERS+=("$d" "www.$d"); done
[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }
ipv6() { python3 -c "import socket; socket.socket(socket.AF_INET6)" 2>/dev/null; }

IP="$(curl -s4 --max-time 5 https://ifconfig.co || hostname -I | awk '{print $1}')"
for d in "$MAIN" "${OTHERS[@]}"; do
  got="$(getent ahostsv4 "$d" | awk 'NR==1{print $1}')"
  [ "$got" = "$IP" ] || echo "⚠ $d points at '${got:-nothing}', not $IP: its certificate will fail until its DNS A record is set."
done

cat > /etc/nginx/sites-available/$APP <<EOF
# The site on $MAIN. certbot adds the HTTPS parts below (listen 443, certificates, http→https).
server {
    listen 80;
$( ipv6 && echo "    listen [::]:80;")
    server_name $MAIN;
    include snippets/$APP-app.conf;
}

# Every other name goes to the main one, keeping the path.
server {
    listen 80;
$( ipv6 && echo "    listen [::]:80;")
    server_name ${OTHERS[*]};
    return 301 https://$MAIN\$request_uri;
}

# Anything else (the bare IP, unknown names): closed, so the site is not reachable under another name.
server {
    listen 80 default_server;
$( ipv6 && echo "    listen [::]:80 default_server;")
    server_name _;
    return 444;
}
EOF
nginx -t -q || { echo "✗ nginx settings are not valid (nginx -t)"; exit 1; }
systemctl reload nginx

ARGS=(-d "$MAIN")
for d in "${OTHERS[@]}"; do ARGS+=(-d "$d"); done
if [ -n "${EMAIL:-}" ]; then MAIL=(-m "$EMAIL"); else MAIL=(--register-unsafely-without-email); fi
certbot --nginx --non-interactive --agree-tos "${MAIL[@]}" --redirect --expand "${ARGS[@]}"

sed -i "s#^APP_URL=.*#APP_URL=https://$MAIN#" "$ENV_FILE"
systemctl restart $APP-api
echo "✓ https://$MAIN is live; ${OTHERS[*]} redirect to it. Certificates renew by themselves (certbot.timer)."

---
name: server
description: Work on the site4site production server — connecting over SSH, reading nginx logs for real visitor numbers and sources, checking the site after a deploy, restarts, nginx and security checks. Use when Ali asks about the server, visits from the logs, or anything he must run on the VPS.
---

# The server

Ubuntu 24.04 VPS (Parspack). Ali connects from Git Bash on Windows with an SSH key (it asks for the key's passphrase). The address is not in this public repo: ask him, or use the one he gives in the conversation.

**Always give the connect command first**, then each command in its own block, then `exit`:

```bash
ssh root@<server address>
```

Rules: commands that only read unless he asked for a change; never ask for passwords or keys; never `do-release-upgrade`; the admin password lives only in `/etc/site4site/api.env`; database backups stay on the server (never on GitHub). "System restart required" can wait for a quiet hour (`reboot`, the site returns by itself in a minute or two).

## Visits from the logs (until the admin visit numbers cover the period)

Logs keep about two weeks (`/var/log/nginx/access.log*`, read with `zcat -f`). Counting IPs over-counts: most traffic is scanners (`/boaform/…`, `/.env`, `/.git/config`, proxy probes). Real visitors are the IPs that load the app's script:

```bash
zcat -f /var/log/nginx/access.log* | grep -viE "bot|crawl|spider" | grep -E "GET /assets/index-[^ ]+\.js" | awk '{print $1}' | sort -u | wc -l
```

Per day: add `awk '{print substr($4,2,11), $1}' | sort -u | awk '{print $1}' | uniq -c`. Instagram in-app visitors have "Instagram" in the user agent; Telegram and WhatsApp usually send no referrer, so most real visits show as direct. Check secrets are not served: `curl -s -o /dev/null -w "%{http_code}\n" https://site4site.ir/.env` must give 404.

The admin overview («نمای کلی» → «آمار بازدید سایت») now counts visits by day, page, source and template without the logs.

## After a deploy

Deploy (GitHub Actions) backs up the database, runs migrations, switches the release, checks `/api/health` and warns when the nginx snippet in `deploy/server` differs from the installed one. If it warns, give Ali the exact copy-and-reload commands for the snippet.

# Deploying to a server

This guide is for an Ubuntu 24.04 server. The one-time steps, in order:

1. Make a deploy key for GitHub
2. Prepare the server with `setup.sh`
3. Add three secrets on GitHub
4. Run the first deploy
5. Connect the domain and HTTPS (once the domain is ready)

After that, every PR merged into `main` with green checks is deployed **automatically**.

> Never put a password or a private key in a chat, an issue or the code.

---

## 1. GitHub deploy key

This key is only for deploying, separate from your personal key. In Git Bash on your own computer:

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f ~/.ssh/site_deploy
```

Two files are made:
- `~/.ssh/site_deploy`: the **private** half, which goes to GitHub (step 3)
- `~/.ssh/site_deploy.pub`: the **public** half, which goes to the server (step 2)

The key has no passphrase because GitHub must use it on its own. On the server it may only deploy the site and is not root.

## 2. Prepare the server

From the project folder, send the scripts folder to the server:

```bash
scp -r deploy/server root@<server-ip>:/root/site-setup
```

Send the public key too:

```bash
scp ~/.ssh/site_deploy.pub root@<server-ip>:/root/site-setup/
```

Log in and run the script:

```bash
ssh root@<server-ip>
```

```bash
bash /root/site-setup/setup.sh "$(cat /root/site-setup/site_deploy.pub)"
```

It takes a few minutes and ends with `▶ Done` and `Deploy key: added`. Running it again is safe: it does not break or change anything.

## 3. GitHub secrets

On GitHub: **Settings → Secrets and variables → Actions → New repository secret**. Add three secrets:

| Name | Value |
|---|---|
| `DEPLOY_HOST` | `<server-ip>` |
| `DEPLOY_SSH_KEY` | the whole content of `~/.ssh/site_deploy`, from `-----BEGIN` to `-----END` |
| `DEPLOY_KNOWN_HOSTS` | the output of the command below |

To see the private key:

```bash
cat ~/.ssh/site_deploy
```

For `DEPLOY_KNOWN_HOSTS` (the server's fingerprint, so GitHub knows it reaches the right server):

```bash
ssh-keyscan -t ed25519 <server-ip>
```

Copy the line that starts with `<server-ip> ssh-ed25519`. It must match the fingerprint you saw on your first login (`SHA256:…`).

## 4. First deploy

On GitHub: **Actions → Deploy → Run workflow → Run workflow**.

It takes 5–10 minutes the first time, since everything is sent. The site then opens on `http://<server-ip>`. Later deploys send only changed files and take a few minutes.

**Signing in does not work on the bare IP**, because the session cookie is only sent over HTTPS; step 5 fixes it. Real sign-ins also need an SMS provider.

## 5. Domain and HTTPS

In your domain's DNS panel, add **A** records for the domain and its `www` pointing to `<server-ip>`:

| Name | Type | Value |
|---|---|---|
| `example.com` | A | `<server-ip>` |
| `www.example.com` | A | `<server-ip>` |

Wait a few hours for DNS to spread, then on the server:

```bash
bash /srv/site4site/bin/domain.sh example.com
```

Extra domains can follow the first; they redirect to it with a 301. The HTTPS certificate renews by itself.

Then create the **first admin**: sign in on the site once, then on the server:

```bash
cd /srv/site4site/current/apps/api && sudo -u site4site bash -c 'set -a; . /etc/site4site/api.env; set +a; ../../node/bin/node dist/grant-admin.js <phone>'
```

**Admin password:** while SMS is not connected, sign-in takes the phone number alone and admin accounts need a separate password. It lives only on the server, in `/etc/site4site/api.env` (preferably long). This asks for it without showing it or keeping it in the shell history:

```bash
read -rsp "Admin password: " P; echo; sed -i '/^ADMIN_PASSWORD=/d' /etc/site4site/api.env; printf 'ADMIN_PASSWORD=%s\n' "$P" >> /etc/site4site/api.env; unset P; systemctl restart site4site-api
```

Once SMS is connected, add `LOGIN_WITHOUT_CODE=false` to the same file so sign-in needs a code again.

---

## Day to day

**Is the site running?**

```bash
systemctl status site4site-api
```

**Errors and logs:**

```bash
journalctl -u site4site-api -n 100
```

**Restart:**

```bash
systemctl restart site4site-api
```

**Settings** (site address, keys, …) are in `/etc/site4site/api.env`. Restart after a change.

**Updating nginx:** `setup.sh` installs the nginx config once, and later deploys (run as the site4site user) cannot change it. When `deploy/server/nginx-site4site.conf` differs from the installed copy, `deploy.sh` warns in the deploy log. Then run once as root:

```bash
install -m 644 /srv/site4site/current/deploy/server/nginx-site4site.conf /etc/nginx/snippets/site4site-app.conf && nginx -t && systemctl reload nginx
```

If `nginx -t` fails, nothing is reloaded and the site keeps the old config.

**Going back to the previous version:** releases are in `/srv/site4site/releases`; the last five are kept.

```bash
ls -1t /srv/site4site/releases
```

```bash
ln -sfn /srv/site4site/releases/<release> /srv/site4site/current && systemctl restart site4site-api
```

## Backups

- **Automatic:** every night at 3:30 and before every deploy, in `/srv/site4site/backups`: nightly backups for 14 days, and the last 10 pre-deploy backups.
- **Manual, right now:**

```bash
sudo -u site4site /srv/site4site/bin/backup.sh manual
```

- **Download to your computer** (two or three times a week): right-click `deploy\windows\download-backup.ps1` and choose **Run with PowerShell**. Files go to `Documents\site4site-backups`; the last 30 are kept.
- **Restore a backup:** it backs up the current state first, then replaces it. A broken backup file changes nothing.

```bash
bash /srv/site4site/bin/restore.sh /srv/site4site/backups/<file>.tar.gz
```

To restore a file from your computer, send it to the server with `scp` first.

## Replacing the deploy key

If the private deploy key was seen somewhere or lost, make a new pair; the old key stops working at step 3. In Git Bash:

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f ~/.ssh/site_deploy2
```

```bash
scp ~/.ssh/site_deploy2.pub root@<server-ip>:/root/
```

On the server (after `ssh root@<server-ip>`):

```bash
cat /root/site_deploy2.pub > /srv/site4site/.ssh/authorized_keys && chown site4site:site4site /srv/site4site/.ssh/authorized_keys && chmod 600 /srv/site4site/.ssh/authorized_keys && rm /root/site_deploy2.pub && echo OK
```

Then copy the private key without showing it and replace `DEPLOY_SSH_KEY` on GitHub (Settings → Secrets and variables → Actions):

```bash
clip < ~/.ssh/site_deploy2
```

To test, run the Deploy workflow from Actions with Run workflow.

## Reaching the server without a key

SSH password login is off, but the hosting panel's VNC console works with the root password, which can also be changed from the panel. From the console, put a new public key in `/root/.ssh/authorized_keys`. Keep the panel password, the root password and a recent backup on your own computer somewhere safe.

## Layout on the server

| Path | What it is |
|---|---|
| `/srv/site4site/current` | link to the active release |
| `/srv/site4site/releases/` | the last five releases (each with its own Node) |
| `/srv/site4site/shared/uploads/` | uploaded pictures (shared between releases) |
| `/srv/site4site/backups/` | backups |
| `/etc/site4site/api.env` | settings and secrets (root and the site4site user only) |
| `site4site-api` | the systemd service (Node on `127.0.0.1:4000`) |
| nginx | the site's files, with `/api`, `/s`, `/_assets` and `/_uploads` going to Node; pages, `robots.txt` and `sitemap.xml` also come from Node (each page's title, description and text for search engines). If Node does not answer, plain `index.html` |

## What each deploy does

1. **GitHub:** install, build, and keep only the packages needed to run, together with Node itself, since the server may not reach npm.
2. **rsync copy:** unchanged files are linked from the current release instead of being sent.
3. **On the server (`deploy.sh`):** backup, database migrations, registering new templates, switching `current`, restart and a health check (`/api/health`).
4. **If the new release does not answer:** it rolls back to the previous one and the deploy turns red on GitHub. Migrations are not rolled back; the backup from step 3 is there for that.

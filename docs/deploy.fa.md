<div dir="rtl">

# راه‌اندازی سایت روی سرور

این راهنما برای سرور Ubuntu 24.04 نوشته شده (سرور پارس‌پک). کارهایی که فقط **یک بار** لازم‌اند، به ترتیب:

1. ساختن کلید ارسال برای گیت‌هاب
2. آماده‌سازی سرور با `setup.sh`
3. گذاشتن سه Secret در گیت‌هاب
4. اولین ارسال
5. وصل کردن دامنه و HTTPS (وقتی دامنه رسید)

بعد از این، هر PR که در `main` ادغام شود و تست‌هایش سبز باشد، **خودکار** روی سرور می‌رود.

> هیچ رمز یا کلید خصوصی را در چت، issue یا داخل کد نگذارید.

---

## ۱. کلید ارسال گیت‌هاب

این کلید فقط برای ارسال است، جدا از کلید شخصی شما. در Git Bash روی کامپیوتر خودتان:

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f ~/.ssh/site4site_deploy
```

دو فایل ساخته می‌شود:
- `~/.ssh/site4site_deploy`: نیمه‌ی **خصوصی** که به گیت‌هاب می‌رود (قدم ۳)
- `~/.ssh/site4site_deploy.pub`: نیمه‌ی **عمومی** که به سرور می‌رود (قدم ۲)

این کلید رمز ندارد، چون گیت‌هاب باید بدون کمک شما از آن استفاده کند. روی سرور هم فقط اجازه‌ی ارسال سایت را دارد و root نیست.

## ۲. آماده‌سازی سرور

از پوشه‌ی پروژه، پوشه‌ی اسکریپت‌ها را به سرور بفرستید:

```bash
scp -r deploy/server root@109.122.247.137:/root/site4site-setup
```

کلید عمومی را هم بفرستید:

```bash
scp ~/.ssh/site4site_deploy.pub root@109.122.247.137:/root/site4site-setup/
```

وارد سرور شوید و اسکریپت را اجرا کنید:

```bash
ssh root@109.122.247.137
```

```bash
bash /root/site4site-setup/setup.sh "$(cat /root/site4site-setup/site4site_deploy.pub)"
```

چند دقیقه طول می‌کشد. در پایان `▶ Done` و `Deploy key: added` را نشان می‌دهد. اجرای دوباره‌اش بی‌خطر است و چیزی را خراب یا عوض نمی‌کند.

## ۳. Secretهای گیت‌هاب

در گیت‌هاب: **Settings ← Secrets and variables ← Actions ← New repository secret**. سه Secret بسازید:

| نام | مقدار |
|---|---|
| `DEPLOY_HOST` | `109.122.247.137` |
| `DEPLOY_SSH_KEY` | کل محتوای فایل `~/.ssh/site4site_deploy`، از خط `-----BEGIN` تا `-----END` |
| `DEPLOY_KNOWN_HOSTS` | خروجی دستور زیر |

برای دیدن محتوای کلید خصوصی:

```bash
cat ~/.ssh/site4site_deploy
```

برای `DEPLOY_KNOWN_HOSTS` («اثر انگشت» سرور، تا گیت‌هاب مطمئن شود به سرور درست وصل می‌شود):

```bash
ssh-keyscan -t ed25519 109.122.247.137
```

خطی را که با `109.122.247.137 ssh-ed25519` شروع می‌شود کپی کنید. باید با اثر انگشتی که موقع اولین اتصال دیدید (`SHA256:uiwe7…`) یکی باشد.

## ۴. اولین ارسال

در گیت‌هاب: **Actions ← Deploy ← Run workflow ← Run workflow**.

حدود ۵ تا ۱۰ دقیقه طول می‌کشد، چون بار اول همه‌چیز فرستاده می‌شود. بعد سایت روی `http://109.122.247.137` باز می‌شود. از دفعه‌ی بعد فقط فایل‌های تغییرکرده می‌روند و چند دقیقه بیشتر طول نمی‌کشد.

**ورود به سایت روی IP کار نمی‌کند**، چون کوکی ورود فقط روی HTTPS فرستاده می‌شود. بعد از قدم ۵ درست می‌شود. ورود واقعی کاربرها هم به اتصال پیامک نیاز دارد.

## ۵. دامنه و HTTPS

اول در پنل دامنه، برای هر دو دامنه و `www` آن‌ها رکورد **A** بسازید که به `109.122.247.137` اشاره کند:

| نام | نوع | مقدار |
|---|---|---|
| `site4site.ir` | A | `109.122.247.137` |
| `www.site4site.ir` | A | `109.122.247.137` |
| `siteforsite.ir` | A | `109.122.247.137` |
| `www.siteforsite.ir` | A | `109.122.247.137` |

چند ساعت صبر کنید تا DNS پخش شود، بعد روی سرور:

```bash
bash /srv/site4site/bin/domain.sh site4site.ir siteforsite.ir
```

`site4site.ir` اصلی می‌شود و بقیه با ریدایرکت ۳۰۱ به آن می‌روند. گواهی HTTPS خودش تمدید می‌شود.

بعد از این، **اولین کاربر مدیر** را بسازید: یک بار در سایت وارد شوید، بعد روی سرور:

```bash
cd /srv/site4site/current/apps/api && sudo -u site4site bash -c 'set -a; . /etc/site4site/api.env; set +a; ../../node/bin/node dist/grant-admin.js 09XXXXXXXXX'
```

**رمز مدیر:** تا وقتی پیامک وصل نیست، ورود فقط با شماره است و حساب مدیر یک رمز جدا می‌خواهد. رمز فقط روی سرور، در `/etc/site4site/api.env`، نوشته می‌شود (ترجیحاً بلند). این دستور رمز را بی‌آنکه روی صفحه یا در تاریخچه‌ی ترمینال بماند می‌پرسد و ذخیره می‌کند:

```bash
read -rsp "Admin password: " P; echo; sed -i '/^ADMIN_PASSWORD=/d' /etc/site4site/api.env; printf 'ADMIN_PASSWORD=%s\n' "$P" >> /etc/site4site/api.env; unset P; systemctl restart site4site-api
```

وقتی پیامک وصل شد، `LOGIN_WITHOUT_CODE=false` را به همان فایل اضافه کنید تا ورود دوباره با کد باشد.

---

## کارهای روزمره

**سایت روشن است؟**

```bash
systemctl status site4site-api
```

**خطاها و لاگ‌ها:**

```bash
journalctl -u site4site-api -n 100
```

**ری‌استارت:**

```bash
systemctl restart site4site-api
```

**تنظیمات** (آدرس سایت، کلیدها و …) در `/etc/site4site/api.env` است. بعد از تغییر، ری‌استارت کنید.

**به‌روز کردن تنظیمات nginx:** تنظیمات nginx را `setup.sh` یک بار نصب می‌کند و ارسال‌های بعدی (که با کاربر site4site اجرا می‌شوند) نمی‌توانند عوضشان کنند. اگر نسخه‌ی تازه‌ی `deploy/server/nginx-site4site.conf` با نسخه‌ی نصب‌شده فرق کند، `deploy.sh` در لاگ ارسال هشدار می‌دهد. آن وقت یک بار با root بزنید:

```bash
install -m 644 /srv/site4site/current/deploy/server/nginx-site4site.conf /etc/nginx/snippets/site4site-app.conf && nginx -t && systemctl reload nginx
```

اگر `nginx -t` خطا داد، reload انجام نمی‌شود و سایت با تنظیمات قبلی کار می‌کند.

**برگشت به نسخه‌ی قبل:** نسخه‌ها در `/srv/site4site/releases` هستند و پنج تای آخر نگه داشته می‌شوند. برای برگشت:

```bash
ls -1t /srv/site4site/releases
```

```bash
ln -sfn /srv/site4site/releases/<نام نسخه> /srv/site4site/current && systemctl restart site4site-api
```

## پشتیبان

- **خودکار:** هر شب ساعت ۳:۳۰، و قبل از هر ارسال. در `/srv/site4site/backups` نگه داشته می‌شود: پشتیبان‌های شبانه ۱۴ روز، و ۱۰ پشتیبانِ پیش از ارسال آخر.
- **دستی، همین حالا:**

```bash
sudo -u site4site /srv/site4site/bin/backup.sh manual
```

- **دانلود روی کامپیوتر** (هفته‌ای دو سه بار): روی فایل `deploy\windows\download-backup.ps1` کلیک راست کنید و **Run with PowerShell** را بزنید. در پوشه‌ی `Documents\site4site-backups` ذخیره می‌شود و ۳۰ تای آخر نگه داشته می‌شوند.
- **برگرداندن یک پشتیبان:** اول وضعیت فعلی را هم پشتیبان می‌گیرد، بعد جایگزین می‌کند. اگر فایل پشتیبان خراب باشد، چیزی تغییر نمی‌کند.

```bash
bash /srv/site4site/bin/restore.sh /srv/site4site/backups/<نام فایل>.tar.gz
```

برای برگرداندن از فایلی که روی کامپیوترتان است، اول با `scp` به سرور بفرستیدش.

## عوض کردن کلید ارسال

اگر کلید خصوصی ارسال جایی دیده شد یا گم شد، یک جفت تازه بسازید؛ از لحظه‌ی قدم ۳ کلید قدیمی دیگر کار نمی‌کند. در Git Bash:

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f ~/.ssh/site4site_deploy2
```

```bash
scp ~/.ssh/site4site_deploy2.pub root@<IP سرور>:/root/
```

روی سرور (بعد از `ssh root@<IP سرور>`):

```bash
cat /root/site4site_deploy2.pub > /srv/site4site/.ssh/authorized_keys && chown site4site:site4site /srv/site4site/.ssh/authorized_keys && chmod 600 /srv/site4site/.ssh/authorized_keys && rm /root/site4site_deploy2.pub && echo OK
```

بعد کلید خصوصی را بی‌آنکه روی صفحه بیاید کپی کنید و در گیت‌هاب، Settings ← Secrets and variables ← Actions، مقدار `DEPLOY_SSH_KEY` را با آن عوض کنید:

```bash
clip < ~/.ssh/site4site_deploy2
```

برای امتحان، در Actions گردش‌کار Deploy را با Run workflow اجرا کنید.

## دسترسی به سرور بدون کلید

ورود SSH با رمز خاموش است، ولی کنسول **VNC** پنل پارس‌پک با رمز root کار می‌کند؛ رمز root را هم می‌شود از همان پنل («تغییر رمز عبور») عوض کرد. از کنسول، کلید عمومی تازه را در `/root/.ssh/authorized_keys` بگذارید. پس رمز پنل پارس‌پک، رمز root و یک پشتیبان تازه روی کامپیوتر خودتان را جای امن نگه دارید.

## ساختار روی سرور

| مسیر | چیست |
|---|---|
| `/srv/site4site/current` | لینک به نسخه‌ی فعال |
| `/srv/site4site/releases/` | پنج نسخه‌ی آخر (هر کدام با Node خودش) |
| `/srv/site4site/shared/uploads/` | عکس‌های آپلودشده (بین نسخه‌ها مشترک) |
| `/srv/site4site/backups/` | پشتیبان‌ها |
| `/etc/site4site/api.env` | تنظیمات و رمزها (فقط root و کاربر site4site) |
| `site4site-api` | سرویس systemd (Node روی `127.0.0.1:4000`) |
| nginx | فایل‌های سایت، و `/api`، `/s`، `/_assets`، `/_uploads` به Node؛ صفحه‌ها، `robots.txt` و `sitemap.xml` هم از Node (عنوان، توضیح و متن هر صفحه برای گوگل). اگر Node جواب ندهد، همان `index.html` |

## هر ارسال چه می‌کند

1. **گیت‌هاب:** نصب، build، و نگه داشتن فقط پکیج‌های لازم برای اجرا، به‌همراه خود Node، چون سرور ایران ممکن است به npm دسترسی نداشته باشد.
2. **کپی با rsync:** فایل‌هایی که تغییر نکرده‌اند از نسخه‌ی فعلی لینک می‌شوند و فرستاده نمی‌شوند.
3. **روی سرور (`deploy.sh`):** پشتیبان، migrate دیتابیس، ثبت قالب‌های جدید، جابه‌جایی `current`، ری‌استارت و بررسی سلامت (`/api/health`).
4. **اگر نسخه‌ی جدید جواب ندهد:** خودکار به نسخه‌ی قبلی برمی‌گردد و ارسال در گیت‌هاب قرمز می‌شود. migrate دیتابیس برنمی‌گردد؛ پشتیبانِ قدم ۳ برای همین است.

</div>

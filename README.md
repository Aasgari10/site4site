# Website templates platform

A full-stack platform for ready-made business websites. Visitors browse the templates, try one live in the browser (with a working management panel full of sample data), shape it with their own texts and pictures in an inline editor, and order it. The team builds and publishes the site, and keeps the customer posted through their dashboard.

Every site is bilingual (right-to-left and English, switched with one button), responsive, server-rendered and works without JavaScript.

**Stack:** TypeScript · React · Vite · Node.js · Express · Prisma · PostgreSQL · Zod

<p align="center">
  <img src="docs/screenshots/basketly.jpg" width="49%" alt="Grocery shop template (Basketly)">
  <img src="docs/screenshots/forgefit.jpg" width="49%" alt="Gym template (Forgefit)">
</p>
<p align="center">
  <img src="docs/screenshots/frameline.jpg" width="49%" alt="Film reviews template (Frameline)">
  <img src="docs/screenshots/nestora.jpg" width="49%" alt="Home goods shop template (Nestora)">
</p>
<p align="center">
  <img src="docs/screenshots/roastwell.jpg" width="49%" alt="Coffee shop template (Roastwell)">
  <img src="docs/screenshots/linea.jpg" width="49%" alt="Architecture studio template (Linea)">
</p>
<p align="center">
  <img src="docs/screenshots/aseman.jpg" width="49%" alt="Personal site template (Aseman)">
  <img src="docs/screenshots/whitespace.jpg" width="49%" alt="Designer portfolio template (Whitespace)">
</p>

## What is in it

**Templates**
- 30 website templates: 19 business sites (shop, café, restaurant, salon, clinic, gym, music studio, escape room, bookshop, guest house, film reviews and more) and personal sites, plus 10 printable PDF resume layouts.
- Business templates are complete sites: a shop with cart, checkout, coupons and orders; online booking with capacity (per service, room, hour or night); visitor accounts; and a management panel with orders, inbox, calendar, products, discounts and reports.
- A demo mode: a visitor tries any template and its panel for real, without an account; the try-out stays in the browser and resets after 10 minutes.

**Editor**
- Texts and pictures are edited right on the page; any page, section or field can be switched off.
- Appearance: colours, fonts, spacing, section order, all as CSS variables, with a live phone preview.
- SEO tab: titles and descriptions per page with a search preview, share picture, sitemap and robots, schema.org data.

**For customers and the team**
- Ordering with packages, a dashboard with order steps and a message thread, support tickets, notifications.
- An admin panel: orders, tickets, comments, blog posts, users, template prices, published sites, payments and visit statistics.
- A blog with search, table of contents, related posts and comments.

## Project structure

npm workspaces monorepo:

```
packages/schema     Shared schemas (Zod) for the site content and theme, used by both API and web
packages/templates  Website and resume templates as pure React components
apps/api            REST API: Express + Prisma (PostgreSQL); also renders published sites
apps/web            Web app: React + Vite (public pages, editor, dashboard, admin panel)
```

Templates are pure components driven by a theme (colors, typography, spacing, section order) exposed as CSS variables. Layout adapts to the container width, so the editor preview can show a phone, and the same components render published sites on the server.

Content has two validation levels built from one definition: a lenient **draft** schema accepted on autosave, and a strict schema required for publishing.

## Getting started

Requirements: **Node.js 20.12+** and **PostgreSQL** (native install, or Docker via `npm run db:up`).

```bash
npm install

cp apps/api/.env.example apps/api/.env   # Windows: copy apps\api\.env.example apps\api\.env
# Set DATABASE_URL and SESSION_SECRET in apps/api/.env

npm run db:migrate    # create tables
npm run db:seed       # insert initial templates
```

Run the API and the web app in two terminals:

```bash
npm run dev:api       # http://localhost:4000
npm run dev:web       # http://localhost:5173
```

In development, login codes are printed in the API terminal and shown on the login page, so no SMS provider is needed. Make yourself an admin after signing in once:

```bash
npm run admin:grant -w @rb/api -- <phone>
```

After pulling changes, run `npm run db:migrate -w @rb/api` again when the pull adds migrations.

## Production

The server is Ubuntu 24.04 (nginx, PostgreSQL, a systemd service). After CI passes on `main`, the **Deploy** workflow builds a release (production `node_modules` and Node itself), copies it with rsync and runs `deploy/server/deploy.sh` there: backup, migrations, seed, switch, health check, automatic rollback. Nightly backups, restore, domain and HTTPS are scripts in `deploy/server/`. Step-by-step guide: [docs/deploy.md](docs/deploy.md).

## Scripts

| Command | Description |
|---|---|
| `npm run dev:api` / `npm run dev:web` | Start API / web app in watch mode |
| `npm run typecheck` | Type-check all workspaces |
| `npm test` | Run unit tests |
| `npm run build` | Production build of API and web app |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:seed` | Seed initial templates |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:up` | Start PostgreSQL with Docker Compose |
| `npm run admin:grant -w @rb/api -- <phone>` | Give a user the admin role (`--revoke` takes it back) |
| `npm run snap -w @rb/web` | Take the template pictures shown on the templates page (needs both dev servers and Playwright; `-- <id> …` for some) |

## API

All responses are JSON. Errors share one shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "path": "…", "message": "…" }] } }
```

Authentication uses a signed, httpOnly session cookie (`rb_session`, 30 days).

### Auth

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/auth/request-otp` | `{ phone }` | Send a login code. One request per 60 s per phone. |
| POST | `/api/auth/verify-otp` | `{ phone, code }` | Sign in; creates the user on first login. Codes expire after 2 min and lock after 5 wrong attempts. |
| GET | `/api/auth/options` | — | `{ withoutCode }`: whether sign-in needs an SMS code. |
| POST | `/api/auth/login` | `{ phone, password? }` | While `LOGIN_WITHOUT_CODE` is on (the default until SMS is connected): sign in with the number alone. Admin accounts also need `ADMIN_PASSWORD` from the server's env file; 5 wrong tries wait 15 min. |
| POST | `/api/auth/logout` | — | Sign out |
| GET | `/api/auth/me` | — | Current user, or 401 |
| PATCH | `/api/auth/me` | `{ name?, email? }` (name: first and last) | The user's own details (the phone is the login and does not change) |

### Resumes (authenticated)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/resumes` | — | List own resumes (without content) |
| POST | `/api/resumes` | `{ title, locale }` | Create a blank resume (max 20 per user) |
| GET | `/api/resumes/:id` | — | Get a resume with content |
| PATCH | `/api/resumes/:id` | `{ title?, data? }` | Save; `data` is validated with the draft schema |
| DELETE | `/api/resumes/:id` | — | Delete (204) |
| GET | `/api/resumes/:id/check` | — | Validate against the strict schema; returns failing field paths |

Resumes owned by other users return 404, so their existence is not revealed.

### Sites (authenticated)

One site per resume. Publishing stores a snapshot of the resume and theme; the public page always renders the last snapshot, so later edits go live only when published again.

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/resumes/:id/site` | — | Site settings and publish state (`hasUnpublishedChanges`), or `null` |
| GET | `/api/resumes/:id/site/availability?subdomain=` | — | Live address check: format, reserved names, taken |
| PUT | `/api/resumes/:id/site` | `{ subdomain, seoTitle?, seoDescription?, noindex? }` | Create or update settings |
| POST | `/api/resumes/:id/site/publish` | — | Validate with the strict schema and publish a snapshot; `NOT_PUBLISHABLE` lists failing fields |
| POST | `/api/resumes/:id/site/unpublish` | — | Take the site offline; settings are kept |

`PATCH /api/resumes/:id` also accepts `portfolioTheme`, so the editor's appearance settings are saved with autosave.

### Public sites

| Path | Description |
|---|---|
| `GET /s/:subdomain` | Published site, server-rendered HTML |
| `GET /` on `<subdomain>.<ROOT_DOMAIN>` | Same page on its own subdomain |

Pages ship no JavaScript except a few small template scripts, which a strict Content Security Policy allows by their hash. Metadata is generated from the resume: title, description, Open Graph tags and schema.org `Person` JSON-LD, with optional user overrides and a `noindex` switch.

In development, set `ROOT_DOMAIN="localhost"` and open `http://<subdomain>.localhost:4000`, or use `http://localhost:5173/s/<subdomain>`.

### Payments

Premium templates are sold through a gateway adapter (`apps/api/src/payments`). One real gateway is implemented; a local **fake** gateway is used in development so the full flow works without a merchant account.

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/orders` | `{ templateId }` | Create a pending order at the template's current price and return the gateway `paymentUrl` |
| GET | `/api/orders/:id` | — | Order status for the result page (own orders only) |
| GET | `/api/payments/callback` | — | Gateway return URL: verifies server-to-server and redirects to `/payment/result` |

- The amount sent for verification comes from the stored transaction, never from the callback.
- Each gateway reference (`authority`) is unique, and the transition out of `PENDING` is a conditional update, so a repeated or concurrent callback cannot grant a purchase twice.
- Publishing a site with a premium template requires a purchase (`402 TEMPLATE_NOT_PURCHASED`).
- `GET /api/templates` includes `owned` for the signed-in user.

Configuration: `APP_URL`, `PAYMENT_PROVIDER` (`none` | `fake` | a real gateway; `none` is the default in production) and the gateway's merchant settings. The fake gateway is refused in production.

### Admin

Available to users with the `ADMIN` role, which is checked against the database on every request. Other users get 404, so the API is not revealed.

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/stats` | Revenue (total and last 30 days), users, resumes, published sites, pending and failed orders |
| GET | `/api/admin/users?q=&page=` | Users with resume, site and purchase counts; search by phone or name |
| GET | `/api/admin/orders?status=&page=` | Orders with buyer, template, amount and bank reference |
| GET | `/api/admin/templates` | All templates with sales counts |
| PATCH | `/api/admin/templates/:id` | `{ name?, price?, isPremium?, isActive?, sortOrder? }`; pending orders keep their original price |
| GET | `/api/admin/sites?q=&page=` | Sites with owner and publish state; search by address or phone |
| POST | `/api/admin/sites/:id/unpublish` | Take down a site |

Grant or revoke the role from the command line (the user must have logged in once):

```bash
npm run admin:grant -w @rb/api -- <phone>
npm run admin:grant -w @rb/api -- <phone> --revoke
```

### Site orders

In catalog mode customers do not publish themselves: they shape a template in the editor and order it, choosing a package (`tier`: `STAIRS` basic, `LIFT` professional or `BELL` premium, by months of support). Each order keeps a copy of the design and a message thread.

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/site-orders` | `{ resumeId, name, phone, business?, note?, tier }` | Order the design (saved with the order); returns the tracking code. `rush` (fast delivery) is no longer offered; older orders keep it |
| GET | `/api/site-orders` · `/api/site-orders/:id` | — | The customer's orders; opening one marks the news as read |
| POST | `/api/site-orders/:id/messages` | `{ text }` | Write in the order's thread |
| POST | `/api/site-orders/:id/decision` | `{ approve, reason? }` | The customer's answer to the preview, once: approve (pay the rest, then publish) or ask for the deposit back |
| GET | `/api/admin/site-orders?status=&q=&page=` | — | Every order, unread first |
| PATCH | `/api/admin/site-orders/:id` | `{ status?, previewUrl? }` | Move the order on (the customer gets an SMS); `PREVIEW` needs a preview address |
| POST | `/api/admin/site-orders/:id/messages` | `{ text }` | Answer the customer |

Order statuses: `NEW` (placed; call and deposit pending) → `CONFIRMED` (deposit received) → `BUILDING` → `PREVIEW` (the finished site on a preview address) → `DELIVERED`; or `CANCELED`, or `REFUNDED` when the customer did not like the preview and the deposit was paid back. A new order's thread starts with a note that the team will call.

### Notifications

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/notifications` | — | `{ orders, tickets, replies, admin }`: the customer's unread orders and tickets, unseen answers to their comments, and for an admin the panel's counts |
| POST | `/api/notifications/seen` | `{ kind: "replies" \| "comments" \| "users" \| "waitlist" }` | Mark a kind as seen (the last three for admins) |

Orders and tickets clear when opened. The other kinds keep the time each reader last looked in the `Setting` table.

### Support tickets

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/support` | — | Whether new tickets are accepted, and the rules |
| GET | `/api/support/tickets` · `/:id` | — | The customer's tickets; opening one marks the answer as read |
| POST | `/api/support/tickets` | `{ topic, subject, orderCode?, text }` | Open a ticket (at most 3 open; an order code must be the customer's own) |
| POST | `/api/support/tickets/:id/messages` · `/:id/close` | `{ text }` · — | Write (not on a closed ticket) or close |
| GET | `/api/admin/support/tickets?status=&q=&page=` · `/:id` | — | Every ticket, unread first |
| POST | `/api/admin/support/tickets/:id/messages` | `{ text }` | Answer; the ticket becomes answered and the customer gets an SMS |
| PATCH | `/api/admin/support/tickets/:id` | `{ status }` | Close or reopen |

`PATCH /api/admin/settings { ticketsEnabled }` stops or allows new tickets; open tickets carry on.

### Template and blog comments

A comment's subject is a template id, or `blog:<post id>` for a blog post; both use the same routes.

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/template-comments/counts` | — | Number of comments per template |
| GET | `/api/template-comments/:templateId` | — | Comments with the reader's own vote |
| POST | `/api/template-comments/:templateId` | `{ text }` | Write (signed in; 3 a day per subject) |
| POST | `/api/template-comments/c/:id/vote` | `{ value: 1 \| -1 \| 0 }` | Like, dislike, or take the vote back |
| GET | `/api/admin/template-comments?unanswered=&kind=templates\|blog&page=` | — | Every comment, unanswered first |
| PUT | `/api/admin/template-comments/:id/reply` | `{ text }` | Answer (empty text removes the answer); only admins answer |
| DELETE | `/api/admin/template-comments/:id` | — | Remove a comment |

### Blog

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/blog` · `/api/blog/:slug` | — | Published posts; one post with three others |
| GET | `/api/admin/blog` | — | Every post, drafts included |
| POST · PUT | `/api/admin/blog` · `/:id` | `{ title, slug?, summary, body, coverUrl?, published }` | Write or change a post; an empty slug is made from the title |
| DELETE | `/api/admin/blog/:id` | — | Delete a post |

The body is plain text: blank lines split paragraphs, `## ` starts a heading and `- ` a list item.

### AI appearance assistant

> **Switched off for now.** The editor, the admin panel and the pages show nothing about it, and the `/api/assistant` routes answer 404. To turn it back on, set `AI_ENABLED=true` for the API and `AI_ENABLED = true` in `apps/web/src/features.ts`.

Users restyle their site with a plain sentence ("make it more formal"). The model is not trained; it follows instructions and returns a JSON **theme patch** limited to colors, fonts, text size, spacing, corner radius, section order, visibility and headings. The patch is validated with Zod, cannot change the template or content, and text colors are corrected when contrast is too low (WCAG ratios).

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/assistant/quota` | — | Whether the assistant is enabled and today's remaining budget (percent) |
| POST | `/api/assistant/theme` | `{ message, history, theme, locale }` | Returns `{ reply, theme, remainingPercent }`; the theme is applied by the editor and saved by autosave |
| GET | `/api/admin/ai` | — | Token usage today and over 30 days, top users |
| PATCH | `/api/admin/settings` | `{ aiDailyTokenLimit?, ticketsEnabled? }` | Per-user daily token budget; whether new support tickets are accepted |

- Budgets are counted in real tokens reported by the provider (per local day), not in requests.
- Each request is bounded: 300-character message, last 6 turns of history, capped reply length, and a per-minute limit.
- Works with any OpenAI-compatible API (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`). Without a key, development uses a keyword-based fake model.

### Uploads

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/uploads/avatar` | `{ dataUrl }` | Profile photo; returns `{ url }` |
| GET | `/_uploads/<file>` | — | Uploaded files, cached as immutable |

The browser crops the photo to a square, resizes it to 512px and re-encodes it as JPEG (which also strips metadata). The server accepts JPEG, PNG or WebP detected from the file bytes, up to 600 KB and 50 files per user, and stores files in `UPLOAD_DIR`. Without a photo, templates show an initials avatar in the theme color.

### Templates (public)

| Method | Path | Description |
|---|---|---|
| GET | `/api/templates?kind=PDF\|PORTFOLIO` | Active templates |

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server and database status |

## CI

GitHub Actions runs on every push to `main` and on pull requests: install, Prisma generate, migrations against a throwaway PostgreSQL, typecheck, tests and build.

## Conventions

- Placeholder links (`#`, `example.com` and similar) always take the visitor to the top of the page:
  in the editor preview (`Preview.tsx`) and on published sites (`renderSitePage`). Templates never invent
  other dummy targets.
- In every website template, clicking a certificate (gallery picture) shows it large over the page.
  Wrap the picture in `ZoomOpen` (`packages/templates/src/web/zoom.tsx`), or use the shared `Certificates`
  gallery (`web/parts.tsx`). `WebPage` adds the large views itself, outside the page box, so animated
  cards cannot trap them. It needs no scripts, so it works on published sites too.
- Every page, section and optional field can be removed by the user: templates list their switchable
  pages (`optionalPages`) and sections (`blocks`), and the editor's "Clear" empties a field for good.
- Shared pieces for website templates live in `web/parts.tsx` (edit markers, icons, social links,
  certificates), so a project-wide rule is written once.

## License

Private code, not open for outside contributions.

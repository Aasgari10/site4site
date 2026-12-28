# site4site

The project sells ready-made business websites. A visitor tries a template (with a working admin panel) in the browser, then orders it; the owner (Ali) personalises and publishes it.

## Working with Ali

- **Reply in the language Ali writes in.** Short progress notes during long work; answer a question asked mid-work right away, before going on.
- **Don't start until told.** "Note it" or "just an opinion" means note it / give an opinion only. Start on "start", "do it", "build".
- **Commands:** each shell command in its own ```bash block. For anything on the server, give the SSH connect command first (ask for the address; it is not kept in this public repo). Never ask for, or echo, passwords or private keys.
- Give an honest opinion when asked, including "this won't work well" — then the better alternative.
- He follows the work on a phone: send finished files (videos, images, audio) with the file tool and give their full path.

## Git and shipping

- Commits are authored by Ali only: `git config user.name "Ali Asgari"` and `git config user.email "alimanu.s.s2002@gmail.com"` in the repo before committing (a fresh container resets it). No Co-Authored-By or Claude-Session trailers, no mention of Claude in commits or PR bodies.
- Commit and PR titles: short and general ("Update templates", "Update docs"), without saying why something was removed or changed.
- Flow: branch → PR (mirror `.github/pull_request_template.md`) → wait for CI → squash merge via `gh api -X PUT repos/Aasgari10/site4site/pulls/N/merge -f merge_method=squash -f commit_title=… -f commit_message=…` → Deploy runs by itself (workflow_run); wait for `Deploy:completed:success`. `gh pr create` is blocked (no GraphQL): open PRs with `gh api repos/Aasgari10/site4site/pulls`.
- The repo is **public**: no secrets, backups, server addresses or personal files in it. Upload personal files to a private repo or elsewhere.
- Explain each GitHub step briefly when Ali asks how things work.

## Layout

- `apps/web` — React + Vite: the site4site pages (`src/site4site/`), the template try-out and editor (`src/components/Preview.tsx`, `src/pages/Editor.tsx`), the template manager panels (`src/components/shop/`), the admin (`src/pages/Admin.tsx`).
- `apps/api` — Express + Prisma + PostgreSQL. Routes in `src/routes/`, server-rendered public pages in `src/render/webPage.ts`, sample images in `assets/samples/`.
- `packages/schema` — Zod schemas and shared rules (`resume.schema.ts`, `schedule.ts`, `site4site.ts`: contact details, packages, short links, page meta).
- `packages/templates` — the site templates (`src/web/<name>.tsx`), registered in `src/index.ts`.
- Deploy (`.github/workflows/deploy.yml`) copies only the built apps, assets and prisma to the server; `deploy/server/deploy.sh` backs up the database, migrates, switches the release and checks health.

## Commands

- `npm run typecheck`, `npm test` (api tests; add new test files to `apps/api/package.json`'s test script), `npm run build`.
- Local: `service postgresql start`, then `npm run dev:api` and `npm run dev:web` (web on :5173, proxies /api to :4000). A template to try: `http://localhost:5173/resume/new?site=<template-id>`.
- Prisma: add a migration folder by hand under `apps/api/prisma/migrations/`, run `npx prisma migrate deploy` and check `npx prisma migrate diff --from-schema-datasource … --to-schema-datamodel … --exit-code` shows no drift.

## Things that are easy to get wrong

- Check changes in a real browser (Playwright, desktop 1440×900 and phone 390×844) before shipping UI; template CSS must not leak from the app (`.center`, `.small` are scoped with `:not(.w-page *)`).
- The template guide (`TryTour.tsx`) and the panel guide point at real buttons by class (`.ws-try-manage`, `.ws-edit-bar`, `.ws-show-m`, `.shm-tabs`, `.shm-head-acts`): keep those classes when changing the bars.
- Public texts must stay true: the template count in page texts ("more than 25") is computed from the templates on the server.
- Visit numbers (`/api/visits`, admin overview) count once per visitor, page and day, and leave out bots and admins.

## Skills

Task routines live in `.claude/skills/`: `add-template`, `customer-site`, `teaser`, `instagram`, `video-polish`, `server`.

- **Keep the skills growing:** at the end of each task, add what was learned (a fix, a note from Ali, a step that saved time) to the matching skill, and ship it with the task. Ali wants the skills to get better every time they are used.

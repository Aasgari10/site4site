---
name: add-template
description: Add a new site template to site4site (a new kind of business site, e.g. a café, salon or escape room) or extend an existing template's panel — files to create, where to register it, sample data, manager tabs, guide, short link, checks and shipping. Use whenever Ali asks for a new template or a template-specific panel feature.
---

# Adding a template

Model it on an existing template of the same kind (escape room → `escape-site`, shop → `barg-shop`, café → `kafe-site`). Ali often sends screenshots of a design to rebuild; rebuild it faithfully with his own images (from purchased packs). Never take images out of someone else's screenshots.

## Files

1. `packages/templates/src/web/<name>.tsx` — the component, its pages (`<name>Pages`), sample data (`<name>Sample`), CSS (scoped under its own prefix, e.g. `.eg-`). Reuse kit parts (`kit.tsx`, `parts.tsx`, `booking.tsx` for bookings, `shopkit.tsx` for shops).
2. Register in `packages/templates/src/index.ts`: `{ ...web("<id>", "<Persian name> (<kind>)", Component), pages, sample, blocks, optionalPages, shop/bookings/escape/menu… flags, panel: { extras, hide } }`. The flags decide the manager's tabs.
3. `apps/web/src/site4site/Templates.tsx` — the English name and kind in `EN_NAME`; put it first in `FEATURED` if it is the newest.
4. `apps/web/src/hub/showcase.ts` — its showcase colour (the try-out uses it when no colour is chosen).
5. Sample images in `apps/api/assets/samples/` (prefix per template, e.g. `eg-*.jpg`); keep them light (≤ ~250 KB, ~1600 px wide).
6. A short link if it gets a reel: `SITE4SITE_SHORT_LINKS` in `packages/schema/src/site4site.ts` (`"/escape": "escape-site"`), tested in `apps/api/src/render/webPage.test.ts`.
7. Template thumbnails: `npm run snap -w @rb/web` (scripts/snap-templates.mjs).

## Panel features

Manager tabs live in `apps/web/src/components/shop/ShopManager.tsx` (tab ids, labels, which kinds get them); template-specific tabs go in their own file (e.g. `EscapePanel.tsx`) and new data in the schema (`packages/schema/src/resume.schema.ts`), with sample data in the template's sample. Booking rules shared by the server and the try-out are in `packages/schema/src/schedule.ts`; the server checks in `apps/api/src/routes/siteForms.ts`, the try-out in `apps/web/src/components/shop/sampleData.ts` — change both. A tab without its own introduction gets a line in `TAB_HINTS`.

## Two languages (every template, from now on)

Every template is built in Persian **and** English; the site's EN button shows the template, its sample and its pages in English.

- Wrap every visible Persian text in the template with `L("…")` from `../i18n` (`Lf("… {0} …", value)` for texts with numbers or names). Call `useTemplateLang(ctx.data.locale, <NAME>_EN)` at the top of the template's component.
- Put the English in `src/web/<name>.en.ts` (`<NAME>_EN`: Persian text → English). Texts shared by all templates (booking, account, shop, tickets) are in `src/shared.en.ts`; add new shared ones there.
- Write English with the same meaning in natural, different wording — not word for word — and never the wording or names of the design the template was inspired by.
- The English sample (`src/web/<name>.sample-en.ts`, returned by `<name>Sample("en")`) gets its own brand name, its own item names, and its people's names and addresses written in English. The logo changes a little (e.g. Gorizgah's keyhole becomes a bolt in Bolthole), not completely.
- No `L()` in module-level constants (they run before the language is set): make them functions, e.g. `const WEEK = () => [...]`.
- Numbers and dates: `digits()`, `templateLocale()` — Persian digits only in Persian.
- Check: open `/resume/new?site=<id>` with the EN button on, desktop and phone; no Persian may remain on any page (`missingEnglish()` lists missed texts).

## Checks before shipping

- `npm run typecheck`, `npm test`, `npm run build`.
- Playwright at 1440×900 and 390×844: every page, the phone menu (opens, closes by backdrop, × and Back), Back steps through pages, section spacing (no big empty gaps), forms in the try-out, the manager tabs, the template guide steps.
- Then ship with the flow in CLAUDE.md.

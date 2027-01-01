---
name: add-template
description: Add a new site template to site4site (a new kind of business site, e.g. a café, salon or escape room) or extend an existing template's panel — files to create, where to register it, sample data, manager tabs, guide, short link, checks and shipping. Use whenever Ali asks for a new template or a template-specific panel feature.
---

# Adding a template

Model it on an existing template of the same kind (escape room → `escape-site`, shop → `barg-shop`, café → `kafe-site`). Ali often sends screenshots of a design to rebuild; rebuild it faithfully with his own images (from purchased packs). Never take images out of someone else's screenshots.

## Files

1. `packages/templates/src/web/<name>.tsx` — the component, its pages (`<name>Pages`), sample data (`<name>Sample`), CSS (scoped under its own prefix, e.g. `.eg-`). Reuse kit parts (`kit.tsx`, `parts.tsx`, `booking.tsx` for bookings, `shopkit.tsx` for shops).
2. Register in `packages/templates/src/index.ts`: `{ ...web("<id>", "<default-language name> (<kind>)", Component), pages, sample, blocks, optionalPages, shop/bookings/escape/menu… flags, panel: { extras, hide } }`. The flags decide the manager's tabs.
3. `apps/web/src/site4site/Templates.tsx` — the English name and kind in `EN_NAME`; put it first in `FEATURED` if it is the newest.
4. `apps/web/src/hub/showcase.ts` — its showcase colour (the try-out uses it when no colour is chosen).
5. Sample images in `apps/api/assets/samples/` (prefix per template, e.g. `eg-*.jpg`); keep them light (≤ ~250 KB, ~1600 px wide).
6. A short link if it gets a reel: `SITE4SITE_SHORT_LINKS` in `packages/schema/src/site4site.ts` (`"/escape": "escape-site"`), tested in `apps/api/src/render/webPage.test.ts`.
7. Template thumbnails: `npm run snap -w @rb/web` (scripts/snap-templates.mjs).

## Panel features

Manager tabs live in `apps/web/src/components/shop/ShopManager.tsx` (tab ids, labels, which kinds get them); template-specific tabs go in their own file (e.g. `EscapePanel.tsx`) and new data in the schema (`packages/schema/src/resume.schema.ts`), with sample data in the template's sample. Booking rules shared by the server and the try-out are in `packages/schema/src/schedule.ts`; the server checks in `apps/api/src/routes/siteForms.ts`, the try-out in `apps/web/src/components/shop/sampleData.ts` — change both. A tab without its own introduction gets a line in `TAB_HINTS`.

## Two languages (every template, from now on)

Every template is built in the default language (RTL) **and** English; the site's EN button shows the template, its sample and its pages in English.

- Wrap every visible default-language text in the template with `L("…")` from `../i18n` (`Lf("… {0} …", value)` for texts with numbers or names). Call `useTemplateLang(ctx.data.locale, <NAME>_EN)` at the top of the template's component.
- Put the English in `src/web/<name>.en.ts` (`<NAME>_EN`: default-language text → English). Texts shared by all templates (booking, account, shop, tickets) are in `src/shared.en.ts`; add new shared ones there.
- Write English with the same meaning in natural, different wording — not word for word — and never the wording or names of the design the template was inspired by.
- The English sample (`src/web/<name>.sample-en.ts`, returned by `<name>Sample("en")`) gets its own brand name, its own item names, and its people's names and addresses written in English. The logo must clearly differ from the default-language one — its own mark, not the old frame with a new word (Ali rejected a Roastwell logo that was only Corretto's frame re-lettered). Change the English brand only where Ali asks; don't rebrand finished templates on your own.
- No `L()` in module-level constants (they run before the language is set): make them functions, e.g. `const WEEK = () => [...]`.
- Numbers and dates: `digits()`, `templateLocale()` — Arabic-Indic digits only in the RTL version.
- Check: open `/resume/new?site=<id>` with the EN button on, desktop and phone; no default-language text may remain on any page (`missingEnglish()` lists missed texts).

## Lessons from making the English versions

- **Compare with the RTL page side by side** (full-page screenshots of both): the English must be as full — same number of paragraphs, footer links, skill texts. A thin English sample leaves empty space beside photos. A template without an English sample falls back to the plain resume sample: no photos and RTL menus (Sepid had this).
- **Sample in English:** US names, cities, streets and `+1 (xxx) 555-01xx` phones, `@example.com` emails, prices written in the shop currency as `usd * 50000` and passed through `toDollars()` (whole dollars). Real brand logos (Adobe, GitHub…) become made-up ones drawn with PIL.
- **Wrapping texts:** run the wrap script on the component up to the sample function, then fix by hand the lines it reports (template literals → `Lf()`), and list what is still missing against `shared.en.ts` plus the nearest template's dictionary. Shop templates spread `PULAD_EN`.
- **Left-to-right pitfalls** (check each in the browser, English only, under `.<prefix>[dir="ltr"]`): headers built with `row-reverse` put the logo on the wrong side; hero text placed with `margin-inline-start` can land on top of the photo; prev/next arrows point the wrong way; `«…»` quotes; years formatted with a thousands separator ("2,026"); `fa-IR` number formats. Phone rules may need their own `[dir="ltr"]` override because the attribute selector outranks them.
- **Panel:** besides visible text, check `aria-label`, `title` and `placeholder` for default-language text (shared panel files: `ShopProducts`, `ShopOrders`, `ShopPeople`, `ShopReports`, `SeoPanel`, `MenuQr`); route them through `P()`/`Pf()` and add the English to `panel.en.ts`.
- **Photos for the English sample:** give Ali a Gemini prompt with one shared style line and one line per image (file name, aspect ratio, subject), in English with a translation in Ali's language, asking for one zip named as listed. First check which image files the template really uses (`grep sampleImage`) — listing unused ones wastes his time. Save them as `<prefix>-en-*.jpg` (resized, quality ~80); keep the default-language files untouched. Round menu photos: crop to a circle PNG with a white ring.
- **Images with a brand on them** (logos, coffee bags): redraw with PIL; when covering old text on a photo, use the surrounding colour plus random grain and a feathered mask — copying nearby pixels can drag the old text back in.
- **Screenshots:** scroll the page before a full-page shot (sections fade in on scroll) and wait for lazy images; if every image is broken, the local API has probably stopped (restart `npm run dev:api`).
- **CI:** the Postgres service comes from `public.ecr.aws/docker/library/postgres` because Docker Hub pulls from GitHub's machines failed for hours.

- **Texts outside a component are fixed at load time.** `L()` in a module-level list (menus, tab titles, filter labels) runs once, before the language is set, so it stays in the default language. Keep the raw text in the list and call `L()` where it is shown, or make the list a function (`const WEIGHTS = () => [...]`).
- **Every number and date follows the language:** `templateLocale() === "fa" ? "fa-IR" : "en-US"`, and the solar calendar only in the default language (English uses the Gregorian one, weeks from Sunday). Pass `templateLocale()` to `formatToman()`; prices printed as "thousand + currency unit" need a `$` form in English.
- **Shops share texts:** a template that reuses another one's shop parts merges their dictionaries (`{ ...GOLSARA_EN, ...JUNO_EN, ...X_EN }`), and option names from shared code (such as Size) go in `shared.en.ts`.
- **English brand names, not transliterations:** a default-language brand gets a real English name in the English sample (Golsara → Petalhouse, Narenj → Orange Grove, Shirin → Honeycrumb, Zarin → Goldwell). If the logo image is the design's placeholder, leave `avatarUrl` empty so the name shows as text.
- **Gold-priced shops (Zarin):** prices come from the rate per gram, so the English sample is written directly in dollars and skips `toDollars()`.
- **A quick leak check:** render every page of the English sample to static HTML and list any default-language text left (the `ENGLISH_READY` test in `apps/api/src/render/templates.test.tsx` does this; templates without their own sample use the plain resume sample).

## Ali's design rules (from his notes on finished templates)

The reason behind each, so they apply to new cases too:

- **The logo sits at the start of the bar** (right in RTL, left in English), never drifted to the middle by a shared phone rule. A brand reads first where the eye starts; check the phone header of every template (Pulad had `.pl-logo { justify-self: center }` from a shared rule).
- **The hero's person stays whole on the phone.** A cropped body (an arm and a shoulder) looks like a mistake. On narrow screens, put the photo in the top part of the hero (`height ~66%`, an `object-position` that keeps the subject, a fade into the dark), and the words below it, rather than words over a cut-off body.
- **English changes only English.** Scope English-only design with `[dir="ltr"]`, and RTL fixes with `[dir="rtl"]`, so one never moves the other.

## Checks before shipping

- `npm run typecheck`, `npm test`, `npm run build`.
- Playwright at 1440×900 and 390×844: every page, the phone menu (opens, closes by backdrop, × and Back), Back steps through pages, section spacing (no big empty gaps), forms in the try-out, the manager tabs, the template guide steps.
- Then ship with the flow in CLAUDE.md.

## Lessons from the pet shop (Papo) phone fixes

- **Phone hero like the gym:** the photo first, cropped around the subject, fading into the hero colour, then title, line and two buttons side by side. Ali rejected an empty side next to right-aligned text, and also rejected filling it with an animated sticker and rotating slogans (""really bad""): keep it calm and conventional.
- **A sample photo with a coloured wave baked into it** (Papo's purple top) can't be shown taller on a phone: make a phone copy of the sample with the wave repainted, changing only pixels near the wave so fur and faces stay untouched; show it only for the sample photo, never a customer's.
- **Pop-out images** (rising above their card) only for cut-out drawings (png); a photo (jpg) stays inside the card with rounded corners. Reordering items can move a photo into a pop-out slot.
- **Phone header:** no empty band under the icons; give it the desktop's wave as a small inline SVG instead of stretching the desktop wave image; check inner pages too (the wave image left a white strip there).
- **Inner page tops on a phone:** title and trail on top, decorations (cats, paws) in their own row below, so long titles never run over them.
- **Newsletter on a phone:** email and button stay side by side inside one pill.
- After editing a template, if the browser check shows no change, the dev server missed the edit: restart `npm run dev:web` before judging the result.

## Lessons from the real estate template (Ashiyaneh / Hearthstone)

- **Start from the closest template and rename everything:** copy its file, rename the component, pages, sample, dictionaries and CSS prefix (`ak-` → `as-`, also the root class), then replace the sections. Remove the parts the new trade doesn't need (team, timeline, services page) instead of leaving them unused.
- **Listings are shop products:** the category is the property type, the specs hold deal, city, address, size, rooms, baths and year, `featured` puts a listing on the home page, `amenities` lists features, `mapUrl` places it on a map. The template reads specs by their default-language label *or* its English (`specOf` tries `L(label)` too), so the English sample uses the English labels from the dictionary.
- **Search with a plain GET form** to `/listings` (deal, type, city, bedrooms) works in the try-out and on the server without script; filter in the page from `visitor.query`.
- **A panel kind flag** (`estate`) switches labels and fields in the shared product editor (no stock, sales, ratings, sale price or choices; a single price with a hint; features and a map link). Prefer this to the clinic package editor, which has no photos.
- **Price limits:** real estate prices pass 10 billion toman; the schema and the panel's number reader allow up to a trillion.
- **Tests to know:** every page of a template is rendered with the plain sample (no listings), and the page must not contain «پیدا نشد», so empty-list messages need other wording. `samples.test.ts` validates the sample against the schema (limits!).
- **Before committing a copied template,** rewrite its header comment and any comment that names the old template.
- Each section was checked at 1440 and 390, and screenshots were sent as sections finished; Ali asks "how far along?" often, so answer with a real percentage and what is left.

## Creative sites (Ali's rule, from the pizza wheel)

- Every new or upgraded site gets **one signature idea** that fits its trade and uses its own material, not only the usual sections (the pizza shop: pizzas on a round table that turns, the page colour changing with each one). Offer the idea with a mockup first and wait for «شروع».
- One strong idea per site, not effects everywhere. Prices and ordering stay quick to reach, no scroll hijacking, a phone version of the idea, and it must still look right with a customer's own photos.

## Lessons from the pizza wheel (Tanoor)

- **Show before building, with real material:** a quick HTML mockup with his photos, then change sizes there. Ali judges pizza size against the table, the gap between plates, the stone against the pizza and how much of the neighbours shows. Send stills, not video, when he is waiting.
- **Ask what a short "go on" means** if it may mean "send the pictures" rather than "build".
- **Photos:** generate on one plate, straight from above, on a plain dark background (Gemini, one prompt for the whole set); cut the food off the plate (GrabCut) so the template draws its own stone under it and customers' photos sit on it too. Sample images may be webp.
- **The wheel is CSS only** (radios, `:has`, container units), so published pages need no script: `patio-wheel.tsx`. Turn and zoom with `translate`/`scale`/`rotate`; a phone state needs its own `rotate` in every variant (the details view lost its pizza without it).

## Lessons from the slice-lifting films (AI video)

- **Do not re-skin a generated video.** Laying another topping over a lifting slice and its cheese never looked right (double layers, shaking, edges peeking). Ask the generator for one finished video per item instead.
- **Prompts that worked:** a new chat per video; the whole scene in text (no photo upload needed); "already cut into 8"; the server comes from the lower right and stays under the slice; only one slice; camera locked. Change only the line of toppings between videos.
- **Post-processing only around the food:** cut to one run of the motion, undo the camera's slow zoom, crop around the plate (wider on the side the slice leaves by), match the table's colour outside the plate, encode H.264 ≈ 250 KB. The still shown on the page is the film's first frame, so the film starts without a jump.
- **Playing it:** a published page needs a small script (listed in `SITE_SCRIPTS`); show the film only after `play()` starts, and drop it when the owner changes the item's photo.
- **Aim the action away from the text:** turn the film and its still together (CSS `rotate` about the plate's centre) so a lifted piece leaves towards empty space; a phone then gets it whole too.
- **Phone:** picture, name, chips, prices and buttons fit one screen; hide the sentence the chips already say.
- **See-through header:** pull it over every page, and give pages that start with text a top padding; check every page.
- **While the action plays, move the header out of the way** (slide it up in the details state): Ali did not want the spatula crossing it.
- **Stale local page:** if a screenshot does not change after an edit, start a fresh web server (`cd apps/web && npx vite --port 5180 --force`) before judging.
- **The video prompt** (change only the toppings): 5 s, top-down, camera locked; walnut table, round dark slate, whole pizza already cut into 8; a steel pie server from the lower right slides under one slice, stays under it, lifts it slightly outward with cheese strings, then holds; other slices and toppings never move; no hands or text.
- **Never scroll the page for the visitor** when they tap an item; Ali found it jarring.
- **If a dish comes out cartoon-like:** ask for real restaurant footage (not drawing or 3D), muted natural colours, soft daylight, and roasted, slightly wilted toppings sunk into the cheese, few and irregular.
- **Phone menu:** the invisible "tap outside" layer must lie under the links and span the page. On a `position: relative` summary it became a strip over the link texts, so taps there only closed the menu. Test by tapping both ends of every link. A see-through header turns solid, in the menu's colour, while the menu is open.

## Lessons from the restaurant template's phone redesign

- **Look at the whole phone page in one picture** (full-length screenshot cut into columns). What looks fine screen by screen shows its real fault there: the home page was 11,000 px long because every photo took the full width. Target about half of that.
- **Phone layout that worked:** similar cards (dishes, team, quotes) in one row that scrolls sideways with the next card peeking in; two photos side by side at 3:4 instead of two tall ones; a 64 px round picture beside a menu section's name instead of a huge circle; price lists on one rounded card with thin lines; the card's button under the price, never over the food; pill buttons 48 px high.
- **Container queries never match the container itself:** a rule on the template's root (`.pt { … }`) inside `@container` does nothing; put phone variables on `.pt > *`.
- **Smooth hero on phones:** no `background-blend-mode` on an element whose colour animates (the whole hero is redrawn in every frame); put the pattern on its own transparent layer. Drop large shadows, filters and glows on phones, and give the moving part `will-change`. Measure the raster time with a browser trace before and after (372 ms → 88 ms for one turn); the headless frame rate alone shows nothing.
- **One step per click on a zoomable hero:** from the whole table a click only brings the pizza near; the next click opens its details.
- **Pictures don't turn with the scroll**, and the best hero belongs on the home page; inner pages open with a plain title band and sticky links to their sections.
- **Anything that turns or slides in the hero must follow a finger on a phone** (`touch-action: pan-y`, the table moving with the finger, one item per swipe); buttons alone are not enough. Test with real touch events (CDP `Input.dispatchTouchEvent`), all the way round: angles kept within ±180° made the table spin a whole turn back between two pizzas (fixed by counting the circles in `--lap`).
- **Check every sample picture at the size of its product page**, not only in the list: 142 px thumbnails looked fine at 58 px and bad when opened. First look for a larger original among the other samples; else Real-ESRGAN x4 (weights from its GitHub releases, run on the CPU with torch) gives a clean 600 px picture in seconds.
- **Every shop says "added to the bag"** in its own style: a card with the dish's picture, a check, the number in the bag and a link to it, leaving by itself after 5 s (`?added=<id>` is already set by the server and the try-out; give the card a key with the count so it starts again). After the reload the hero opens on the dish that was added.

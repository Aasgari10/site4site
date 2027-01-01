---
name: teaser
description: Make an Instagram reel teaser (1080×1920, ~30 s, cut to the beat) and its cover for a site4site template, from captures of the template in the browser — and avoid the mistakes made on the Gorizgah teaser (music that goes silent on some VPNs, slow openings, zooms, silences). Use for any template teaser, reel video or reel cover.
---

# Template teaser

The Gorizgah (escape room) teaser is the reference: a horror-trailer feel, every cut on the beat, real captures of the live template. Its scripts are in `scripts/` (written for a scratch folder: replace `$WORK`/paths, and put fonts — Vazirmatn, the template's own display font — next to `compose.html`).

## Pipeline

1. **Captures** (Playwright, against the local dev server, demo data, the tour turned off with `localStorage s4s-try-tour-off=1`, the app bars hidden): `capture-scroll-and-edit.js` (desktop and phone scroll films, live-edit frames), `capture-pages.js` (tall 1440×1700 page stills), `capture-sections.js`, `capture-blog.js`. Recapture after any change to the template — the teaser must show the site as it is now (spacing fixed, current colours).
2. **Composition**: `compose.html` draws frame `f` (`window.render(f)`) at 360×640, rendered at 3× by `render.js`. Scenes hang on the beat list `BT` (beat times of the song): cuts every 3 beats in the waltz, camera hops on each beat, poster scenes, a cinematic photo build-up before the drop, the end card.
3. **Shocks**: `post.py` on the frames (shake, glitch, whip pan, negative flash, flicker, jump scare, blackout) at exact beat frames.
4. **Opening**: `film-intro.py` — the reel starts on a film scene (a scared face staring at a laptop; then the laptop with the site scrolling on its screen, the screen quad tracked; no text, **no zoom**, the full film frame), then straight into the build-up.
5. **Encode**: `ffmpeg -framerate 30 -i frames/%04d.png -i music.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart`.
6. **Cover**: `cover.html` + `cover-shot.js` — 1080×1920, the template name big in its own font, the laptop and phone with fresh captures, the main domain; keep the important part in the middle (the grid crops to 3:4). No advertising text.

## What Ali wants (learned the hard way)

- Hook in the first second — a strong picture, not a slow fade. Skip rate in the first 3 s decides reach.
- Transitions fast (cut every 3 beats, hops on beats), shocks on accents; nothing cartoonish (a drawn padlock or monster was rejected), no grain lines, no repeated scenes, not too many hero shots, no laptop entrance gimmicks, no zooms that look fake.
- **Never leave silence or thin music under busy cuts**; successive cuts need successive hits, as in the original song.
- End card held about one extra second so the address can be read (extend the song's own tail with a fade, don't cut it).
- The address on the end card: the main domain (the short template link goes in the caption).
- Film scenes: a second or two, muted, graded to the teaser, our site composited on any screen in the shot.

## Music (important)

- A song Instagram **recognises** (its name shows under the reel) follows its catalogue licence: it plays on some VPN countries and is "audio unavailable" on others (some countries are never licensed). Free-site songs can be recognised too. Even fixed IPs flip.
- Before posting, test as a **Trial reel**: "Original audio" under it = safe everywhere; the song's name = expect cuts.
- Pitch-shifting the original (+1/+2 semitones, rubberband, same tempo) is probably still recognised (~50%); test before relying on it.
- Music synthesised in code (numpy instruments) was judged poor, even when transcribed note for note from the original; don't offer it as the main option. Better: a royalty-free track without a Content ID notice, a track made with an AI music tool (commercial licence), or Instagram's own library audio added in the app (then deliver the video without music, cut to that song's beat).
- Find the beats of any song with librosa (`beat_track`), key with chroma; `analyse-song.py` transcribes melody, bass and drum hits on a half-beat grid.

## Film openings made with Gemini (Pulad, the gym)

Ali makes the opening film scene with Gemini and sends it muted. Ask for (or adapt his prompt to):

- **Vertical 9:16** — a 16:9 film cut to 9:16 loses the sides and any text on a screen.
- **Start mid-action** (the argument already going in frame one) — the hook is the first second.
- Text on a screen in **two short lines** that fit inside it; nothing else written anywhere, no logos.
- The last shot: the laptop/phone screen **straight on and flat**, filling most of the frame, **held still 1–1.5 s** — then our real site is composited on that screen and the teaser goes into it.
- Fewer people (about a dozen) and "realistic hands and faces": crowds make AI faces break. Check the frames and drop broken ones.
- Trim it to 3–5 s in the teaser (Gemini gives 8–10 s).

The gym prompt Ali liked: POV from behind a cluttered gym reception desk with an open laptop, a busy tense men's gym in dark navy/charcoal with crimson accents, two men arguing heatedly while others watch, slight handheld shake; the camera tilts down and pushes into the laptop, whose dark screen reads «you have to sort this place out!».

## Ideas worth borrowing (optional, not rules)

From a Gemini-made product video (its panel was invented — never show a made-up panel; use these only with real captures of the template):

- **Numbered feature cards** ("Card 1: trainers' daily timetable and class capacity", "Card 2: quick online booking without clashes", "Card 3: desktop and phone") — they explain a silent reel. At most three, short.
- A **glowing ring opening around a click** (on the booking button), landing on a beat.
- **Confirmation toasts popping up** ("Booking confirmed") — shows the site really works.
- Captures with a **slight 3D tilt** on a dark background in the template's colour — keep it gentle; fake-looking zooms and spins were rejected before.
- **End card**: monitor and phone side by side with the template's name, plus the main domain.

## Lessons from the Pulad teaser

- **A sudden camera jump in a Gemini clip** (the laptop growing in half a second): slow that stretch down with motion-interpolated frames (`minterpolate`, ~1.6x) and add a vertical motion blur that peaks mid-move; take the extra time from the start of the clip so the drop stays on its beat. Interpolation alone leaves visible ghosting on faces; the blur hides it.
- **Plain screenshots on a dark background look raw.** Give each scene one thing that comes out of the screen: the panel's real numbers as floating tiles that count up on the beats, a magnifier on the key value, chips with real session data, member cards fanning out, a status pill that flips (new → confirmed), the booking landing in a small panel card beside the phone. Dim the screenshot behind them. Keep made-up flourishes few (a "full" stamp, the brand's own X sweeping across on the title hits, slow slashes and particles behind) — never the whole video.
- **Short captions on every scene** for a silent reel, and panel captures at a narrower width (about 1000px) so their text reads on a phone.
- A transform on the scenes' container makes it the containing block: give it `position: absolute; inset: 0` or absolute children collapse to zero height during a shake.

## Ali's notes on the Pulad teaser, and what fixed them

| His note | Why it mattered | What worked |
|---|---|---|
| The laptop suddenly grows in the intro | Gemini's camera jumps; slowing and blurring it still reads as a jump | Play the film only until the camera *starts* moving, and do **our own quick zoom** into the screen just before the jump (frames tracked: the screen box is steady until the move). Then the screen is ours: clean navy, the sentence in Vazirmatn, pulsing on the last beats. |
| The blur when diving into the laptop isn't nice | Blur looks cheap and hides the site | No blur in transitions: the site lights up on the screen, the laptop **pulls back** (scale) to reveal itself. |
| Screens are raw | A screenshot on a dark background says nothing | Every scene gets one thing that comes out of it (tiles that count up, magnifier, chips, status pill, member cards, burst, mini panel) — see "Lessons from the Pulad teaser". |
| Too fast, a viewer won't follow | One idea per cut, a cut every beat | Fewer, longer scenes (1–2.5 s); actions land on beats *inside* a scene (scroll steps, ticks, ring, flip). |
| Not enough of the site's beauty, too much panel | Buyers first fall for how the site looks | Right after the intro, show the **home page** scrolling on a laptop (section chips on the steps) and then on a phone. |
| Remove scenes that add little (classes, plans pages) | Filler slows the story | Cut them; keep only scenes that show a feature or the look. |
| Don't stretch the song to fit every feature | The reel should be as long as the song | List the remaining features in **feature-list cards** ("for athletes", "for the gym manager") ticked off on the beats, instead of a cut per feature. Keep only the best-edited panel moments. |
| Fix the template, then the video | The teaser must show the site as it is | When a teaser shows a template flaw (Pulad's phone logo and hero), fix the template first, recapture, then render. |

- Preload every image the end card uses (hidden `<img>`s): background images aren't awaited by the frame renderer and came out black in a sample render.

### Round two of the Pulad notes

| His note | What it really meant | What worked |
|---|---|---|
| "The laptop suddenly changes size around second 5" | Not the camera tilt: **Gemini stitches its clip from ~1 s pieces**, and at each seam (x.5 s) the frame jumps ~1–1.5 % in scale | Measure each seam (search scale/shift that makes the last frame before it match the first after), then **ramp the 12 frames before the seam** up to that scale. Keep the film's own camera move and its own on-screen words; don't replace them with ours. |
| Remove the "for athletes / for managers" list cards | Text cards between scenes felt like filler | Give their time to the best panel scenes instead. |
| The online booking looked ugly (a raw form screenshot) | A feature should look as good as it works | Draw the feature in the template's own style when the screenshot is plain: a Pulad-coloured week calendar with real classes, trainers and seats, a tap that selects, the form typing in, "booked" with a tracking code, one seat fewer, and the full session shaking with a "full" stamp. |
| Let the timing follow the music, "you decide" | Not every cut on a beat; actions inside a scene on the beats | One scene per musical phrase, its steps on the beats. |

### Round three of the Pulad notes

| His note | What it really meant | What worked |
|---|---|---|
| "Look at the screen's lower edge between seconds 3 and 4" | Gemini slowly **stretches the laptop lid**: its lower edge slides down while the keyboard stays — not a jump, so jump detection missed it | Keep everything below a line inside the screen's empty area from one steady frame (feathered), and the rest live; the film's own words and push stay. Ask Ali for the exact second and what moves before guessing again. |
| Capacity, dashboard and members look bad | Raw panel screenshots | Redraw them in the template's style with its real data: open-day chips ticking on, a capacity stepper counting up, filling seat bars; a member file (membership, booking history with the new booking sliding in, call button); a dashboard whose numbers count and bump and whose chart grows. |
| The site on the laptop is so far away nothing shows | A small device on a big canvas | A tall browser window filling the frame, the page wide enough to read, the camera moving down its sections on the beats. |
| Site and panel are separate | Two halves with no link | Pair them: **the customer does X on the site → the manager sees/does Y in the panel** (sees free seats → sets capacity; books → confirms → member file; buys a plan → dashboard). If no pair fits, still interleave. |
| Some scenes are cropped square, like a post | Cards ~1000×900 left empty bands | Every scene fills the 9:16 frame (cards ~980×1590, phones full height). |
| Bring back the camera from the last teaser, but not too much | Static scenes feel flat | A small zoom punch on each beat, a slow drift on the drawn cards, a shake only on the big hits. |
| (Bug) a number styled as a red pill | A new element reused the class `.cap` of the captions | Give drawn elements their own class names. |

## Lessons from the Cafeto (café) teaser

A calm, romantic song needs a different cut from the Pulad sport-rock: no shakes, flashes or zoom punches; soft dissolves, slow drifts, a scene per musical phrase, soft cream captions. A Gemini film with a story (barista POV, QR scan at the table, the shelf, the phone, the café front at night) carries the reel; the site and panel scenes sit inside that story.

| His note | What it really meant | What worked |
|---|---|---|
| The template's sample name isn't nice | The teaser shows the brand on the logo, bags and sign | Rename the sample in the template first (logo re-lettered in the same font, bag labels, texts), release, recapture. |
| The first site shot isn't centred; the browser/panel sits low | Uneven margins look careless | Desktop page at the browser's full width; device or card with equal top and bottom margins, the caption above it, not on it. |
| Screens laid on the phone have odd corners | A rounded rectangle never matches the real screen | Use the phone's own **white screen in each frame as the mask** (largest white area, holes filled, eroded 1px, feathered), place the page in its box and multiply by the screen's light. Corners, notch and moves then match. |
| Empty space at second 38, product photos missing | Lazy images and scroll-driven reveals hadn't loaded in the capture | Scroll the page through before the full-page capture, set images eager, turn off animations whose `animation-timeline` is view/scroll, and wait until every image is complete. Check each beauty window shows whole sections. |
| The sold-out / new moment is too quick to read | A story beat the rest depends on | Slow that part of the film (motion-interpolated ×4–5) for ~3 s, labels one by one, and hold. On the menu: lean in on the two rows, boxes with **padding** around the content. |
| Put the labels on the jars, not at the bottom | Text should belong to the object | Track the real tags in the wide clip and write the text **on them**, moving with them; when both don't fit one 9:16 crop, pan the crop slowly from one tag to the other during the pause and back as the next action comes in. |
| The sign above the window looks added; letters not raised; blurry; flickers | It must look installed | Bake it into the film frames: a board with thickness and a wall shadow, two small lamps lighting it from above, raised letters (extrusion, bevel, cast shadow), a bold even-stroke font (Bevan; hairline serifs blur), letters drawn 4× and scaled down. Make it follow the camera (track the window edges per frame), compute it once as `out = frame*A + B` and warp A/B per frame, **supersampled 3×** so thin lines don't flicker. Show the client 2–4 colour stills before the render. |
| The sign shows the café's name at the end | The ending is for site4site | The sign reads the main domain with the café's emblem beside it, not the café name alone. |
| "Why does one scene change take so long?" | Every render redrew all ~1500 frames | **Keep the frames folder** between renders and redraw only the frames whose time range changed (render.cjs takes a frame list), then encode. Delete frames only when timing shifts the whole video. |

## Lessons from the Papo (pet shop) teaser: putting a site or a cartoon on screens inside a Gemini film

Ali's notes, in order: "the site on the phone shakes", "the cartoon on the TV stretches and shrinks: when the camera turns and half the TV is out of frame, only half the cartoon should show", "when something passes in front of the TV, that part must not show the cartoon", "the site isn't fixed on the phone lying on the sofa", "the video is too fast", "no cut in the middle of an animation", "fewer captions" and "more of the site, without shortening the animation". What fixed them:

- **Never fit the content to the white area of each frame.** That stretches it whenever the screen is cut by the picture edge or covered. Find the screen's *whole* frame and lay the content on that; off-frame or covered parts are simply not drawn.
- **A TV (fixed in the room):** mark its frame once in a clean frame, then carry it to every frame with the camera's motion. Use ORB features on the wall around it (upper part of the picture, the screen itself masked out) and `estimateAffinePartial2D` (shift, turn, scale; no skew), re-anchored to the first frame when it matches. Where the camera drifts (close-ups, defocus), go frame by frame: predict from the previous frame's frame, then snap it to the white screen's edges with a small shift and scale search (score = white inside minus white in a ring just outside). Size never changes.
- **A phone (moves):** fit its four *sides* as straight lines on the screen outline (`fitLine`, Huber), leaving out the middle-only points so the notch and rounded corners don't count; corners = line crossings. Corner points from a hull jump around.
  - Check each side against the previous frame. A side that turns much more than the others is covered (a paw, a finger) or lies on the picture edge. Rebuild the phone from the neighbouring frame with the corners that are still known (similarity transform).
  - Reset the reference when the visible white piece no longer fits inside it (the phone put down, picked up). Otherwise an old shape gets locked in.
  - A phone lying still and half out of frame: take its shape from the first frame where it is whole and carry it back with the motion of the sofa or table around it.
- **Mask:** draw only on the screen's own flat white pixels (low local variance) inside the frame, and keep the TV off the phone area (dilated). Fingers, heads and paws then stay in front by themselves.
- **Gemini videos are 24 fps.** At 30 fps every fifth frame is an exact duplicate. Smooth in source-frame time with a robust local quadratic over about ±4 source frames, not a moving average. A moving average makes the content lag behind a fast-moving phone.
- **Make the TV look real:** slightly softer and dimmer than the source, a faint glass reflection, and the screen's own glow falloff kept (dim the content where the white screen was dimmer).
- **Check with numbers and pictures before rendering:** draw the found frames on 8 consecutive frames at the hard moments (picked up, put down, half out of frame, covered), and measure the frame-to-frame jerk (median should be about 2 px).
- **Pace:** play the animation at almost its real speed (≤1.1×) and never cut inside a scene; Ali notices both. Keep the site's share up by adding site scenes (a short home-page scroll right after the phone is picked up), not by cutting the animation. Captions only where they add something. A scene that tells itself (collar, vaccine) needs none.
- **Only re-render what changed:** shift the unchanged frame files to their new numbers instead of rendering them again, and re-composite only the frame range whose screens changed.
- **A cartoon on a TV in a film:** a clip Ali sends is fine (muted, a few seconds); crop off the player's bars and buttons first.

### Round two on the Papo screens: measure every frame before showing Ali anything

Ali found the slips one by one over five versions ("it jumps", "it floats like on water", "it looks like the phone is burning", "you didn't see them all"). Each fix cured the frames I had looked at and left the rest. What finally worked:

- **Build the test first, on every frame, and show it.** Warp each film frame so the fitted screen frame stands still ("stabilized view"). The real screen's bezel, notch and corners must then stay still too. Measure what still moves with phase correlation on a 64 px patch at **each corner** (a single shift over the whole ring misses tilting and stretching). Plot it over the video's time and send the chart. Ali understood it at once and it ended the guessing. Only corners that are visible count (a paw or nose over a corner reads as slip).
- **Don't trust a test you haven't checked.** Optical flow on straight edges (aperture problem) and an edge-residual fitted with the same points both said "fine" while Ali saw jumps. Look at the stabilized frames by eye before believing a number.
- **What fixed each kind of moment:**
  - phone in a hand, moving fast: per-corner paths solved by least squares over the whole run (follow each corner's own LK motion, stay near the edge fit only where it is reliable);
  - a TV partly hidden by a phone in front: the camera's motion measured on the room only (phone area, hand, legs and the screen masked out);
  - a phone under a paw or nose: the bottom and sides decide, the top is ignored;
  - a phone being picked up (blurred, turning in depth): lines found by brightness, not by flat white; a few frames may need interpolation;
  - the first frame a screen lights up (grey, not white): an adaptive threshold, a mask tight to the frame, and the site drawn only when the screen is lit.
- **Don't switch between methods frame by frame.** Each method is a few pixels off the others, so switching itself makes jumps. Pick one per stretch.
- **Masks:** grow the screen mask from the flat-white core to the real edge (dilate, stop at dark pixels), and let white pixels connected to the screen but outside the fitted frame count as screen (TV cut by the picture edge, top of a phone under a nose). Otherwise thin white lines stay at the edges.
- **Next time, avoid the problem:** in Gemini shots keep screens facing away or blurred, and show the site in our own full-frame scenes. Laying a site on a moving, blurred, covered screen costs days.

## Lessons from the real estate (Ashiyaneh) reel: a short reel without a Gemini film

- 14 s on a song Ali sent before (taken from the earlier reel's audio, beats with librosa): four home photos one per beat as the hook (push-in, a short white flash on each cut), the phone home with a fast scroll, the search (each choice zoomed, a tap ring), the **real** results (the try-out runs the search: select, click, capture the results page), the panel (listings, then a listing being edited), the listing page, the end card «وب‌سایتی زیبا برای …» over a home photo.
- Phone captures at `deviceScaleFactor = 1080/390` give frames exactly 1080 wide: full-page shots become scroll pans with no scaling.
- A desktop panel in a 9:16 frame is too small at full width: crop the part that tells the story (photos, title, price, map link; rows with names and prices) and lay it on the template colour as a rounded card with a shadow; keep any push-in small so the card's sides never leave the frame.
- Don't show a result that contradicts the action (a sale listing after searching "rent"): capture what the site really returns.

### Ali's notes on the Ashiyaneh reel (v1 to v6), and what fixed them

| His note | What it really meant | What worked |
|---|---|---|
| "Why didn't you use the Gemini clip I gave you?" | His Gemini film is the strongest material; reusing one from an earlier reel is fine | Ask before leaving out a film he made. Use it again, re-timed. |
| The homes take too long to rise into the screen | Film parts must move at the song's pace | Speed the clip up ×3–4 (blend neighbouring frames), let the screen light up exactly on a beat. |
| The zoom into the laptop screen is useless | Nothing on the site can be read; a big blurry screen means nothing | No zoom into a tiny screen: cut to a crisp, readable capture instead. |
| "The start of the first version was beautiful, why did you remove it?" | Don't drop a part he liked when fixing another | Keep what worked between versions; change only what he named. |
| Replace the zoomed search boxes and the panel form with something beautiful | Form fields and panel details are dull in a reel | Show photo-led parts: listing cards, photo tiles, a big photo that opens out to the price. |
| The cuts and moves are off the music | Smooth scrolls over 2–3 beats feel detached; cuts fell between beats | Every cut on a beat (no half-beat scene lengths); inside a scene, one quick hop per beat (ease-out, ~0.4 beat) then hold, plus a light zoom pulse. **Check frame counts:** an extra 3 frames after the film shifted everything late; measure where motion starts and compare with the beat frames. |
| The scenes all look the same | Four phone scrolls in a row read as one long scene | Change the format each scene: phone page, a designed mosaic of cards on the brand colour (cards drop in on beats), a close photo, the desktop page in a browser card, the devices. |
| The end card should be a laptop and phone with the template | The ending sells the product | Laptop and phone mockups drawn in HTML with fresh captures, rendered as separate layers and brought in one per beat (laptop, phone, slogan, address). |
| The slogan must mention the trade | "Beautiful homes" didn't say who it is for | Offer 4–5 slogans that name the customer (here «وب‌سایتی حرفه‌ای برای مشاوران املاک»), let him choose. |
| 10 s or 14 s? | He tried 10 s and kept 14 s with more variety | 10–15 s is normal; more variety beats shorter length. Shortening a song: cut whole beats from the middle and keep its own ending. |

- **Overlays in HTML mockups:** a `::after` dark layer must sit under the devices (`z-index`); the Vazirmatn Arabic subset has no Latin letters, so set a Latin font for the address.

## Lessons from the restaurant hero reel (a site on a monitor in a dark room)

- **Ask for a still camera, a front-on monitor and a plain coloured screen** in the Gemini prompt: the average of all frames is then one clean background, and the site goes on it with a single perspective transform. No tracking.
- **The screen must fill the width of the picture.** With the whole monitor, its stand and the desk in view it looks small and far away; let the bezel touch the picture's edges and sink stand and desk into the dark. Record the site at about 1120 px wide (a slightly taller hero for the recording only) so its text is readable on a phone.
- **Smooth recording of a live page:** slow the page down four times (CDP `Animation.setPlaybackRate`, video `playbackRate`, the script's own timers), take screenshots with their times, and pick the nearest one for each film frame.
- **Small things that make it real:** the wall's light takes the colour of the page on screen, a drawn pointer glides to each button before its click, clicks fall on the song's hits, and the last frame matches the first so the reel loops.
- **Text above the screen:** Ali prefers a relatable freelancer joke ("when the client says: just do something with it") over a selling line.
- **Record the site at twice its size from the start** (`deviceScaleFactor: 2`, 16 times slower for 60 frames a second) and render the reel and its cover at 2160×3840: Ali asks for the highest quality, and the cover is a still of the same scene, never a frame taken out of the compressed video.
- **Length and order Ali approved:** 10 s on the song's first 10 s; one dish goes by, a click on the second dish itself (not on a button) plays its best moment, two more dishes, the whole table, back to the first. No punctuation in the text above the screen.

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
6. **Cover**: `cover.html` + `cover-shot.js` — 1080×1920, the template name big in its own font, the laptop and phone with fresh captures, `site4site.ir`; keep the important part in the middle (the grid crops to 3:4). No advertising text.

## What Ali wants (learned the hard way)

- Hook in the first second — a strong picture, not a slow fade. Skip rate in the first 3 s decides reach.
- Transitions fast (cut every 3 beats, hops on beats), shocks on accents; nothing cartoonish (a drawn padlock or monster was rejected), no grain lines, no repeated scenes, not too many hero shots, no laptop entrance gimmicks, no zooms that look fake.
- **Never leave silence or thin music under busy cuts**; successive cuts need successive hits, as in the original song.
- End card held about one extra second so the address can be read (extend the song's own tail with a fade, don't cut it).
- The address on the end card: `site4site.ir` (the short template link goes in the caption).
- Film scenes: a second or two, muted, graded to the teaser, our site composited on any screen in the shot.

## Music (important)

- A song Instagram **recognises** (its name shows under the reel) follows its catalogue licence: it plays on some VPN countries and is "audio unavailable" on others (Iran is never licensed). Free-site songs can be recognised too. Even fixed IPs flip.
- Before posting, test as a **Trial reel**: "Original audio" under it = safe everywhere; the song's name = expect cuts.
- Pitch-shifting the original (+1/+2 semitones, rubberband, same tempo) is probably still recognised (~50%); test before relying on it.
- Music synthesised in code (numpy instruments) was judged poor, even when transcribed note for note from the original; don't offer it as the main option. Better: a royalty-free track without a Content ID notice, a track made with an AI music tool (commercial licence), or Instagram's own library audio added in the app (then deliver the video without music, cut to that song's beat).
- Find the beats of any song with librosa (`beat_track`), key with chroma; `analyse-song.py` transcribes melody, bass and drum hits on a half-beat grid.

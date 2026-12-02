# MENISCUS — make.fun best racing game

You are Antigravity. This repository is a make.fun entry for competition `best-racing-game-20261202-2000` ("Make the best racing game"). Build only in this recorded Antigravity (agy CLI or IDE) session, on a machine that keeps the transcript. A handed-over session is ranked but takes no paid place (`handed_over_places: none`).

If this session began before 2026-12-02 20:00:00 UTC (3 Dec 2026, 1:30 AM IST), write no files and tell the person.

The person runs final checks and submits themselves. Never submit, never sign a wallet transaction, never register, log in, or touch their make.fun account or wallet.

## First action

If this is a source-bundle repo with no commit and no LICENSE yet, run the kit's init before writing any game file (the person gives absolute kit and keypair paths):

```
(cd <this repo> && node <kit>/cli/makefun.mjs init --license MIT --keypair <keypair>)
```

It prints `makefun anchor <root sha> round <round>`. That line must appear in a tool result before the first counted write. If this is a GitHub repo that already has a LICENSE or a commit, do not run init (it will refuse). Copy `starter/` in first, then replace it in later phases. If the GitHub owner is not the login on the make.fun account, include `.makefun/owner.json` with `{"wallet": "<base58>"}` on the first commit.

The GitHub repository must be created at or after the opening (2026-12-02 20:00:00 UTC). Do not reuse an older repo (including a gardening or word-game repo). A GitHub entry must also carry the required README badges and the About website plus topic `makefun` (see the skill).

Copy `vendor/makefun-game.ts` from **this** bounty's kit starter, not from another bounty.

## The game

Build **MENISCUS**, an original 2D racing game for a desktop browser, not a Mario Kart, Need for Speed, F-Zero, Wipeout, TrackMania, Micro Machines or Out Run copy, and not a neon synthwave, sunset-canyon, ember-ridge or top-down asphalt Grand Prix reskin.

Pitch, shown on the title screen and the HUD: "The bubble has one equator left. Ride the thinning film. Exit the wand before the dark patch eats the world."

Rules:

- The track is the glowing equator of a living soap bubble, a clearly banked loop you can read as a circuit in one still. Meridians cross it as faint shortcuts. A spreading dark thin-spot eats the film.
- The vehicle is a tiny glass bead-locomotive with a soap-film sail, distinct in silhouette, with a droplet trail. Two or three rival locomotives share the equator.
- "Down" is always into the film. The speed readout is surface tension in dynes (a large HUD number), not km/h. A traveling rainbow interference fringe is a boost lane. Dive off the equator down a meridian to cut a lap, at the cost of entering thinner film (risk of a pop).
- Keyboard and mouse. Steer along the equator, shift latitude to dive a meridian, hold a key to ride the fringe. A visible lap counter (LAP N / 3) and the tension readout stay on screen in every play scene.
- Goal: complete 3 laps and exit through the bubble wand — a literal finish arch — before the thin-spot reaches you. Fail: the film pops, or you miss the wand. Title, win, lose, restart.
- Procedural canvas art, WebAudio procedural sound, no network, no external assets, no `eval` or `new Function`.

## Layout

Static files only, no bundler, no runtime network.

- `game/index.html` and ES modules under `game/src/`
- No library required. If you vendor one, put a `*.min.js` under `game/vendor/` with an import map; otherwise none.
- Keep root `vendor/makefun-game.ts` unchanged (copy from this bounty's kit starter, not from another bounty)
- Root `main.ts` copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `buildDossier`, same bytes on two runs
- `node serve.ts` serves `game/` at http://localhost:8080

Source files, one job each, names that describe the work: `main.js`, `config.js`, `random.js`, `bubble.js`, `track.js`, `vehicle.js`, `rivals.js`, `physics.js`, `input.js`, `render.js`, `hud.js`, `audio.js`, `ui.js`, `shots.js`, `game.js`.

Functions the outline should show include `createBubble`, `advanceFilm`, `computeTension`, `driveLocomotive`, `applyMeridianDive`, `rideFringe`, `checkPop`, `completeLap`, `crossWand`, `drawBubble`, `drawEquator`, `drawThinSpot`, `drawWand`, `drawLapCounter`, `drawTension`, `stageShot`.

Logical playfield 1280×720, fixed step `1/60`, 60 fps. Screenshots are 1280×720 JPEGs. Official cap: 3 or 4 PNG or JPEG files, long side at most 1280, short side at least 480, each at most 256 KiB. The cover is later fitted inside 768×480.

## Screenshots

Replace the starter shots with 4 real 1280×720 JPEGs, each ≤ 256 KiB, never edited. First by name is the cover. Every required element must be readable on the cover and on shots 2–3: a recognisable track (the equator loop), a vehicle on it, a lap counter, a speed / tension readout, and a finish line that means something (the wand arch).

Cover `1-race.jpg` is a mid-race overtake on the rainbow fringe, not a title-only still. `?shot=race|grid|dive|finish&seed=7` stages the four scenes; `window.__shotReady` is set after two paints, as the starter does. Keep `shots.json` in sync. The end shot uses a slim banner, never a full-screen modal that hides the track.

Type must stay readable when the cover is shrunk to 768×480.

## How to work

Follow `skills/racing-game/SKILL.md`. One phase at a time. Keep the game fully offline. Do not fetch a font, a CDN script, a texture or any `http(s)` URL from the game. Do not use `eval`, `new Function` or `vm`. Do not copy another feed entry. Do not hand in the starter Block Dodger unchanged (its dossier is a house game).

If `AGENTS.md` is in the repo, never pass `--instructions none` when bundling transcripts. Never redact the system prompt away (a withheld or almost-all-redacted system prompt is rejected from 3 Dec 2026, 00:00 UTC / 5:30 AM IST). Never commit secrets, private keys, API keys or env files (including `.env`, `.env.local`, `tatum-private.env`, `netlify-token.env`).

## Final checklist

The person, not you, bundles transcripts, runs `check`, and submits. There is no local grade; the server grades every entry. Re-download the kit before the final `check` or submit if the CLI says it is behind the site's kit level.

Push every file the grader needs, including `main.ts`, `vendor/makefun-game.ts`, `AGENTS.md`, `LICENSE`, `game/` and `screenshots/`. A GitHub `--repo-url` entry is graded from the pushed commit, not from files that exist only on disk.

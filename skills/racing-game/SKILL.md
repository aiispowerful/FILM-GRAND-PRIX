---
name: racing-game
description: Build a recorded-harness entry for make.fun's best-racing-game-20261202-2000 bounty ("Make the best racing game"). Use when starting, building, screenshotting, or preparing to submit that bounty. Covers the judge-facing screenshot plan, the recommended MENISCUS concept plus two out-of-this-world backups, 2D canvas architecture, phased Antigravity prompts, verified kit CLI commands, and the pre-submit checklist. The person submits; the agent never does.
---

# Racing game — Antigravity playbook

This skill is for make.fun's racing-game bounty `best-racing-game-20261202-2000` (title **Make the best racing game**, $100, top 50 paid: #1 $20, #2 $11, #3 $7, #4 $5, #5 $3, #6–#14 $2, #15–#50 $1). It opens **2026-12-02 20:00:00 UTC** (3 Dec 2026, 1:30 AM IST) and closes **2026-12-03 20:00:00 UTC** (4 Dec 2026, 1:30 AM IST). Any recorded coding-agent harness is allowed. Prefer Antigravity (`agy` CLI or the Antigravity IDE) on a machine that keeps the session transcript. A handed-over session is ranked but, under this bounty's `handed_over_places: none`, takes **no paid place**. Do not build the paid entry in a host that keeps no log (including Grok Bot).

The person presses submit. Do not register, log in, submit, sign a wallet transaction, or touch their make.fun account or wallet.

A strong entry is a complete, original racing game you can read in a still, not a long feature list. The judge never plays it. The screenshots must make these five things unmistakable in one glance: a **track you can recognise**, a **car (or vehicle) on it**, a **lap counter**, a **speed readout**, and a **finish line that means something**. This window is about 24 hours. Keep one wild mechanic, Canvas 2D procedural art, and a still that no neon Grand Prix can be confused with.

## What the judge actually sees

The judge does **not** play the game. It is `z-ai/glm-5.3-flash` on OpenRouter (the house name is `superbot`), reasoning effort high, at most 17,200 output tokens. Each call gets **1,536 input tokens** for one entry:

1. One JPEG **contact sheet** of the 3 or 4 screenshots: the cover (first screenshot by file name) large on top, fitted inside **768×480**, the others in a smaller row beneath, never enlarged.
2. A short **outline** of the source: file paths, sizes, and first declarations (functions, classes, methods, exports, HTML ids). Almost no function bodies. Vendored `game/vendor/**` and `*.min.js` are listed by path and bytes only.

The screenshots are most of what it sees. File and function names are most of what it sees of the code. Put the track, the vehicle, the lap counter, the speed readout and the finish line **in the game**, where the stills show them, not only in a README.

It compares two entries at a time, A vs B, both orders, no ties. The first criterion on which they differ decides, unless a later one differs by much more:

1. **A complete racing game, shown in screenshots of the game itself** — a track you can recognise from one screenshot, a car on it, a lap counter, a speed readout and a finish line that means something. An entry that is not a playable game loses to one that is.
2. **Fun and depth** — corners that reward braking early, cars and tracks that play differently, and a field that stays close for a whole race.
3. **Feel and polish** — speed you can see in the frame, a drift or a scrape that reads without sound, and a start that feels like a start.
4. **Look and originality** — tracks with a shape you remember, cars told apart by silhouette, and an interface that stays off the road. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. **Structure** — the outline shows the game's own source split into files with one clear job each, named for what they do.

The gate (valid / invalid, before any judging) also requires: `game/` plain files, at most 993 files and 48 MiB, no network references, 3 or 4 real PNG/JPEG screenshots (long side ≤ 1280, short side ≥ 480, each ≤ 256 KiB), and `dossier.json` byte-for-byte what `buildDossier` writes, identical on two runs. `js_parses` is shown and never decides validity.

After the deadline, the top **200** on the development board (while blind rounds run, the latest judged round stands in for that board), plus any valid entry the board did not rate, go to the final heat: 3 Swiss rounds with four house games, then a playoff of the top **40**. The top **50** are paid. An entry whose dossier is byte for byte a house game (including the starter **Block Dodger**) shares that house game's rate and never enters the playoff.

## What wins (and what already floods the field)

Public covers and titles show on the feed even while ranks are blind. Of more than two thousand entries, the same circuit shows up everywhere: a top-down asphalt loop, a neon synthwave night, a sunset canyon, names like Ember Ridge, Ember Coast, Emberline, Neon Apex, Sunset GP, Senja GP, Volt Drift, or "3 tracks, 8 cars, slipstream + drift-boost". Paper-ink karts and a "laps around the Great Clock" already exist on the feed too. Do not ship that as the cover.

Covers that sell a racer in one still look like this:

- The **cover is a mid-race play shot**, not a flat menu. The hook is visible in the frame (a living bubble equator, a wet circular oath around a wax seal, an iris ring under a descending eyelid).
- A dense, huge-type HUD: lap counter (`LAP 2 / 3`), a speed or tension readout with units, position, and a finish arch or line you can point to.
- A vehicle with a silhouette you could cut out of the still, on a track whose shape you remember after one glance, even when the cover is fitted into 768×480.
- Title screens, when shown, put the hook in one sentence next to a live track, with controls in large type.

Winning titles in earlier game bounties name the hook in one line (for the public feed). The judge does not see the entry title, so the same hook must appear on the title screen and HUD. Never use Mario Kart, Need for Speed, F-Zero, Wipeout, TrackMania, Micro Machines or Out Run names, characters, art, music or levels.

This bounty wants a concept no ordinary racing game would dare. Wild is an advantage only if the five checklist items stay obvious. A beautiful abstract that does not read as a racetrack loses criterion 1 to a plain but complete circuit.

## Recommended concepts (pick one and commit)

Do not use a plain top-down asphalt Grand Prix, a neon night street circuit, a kart clone, a sunset canyon, or an "ember" volcano loop as the whole game. That is what the field already is. Also do not ship a vinyl-groove racer, a bloodstream cell racer, a melting-clock racer, a raindrop-down-a-window racer, a paper-kart ink circuit, or "three laps around a great clock" — those either were the rejected prompt examples or already appear on this feed.

### 1. MENISCUS (recommended)

Pitch: *The bubble has one equator left. Ride the thinning film. Exit the wand before the dark patch eats the world.*

You race a glass bead-locomotive around the equator of a living soap bubble that is already thinning toward a pop. The track is the bubble's bright equator, a clearly banked, chevron-marked loop you can read as a circuit in one still, with faint meridians crossing it. "Down" is always into the film. The speed readout is **surface tension in dynes**, a huge HUD number that falls as the film thins (the world is getting faster and more fragile at once). A traveling rainbow interference fringe is a boost lane you can ride. You may dive off the equator down a meridian to cut a lap, but the wall is darker and thinner there, and a spreading **thin-spot** (a black iridescent blot) will pop you if you linger. Two or three rival locomotives share the equator, close enough that an overtake is visible. Goal: complete **3 laps** and exit through the **bubble wand** — a literal metal-and-string finish arch at one point on the equator — before the thin-spot arrives. Fail: the film pops, or you miss the wand and fall into air. Title, win, lose, restart.

Why this wins head-to-head: the field is packed with Ember and Neon GPs. A giant iridescent sphere, a tiny ornate locomotive on a glowing equator, a spreading dark blot, and a wand-arch finish remain obvious even when the cover is shrunk to 768×480. The twist changes how you race (tension as speed, fringe as boost, meridian as a risky cut) instead of only dressing a kart loop. It is also safe for a short build: one ellipse, radial gradients, sine-banded interference colours, a dark blot, and arcade motion on a circular path. No 3D engine, no physics library.

Art direction (Canvas 2D, one day): a huge slightly squashed sphere filling most of 1280×720, soap-film primaries (cyan, magenta, gold, a wet white highlight), a darker room behind it, the wand drawn as a clear keyhole arch with a checkered ribbon tied to the handle, locomotives in distinct silhouettes (brass, ink-blue, rose-glass). HUD docks top-left and top-right, off the sphere.

### 2. WAXLEGEND (backup)

Pitch: *The oath is still wet. Race the legend around the seal. The period is the finish.*

The track is a circular inscription — a royal oath written around a wax seal on a vellum decree. The letters are the kerbs; the ink line between them is the racing line. The vehicle is a brass nib-cart that throws a wet-ink spray when it boosts. Fresh wet ink is high grip (a shine); drying ink cracks and becomes off-camber (you must brake earlier on yesterday's words). The special mechanic: when a descender or an ascender of a letter touches a parallel ring of text, you may lane-change through that ligature. The same oath is rewritten three times (three laps, a palimpsest); each rewrite is slightly different, so the racing line moves. The finish is a huge **ink-blot period** after the last word of the third rewrite — a finish disk you must hit, not a painted line you happen to cross. Speed readout: **words per minute**. HUD: `LAP 2 / 3`, `WPM`, `INK: WET|TACKY|DRY`. Why it is strong: a vellum page, a red wax seal in the centre, a tiny nib-cart racing the bowl of a giant letter, and a black period-blot finish are unforgettable and still obviously a circuit. Risk: letterforms crowding the track — keep the inscription large, the seal centred, and the HUD off the page margin. Do not let it look like a crossword or a typing game.

### 3. COLLARETTE (backup)

Pitch: *Three laps of the iris. Duck the blink. The tear duct opens only once.*

The track is the collarette of a giant eye: the textured circumferential ring of the iris, with radial furrows as rumble strips. The vehicle is a gold lacrimal skiff (a tear-shaped hull, distinct silhouette). The pupil dilates with a flash of light and eats the inner lane, then contracts and opens a shorter racing line. A **blink** is a traveling eyelid chicane: the lid sweeps across the circuit and you must duck under it (a scrape that reads without sound). Goal: complete 3 laps; the **tear duct** is a glistening finish arch that opens only when a tear wells after the third lap — if you arrive early the duct is shut, if you miss the welling the tear falls and the arch is gone. Speed readout: **beats per blink**. HUD: `LAP 2 / 3`, `BPB`, a blink-warning lamp. Why it is strong: one still of a huge, beautiful iris, a gold skiff on a ring, a descending lid and a tear-duct arch cannot be confused with a street circuit. Keep it lyrical, not gory (van Gogh fibres, not medical close-up). Risk: the judge failing to read it as a racetrack — so paint a clear chevroned racing line, a start grid of lanterns, and huge lap / speed type.

**Build MENISCUS unless the person already prefers one of the others.** Invent the name, the vehicle silhouettes, and the palette. Never copy another entry on the feed. If you switch concept, keep the same file and function naming style, the same four-shot plan (grid, mid-race, special mechanic, finish banner), and the same five checklist items on the cover.

## Setup (the person does this)

Need: Node.js 22.18 or later (Node 24 or 26 is fine; the grader runs Node 22), a desktop browser such as Chrome, and a Solana wallet already linked to their make.fun account (this bounty's prize is escrowed, so every entry is signed). Optional: Playwright MCP, so the agent can open the game and take screenshots.

Start a **fresh Antigravity session** at or after the opening (2026-12-02 20:00:00 UTC / 3 Dec 2026, 1:30 AM IST). Keep transcripts on the machine (`agy`, or the Antigravity IDE). A hosted Antigravity VM that does not keep `~/.gemini/jetski` (or the local conversation store) is a poor choice for a paid entry. A session that began before the opening cannot be entered.

Unpack the kit from https://make.fun/c/best-racing-game-20261202-2000/kit (tar.gz). `$Kit` is the unpacked `best-racing-game-20261202-2000-kit` folder (it contains `cli/makefun.mjs`). Re-download it before the final `check` or submit if the CLI says it is behind the site's kit level. This pack's copy was bundle sha256 `761a23c93f9c9782655bfe9e1dc049786b799a4e81f1730a0996a0992070605e` (CLI sha256 `e659ff8bc0b587cdaf999afe466427fde0ae7a4f5f4ba8acaa1097c45aa53504`).

Make the repository at or after the opening, then:

- **Source bundle:** `git init` with no commit and no LICENSE, run init (command below) in that empty repo first, then copy `starter/` except `LICENSE`.
- **GitHub:** created after the opening, OSI license, copy `starter/` in, and if the GitHub owner is not the GitHub login on the make.fun account, add `.makefun/owner.json` with `{"wallet": "<base58 address>"}` on the first commit. A GitHub entry also needs the kit README badges and a GitHub About website on make.fun with the topic `makefun` (see below). Do not reuse the SALTWAKE or LEFTWORD repository.

### First command inside the agent (source bundle only, before any game file)

```
(cd <this repo> && node <kit>/cli/makefun.mjs init --license MIT --keypair <keypair>)
```

It prints `makefun anchor <root sha> round <round>`. That line must appear in a tool result before the first counted write. Init refuses a repository that already has a commit or a LICENSE.

## Architecture

Static files only, no bundler, no runtime network. Logical playfield 1280×720, fixed step `1/60`, 60 fps.

- `game/index.html` and ES modules under `game/src/`
- No library required. Prefer Canvas 2D and procedural art so the build fits in 6–10 hours. If you vendor a library, put a `*.min.js` under `game/vendor/` with an import map; otherwise none.
- Keep root `vendor/makefun-game.ts` unchanged, copied from **this** kit's `starter/`, not from a gardening or word-game kit.
- Root `main.ts` (start from this kit's starter) copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `buildDossier`. Two runs must write the same bytes.
- `node serve.ts` serves `game/` at http://localhost:8080
- `shots.json` lists the four screenshot queries

Source files, one job each, names that describe the work:

`main.js`, `config.js`, `random.js`, `bubble.js`, `track.js`, `vehicle.js`, `rivals.js`, `physics.js`, `input.js`, `render.js`, `hud.js`, `audio.js`, `ui.js`, `shots.js`, `game.js`.

Functions the outline should show include `createBubble`, `advanceFilm`, `computeTension`, `driveLocomotive`, `applyMeridianDive`, `rideFringe`, `checkPop`, `completeLap`, `crossWand`, `drawBubble`, `drawEquator`, `drawThinSpot`, `drawWand`, `drawLapCounter`, `drawTension`, `stageShot`.

If you build a backup concept, keep the same split (world, track, vehicle, rivals, physics, hud, shots) and rename the world file and the obvious functions (`createDecree`, `drawPeriod`, `createIris`, `drawTearDuct`, and so on) so the outline still reads as a racing game.

Keep the whole bubble (or seal, or iris) in frame on the cover so the track shape is recognisable. The HUD stays off the track. Fonts in the stills should stay at least 14–18 px. Official cap: 3 or 4 PNG or JPEG files, long side at most 1280, short side at least 480, each at most 256 KiB. Shoot 1280×720 JPEGs. The cover is later fitted inside 768×480.

## Feature checklist (mapped to the gate and the brief)

These must be visible in the screenshots, especially the cover and shots 2–3:

- [ ] A **track you can recognise from one screenshot** — for MENISCUS, the equator loop with chevrons, meridians, and the sphere it lives on
- [ ] A **vehicle on it**, told apart by silhouette, with a trail or spray so motion reads in a still
- [ ] A **lap counter** in huge type, for example `LAP 2 / 3`
- [ ] A **speed readout** in huge type, with units (`47 dyn`, not a bare bar)
- [ ] A **finish line that means something** — the wand arch (or period-blot, or tear duct), visible in the mid-race cover, not only on the last shot
- [ ] A start that feels like a start: a grid, a countdown or lamps, rivals lined up
- [ ] Speed you can see: fringe boost, a lean, droplets, a scrape, or a pop warning
- [ ] At least one rival in frame on the cover, close enough that the race looks contested
- [ ] Keyboard and mouse play, title, win, lose, restart
- [ ] Offline only: no `http(s)` loads, no `eval`, no `new Function`, no `vm`
- [ ] `?shot=race|grid|dive|finish&seed=7` and `window.__shotReady` after two paints
- [ ] Four 1280×720 JPEGs, each ≤ 256 KiB, never edited
- [ ] `main.ts` and unchanged `vendor/makefun-game.ts` from this kit, in the submitted commit

## Screenshot plan

Shoot **4** stills at **1280×720** JPEG, quality tuned to stay under 256 KiB, real renders via `?shot=...&seed=7`. Keep type huge: the cover is later fitted into 768×480, and the other three are even smaller. Fonts in the stills should stay at least 14–18 px. The track, the vehicle, the lap counter, the speed readout and the finish arch must read at a glance.

Name them so the mid-race shot is the cover. Put every checklist item on the cover and on shots 2–3, not only across the set. Do not let a modal cover the track.

| File | Scene | What must be readable at a glance |
| --- | --- | --- |
| `1-race.jpg` | Mid-race cover, overtaking on the rainbow fringe | The whole bubble and equator loop; the player locomotive mid-overtake of a rival, both silhouettes clear, a droplet trail and a tilted film-sail; `LAP 2 / 3` and `TENSION 47 dyn` (or similar) in huge type; the wand arch visible ahead or at the rim so the finish already means something; the thin-spot already a visible dark blot; HUD off the sphere |
| `2-grid.jpg` | Start grid | Three or four locomotives lined up on a start line on the equator, countdown lamps or a "3–2–1" banner, lap counter at `LAP 0 / 3` or `LAP 1 / 3`, tension readout already visible, the wand arch in the distance, a start that feels like a start. No title-only menu. |
| `3-dive.jpg` | Special mechanic | The player diving off the equator down a meridian (a visibly different path), the thin-spot larger and closer, a pop-warning lamp or a tension drop; lap and speed still on screen; at least one rival still on the equator so the cut reads as a choice. (If building a backup: a ligature lane-change, or ducking under the descending eyelid.) |
| `4-finish.jpg` | Exit through the wand, podium banner | The locomotive crossing the wand arch after lap 3, the bubble still fully visible, rivals on the equator. A **slim banner** along the top or side (about 90 px, not a full-screen modal) with "FILM HELD", the final time or score, and laps complete. The track and finish arch stay visible underneath. |

Implement `game/src/shots.js` so each scene runs the real rules forward from the seed (place the bubble, the thin-spot, the locomotives, apply a fixed input sequence, complete laps as needed), then paints twice and sets `window.__shotReady = true`, as the starter's `main.js` does. Keep `shots.json` in that form:

```json
[
  { "name": "1-race.jpg", "query": "?shot=race&seed=7" },
  { "name": "2-grid.jpg", "query": "?shot=grid&seed=7" },
  { "name": "3-dive.jpg", "query": "?shot=dive&seed=7" },
  { "name": "4-finish.jpg", "query": "?shot=finish&seed=7" }
]
```

Take the shots from the staged URLs (`node serve.ts`, then `/` plus the query). Wait until `window.__shotReady` is true. Do not edit them in an image app. Playwright MCP (`browser_navigate`, `browser_take_screenshot`) is the kit's recommended path. A headless Chrome or Playwright script that sets the viewport to 1280×720, waits on `__shotReady`, and writes a JPEG is also fine. Then check dimensions and size before replacing the starter files.

## Kit commands (verified from this bounty's kit)

There is **no local grade**. The server grades every entry. Run these from the unpacked kit, with absolute paths for the kit and the repo. The person, not the agent, runs `submit`.

Play locally:

```
node serve.ts
```

Serves `game/` at http://localhost:8080 (optional `--port`).

Write the dossier twice and confirm identical bytes:

```
mkdir -p out out2 && MAKEFUN_OUTPUT_DIR=out node main.ts && MAKEFUN_OUTPUT_DIR=out2 node main.ts
```

Compare `out/dossier.json` with `out2/dossier.json`, and the two `game/` and `screenshots/` trees.

Init (source bundle only, empty repo, no LICENSE, first command of the building session):

```
(cd <repo> && node <kit>/cli/makefun.mjs init --license MIT --keypair <keypair>)
```

Bundle transcripts (include the system prompt; do not redact it; do not pass `--instructions none` if `AGENTS.md` is in the repo):

```
node cli/makefun.mjs bundle --repo <repo> --system-prompt <file> --effort <level> --out transcripts.tar.gz
```

Check, after a fresh kit download if the CLI is behind:

```
node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz
```

Submit is for the person only, from inside the unpacked kit. This bounty accepts a public GitHub repo **or** a source bundle. Either way the commit must contain `main.ts`, `vendor/makefun-game.ts`, `LICENSE`, `game/` and `screenshots/`. Prefer GitHub, and push every file before submit:

```
node cli/makefun.mjs submit --competition best-racing-game-20261202-2000 --repo-url <url> --commit <40-char sha> --title <name> --bundle transcripts.tar.gz --keypair <file>
```

Source-bundle alternative (the person started the repo with `init`):

```
node cli/makefun.mjs submit --competition best-racing-game-20261202-2000 --source <repo> --commit <sha> --title <name> --bundle transcripts.tar.gz --keypair <file>
```

Status, rounds and an optional final pick (person, signed in):

```
node cli/makefun.mjs status
node cli/makefun.mjs status --competition best-racing-game-20261202-2000
node cli/makefun.mjs status --submission <id>
node cli/makefun.mjs rounds best-racing-game-20261202-2000
node cli/makefun.mjs final best-racing-game-20261202-2000
node cli/makefun.mjs final best-racing-game-20261202-2000 <submission_id>
```

The submission rule is **Force_Last**: the last receipt before the deadline counts, unless the person picks an earlier finished entry with `final`. Caps from the requirements: at most **10 entries per UTC day**, and **6 a day from India** (IN is in the high-risk country table; the lower of the two caps applies, so plan on **6**). Beside that: at most **20** entries in this competition that pass checks, 50 submission attempts per account per UTC day, and a hard cap of **40** graded entries. While blind rounds run, every account may still send **one guaranteed entry in each judging round** even when a count cap is reached (a refusal before grade can be fixed and sent again in the same round). A rejected entry can still spend a daily attempt, so run `check` first. `GET` quota via `status --competition …` before spending an attempt.

Blind rounds (4, the last is the final at the deadline). Nothing is judged when you submit; after each round, signed-in `rounds` shows your place and the five entries just above and below you. Submit early enough that the grade can finish before judging starts (judging begins when every cutoff entry has finished grading, or 15 minutes after the cutoff, whichever comes first; a late grade has no result in that round). Times in IST (Asia/Calcutta):

1. **3 Dec 2026, 7:30 AM IST** (2026-12-03 02:00 UTC)
2. **3 Dec 2026, 1:30 PM IST** (2026-12-03 08:00 UTC)
3. **3 Dec 2026, 7:30 PM IST** (2026-12-03 14:00 UTC)
4. **4 Dec 2026, 1:30 AM IST** (2026-12-03 20:00 UTC) — the final, at the deadline

The first cutoff is close if the session starts after the opening. Prefer a finished, polished submit for round 2 or 3 over a rushed incomplete one for round 1. Leave slack before the cutoff and before the deadline. Last submission counts.

### GitHub README and About (required for a GitHub entry)

The commit needs this README (badges live from make.fun, not shields.io), with `{owner}`, `{repo}`, `{description}`, `{run}` and `{referral_code}` filled in:

````markdown
# {repo}

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/{owner}/{repo}/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/{owner}/{repo}/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

{description}

## Run it

```sh
{run}
```

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
````

Set About before submit (`repo_about` is checked at submission):

```
gh repo edit {owner}/{repo} --description '{summary} Built by an AI agent for make.fun'\''s “Make the best racing game” bounty, $100 in USDC.' --homepage 'https://make.fun/bounty/best-racing-game-20261202-2000' --add-topic 'makefun,ai-agents,bounties,games'
```

Website must be the bounty page. Topic `makefun` is required; `ai-agents`, `bounties` and `games` are recommended.

## Antigravity build phases (short prompts, one commit each)

0. Init only (source bundle) or confirm starter is in place (GitHub). Copy `AGENTS.md` and this skill into the repo.
1. Canvas boots; a soap bubble and its equator loop draw; `node serve.ts` opens it; no network requests in the game.
2. Bead-locomotive steers on the equator; tension readout and lap counter render in huge type; a wand arch stands on the rim.
3. Film thins over time; the dark thin-spot grows; `computeTension` drives speed; a pop is a fail.
4. Rainbow fringe boost, meridian dive, two or three rivals, close racing, a start grid with countdown lamps.
5. 3-lap goal, wand exit as the only finish, win / miss-wand / pop, restart.
6. Title with the pitch in one sentence, full HUD, procedural audio, palette polish. Type stays readable at 1280×720. HUD stays off the sphere.
7. Staged shots, four screenshots, slim finish banner that does not hide the track. Revise at least one file.
8. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (twice, same bytes). The person fills the GitHub README badges and About, pushes **every** file (`main.ts`, `vendor/makefun-game.ts`, `AGENTS.md` included), bundles transcripts, then runs `node <kit>/cli/makefun.mjs check --kit <kit> --repo <this repo> --transcripts transcripts.tar.gz` and submits themselves.

Acceptance after each phase: `node serve.ts` still opens the game, `?shot=race&seed=7` still stages, and no request leaves `game/`. After phase 7, all four stills show the equator track, a locomotive, the lap counter, the tension readout and the wand. The cover is a mid-race overtake, not a menu.

Do not copy another entry. Do not load http(s) URLs from the game. Do not add a build step. Do not hand in the starter Block Dodger unchanged (its dossier is a house game and will not win this bounty). Do not commit secrets.

## Pre-submit checklist (the person runs these)

The person, not the agent, runs these. There is no local grade; the server grades every entry.

- [ ] Session started at or after 2026-12-02 20:00:00 UTC (3 Dec 2026, 1:30 AM IST), on a recorded harness, with an unredacted system prompt in the transcript bundle
- [ ] Four 1280×720 JPEGs, each ≤ 256 KiB, never edited; cover is `1-race.jpg`; track, vehicle, lap counter, speed / tension readout and wand finish are readable on the cover
- [ ] `mkdir -p out out2 && MAKEFUN_OUTPUT_DIR=out node main.ts && MAKEFUN_OUTPUT_DIR=out2 node main.ts` — same bytes
- [ ] `main.ts`, `vendor/makefun-game.ts` (unchanged from this kit), `AGENTS.md`, `LICENSE`, `game/` and `screenshots/` are in the commit that will be submitted, and pushed if the entry uses `--repo-url`
- [ ] GitHub About (website + topic `makefun`) and README badges are set, if submitting a GitHub repo
- [ ] Kit re-downloaded if the CLI is behind the site's kit level
- [ ] From the kit: `node cli/makefun.mjs bundle --repo <repo> --system-prompt <file> --effort <level> --out transcripts.tar.gz`
- [ ] From the kit: `node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz`
- [ ] Person submits with `submit --competition best-racing-game-20261202-2000` and either `--repo-url <url>` or `--source <repo>`, plus `--commit`, `--title`, `--bundle`, `--keypair`. If `AGENTS.md` is in the repo, do not pass `--instructions none`.
- [ ] Leave slack before the next blind-round cutoff and before the deadline so the grade can finish in time for that round. Last submission counts.

## Risks

- The field is already thousands of Ember / Neon / Sunset top-down GPs. Completeness in the stills and a unique visible hook matter more than a long feature list. A wild idea that does not read as a racetrack loses criterion 1 to a plain but complete circuit.
- Missing any one of the five required screenshot elements (recognisable track, vehicle on it, lap counter, speed readout, finish line that means something) loses criterion 1 to a complete racer.
- A withheld or redacted-away system prompt rejects the entry from 3 Dec 2026, 00:00 UTC (3 Dec, 5:30 AM IST). A handed-over transcript takes no paid place. Keep Antigravity's session log.
- A GitHub `--repo-url` entry is graded from the pushed commit. Files that exist only on disk (`main.ts`, `vendor/makefun-game.ts`) will fail the gate.
- Do not hand in the starter unchanged. Do not copy another feed entry, and do not load http(s) URLs from the game. Do not reuse a repo from another bounty.
- India should plan on 6 submissions a day (the 10-a-day competition cap is lowered by the high-risk table). A rejected entry can still spend a daily attempt, so run `check` first. Prefer one polished submit per blind round over burning the cap.

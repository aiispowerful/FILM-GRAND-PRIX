# FILM-GRAND-PRIX

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/aiispowerful/FILM-GRAND-PRIX/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/aiispowerful/FILM-GRAND-PRIX/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**FILM GRAND PRIX** is an offline, zero-dependency HTML5 Canvas 2D OutRun-style pseudo-3D chase-cam racing game where soap film is the track, surface tension in `dyn` is your speed (lower `dyn` = faster and riskier), and 8 glass bead-locomotives battle across 3 laps to exit through the **WAND** before film integrity hits `0%`.

## Features

- **4-Level World Select:** Navigate `1 GALAXY` (`HALCYON VEIL`) → `2 SOLAR SYSTEM` (`SOLENNE`) → `3 PLANET` (`AETHER`, `VESPER`) → `4 TRACK` with minimaps and surface-tension profiles.
- **Three Distinct Playable Worlds:**
  - **Aether · Equator Circuit:** Wide iridescent soap film, outer rainbow `FRINGE` (`+48%` speed), `100`/`50` braking boards into `Darkside Hairpin`, and a risky `W`/`S` pink `MERIDIAN CUT` with an irregular thin-spot hazard.
  - **Rime · Hoarfrost Loop:** Frozen ice-moon circuit with `-40%` dyn drain, wide corner-exit slides, ice cracks, faceted ice crystals, aurora, and ringed Aether on the horizon.
  - **Vesper · Twilight Seam:** Tidally locked sun/night split road with close canyon walls, `Pinch Gate` 25% lane narrowing, bright center `SEAM` boost, and `-3%/s` wall-scrape film damage.
- **8 Bead-Locomotives & Silhouettes:** `YOU #7` (`stack`), `VORTEX #1` (`fin`), `APEX #3` (`wide`), `ZEPHYR #5` (`fin`), `TITAN #9` (`wide`), `SPECTRE #4` (`stack`), `COMET #8` (`fin`), and `BLAZE #2` (`wide`).
- **Procedural Audio & Offline Static Assets:** Speed-reactive WebAudio engine hum, start lights, lap chimes, wand fanfare, and film-pop SFX with zero network requests.

## Controls

- `A` / `D` or `Left` / `Right` — Steer lane (or navigate world select)
- `W` / `S` or `Up` / `Down` — Dive Meridian Cut (Aether) / Brake
- `Space` — Ride Rainbow Fringe / Center Seam / Launch Boost
- `Enter` — Open / Start Race
- `R` — Restart Race · `Esc` — Back to World Select

## Run it

```sh
node serve.ts
```

Then open `http://localhost:8080` in a desktop browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=b58yjbr8&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>

# FILM GRAND PRIX — make.fun best racing game

Rebuild this make.fun racing entry in the CURRENT repo and session. Do not run init. Do not submit. Do not touch the make.fun account or wallet. Never commit secrets.

## GAME: FILM GRAND PRIX
Soap film is the track. Speed readout is SURFACE TENSION in dyn, not km/h. LOWER DYN = FASTER and riskier. A FILM integrity bar (0-100%) drops as dyn drops. At 0% the film pops and you lose. 3 laps. Finish by exiting the WAND: a gold hoop, a soap-film string, a checkered ribbon, and the label "WAND · FINISH". A checkered line sits on the film at the wand. Title, world select, grid/lights, race, win, pop/lose, restart.

## CAMERA (non-negotiable)
Pseudo-3D chase-cam, OutRun-style, canvas 2D, no 3D engine required. Projection:
  const K=340, A=310, HORIZ=268, CX=640;
  sx = CX + x*K/z;  sy = HORIZ + A/z;
Road half-width about 1.05 world units on Aether. Draw far to near. Player sits at z ~ 1.3 so the player craft is LARGE (roughly 250-320 px tall). Rivals between z 2.5 and 8. Road must fill the lower frame. Never a top-down or "whole orbit in frame" camera during the race. Minimap shows the REAL track shape, which is never a circle or ellipse.

## CRAFTS
8 bead-locomotives. Each has a glass dome, a body, wheels, a number, a nameplate that does not overlap other plates or the HUD, and one of three silhouettes: stack, fin, wide.
- YOU, #7, orange, stack, cyan YOU plate
- VORTEX #1 blue fin, APEX #3 green wide, ZEPHYR #5 purple fin, TITAN #9 yellow wide, SPECTRE #4 dark stack, COMET #8 cyan fin, BLAZE #2 red wide
AI uses different lines and aggression so the field stays close. Show a position tower with gaps (LEADER, +0.22, ...).

## SELECT (in the game, keyboard)
Breadcrumb: 1 GALAXY -> 2 SOLAR SYSTEM -> 3 PLANET -> 4 TRACK. Arrows to move, Enter to open, Esc to go back. Star map and info card on the right, locks visible, ENTER / START RACE.
1. Galaxy: HALCYON VEIL selected, CINDER LOOP locked ("WIN HALCYON CUP"), OPALINE DRIFT locked ("3 CUPS"). Systems: SOLENNE (open: Aether, Rime, Vesper), KITE GATE locked, MERIDIAN WELL locked. Record: HALCYON CUP 3 / 11 tracks cleared.
2. Solenne system: Orange dwarf SOLENNE, orbit rings, THREAD BELT. AETHER gas giant with ring and moon RIME, selected. VESPER tidal-lock. CINDER locked. TALLOW dwarf locked.
3. Planet Aether: 1 EQUATOR CIRCUIT (cyan equator, open), 2 MERIDIAN LOOP (pink pole-to-pole, locked "clear Equator"), 3 RIME · HOARFROST LOOP (open). Vesper's track chosen from Vesper planet.
4. Track lock-in: Big minimap with numbered named corners, WAND start/finish, how this film plays, dyn-along-the-lap graph, 3 laps, 8 rivals, WAND finish, best lap / best race, START RACE.

## THREE PLAYABLE TRACKS
1. AETHER · EQUATOR CIRCUIT (teal): Purple/navy space, Solenne low left, Rime + small moon, iridescent film, cyan/magenta kerbs, rainbow FRINGE outer lane (+48% speed, longer path). T1 Fringe Bend, T2 Darkside Hairpin (100/50 boards + DARKSIDE HAIRPIN sign), T3 Fringe Esses, T4 Terminator Sweep, T5 Meniscus Hook. W/S takes pink MERIDIAN CUT (narrower darker lane, saves ~1.8s, dyn -> 26, irregular iridescent thin-spot).
2. RIME · HOARFROST LOOP (ice blue): Aurora, Aether huge WITH ring, ice ridges, pale frozen film, ice crystals, film cracks. Dyn drain -40%, slides wide on corner exit, 80/50 boards before T1 Rime Hairpin. Corners: Rime Hairpin, Sleet Chicane, Glass Crevasse, Switchback, Hoar Sweep. Callout: FROZEN FILM · DRAIN -40% · SLIDES WIDE.
3. VESPER · TWILIGHT SEAM (amber): Tidally locked. Left sun (orange), right night (blue), bright SEAM down middle. Very narrow film, close walls, warm/cold lighting. Hug seam for fastest line; wall scrape damages FILM (-3%/s, sparks). T1 Pinch Gate narrows lane 25% with readable sign. Corners: Pinch Gate, Knife Edge, Dusk Kink, Penumbra Bend, Last Light. Callout: HUG THE SEAM · FILM -3%/s.

## TECH & SCREENSHOTS
- Static game/ only, ES modules under game/src/, no bundler, no network, no eval / new Function.
- Logical 1280x720, fixed step 1/60.
- Keep root vendor/makefun-game.ts UNCHANGED from this bounty's kit.
- Root main.ts copies game/ and screenshots/ to /output (or MAKEFUN_OUTPUT_DIR) and writes dossier.json via buildDossier (byte-identical on two runs).
- Exact 4 screenshots in screenshots/ (1280x720 JPEG, <= 256 KiB): 1-aether-race.jpg, 2-rime-race.jpg, 3-vesper-race.jpg, 4-aether-finish.jpg.
- Staged URLs: ?shot=aether|rime|vesper|finish|grid|dive|galaxy|system|planet|track&seed=7.

// Deterministic screenshot stager for all 10 ?shot=...&seed=7 scenes.
import { STEP, TOTAL_LAPS } from './config.js';
import { SCREEN_GRID, SCREEN_PLAY, SCREEN_SELECT, SCREEN_WIN } from './render.js';

function stageRacePack(state, playerSeg, playerX, rivalOffsets) {
  state.player.s = playerSeg;
  state.player.prevS = playerSeg - 1;
  state.player.x = playerX;
  state.player.totalS = state.track.totalSegs + playerSeg;

  const rivals = state.crafts.filter((c) => !c.isPlayer);
  for (let i = 0; i < rivals.length; i++) {
    const off = rivalOffsets[i] ?? (i + 1) * 1.4;
    rivals[i].s = (playerSeg + off + state.track.totalSegs) % state.track.totalSegs;
    rivals[i].totalS = state.player.totalS + off;
    rivals[i].x = ((i % 3) - 1) * 0.42;
    rivals[i].lap = state.player.lap;
  }
  state.standings = [...state.crafts].sort((a, b) => b.totalS - a.totalS);
  state.rank = state.standings.findIndex((c) => c.isPlayer) + 1;
}

export function stageShot(name, game) {
  const { state } = game;

  if (name === 'galaxy' || name === 'system' || name === 'planet' || name === 'track') {
    state.select.level = name === 'galaxy' ? 0 : name === 'system' ? 1 : name === 'planet' ? 2 : 3;
    state.screen = SCREEN_SELECT;
    return { screen: SCREEN_SELECT };
  }

  if (name === 'rime') {
    game.loadTrack('rime', false);
    state.screen = SCREEN_PLAY;
    state.player.lap = 2;
    state.dyn = 54;
    state.film = 86;
    state.elapsed = 44.62;
    state.player.bestLapTime = 31.86;
    state.player.sliding = true;
    state.player.lean = 0.35;
    state.callout = 'FROZEN FILM · DRAIN -40% · SLIDES WIDE';
    stageRacePack(state, 36, 0.28, [2.2, 4.1, 5.8, -0.5, 6.7, 3.0, -1.2]);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'vesper') {
    game.loadTrack('vesper', false);
    state.screen = SCREEN_PLAY;
    state.player.lap = 2;
    state.dyn = 39;
    state.film = 74;
    state.elapsed = 38.15;
    state.player.bestLapTime = 28.14;
    state.player.ridingFringe = true;
    state.callout = 'HUG THE SEAM · FILM -3%/s';
    stageRacePack(state, 20, -0.22, [2.2, 3.6, 5.2, 6.4, 2.9, -0.4, 4.5]);
    state.crafts.filter((c) => !c.isPlayer).forEach((r, i) => { r.x = -0.05 + (i % 3) * 0.18; });
    return { screen: SCREEN_PLAY };
  }

  if (name === 'grid') {
    game.loadTrack('aether', true);
    state.countdown = 2.4;
    state.dyn = 72;
    state.film = 100;
    state.screen = SCREEN_GRID;
    return { screen: SCREEN_GRID };
  }

  if (name === 'dive') {
    game.loadTrack('aether', false);
    state.screen = SCREEN_PLAY;
    state.player.lap = 2;
    state.player.diving = true;
    state.dyn = 26;
    state.film = 62;
    state.elapsed = 41.20;
    state.callout = 'THIN DIVE · MERIDIAN CUT (-1.8s)';
    stageRacePack(state, 174, -0.22, [2.4, 3.8, 5.6, 1.5, 6.5, 4.2, -0.8]);
    // Rivals who didn't dive stay on the bright equator to the right.
    state.crafts.filter((c) => !c.isPlayer).forEach((r, i) => { r.x = 0.55 + (i % 2) * 0.25; });
    return { screen: SCREEN_PLAY };
  }

  if (name === 'finish') {
    game.loadTrack('aether', false);
    state.screen = SCREEN_WIN;
    state.player.lap = TOTAL_LAPS;
    state.dyn = 34;
    state.film = 68;
    state.elapsed = 88.84;
    state.player.bestLapTime = 29.42;
    state.player.ridingFringe = true;
    state.callout = 'FILM HELD — WAND EXITED';
    // Wand is at seg 0; put player right behind seg 0 with rivals behind so gaps are positive and WAND is clear.
    stageRacePack(state, state.track.totalSegs - 6, 0.34, [-1.4, -2.5, -3.6, -4.8, -5.9, -7.1, -8.2]);
    state.crafts.filter((c) => !c.isPlayer).forEach((r, i) => {
      if (i < 2) {
        r.s = (state.player.s + 1.8 + i * 1.1) % state.track.totalSegs;
        r.x = -0.42 - i * 0.18;
      }
    });
    state.rank = 1;
    state.standings = [state.player, ...state.crafts.filter((c) => !c.isPlayer)];
    return { screen: SCREEN_WIN };
  }

  // Default: 'aether' (cover shot) — mid-race on Equator Circuit approaching Darkside Hairpin (100/50 boards).
  game.loadTrack('aether', false);
  state.screen = SCREEN_PLAY;
  state.player.lap = 2;
  state.dyn = 47;
  state.film = 82;
  state.elapsed = 42.18;
  state.player.bestLapTime = 29.42;
  state.player.ridingFringe = true;
  state.player.lean = -0.22;
  state.callout = 'FRINGE BOOST · EARLY BRAKE +0.28s';
  stageRacePack(state, 56, 0.78, [2.1, 3.9, 5.4, 1.4, 6.8, 3.1, -0.9]);
  return { screen: SCREEN_PLAY };
}

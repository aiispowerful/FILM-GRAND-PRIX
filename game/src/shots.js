// Deterministic screenshot stager for ?shot=race|grid|dive|finish&seed=7.
import { STEP, TOTAL_LAPS, WAND_ANGLE } from './config.js';
import { SCREEN_GRID, SCREEN_PLAY, SCREEN_WIN } from './render.js';
import { wrapAngle } from './track.js';

export function stageShot(name, game) {
  game.reset(true);
  const { state } = game;

  if (name === 'grid') {
    state.countdown = 2.2;
    state.bubble.tension = 72;
    state.bubble.thinSpotAngle = wrapAngle(WAND_ANGLE + 2.8);
    state.bubble.thinSpotRadius = 0.42;
    state.screen = SCREEN_GRID;
    return { screen: SCREEN_GRID };
  }

  if (name === 'dive') {
    state.screen = SCREEN_PLAY;
    state.player.lap = 2;
    state.player.totalProgress = 8.4;
    for (let i = 0; i < 180; i++) {
      const diveInput = i > 110 ? 0.95 : 0;
      game.step(STEP, { throttle: 0.7, latInput: diveInput, boost: false });
    }
    // Frame player diving high on a meridian while rivals stay on the equator and thin-spot looms.
    state.player.angle = 1.55;
    state.player.lat = 0.62;
    state.player.lap = 2;
    state.player.diving = true;
    state.bubble.tension = 31;
    state.bubble.thinSpotAngle = 2.05;
    state.bubble.thinSpotRadius = 0.85;
    state.bubble.warningLevel = 0.88;
    state.rivals[0].angle = 1.62;
    state.rivals[0].lat = 0.02;
    state.rivals[1].angle = 1.32;
    state.rivals[1].lat = -0.04;
    return { screen: SCREEN_PLAY };
  }

  if (name === 'finish') {
    state.screen = SCREEN_PLAY;
    for (let i = 0; i < 160; i++) {
      game.step(STEP, { throttle: 1, latInput: 0, boost: true });
    }
    state.player.lap = TOTAL_LAPS;
    state.player.angle = wrapAngle(WAND_ANGLE + 0.03);
    state.player.lat = 0.01;
    state.player.ridingFringe = true;
    state.bubble.tension = 36;
    state.bubble.thinSpotAngle = wrapAngle(WAND_ANGLE + 2.2);
    state.bubble.thinSpotRadius = 0.72;
    state.elapsed = 31.4;
    state.rank = 1;
    state.finished = true;
    state.screen = SCREEN_WIN;
    return { screen: SCREEN_WIN };
  }

  // Default: 'race' (cover shot) — mid-race overtake on the rainbow fringe.
  state.screen = SCREEN_PLAY;
  state.player.lap = 2;
  state.player.totalProgress = 7.8;
  for (let i = 0; i < 140; i++) {
    game.step(STEP, { throttle: 1, latInput: 0, boost: true });
  }
  state.player.angle = 1.18;
  state.player.lat = -0.03;
  state.player.lap = 2;
  state.player.ridingFringe = true;
  state.player.lean = 0.45;
  state.bubble.fringeAngle = 1.18;
  state.bubble.tension = 47;
  state.bubble.thinSpotAngle = 2.85;
  state.bubble.thinSpotRadius = 0.62;
  state.rivals[0].angle = 1.10;
  state.rivals[0].lat = 0.04;
  state.rivals[0].ridingFringe = true;
  state.rivals[1].angle = 0.88;
  state.rivals[1].lat = -0.02;
  state.rank = 1;
  return { screen: SCREEN_PLAY };
}

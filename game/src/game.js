// Game state orchestrator: title, start-grid countdown, race, pause, win, miss-wand, and pop.
import { TOTAL_LAPS } from './config.js';
import { createBubble } from './bubble.js';
import { createPlayer } from './vehicle.js';
import { createRivals } from './rivals.js';
import {
  EVENT_FRINGE,
  EVENT_LAP,
  EVENT_MISS_WAND,
  EVENT_POP,
  EVENT_WIN,
  stepRace,
} from './physics.js';
import { stepRivals } from './rivals.js';
import { SCREEN_GRID, SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

export function createGame(rng, audio) {
  const state = {
    bubble: createBubble(),
    player: createPlayer(),
    rivals: createRivals(),
    countdown: 3.0,
    elapsed: 0,
    rank: 1,
    finished: false,
    screen: SCREEN_TITLE,
  };

  let lastCountInt = 3;

  function reset(startInGrid = true) {
    state.bubble = createBubble();
    state.player = createPlayer();
    state.rivals = createRivals();
    state.countdown = 3.0;
    state.elapsed = 0;
    state.rank = 1;
    state.finished = false;
    lastCountInt = 3;
    state.screen = startInGrid ? SCREEN_GRID : SCREEN_TITLE;
  }

  function step(dt, controls) {
    if (state.screen === SCREEN_TITLE) {
      // Gentle attract-mode orbit on the title screen.
      state.bubble.phase += dt * 1.1;
      state.bubble.fringeAngle = (state.bubble.fringeAngle + dt * 0.22) % (Math.PI * 2);
      stepRivals(state.rivals, state.player, state.bubble, dt * 0.65, rng);
      return;
    }

    if (state.screen === SCREEN_GRID) {
      state.countdown = Math.max(0, state.countdown - dt);
      state.bubble.phase += dt * 1.1;
      const cInt = Math.ceil(state.countdown);
      if (cInt !== lastCountInt && audio) {
        lastCountInt = cInt;
        audio.countdown(cInt === 0);
      }
      if (state.countdown <= 0) {
        state.screen = SCREEN_PLAY;
      }
      return;
    }

    if (state.screen !== SCREEN_PLAY) return;

    const events = stepRace(state, controls, dt, rng);
    if (audio) {
      if (events & EVENT_FRINGE) audio.fringeBoost();
      if (events & EVENT_LAP) audio.lap();
      if (events & EVENT_WIN) audio.win();
      if (events & (EVENT_POP | EVENT_MISS_WAND)) audio.pop();
    }

    if (events & EVENT_WIN) {
      state.player.lap = TOTAL_LAPS;
      state.screen = SCREEN_WIN;
    } else if (events & (EVENT_POP | EVENT_MISS_WAND)) {
      state.screen = SCREEN_LOSE;
    }
  }

  return {
    state,
    reset,
    step,
    pause() {
      if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
      else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    },
  };
}

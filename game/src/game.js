// Game state machine: Title -> 4-level World Select -> Grid/Lights -> Race -> Win / Pop.
import { START_DYN, START_FILM, TOTAL_LAPS } from './config.js';
import { buildTrack } from './tracks.js';
import { createCrafts } from './crafts.js';
import { EVENT_LAP, EVENT_POP, EVENT_WIN, stepRace } from './physics.js';
import { createSelectState, stepSelectAction } from './select.js';
import { SCREEN_GRID, SCREEN_LOSE, SCREEN_PLAY, SCREEN_SELECT, SCREEN_TITLE, SCREEN_WIN } from './render.js';

export function createGame(rng, audio) {
  const select = createSelectState();
  const track = buildTrack('aether');
  const crafts = createCrafts(track);

  const state = {
    select,
    track,
    crafts,
    player: crafts.find((c) => c.isPlayer),
    standings: [...crafts],
    dyn: START_DYN,
    film: START_FILM,
    callout: track.defaultCallout,
    countdown: 3.0,
    elapsed: 0,
    rank: 1,
    screen: SCREEN_TITLE,
  };

  let lastCountInt = 3;

  function loadTrack(trackId, startInGrid = true) {
    state.track = buildTrack(trackId);
    state.crafts = createCrafts(state.track);
    state.player = state.crafts.find((c) => c.isPlayer);
    state.standings = [...state.crafts];
    state.dyn = START_DYN;
    state.film = START_FILM;
    state.callout = state.track.defaultCallout;
    state.countdown = 3.0;
    state.elapsed = 0;
    state.rank = 8;
    lastCountInt = 3;
    state.screen = startInGrid ? SCREEN_GRID : SCREEN_TITLE;
  }

  function step(dt, controls) {
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_SELECT) {
      if (audio) audio.updateEngine(0, state.dyn, false, false, false, false);
      return;
    }
    if (state.screen === SCREEN_GRID) {
      if (audio) audio.updateEngine(controls.boost ? 14 : 8, state.dyn, false, false, false, true);
      state.countdown = Math.max(0, state.countdown - dt);
      const ci = Math.ceil(state.countdown);
      if (ci !== lastCountInt && audio) {
        lastCountInt = ci;
        audio.countdown(ci === 0);
      }
      if (state.countdown <= 0) {
        state.screen = SCREEN_PLAY;
        if (controls.boost) {
          state.dyn = Math.max(48, state.dyn - 10);
          state.callout = 'LAUNCH FRINGE!';
        }
      }
      return;
    }
    if (state.screen !== SCREEN_PLAY) {
      if (audio) audio.updateEngine(0, state.dyn, false, false, false, false);
      return;
    }

    const events = stepRace(state, controls, dt, rng);
    if (audio) {
      audio.updateEngine(
        state.player.speed,
        state.dyn,
        state.player.ridingFringe,
        state.player.diving,
        state.player.scraping,
        true,
      );
      if (events & EVENT_LAP) audio.lap();
      if (events & EVENT_WIN) audio.win();
      if (events & EVENT_POP) audio.pop();
    }
    if (events & EVENT_WIN) {
      state.player.lap = TOTAL_LAPS;
      state.screen = SCREEN_WIN;
    } else if (events & EVENT_POP) {
      state.screen = SCREEN_LOSE;
    }
  }

  function handleSelect(dir, confirm, back) {
    const chosen = stepSelectAction(state.select, dir, confirm, back);
    if (chosen) loadTrack(chosen, true);
  }

  return { state, loadTrack, step, handleSelect };
}

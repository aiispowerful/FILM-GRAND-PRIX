// Entry point: boots canvas, handles ?shot=...&seed=7, or runs fixed 1/60 s game loop.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_BACK, ACTION_CONFIRM, ACTION_LEFT, ACTION_RESTART, ACTION_RIGHT, createInput } from './input.js';
import { createRenderer, SCREEN_LOSE, SCREEN_PLAY, SCREEN_SELECT, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createGame } from './game.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const rng = createRandom(seed);
const audio = createAudio();
const game = createGame(rng, audio);
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();

  function handleActions() {
    const actions = input.takeActions();
    if (game.state.screen === SCREEN_TITLE && (actions & ACTION_CONFIRM)) {
      audio.unlock();
      game.state.screen = SCREEN_SELECT;
      return;
    }
    if (game.state.screen === SCREEN_SELECT) {
      const dir = (actions & ACTION_RIGHT) ? 1 : (actions & ACTION_LEFT) ? -1 : 0;
      game.handleSelect(dir, !!(actions & ACTION_CONFIRM), !!(actions & ACTION_BACK));
      return;
    }
    if (actions & ACTION_RESTART) {
      game.loadTrack(game.state.track.id, true);
      return;
    }
    if (actions & ACTION_BACK) {
      game.state.screen = SCREEN_SELECT;
      return;
    }
    if ((actions & ACTION_CONFIRM) && (game.state.screen === SCREEN_WIN || game.state.screen === SCREEN_LOSE)) {
      game.loadTrack(game.state.track.id, true);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();

    const controls = input.controls();
    while (accumulator >= STEP) {
      game.step(STEP, controls);
      accumulator -= STEP;
    }
    renderer.draw(game.state, game.state.screen);
  }

  statusEl.textContent = 'FILM GRAND PRIX ready.';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

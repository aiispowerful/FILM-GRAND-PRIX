// Entry point: boots canvas, handles ?shot=race|grid|dive|finish&seed=7, or runs fixed 1/60 s game loop.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createGame } from './game.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const rng = createRandom(seed);
const audio = createAudio();
const game = createGame(rng, audio);
const renderer = createRenderer(canvas);

function saveBest(timeSec) {
  try {
    const prev = Number.parseFloat(window.localStorage.getItem(BEST_KEY) ?? '0');
    if (!prev || timeSec < prev) window.localStorage.setItem(BEST_KEY, timeSec.toFixed(2));
  } catch {
    // Storage may be disabled in private browsing.
  }
}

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

  function announce(msg) {
    statusEl.textContent = msg;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART) {
      audio.unlock();
      game.reset(true);
      announce('Race restarted.');
      return;
    }
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (game.state.screen === SCREEN_TITLE || game.state.screen === SCREEN_WIN || game.state.screen === SCREEN_LOSE) {
        game.reset(true);
        announce('Countdown started.');
      } else if (game.state.screen === SCREEN_PAUSED) {
        game.pause();
        announce('Resumed.');
      }
    }
    if (actions & ACTION_PAUSE) {
      game.pause();
      announce(game.state.screen === SCREEN_PAUSED ? 'Paused.' : 'Resumed.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();

    const active = game.state.screen !== SCREEN_PAUSED;
    if (active) {
      const controls = input.controls();
      while (accumulator >= STEP) {
        const prevScreen = game.state.screen;
        game.step(STEP, controls);
        if (prevScreen === SCREEN_PLAY && game.state.screen === SCREEN_WIN) {
          saveBest(game.state.elapsed);
          announce(`Film held! Finished P${game.state.rank} in ${game.state.elapsed.toFixed(1)}s.`);
        } else if (prevScreen === SCREEN_PLAY && game.state.screen === SCREEN_LOSE) {
          announce(game.state.bubble.popReason);
        }
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.draw(game.state, game.state.screen);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state.screen === SCREEN_PLAY) {
      game.pause();
      announce('Paused.');
    }
  });

  announce('MENISCUS. Press Space or click to race.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

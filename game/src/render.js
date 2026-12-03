// Main renderer: Title, 4-level World Select, Grid, Chase-cam Race, and Slim Win/Pop banners.
import { DRAW_DIST, HEIGHT, PLAYER_Z, SEG_LEN, WIDTH } from './config.js';
import { projectCamera } from './camera.js';
import { drawSky, drawRoad } from './road.js';
import { drawCraft, placeNameplates } from './crafts.js';
import { drawAllHud } from './hud.js';
import { drawSelectScreen } from './select.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_SELECT = 'select';
export const SCREEN_GRID = 'grid';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function drawTitleOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 24, 0.88)';
  ctx.strokeStyle = '#2ee6d6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 290, 128, 580, 290, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#2ee6d6';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText('SOAP-FILM CHASE-CAM CHAMPIONSHIP', WIDTH / 2, 152);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('FILM GRAND PRIX', WIDTH / 2, 178);

  ctx.fillStyle = '#cde2fa';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('Lower dyn = faster and riskier. Ride the outer fringe, dive meridians,', WIDTH / 2, 248);
  ctx.fillText('and exit the WAND after 3 laps before your FILM integrity hits 0%.', WIDTH / 2, 274);

  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 160, 336, 320, 50, 10);
  ctx.fill();
  ctx.fillStyle = '#080c18';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText('ENTER / CLICK · WORLD SELECT', WIDTH / 2, 351);
  ctx.restore();
}

function drawSlimBanner(ctx, state, won) {
  ctx.save();
  const bw = 460;
  const bh = 74;
  const bx = WIDTH / 2 - bw / 2;
  const by = 92;

  ctx.fillStyle = won ? 'rgba(8, 28, 26, 0.94)' : 'rgba(34, 10, 18, 0.94)';
  ctx.strokeStyle = won ? '#2ee59d' : '#ff4b5c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = won ? '#2ee59d' : '#ff4b5c';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(won ? 'FILM HELD — WAND EXITED' : 'FILM POPPED — 0% INTEGRITY', WIDTH / 2, by + 11);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px system-ui, sans-serif';
  const sub = won
    ? `P${state.rank} / 8  ·  3 / 3 LAPS  ·  ${state.elapsed.toFixed(2)}s  ·  [SPACE] AGAIN  [ESC] WORLDS`
    : `${state.track.worldName} · ${state.track.name}  ·  [SPACE] RETRY  [ESC] WORLDS`;
  ctx.fillText(sub, WIDTH / 2, by + 44);
  ctx.restore();
}

function drawScene3D(ctx, state, isGrid) {
  const { track, player, crafts } = state;
  drawSky(ctx, state);
  const slices = drawRoad(ctx, state);

  // Project rivals far-to-near and draw player at PLAYER_Z (1.3).
  const total = track.totalSegs;
  const renderList = [];
  for (const c of crafts) {
    if (c.isPlayer) {
      const p = projectCamera(0, PLAYER_Z, 0);
      renderList.push({ craft: c, z: PLAYER_Z, sx: p.sx, sy: p.sy, scale: p.scale });
      continue;
    }
    let relS = (c.s - player.s + total) % total;
    if (relS > total * 0.5) relS -= total;
    const z = relS * SEG_LEN + PLAYER_Z;
    if (z < 1.55 || z > DRAW_DIST - 4) continue;
    const slice = slices[Math.min(slices.length - 1, Math.max(0, Math.round(relS)))];
    const p = projectCamera((c.x - player.x) + (slice ? (slice.sx - 640) / slice.scale : 0), z, 0);
    renderList.push({ craft: c, z, sx: p.sx, sy: slice ? slice.sy : p.sy, scale: p.scale });
  }

  renderList.sort((a, b) => b.z - a.z);
  const plates = [];
  for (const item of renderList) {
    plates.push(drawCraft(ctx, item.craft, item.sx, item.sy, item.scale, state));
  }
  placeNameplates(ctx, plates);
  drawAllHud(ctx, state, isGrid);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function ensureSize() {
    if (canvas.width !== WIDTH || canvas.height !== HEIGHT) {
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
    }
  }

  return {
    draw(state, screen) {
      ensureSize();
      if (screen === SCREEN_SELECT) {
        drawSelectScreen(ctx, state.select);
        return;
      }
      drawScene3D(ctx, state, screen === SCREEN_GRID);
      if (screen === SCREEN_TITLE) drawTitleOverlay(ctx);
      else if (screen === SCREEN_WIN) drawSlimBanner(ctx, state, true);
      else if (screen === SCREEN_LOSE) drawSlimBanner(ctx, state, false);
    },
  };
}

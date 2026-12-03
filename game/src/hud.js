// Dense, readable 6-zone HUD off the road in the world's accent color.
import { HEIGHT, TOTAL_LAPS, WIDTH } from './config.js';
import { computeTension } from './physics.js';
import { drawMinimap } from './minimap.js';

function panel(ctx, x, y, w, h, border) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 24, 0.88)';
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function fmtTime(sec) {
  if (!sec || sec <= 0) return '--:--.--';
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2).padStart(5, '0');
  return `${m}:${s}`;
}

export function drawLapHud(ctx, state) {
  const { track, player } = state;
  panel(ctx, 18, 14, 286, 108, track.accent);
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = track.accent;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(`${track.worldName} · ${track.name}`, 32, 24);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(`LAP ${Math.min(TOTAL_LAPS, player.lap)} / ${TOTAL_LAPS}`, 32, 42);

  ctx.fillStyle = '#ffd166';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`POS ${state.rank} / 8`, 290, 48);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#b4cde8';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`TIME ${fmtTime(state.elapsed)}  ·  BEST ${fmtTime(player.bestLapTime)}`, 32, 86);
  ctx.restore();
}

export function drawCalloutHud(ctx, state) {
  const { track, player } = state;
  // Find next upcoming corner.
  const segIdx = Math.floor(player.s) % track.totalSegs;
  let nextC = track.corners[0];
  let bestDist = 999;
  for (const c of track.corners) {
    const d = (c.start - segIdx + track.totalSegs) % track.totalSegs;
    if (d < bestDist) {
      bestDist = d;
      nextC = c;
    }
  }
  const brakeWarn = bestDist < 16 ? ' · BRAKE' : '';

  panel(ctx, WIDTH / 2 - 210, 14, 420, 68, track.accent);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText(`NEXT ${nextC.id} · ${nextC.name.toUpperCase()}${brakeWarn}`, WIDTH / 2, 24);

  ctx.fillStyle = state.callout.includes('SCRAPE') || state.callout.includes('THIN SPOT') ? '#ff5e73' : track.accent;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(state.callout, WIDTH / 2, 50);
  ctx.restore();
}

export function drawTowerHud(ctx, state) {
  const { track, standings, player } = state;
  const rows = standings || state.crafts;
  const x = WIDTH - 236;
  const y = 14;
  const w = 218;
  const h = 198;
  panel(ctx, x, y, w, h, 'rgba(130, 225, 255, 0.35)');

  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = track.accent;
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText('POSITION / GAP', x + 12, y + 8);

  const leaderS = rows[0] ? rows[0].totalS : 0;
  for (let i = 0; i < Math.min(8, rows.length); i++) {
    const c = rows[i];
    const ry = y + 26 + i * 21;
    if (c.isPlayer) {
      ctx.fillStyle = 'rgba(46, 230, 214, 0.22)';
      ctx.fillRect(x + 6, ry - 2, w - 12, 19);
    }
    ctx.fillStyle = c.isPlayer ? '#2ee6d6' : '#dceaff';
    ctx.font = c.isPlayer ? '900 12px system-ui, sans-serif' : '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${c.name} #${c.num}`, x + 12, ry);

    const gapSec = ((leaderS - c.totalS) / 20).toFixed(2);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === 0 ? '#ffd166' : '#96b3d6';
    ctx.fillText(i === 0 ? 'LEADER' : `+${gapSec}`, x + w - 12, ry);
  }
  ctx.restore();
}

export function drawTensionHud(ctx, state) {
  const { track, player } = state;
  const dyn = computeTension(state, player);
  const x = WIDTH - 278;
  const y = HEIGHT - 142;
  const w = 260;
  const h = 128;
  panel(ctx, x, y, w, h, state.film < 28 ? '#ff4b5c' : track.accent);

  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#9ec0e6';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText('SURFACE TENSION', x + 14, y + 10);

  // Badge.
  let badge = 'FRINGE OFF';
  let badgeColor = '#283654';
  if (player.diving) { badge = 'THIN DIVE'; badgeColor = '#ff4fd8'; }
  else if (player.ridingFringe) { badge = track.id === 'vesper' ? 'SEAM' : 'FRINGE +48%'; badgeColor = '#ffd166'; }
  else if (track.id === 'rime') { badge = 'FROZEN FILM'; badgeColor = '#6ed4ff'; }

  ctx.fillStyle = badgeColor;
  ctx.beginPath();
  ctx.roundRect(x + w - 106, y + 8, 92, 18, 5);
  ctx.fill();
  ctx.fillStyle = badgeColor === '#283654' ? '#9ec0e6' : '#080c18';
  ctx.font = '900 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge, x + w - 60, y + 12);

  // Huge dyn number.
  ctx.textAlign = 'left';
  ctx.fillStyle = dyn <= 28 ? '#ff4b5c' : dyn <= 48 ? '#ffd166' : track.accent;
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(`${dyn} dyn`, x + 14, y + 30);

  ctx.fillStyle = '#8eb0d4';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillText('LOWER DYN = FASTER', x + 14, y + 76);

  // Arc gauge on right.
  const gx = x + w - 44;
  const gy = y + 66;
  const gr = 26;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, Math.PI * 2);
  ctx.stroke();
  const ratio = Math.max(0, Math.min(1, (82 - dyn) / 64));
  ctx.strokeStyle = track.accent;
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * ratio);
  ctx.stroke();

  // FILM integrity bar (0-100%).
  const filmPct = Math.round(state.film);
  ctx.fillStyle = '#dceaff';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(`FILM ${filmPct}%`, x + 14, y + 96);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x + 82, y + 97, 162, 12, 5);
  ctx.fill();

  ctx.fillStyle = filmPct < 25 ? '#ff4b5c' : track.accent;
  ctx.beginPath();
  ctx.roundRect(x + 82, y + 97, Math.max(4, 162 * (state.film / 100)), 12, 5);
  ctx.fill();
  ctx.restore();
}

export function drawControlsHint(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 24, 0.82)';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 220, HEIGHT - 34, 440, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#9ec0e6';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const hint = state.track.id === 'aether'
    ? 'A/D Steer · W/S Meridian Dive · Space Fringe · R Restart'
    : 'A/D Steer · Space Boost/Seam · S Brake · R Restart';
  ctx.fillText(hint, WIDTH / 2, HEIGHT - 22);
  ctx.restore();
}

export function drawGridLights(ctx, state) {
  const num = Math.ceil(state.countdown);
  panel(ctx, WIDTH / 2 - 165, 92, 330, 74, '#ffd166');
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const lit = num <= 3 - i && num > 0;
    ctx.fillStyle = num === 0 ? '#2ee59d' : lit ? '#ff4b5c' : '#1e2842';
    ctx.beginPath();
    ctx.arc(WIDTH / 2 - 90 + i * 34, 129, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = num === 0 ? '#2ee59d' : '#ffd166';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(num > 0 ? `LIGHTS OUT IN ${num}` : 'GO! HOLD SPACE', WIDTH / 2 - 2, 129);
  ctx.restore();
}

export function drawAllHud(ctx, state, isGrid) {
  drawLapHud(ctx, state);
  drawCalloutHud(ctx, state);
  drawTowerHud(ctx, state);
  drawMinimap(ctx, state, 18, HEIGHT - 150, 214, 136, false);
  drawTensionHud(ctx, state);
  drawControlsHint(ctx, state);
  if (isGrid) drawGridLights(ctx, state);
}

// High-contrast real-game HUD docked off the bubble sphere: brass/glass bezels, tension arc gauge, mini-radar, and countdown.
import { PALETTE, PITCH_TEXT, TOTAL_LAPS, WAND_ANGLE, WIDTH, HEIGHT } from './config.js';
import { computeTension } from './bubble.js';

function drawInstrumentPanel(ctx, x, y, w, h, borderColor = PALETTE.hudBorder) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(14, 21, 44, 0.92)');
  grad.addColorStop(1, 'rgba(7, 11, 24, 0.94)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Subtle top bevel highlight.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 2);
  ctx.lineTo(x + w - 14, y + 2);
  ctx.stroke();
  ctx.restore();
}

export function drawLapCounter(ctx, state) {
  drawInstrumentPanel(ctx, 22, 18, 338, 102);
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#8cc2eb';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('EQUATOR CIRCUIT · 3 LAPS', 38, 30);

  ctx.fillStyle = PALETTE.white;
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(`LAP ${Math.min(TOTAL_LAPS, state.player.lap)} / ${TOTAL_LAPS}`, 38, 50);

  // Rank badge.
  const rank = state.rank || 1;
  const rankLabels = ['1ST', '2ND', '3RD', '4TH'];
  const posColors = ['#ffd166', '#dce8ff', '#f4a261', '#9aa6c4'];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.roundRect(216, 48, 66, 46, 10);
  ctx.fill();
  ctx.fillStyle = posColors[rank - 1] || PALETTE.white;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(rankLabels[rank - 1] || `P${rank}`, 249, 58);

  // Live mini-circuit radar on the right of the panel.
  const rx = 318;
  const ry = 69;
  const rr = 26;
  ctx.strokeStyle = 'rgba(61, 242, 255, 0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(rx, ry, rr, 0, Math.PI * 2);
  ctx.stroke();

  // Thin-spot arc on radar.
  ctx.strokeStyle = 'rgba(255, 75, 92, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(rx, ry, rr, state.bubble.thinSpotAngle - 0.4, state.bubble.thinSpotAngle + 0.4);
  ctx.stroke();

  // Wand tick on radar.
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(rx + Math.cos(WAND_ANGLE) * rr - 2, ry + Math.sin(WAND_ANGLE) * rr - 2, 5, 5);

  // Rival & player dots on radar.
  for (const r of state.rivals) {
    ctx.fillStyle = r.body;
    ctx.beginPath();
    ctx.arc(rx + Math.cos(r.angle) * rr, ry + Math.sin(r.angle) * rr, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(rx + Math.cos(state.player.angle) * (rr * (1 - state.player.lat * 0.25)), ry + Math.sin(state.player.angle) * (rr * (1 - state.player.lat * 0.25)), 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawTension(ctx, state) {
  const tension = computeTension(state.bubble, state.player.lat);
  const warn = state.bubble.warningLevel > 0.52 || state.player.diving;
  const border = warn ? 'rgba(255, 75, 92, 0.9)' : PALETTE.hudBorder;
  drawInstrumentPanel(ctx, WIDTH - 356, 18, 334, 102, border);

  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = warn ? '#ff8b97' : '#8cc2eb';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('SURFACE TENSION', WIDTH - 338, 30);

  ctx.fillStyle = tension <= 22 ? PALETTE.warn : tension <= 38 ? PALETTE.gold : PALETTE.cyan;
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(`${tension} dyn`, WIDTH - 338, 50);

  // Curved analog tension dial with tick marks on the right side of the panel.
  const gx = WIDTH - 78;
  const gy = 84;
  const gr = 34;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, Math.PI * 2);
  ctx.stroke();

  const ratio = Math.max(0, Math.min(1, (tension - 14) / 58));
  ctx.strokeStyle = tension <= 22 ? PALETTE.warn : tension <= 38 ? PALETTE.gold : PALETTE.cyan;
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * ratio);
  ctx.stroke();

  // Tick marks.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(a) * (gr - 9), gy + Math.sin(a) * (gr - 9));
    ctx.lineTo(gx + Math.cos(a) * (gr - 4), gy + Math.sin(a) * (gr - 4));
    ctx.stroke();
  }

  // Status badge (THIN DIVE / FRINGE BOOST / STABLE).
  if (warn) {
    ctx.fillStyle = PALETTE.warn;
    ctx.beginPath();
    ctx.roundRect(WIDTH - 196, 28, 102, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.player.diving ? 'THIN DIVE!' : 'THIN FILM!', WIDTH - 145, 33);
  } else if (state.player.ridingFringe) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.roundRect(WIDTH - 196, 28, 102, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#090c18';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FRINGE +48%', WIDTH - 145, 33);
  }
  ctx.restore();
}

export function drawCountdown(ctx, countdownTimer) {
  const num = Math.ceil(countdownTimer);
  const label = num > 0 ? String(num) : 'GO!';
  drawInstrumentPanel(ctx, WIDTH / 2 - 150, 18, 300, 96, 'rgba(255, 209, 102, 0.8)');

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    const lit = num <= 3 - i && num > 0;
    const x = WIDTH / 2 - 72 + i * 36;
    const y = 52;
    ctx.fillStyle = num === 0 ? '#2ee59d' : lit ? '#ff4b5c' : '#1f2742';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    if (lit || num === 0) {
      ctx.strokeStyle = num === 0 ? 'rgba(46, 229, 157, 0.5)' : 'rgba(255, 75, 92, 0.6)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  ctx.fillStyle = num === 0 ? '#2ee59d' : PALETTE.gold;
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(label, WIDTH / 2 + 66, 66);
  ctx.restore();
}

export function drawBottomBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 20, 0.86)';
  ctx.fillRect(0, HEIGHT - 40, WIDTH, 40);
  ctx.strokeStyle = 'rgba(130, 225, 255, 0.24)';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT - 40);
  ctx.lineTo(WIDTH, HEIGHT - 40);
  ctx.stroke();

  ctx.fillStyle = '#c4dff7';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(PITCH_TEXT, 24, HEIGHT - 20);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.player.ridingFringe ? PALETTE.gold : '#8eb0d4';
  const hint = state.player.ridingFringe
    ? 'RAINBOW FRINGE BOOST ACTIVE!'
    : 'A/D Throttle  ·  W/S Dive Meridian  ·  Space Boost  ·  R Restart';
  ctx.fillText(hint, WIDTH - 24, HEIGHT - 20);
  ctx.restore();
}

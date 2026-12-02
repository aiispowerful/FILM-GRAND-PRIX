// High-contrast HUD docked off the bubble sphere: huge lap counter, tension in dynes, rank, and countdown.
import { PALETTE, PITCH_TEXT, TOTAL_LAPS, WIDTH, HEIGHT } from './config.js';
import { computeTension } from './bubble.js';

function drawPanel(ctx, x, y, w, h, borderColor = PALETTE.hudBorder) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudBg;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawLapCounter(ctx, state) {
  drawPanel(ctx, 24, 20, 290, 96);
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#9ac4e6';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('EQUATOR CIRCUIT', 42, 32);

  ctx.fillStyle = PALETTE.white;
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(`LAP ${Math.min(TOTAL_LAPS, state.player.lap)} / ${TOTAL_LAPS}`, 42, 54);

  // Rank pill on the right side of the lap panel.
  const posColors = ['#ffd166', '#d8e4ff', '#f2a365', '#9aa6c4'];
  const rank = state.rank || 1;
  ctx.fillStyle = posColors[rank - 1] || PALETTE.white;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`P${rank}`, 296, 60);
  ctx.restore();
}

export function drawTension(ctx, state) {
  const tension = computeTension(state.bubble, state.player.lat);
  const warn = state.bubble.warningLevel > 0.52 || state.player.diving;
  const border = warn ? 'rgba(255, 75, 92, 0.85)' : PALETTE.hudBorder;
  drawPanel(ctx, WIDTH - 328, 20, 304, 96, border);

  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = warn ? '#ff8b97' : '#9ac4e6';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('SURFACE TENSION', WIDTH - 310, 32);

  ctx.fillStyle = tension <= 22 ? PALETTE.warn : tension <= 38 ? PALETTE.gold : PALETTE.cyan;
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(`${tension} dyn`, WIDTH - 310, 52);

  if (warn) {
    ctx.fillStyle = PALETTE.warn;
    ctx.beginPath();
    ctx.roundRect(WIDTH - 138, 30, 98, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.player.diving ? 'THIN DIVE!' : 'THIN FILM!', WIDTH - 89, 36);
  }
  ctx.restore();
}

export function drawCountdown(ctx, countdownTimer) {
  const num = Math.ceil(countdownTimer);
  const label = num > 0 ? String(num) : 'GO!';
  drawPanel(ctx, WIDTH / 2 - 140, 20, 280, 92, 'rgba(255, 209, 102, 0.75)');

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    const lit = num <= 3 - i && num > 0;
    ctx.fillStyle = num === 0 ? '#2ee59d' : lit ? '#ff4b5c' : '#262e4a';
    ctx.beginPath();
    ctx.arc(WIDTH / 2 - 64 + i * 32, 46, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = num === 0 ? '#2ee59d' : PALETTE.gold;
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText(label, WIDTH / 2 + 58, 66);
  ctx.restore();
}

export function drawBottomBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 10, 22, 0.76)';
  ctx.fillRect(0, HEIGHT - 40, WIDTH, 40);
  ctx.strokeStyle = 'rgba(130, 225, 255, 0.2)';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT - 40);
  ctx.lineTo(WIDTH, HEIGHT - 40);
  ctx.stroke();

  ctx.fillStyle = '#b9d6f2';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(PITCH_TEXT, 24, HEIGHT - 20);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.player.ridingFringe ? PALETTE.gold : '#85a4c7';
  const hint = state.player.ridingFringe
    ? 'RAINBOW FRINGE BOOST!'
    : 'A/D Throttle  ·  W/S Dive Meridian  ·  Space Boost  ·  R Restart';
  ctx.fillText(hint, WIDTH - 24, HEIGHT - 20);
  ctx.restore();
}

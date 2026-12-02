// Title card, pause indicator, and slim ~90px win/lose banner that keeps the bubble track visible.
import { PALETTE, PITCH_TEXT, TOTAL_LAPS, WIDTH, HEIGHT } from './config.js';

export function drawTitleOverlay(ctx) {
  ctx.save();
  // Left-docked title card so the live iridescent bubble & wand stay clear in frame.
  ctx.fillStyle = 'rgba(8, 12, 26, 0.88)';
  ctx.strokeStyle = 'rgba(61, 242, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(36, 148, 430, 390, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('SOAP-BUBBLE EQUATOR RACER', 64, 174);

  ctx.fillStyle = PALETTE.white;
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('MENISCUS', 64, 198);

  // Wrap pitch sentence cleanly.
  ctx.fillStyle = '#d3e5fa';
  ctx.font = '600 18px system-ui, sans-serif';
  const words = PITCH_TEXT.split(' ');
  let line = '';
  let y = 272;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 372) {
      ctx.fillText(line, 64, y);
      line = w;
      y += 26;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 64, y);

  ctx.fillStyle = '#9ac4e6';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('W / S or Drag  —  Dive Meridian Shortcut', 64, 386);
  ctx.fillText('Space / Shift   —  Ride Rainbow Fringe', 64, 414);
  ctx.fillText('A / D           —  Throttle & Brake', 64, 442);

  // Start button pill.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(64, 480, 260, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#090c18';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLICK OR SPACE TO RACE', 194, 492);
  ctx.restore();
}

export function drawPauseOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 170, 24, 340, 78, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.white;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText('PAUSED  ·  PRESS P', WIDTH / 2, 63);
  ctx.restore();
}

// Slim top banner (~88px) so the bubble, wand arch, and locomotives stay visible underneath.
export function drawFinishBanner(ctx, state, won) {
  ctx.save();
  const bannerY = 18;
  const bannerH = 88;
  const bannerW = 540;
  const bannerX = WIDTH / 2 - bannerW / 2;

  ctx.fillStyle = won ? 'rgba(9, 26, 28, 0.92)' : 'rgba(32, 10, 18, 0.92)';
  ctx.strokeStyle = won ? '#2ee59d' : PALETTE.warn;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bannerX, bannerY, bannerW, bannerH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = won ? '#2ee59d' : PALETTE.warn;
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText(won ? 'FILM HELD — WAND EXITED!' : 'FILM POPPED!', bannerX + 24, bannerY + 14);

  const timeStr = state.elapsed.toFixed(1);
  const sub = won
    ? `Rank P${state.rank} / 4  ·  ${TOTAL_LAPS} / ${TOTAL_LAPS} Laps  ·  Time ${timeStr}s  ·  [Space] Again`
    : `${state.bubble.popReason || 'Thin-spot caught you.'}  ·  [Space / R] Retry`;
  ctx.fillStyle = PALETTE.white;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(sub, bannerX + 24, bannerY + 56);
  ctx.restore();
}

// Detailed procedural Canvas 2D renderer for MENISCUS: studio workshop lighting, caustic reflections,
// iridescent soap bubble, banked kerbed equator, organic thin-spot, keyhole wand arch, and ornate bead-locomotives.
import {
  BUBBLE_CX,
  BUBBLE_CY,
  BUBBLE_RX,
  BUBBLE_RY,
  HEIGHT,
  PALETTE,
  START_ANGLE,
  WAND_ANGLE,
  WIDTH,
} from './config.js';
import { MERIDIAN_ARCS, TAU, trackPoint, trackTangent, wrapAngle } from './track.js';
import { drawBottomBar, drawCountdown, drawLapCounter, drawTension } from './hud.js';
import { drawFinishBanner, drawPauseOverlay, drawTitleOverlay } from './ui.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_GRID = 'grid';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

// Precomputed ambient studio bokeh & floating micro-bubbles for rich depth.
const STUDIO_BOKEH = [
  { x: 140, y: 220, r: 42, c: 'rgba(61, 242, 255, 0.06)' },
  { x: 240, y: 540, r: 58, c: 'rgba(255, 79, 216, 0.05)' },
  { x: 1090, y: 210, r: 48, c: 'rgba(255, 209, 102, 0.06)' },
  { x: 1140, y: 510, r: 64, c: 'rgba(61, 242, 255, 0.05)' },
  { x: 430, y: 120, r: 26, c: 'rgba(255, 255, 255, 0.05)' },
  { x: 890, y: 135, r: 30, c: 'rgba(255, 79, 216, 0.05)' },
];

export function drawBubble(ctx, bubble) {
  ctx.save();
  // Deep studio backdrop with warm-cool light shafts.
  const bg = ctx.createRadialGradient(BUBBLE_CX - 60, BUBBLE_CY - 80, 60, BUBBLE_CX, BUBBLE_CY, 800);
  bg.addColorStop(0, '#182449');
  bg.addColorStop(0.45, '#0b1026');
  bg.addColorStop(1, '#04050c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Diagonal studio window light shaft.
  const shaft = ctx.createLinearGradient(160, 0, 920, 680);
  shaft.addColorStop(0, 'rgba(130, 210, 255, 0.07)');
  shaft.addColorStop(0.5, 'rgba(255, 130, 220, 0.03)');
  shaft.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(100, 0);
  ctx.lineTo(440, 0);
  ctx.lineTo(1040, HEIGHT);
  ctx.lineTo(640, HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Floating studio bokeh & tiny drifting micro-bubbles.
  for (let i = 0; i < STUDIO_BOKEH.length; i++) {
    const b = STUDIO_BOKEH[i];
    const dy = Math.sin(bubble.phase * 0.6 + i) * 8;
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.arc(b.x, b.y + dy, b.r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Polished workbench horizon & rainbow caustic reflection beneath the sphere.
  const benchY = BUBBLE_CY + BUBBLE_RY + 16;
  const caustic = ctx.createRadialGradient(BUBBLE_CX, benchY, 18, BUBBLE_CX, benchY, 360);
  caustic.addColorStop(0, 'rgba(255, 209, 102, 0.24)');
  caustic.addColorStop(0.35, 'rgba(255, 79, 216, 0.18)');
  caustic.addColorStop(0.7, 'rgba(61, 242, 255, 0.14)');
  caustic.addColorStop(1, 'rgba(61, 242, 255, 0)');
  ctx.fillStyle = caustic;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, benchY, 355, 42, 0, 0, TAU);
  ctx.fill();

  // Soap-bubble interior clipped to sphere.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX, BUBBLE_RY, 0, 0, TAU);
  ctx.clip();

  const film = ctx.createRadialGradient(BUBBLE_CX - 110, BUBBLE_CY - 95, 24, BUBBLE_CX, BUBBLE_CY, BUBBLE_RX);
  film.addColorStop(0, 'rgba(244, 248, 255, 0.12)');
  film.addColorStop(0.38, 'rgba(61, 242, 255, 0.10)');
  film.addColorStop(0.68, 'rgba(255, 79, 216, 0.15)');
  film.addColorStop(0.88, 'rgba(255, 209, 102, 0.24)');
  film.addColorStop(1, 'rgba(61, 242, 255, 0.52)');
  ctx.fillStyle = film;
  ctx.fillRect(BUBBLE_CX - BUBBLE_RX, BUBBLE_CY - BUBBLE_RY, BUBBLE_RX * 2, BUBBLE_RY * 2);

  // Sweeping sine-banded soap-film interference swirls.
  for (let i = 0; i < 6; i++) {
    const bandY = BUBBLE_CY - 165 + i * 64 + Math.sin(bubble.phase * 0.9 + i * 0.8) * 12;
    const bandGrad = ctx.createLinearGradient(BUBBLE_CX - BUBBLE_RX, bandY - 20, BUBBLE_CX + BUBBLE_RX, bandY + 45);
    bandGrad.addColorStop(0, 'rgba(61, 242, 255, 0)');
    bandGrad.addColorStop(0.28, 'rgba(61, 242, 255, 0.11)');
    bandGrad.addColorStop(0.55, 'rgba(255, 79, 216, 0.12)');
    bandGrad.addColorStop(0.8, 'rgba(255, 209, 102, 0.10)');
    bandGrad.addColorStop(1, 'rgba(61, 242, 255, 0)');
    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.ellipse(BUBBLE_CX, bandY, BUBBLE_RX * 0.98, 26, -0.09, 0, TAU);
    ctx.fill();
  }

  // Wet studio window specular reflection on upper-left dome + soft lower-right bounce.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 22, BUBBLE_RY - 18, -0.14, Math.PI * 1.11, Math.PI * 1.37);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 40, BUBBLE_RY - 34, -0.14, Math.PI * 1.15, Math.PI * 1.29);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 24, BUBBLE_RY - 20, 0.1, Math.PI * 0.14, Math.PI * 0.31);
  ctx.stroke();
  ctx.restore();

  // Outer double-rim iridescent glow.
  ctx.strokeStyle = 'rgba(130, 238, 255, 0.78)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX, BUBBLE_RY, 0, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 79, 216, 0.35)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX + 2, BUBBLE_RY + 2, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawThinSpot(ctx, bubble) {
  const center = trackPoint(bubble.thinSpotAngle, bubble.thinSpotLat);
  const rx = 62 + bubble.thinSpotRadius * 78;
  const ry = 40 + bubble.thinSpotRadius * 50;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 2, BUBBLE_RY - 2, 0, 0, TAU);
  ctx.clip();

  // Multi-layered dark tearing void with iridescent crimson-violet interference rim.
  const grad = ctx.createRadialGradient(center.x, center.y, rx * 0.12, center.x, center.y, rx);
  grad.addColorStop(0, 'rgba(2, 1, 6, 0.98)');
  grad.addColorStop(0.55, 'rgba(14, 5, 24, 0.94)');
  grad.addColorStop(0.76, 'rgba(190, 28, 86, 0.55)');
  grad.addColorStop(0.89, 'rgba(255, 190, 80, 0.32)');
  grad.addColorStop(1, 'rgba(61, 242, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(center.x, center.y, rx, ry, 0.18, 0, TAU);
  ctx.fill();

  // Ragged warning ring.
  ctx.strokeStyle = 'rgba(255, 75, 92, 0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.ellipse(center.x, center.y, rx * 0.76, ry * 0.76, 0.18, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawEquator(ctx, bubble) {
  ctx.save();
  // Meridian shortcut ribbons with entry/exit gate rings.
  for (const arc of MERIDIAN_ARCS) {
    ctx.strokeStyle = 'rgba(140, 225, 255, 0.28)';
    ctx.lineWidth = 6;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = arc.entry + (arc.exit - arc.entry) * t;
      const lat = Math.sin(t * Math.PI) * 0.68 * arc.dir;
      const p = trackPoint(a, lat);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Entry gate ring on equator.
    const gp = trackPoint(arc.entry, 0);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gp.x, gp.y, 12, 0, TAU);
    ctx.stroke();
  }

  // Banked equator roadbed: back half then front half.
  for (const front of [false, true]) {
    // Outer kerb/apron.
    ctx.strokeStyle = front ? 'rgba(61, 242, 255, 0.92)' : 'rgba(61, 242, 255, 0.34)';
    ctx.lineWidth = front ? 30 : 20;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 140; i++) {
      const a = (i / 140) * TAU;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== front) {
        started = false;
        continue;
      }
      const p = trackPoint(a, 0);
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();

    // Inner dark racing surface.
    ctx.strokeStyle = front ? 'rgba(11, 19, 42, 0.86)' : 'rgba(11, 19, 42, 0.45)';
    ctx.lineWidth = front ? 18 : 12;
    ctx.stroke();
  }

  // Alternating front-rim kerb blocks (cyan/magenta/white) for unmistakable racetrack feel.
  for (let i = 0; i < 48; i++) {
    const a0 = (i / 48) * TAU;
    const a1 = ((i + 0.6) / 48) * TAU;
    if (Math.sin(a0) < 0.05) continue;
    const p0 = trackPoint(a0, 0, 12);
    const p1 = trackPoint(a1, 0, 12);
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#ff4fd8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  // Directional racing chevrons.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const p = trackPoint(a, 0);
    const t = trackTangent(a, 0);
    const nx = -t.y;
    const ny = t.x;
    ctx.strokeStyle = Math.sin(a) >= 0 ? '#e8fbff' : 'rgba(200, 240, 255, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x - t.x * 7 + nx * 6, p.y - t.y * 7 + ny * 6);
    ctx.lineTo(p.x + t.x * 7, p.y + t.y * 7);
    ctx.lineTo(p.x - t.x * 7 - nx * 6, p.y - t.y * 7 - ny * 6);
    ctx.stroke();
  }

  // Start grid boxes.
  const sp = trackPoint(START_ANGLE, 0);
  const st = trackTangent(START_ANGLE, 0);
  ctx.save();
  ctx.translate(sp.x, sp.y);
  ctx.rotate(Math.atan2(st.y, st.x));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let r = -1; r <= 1; r += 2) {
    ctx.fillRect(-6, r * 6 - 2, 10, 4);
  }
  ctx.restore();

  // Rainbow interference fringe boost lane.
  const fringeColors = ['#ff4fd8', '#ffd166', '#2ee59d', '#3df2ff'];
  for (let c = 0; c < fringeColors.length; c++) {
    ctx.strokeStyle = fringeColors[c];
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = wrapAngle(bubble.fringeAngle - bubble.fringeSpan * 0.5 + (i / 28) * bubble.fringeSpan);
      const p = trackPoint(a, 0, (c - 1.5) * 4.5);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWand(ctx) {
  const p = trackPoint(WAND_ANGLE, 0);
  const t = trackTangent(WAND_ANGLE, 0);
  const angle = Math.atan2(t.y, t.x);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);

  // Glowing soap-film portal inside the keyhole wand arch.
  const portal = ctx.createRadialGradient(0, -36, 4, 0, -36, 36);
  portal.addColorStop(0, 'rgba(61, 242, 255, 0.35)');
  portal.addColorStop(0.7, 'rgba(255, 79, 216, 0.25)');
  portal.addColorStop(1, 'rgba(255, 209, 102, 0.05)');
  ctx.fillStyle = portal;
  ctx.beginPath();
  ctx.ellipse(0, -36, 20, 36, 0, 0, TAU);
  ctx.fill();

  // Metal-and-string keyhole wand arch.
  ctx.strokeStyle = '#e2ecff';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.ellipse(0, -36, 20, 36, 0, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -36, 17, 33, 0, 0, TAU);
  ctx.stroke();

  // Wand handle.
  ctx.strokeStyle = '#b4c6ea';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 44);
  ctx.stroke();

  // Checkered finish ribbon tied to handle.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#0f1426';
    ctx.fillRect(5 + i * 7, 14, 7, 10);
    ctx.fillStyle = i % 2 === 1 ? '#ffffff' : '#0f1426';
    ctx.fillRect(5 + i * 7, 24, 7, 10);
  }
  ctx.restore();
}

function drawLocomotive(ctx, racer, isPlayer) {
  // Multi-bubble droplet wake trail.
  for (let i = 0; i < racer.trail.length; i++) {
    const d = racer.trail[i];
    const r = (isPlayer ? 5.2 : 3.6) * d.life;
    ctx.fillStyle = d.fringe
      ? `rgba(255, 209, 102, ${d.life * 0.88})`
      : `rgba(142, 225, 255, ${d.life * 0.55})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, TAU);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${d.life * 0.45})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const p = trackPoint(racer.angle, racer.lat);
  const t = trackTangent(racer.angle, racer.lat);
  const heading = Math.atan2(t.y, t.x);
  const scale = isPlayer ? 1.24 : 1.0;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(heading);
  ctx.scale(scale, scale);

  // Contact shadow on the soap film.
  ctx.fillStyle = 'rgba(4, 6, 16, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 20, 6, 0, 0, TAU);
  ctx.fill();

  // Ornate ribbed soap-film sail tilted by lean.
  ctx.save();
  ctx.rotate(-0.2 + (racer.lean || 0) * 0.28);
  const sailGrad = ctx.createLinearGradient(-12, -32, 14, 0);
  sailGrad.addColorStop(0, racer.sail);
  sailGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.35)');
  sailGrad.addColorStop(1, 'rgba(61, 242, 255, 0.2)');
  ctx.fillStyle = sailGrad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.quadraticCurveTo(-20, -28, 10, -32);
  ctx.quadraticCurveTo(12, -14, 6, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sail ribs.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-3, -4);
  ctx.lineTo(-4, -24);
  ctx.moveTo(2, -4);
  ctx.lineTo(4, -27);
  ctx.stroke();
  ctx.restore();

  // Twin hydro-wheels / runners on the film.
  ctx.fillStyle = '#18223d';
  ctx.strokeStyle = '#a5c4e8';
  ctx.lineWidth = 1.5;
  for (const wx of [-10, 6]) {
    ctx.beginPath();
    ctx.arc(wx, 7, 4.5, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  // Riveted locomotive chassis & cowcatcher.
  ctx.fillStyle = racer.body;
  ctx.strokeStyle = '#090c18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -7, 32, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Cowcatcher prow.
  ctx.fillStyle = '#d7e3ff';
  ctx.beginPath();
  ctx.moveTo(14, -5);
  ctx.lineTo(22, 4);
  ctx.lineTo(14, 7);
  ctx.closePath();
  ctx.fill();

  // Glowing faceted glass bead nose/boiler.
  const beadGrad = ctx.createRadialGradient(10, -2, 1, 11, 0, 8);
  beadGrad.addColorStop(0, '#ffffff');
  beadGrad.addColorStop(0.5, racer.trim);
  beadGrad.addColorStop(1, racer.body);
  ctx.fillStyle = beadGrad;
  ctx.beginPath();
  ctx.arc(11, 0, 7.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#090c18';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Brass smokestack.
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-12, -13, 6, 7);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-13, -14, 8, 2.5);

  if (isPlayer) {
    ctx.strokeStyle = racer.ridingFringe ? PALETTE.gold : PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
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
      drawBubble(ctx, state.bubble);
      drawThinSpot(ctx, state.bubble);
      drawEquator(ctx, state.bubble);
      drawWand(ctx);

      const all = [
        ...state.rivals.map((r) => ({ racer: r, isPlayer: false, y: trackPoint(r.angle, r.lat).y })),
        { racer: state.player, isPlayer: true, y: trackPoint(state.player.angle, state.player.lat).y },
      ].sort((a, b) => a.y - b.y);

      for (const item of all) {
        drawLocomotive(ctx, item.racer, item.isPlayer);
      }

      drawLapCounter(ctx, state);
      drawTension(ctx, state);
      drawBottomBar(ctx, state);

      if (screen === SCREEN_GRID) drawCountdown(ctx, state.countdown);
      else if (screen === SCREEN_TITLE) drawTitleOverlay(ctx);
      else if (screen === SCREEN_PAUSED) drawPauseOverlay(ctx);
      else if (screen === SCREEN_WIN) drawFinishBanner(ctx, state, true);
      else if (screen === SCREEN_LOSE) drawFinishBanner(ctx, state, false);
    },
  };
}

// Procedural Canvas 2D renderer for MENISCUS: iridescent soap bubble, equator loop, thin-spot, wand arch, and bead-locomotives.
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

export function drawBubble(ctx, bubble) {
  ctx.save();
  // Studio backdrop with subtle radial vignette.
  const bg = ctx.createRadialGradient(BUBBLE_CX, BUBBLE_CY - 40, 80, BUBBLE_CX, BUBBLE_CY, 760);
  bg.addColorStop(0, '#141d3b');
  bg.addColorStop(0.55, '#090d1f');
  bg.addColorStop(1, '#04050c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Faint tabletop reflection beneath the bubble.
  const floorGrad = ctx.createRadialGradient(BUBBLE_CX, BUBBLE_CY + BUBBLE_RY + 22, 20, BUBBLE_CX, BUBBLE_CY + BUBBLE_RY + 22, 340);
  floorGrad.addColorStop(0, 'rgba(61, 242, 255, 0.16)');
  floorGrad.addColorStop(1, 'rgba(61, 242, 255, 0)');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY + BUBBLE_RY + 22, 330, 44, 0, 0, TAU);
  ctx.fill();

  // Translucent soap-bubble interior with sine-banded interference colours.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX, BUBBLE_RY, 0, 0, TAU);
  ctx.clip();

  const film = ctx.createRadialGradient(BUBBLE_CX - 90, BUBBLE_CY - 90, 30, BUBBLE_CX, BUBBLE_CY, BUBBLE_RX);
  film.addColorStop(0, 'rgba(244, 248, 255, 0.08)');
  film.addColorStop(0.45, 'rgba(61, 242, 255, 0.09)');
  film.addColorStop(0.75, 'rgba(255, 79, 216, 0.14)');
  film.addColorStop(0.92, 'rgba(255, 209, 102, 0.22)');
  film.addColorStop(1, 'rgba(61, 242, 255, 0.45)');
  ctx.fillStyle = film;
  ctx.fillRect(BUBBLE_CX - BUBBLE_RX, BUBBLE_CY - BUBBLE_RY, BUBBLE_RX * 2, BUBBLE_RY * 2);

  // Subtle iridescent interference bands across the sphere.
  for (let i = 0; i < 4; i++) {
    const bandY = BUBBLE_CY - 120 + i * 74 + Math.sin(bubble.phase + i) * 10;
    const bandGrad = ctx.createLinearGradient(BUBBLE_CX - BUBBLE_RX, bandY, BUBBLE_CX + BUBBLE_RX, bandY + 40);
    bandGrad.addColorStop(0, 'rgba(61, 242, 255, 0)');
    bandGrad.addColorStop(0.35, 'rgba(61, 242, 255, 0.08)');
    bandGrad.addColorStop(0.65, 'rgba(255, 79, 216, 0.08)');
    bandGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.ellipse(BUBBLE_CX, bandY, BUBBLE_RX * 0.95, 28, -0.08, 0, TAU);
    ctx.fill();
  }

  // Wet white specular highlight on upper-left dome.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 24, BUBBLE_RY - 20, -0.15, Math.PI * 1.12, Math.PI * 1.38);
  ctx.stroke();

  ctx.restore();

  // Outer soap-film rim glow.
  ctx.strokeStyle = 'rgba(130, 238, 255, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX, BUBBLE_RY, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawThinSpot(ctx, bubble) {
  const center = trackPoint(bubble.thinSpotAngle, bubble.thinSpotLat);
  const rx = 56 + bubble.thinSpotRadius * 72;
  const ry = 36 + bubble.thinSpotRadius * 46;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(BUBBLE_CX, BUBBLE_CY, BUBBLE_RX - 2, BUBBLE_RY - 2, 0, 0, TAU);
  ctx.clip();

  // Dark ragged thin-spot blot eating the film.
  const grad = ctx.createRadialGradient(center.x, center.y, rx * 0.15, center.x, center.y, rx);
  grad.addColorStop(0, 'rgba(4, 3, 9, 0.96)');
  grad.addColorStop(0.62, 'rgba(16, 8, 28, 0.88)');
  grad.addColorStop(0.84, 'rgba(255, 75, 92, 0.38)');
  grad.addColorStop(1, 'rgba(61, 242, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(center.x, center.y, rx, ry, 0.18, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 75, 92, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(center.x, center.y, rx * 0.78, ry * 0.78, 0.18, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawEquator(ctx, bubble) {
  ctx.save();
  // Faint meridian shortcut arcs across the upper and lower hemispheres.
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  for (const arc of MERIDIAN_ARCS) {
    ctx.strokeStyle = 'rgba(155, 225, 255, 0.28)';
    ctx.beginPath();
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = arc.entry + (arc.exit - arc.entry) * t;
      const lat = Math.sin(t * Math.PI) * 0.68 * arc.dir;
      const p = trackPoint(a, lat);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Back half of equator (dimmer) then front half (bright glowing banked loop).
  for (const front of [false, true]) {
    ctx.strokeStyle = front ? 'rgba(61, 242, 255, 0.88)' : 'rgba(61, 242, 255, 0.34)';
    ctx.lineWidth = front ? 26 : 18;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU;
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

    // Inner dark racing groove for crisp contrast.
    ctx.strokeStyle = front ? 'rgba(12, 22, 46, 0.72)' : 'rgba(12, 22, 46, 0.38)';
    ctx.lineWidth = front ? 14 : 10;
    ctx.stroke();
  }

  // Directional chevrons along the equator so track direction reads in one glance.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const p = trackPoint(a, 0);
    const t = trackTangent(a, 0);
    const nx = -t.y;
    const ny = t.x;
    ctx.strokeStyle = Math.sin(a) >= 0 ? '#e8fbff' : 'rgba(200, 240, 255, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x - t.x * 6 + nx * 6, p.y - t.y * 6 + ny * 6);
    ctx.lineTo(p.x + t.x * 6, p.y + t.y * 6);
    ctx.lineTo(p.x - t.x * 6 - nx * 6, p.y - t.y * 6 - ny * 6);
    ctx.stroke();
  }

  // Start grid bar at START_ANGLE.
  const sp = trackPoint(START_ANGLE, 0);
  const st = trackTangent(START_ANGLE, 0);
  ctx.save();
  ctx.translate(sp.x, sp.y);
  ctx.rotate(Math.atan2(st.y, st.x));
  ctx.fillStyle = '#ffffff';
  for (let row = -1; row <= 1; row += 2) {
    ctx.fillRect(-4, row * 6 - 3, 8, 6);
  }
  ctx.restore();

  // Rainbow interference fringe boost lane.
  const fringeColors = ['#ff4fd8', '#ffd166', '#2ee59d', '#3df2ff'];
  for (let c = 0; c < fringeColors.length; c++) {
    ctx.strokeStyle = fringeColors[c];
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = wrapAngle(bubble.fringeAngle - bubble.fringeSpan * 0.5 + (i / 24) * bubble.fringeSpan);
      const p = trackPoint(a, 0, (c - 1.5) * 4);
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

  // Metal-and-string keyhole wand arch standing perpendicular to the equator.
  ctx.strokeStyle = '#d7e3ff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, -34, 18, 34, 0, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -34, 15, 31, 0, 0, TAU);
  ctx.stroke();

  // Wand handle extending outward.
  ctx.strokeStyle = '#b4c6ea';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 38);
  ctx.stroke();

  // Checkered finish ribbon tied to the wand handle.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#111528';
    ctx.fillRect(4 + i * 7, 14, 7, 10);
    ctx.fillStyle = i % 2 === 1 ? '#ffffff' : '#111528';
    ctx.fillRect(4 + i * 7, 24, 7, 10);
  }
  ctx.restore();
}

function drawLocomotive(ctx, racer, isPlayer) {
  // Draw droplet trail first.
  for (const d of racer.trail) {
    ctx.fillStyle = d.fringe
      ? `rgba(255, 209, 102, ${d.life * 0.85})`
      : `rgba(142, 225, 255, ${d.life * 0.55})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, (isPlayer ? 4.5 : 3.2) * d.life, 0, TAU);
    ctx.fill();
  }

  const p = trackPoint(racer.angle, racer.lat);
  const t = trackTangent(racer.angle, racer.lat);
  const heading = Math.atan2(t.y, t.x);
  const scale = isPlayer ? 1.18 : 0.96;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(heading);
  ctx.scale(scale, scale);

  // Soap-film sail tilted by lean.
  ctx.save();
  ctx.rotate(-0.22 + (racer.lean || 0) * 0.25);
  const sailGrad = ctx.createLinearGradient(-12, -26, 12, 0);
  sailGrad.addColorStop(0, racer.sail);
  sailGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
  ctx.fillStyle = sailGrad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.quadraticCurveTo(-18, -24, 8, -28);
  ctx.quadraticCurveTo(10, -12, 6, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Brass/colored locomotive hull + glass bead cab.
  ctx.fillStyle = racer.body;
  ctx.strokeStyle = '#090c18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -7, 30, 14, 5);
  ctx.fill();
  ctx.stroke();

  // Glowing glass bead nose.
  ctx.fillStyle = racer.trim;
  ctx.beginPath();
  ctx.arc(12, 0, 7, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Smokestack / pressure valve.
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-10, -12, 6, 6);

  if (isPlayer) {
    ctx.strokeStyle = racer.ridingFringe ? PALETTE.gold : PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, TAU);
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

      // Sort racers back-to-front by screen Y so overlaps read naturally.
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

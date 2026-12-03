// 8 bead-locomotive crafts with 3 distinct silhouettes (stack, fin, wide), large chase-cam rendering,
// glass domes, wheels, numbers, and collision-free nameplate placement.
import { CRAFT_ROSTER, HEIGHT, WIDTH } from './config.js';

export function createCrafts(track) {
  return CRAFT_ROSTER.map((spec, idx) => ({
    ...spec,
    s: (track.totalSegs - 6 - idx * 2.1 + track.totalSegs) % track.totalSegs,
    prevS: (track.totalSegs - 6 - idx * 2.1 + track.totalSegs) % track.totalSegs,
    totalS: -6 - idx * 2.1,
    x: (idx % 2 === 0 ? -0.42 : 0.42) + (idx % 3 - 1) * 0.1,
    vx: 0,
    speed: 0, // world units / sec
    lean: 0,
    lap: 1,
    lapStartTime: 0,
    lastLapTime: 0,
    bestLapTime: 0,
    ridingFringe: false,
    diving: false,
    scraping: false,
    sliding: false,
    wheelAngle: 0,
  }));
}

export function drawCraft(ctx, craft, sx, sy, scale, state) {
  // Base dimensions in world units so at z=1.3 (scale=261.5) craft is ~265px tall and ~260px wide.
  const w = scale * (craft.silhouette === 'wide' ? 1.18 : craft.silhouette === 'fin' ? 0.92 : 0.98);
  const h = scale * (craft.silhouette === 'stack' ? 1.02 : craft.silhouette === 'fin' ? 0.98 : 0.86);

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate((craft.lean || 0) * 0.16);

  // Ground contact shadow on the soap film.
  ctx.fillStyle = 'rgba(4, 6, 16, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.02, w * 0.56, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Droplet / frost / scrape spark trail behind wheels.
  if (craft.ridingFringe || craft.sliding || craft.scraping) {
    const sparkColor = craft.scraping ? '#ffae38' : craft.sliding ? '#b8f0ff' : '#3df2ff';
    for (let i = 0; i < 6; i++) {
      const ox = (i - 2.5) * w * 0.14;
      const oy = -h * (0.06 + (i % 3) * 0.05);
      ctx.fillStyle = sparkColor;
      ctx.beginPath();
      ctx.arc(ox, oy, Math.max(2, w * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Twin rear & outer spoked wheels.
  const wheelR = h * 0.16;
  const wheelY = -wheelR;
  for (const side of [-1, 1]) {
    const wx = side * w * 0.40;
    ctx.fillStyle = '#141c30';
    ctx.strokeStyle = '#9bb8db';
    ctx.lineWidth = Math.max(2, w * 0.022);
    ctx.beginPath();
    ctx.ellipse(wx, wheelY, wheelR * 0.55, wheelR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tire rim highlight.
    ctx.strokeStyle = craft.trim;
    ctx.lineWidth = Math.max(1.2, w * 0.012);
    ctx.beginPath();
    ctx.ellipse(wx, wheelY, wheelR * 0.28, wheelR * 0.58, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Main chassis body (distinct per silhouette).
  ctx.fillStyle = craft.color;
  ctx.strokeStyle = '#090d1a';
  ctx.lineWidth = Math.max(2, w * 0.022);

  if (craft.silhouette === 'wide') {
    // Wide twin-pod catamaran hull + rear wing.
    ctx.beginPath();
    ctx.roundRect(-w * 0.48, -h * 0.46, w * 0.96, h * 0.34, w * 0.08);
    ctx.fill();
    ctx.stroke();

    // Wide rear wing.
    ctx.fillStyle = craft.trim;
    ctx.beginPath();
    ctx.roundRect(-w * 0.52, -h * 0.62, w * 1.04, h * 0.10, w * 0.03);
    ctx.fill();
    ctx.stroke();
  } else if (craft.silhouette === 'fin') {
    // Sleek tapered hull + tall dorsal iridescent fin.
    ctx.beginPath();
    ctx.roundRect(-w * 0.40, -h * 0.48, w * 0.80, h * 0.36, w * 0.10);
    ctx.fill();
    ctx.stroke();

    // Dorsal fin.
    ctx.fillStyle = craft.trim;
    ctx.beginPath();
    ctx.moveTo(-w * 0.06, -h * 0.48);
    ctx.lineTo(0, -h * 0.98);
    ctx.lineTo(w * 0.10, -h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // 'stack' silhouette: chunky boiler body + twin brass smokestacks.
    ctx.beginPath();
    ctx.roundRect(-w * 0.42, -h * 0.52, w * 0.84, h * 0.40, w * 0.09);
    ctx.fill();
    ctx.stroke();

    // Twin smokestacks.
    for (const sxOff of [-w * 0.22, w * 0.22]) {
      ctx.fillStyle = '#182238';
      ctx.fillRect(sxOff - w * 0.06, -h * 0.88, w * 0.12, h * 0.38);
      ctx.strokeRect(sxOff - w * 0.06, -h * 0.88, w * 0.12, h * 0.38);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(sxOff - w * 0.08, -h * 0.92, w * 0.16, h * 0.06);
    }
  }

  // Faceted translucent glass bead dome on top.
  const domeR = w * 0.24;
  const domeY = -h * 0.62;
  const domeGrad = ctx.createRadialGradient(-domeR * 0.25, domeY - domeR * 0.3, domeR * 0.1, 0, domeY, domeR);
  domeGrad.addColorStop(0, '#ffffff');
  domeGrad.addColorStop(0.4, craft.trim);
  domeGrad.addColorStop(0.85, craft.color);
  domeGrad.addColorStop(1, 'rgba(10, 18, 36, 0.9)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(0, domeY, domeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, w * 0.015);
  ctx.stroke();

  // Rear diffuser / exhaust glow.
  ctx.fillStyle = craft.ridingFringe ? '#ffd166' : state.track.accent;
  ctx.beginPath();
  ctx.roundRect(-w * 0.24, -h * 0.28, w * 0.48, h * 0.11, h * 0.04);
  ctx.fill();

  // Bold number plate on the rear hull.
  const numSize = Math.max(12, Math.round(h * 0.18));
  ctx.fillStyle = '#080c18';
  ctx.font = `900 ${numSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${craft.num}`, 0, -h * 0.38);

  ctx.restore();

  return {
    name: craft.name,
    num: craft.num,
    isPlayer: craft.isPlayer,
    color: craft.color,
    x: sx,
    y: sy - h * 1.06,
    scale,
  };
}

export function placeNameplates(ctx, plates) {
  // Sort near-to-far (largest scale first) and nudge vertically to prevent any overlap with other plates or HUD.
  const sorted = [...plates].sort((a, b) => b.scale - a.scale);
  const placed = [];

  for (const p of sorted) {
    if (p.scale < 28) continue; // Too far in distance for a readable plate.
    const label = p.isPlayer ? `YOU #${p.num}` : `${p.name} #${p.num}`;
    ctx.font = '800 13px system-ui, sans-serif';
    const textW = ctx.measureText(label).width;
    const pw = textW + 18;
    const ph = 22;

    let px = Math.max(24, Math.min(WIDTH - 24 - pw, p.x - pw / 2));
    let py = Math.max(94, Math.min(HEIGHT - 165, p.y - ph - 6));

    // Push upward if overlapping any already-placed nameplate.
    for (let attempt = 0; attempt < 14; attempt++) {
      const hit = placed.some((b) => !(px + pw + 8 < b.x || px > b.x + b.w + 8 || py + ph + 5 < b.y || py > b.y + b.h + 5));
      if (!hit) break;
      py = Math.max(88, py - (ph + 6));
    }

    placed.push({ x: px, y: py, w: pw, h: ph });

    ctx.save();
    ctx.fillStyle = p.isPlayer ? 'rgba(6, 26, 36, 0.92)' : 'rgba(9, 13, 26, 0.84)';
    ctx.strokeStyle = p.isPlayer ? '#2ee6d6' : p.color;
    ctx.lineWidth = p.isPlayer ? 2 : 1.5;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.isPlayer ? '#6ef7ff' : '#e8f1ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
  }
}

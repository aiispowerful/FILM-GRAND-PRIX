// 8 bead-locomotive crafts: translucent cyan-tinted glass bead dome, 3 silhouettes (stack, twin fins, wide side bar),
// yellow-rimmed wheels, twin red tail lamps, centered white number, and compact non-overlapping nameplates.
import { CRAFT_ROSTER, HEIGHT, WIDTH } from './config.js';

export function createCrafts(track) {
  return CRAFT_ROSTER.map((spec, idx) => ({
    ...spec,
    s: (track.totalSegs - 6 - idx * 2.1 + track.totalSegs) % track.totalSegs,
    prevS: (track.totalSegs - 6 - idx * 2.1 + track.totalSegs) % track.totalSegs,
    totalS: -6 - idx * 2.1,
    x: (idx % 2 === 0 ? -0.42 : 0.42) + (idx % 3 - 1) * 0.1,
    vx: 0,
    speed: 0,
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
  const w = scale * (craft.silhouette === 'wide' ? 1.16 : craft.silhouette === 'fin' ? 0.90 : 0.96);
  const h = scale * (craft.silhouette === 'stack' ? 0.96 : craft.silhouette === 'fin' ? 0.92 : 0.84);

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate((craft.lean || 0) * 0.12);

  // Ground contact shadow.
  ctx.fillStyle = 'rgba(4, 6, 16, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.02, w * 0.52, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Droplet / frost / scrape spark wake.
  if (craft.ridingFringe || craft.sliding || craft.scraping) {
    const sparkColor = craft.scraping ? '#ffae38' : craft.sliding ? '#d6f4ff' : '#3df2ff';
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * w * 0.14;
      const oy = -h * (0.04 + (i % 3) * 0.04);
      ctx.fillStyle = sparkColor;
      ctx.beginPath();
      ctx.arc(ox, oy, Math.max(2, w * 0.026), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Twin wheels with dark tires & gold/yellow rims.
  const wheelR = h * 0.15;
  for (const side of [-1, 1]) {
    const wx = side * w * 0.38;
    const wy = -wheelR;
    ctx.fillStyle = '#141926';
    ctx.beginPath();
    ctx.roundRect(wx - w * 0.09, wy - wheelR, w * 0.18, wheelR * 2, w * 0.04);
    ctx.fill();

    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(wx, wy, w * 0.055, wheelR * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silhouette-specific aero structures.
  ctx.strokeStyle = '#090d1a';
  ctx.lineWidth = Math.max(1.5, w * 0.018);

  if (craft.silhouette === 'wide') {
    // Wide side bar + outer aero pods.
    ctx.fillStyle = craft.trim;
    ctx.beginPath();
    ctx.roundRect(-w * 0.58, -h * 0.42, w * 1.16, h * 0.12, w * 0.04);
    ctx.fill();
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.fillStyle = craft.color;
      ctx.beginPath();
      ctx.roundRect(side * w * 0.50 - w * 0.06, -h * 0.54, w * 0.12, h * 0.28, w * 0.03);
      ctx.fill();
      ctx.stroke();
    }
  } else if (craft.silhouette === 'fin') {
    // Twin angled fins.
    for (const side of [-1, 1]) {
      ctx.fillStyle = craft.trim;
      ctx.beginPath();
      ctx.moveTo(side * w * 0.22, -h * 0.44);
      ctx.lineTo(side * w * 0.46, -h * 0.84);
      ctx.lineTo(side * w * 0.08, -h * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // 'stack' silhouette: tall central brass/gold stack behind dome.
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.roundRect(-w * 0.09, -h * 0.94, w * 0.18, h * 0.44, w * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = craft.color;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.95, w * 0.12, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Main upper chassis body.
  ctx.fillStyle = craft.color;
  ctx.beginPath();
  ctx.roundRect(-w * 0.44, -h * 0.48, w * 0.88, h * 0.34, w * 0.09);
  ctx.fill();
  ctx.stroke();

  // Darker lower rear skirt + two red tail lamps.
  ctx.fillStyle = '#181e30';
  ctx.beginPath();
  ctx.roundRect(-w * 0.42, -h * 0.24, w * 0.84, h * 0.12, w * 0.04);
  ctx.fill();

  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ff3852';
    ctx.beginPath();
    ctx.roundRect(side * w * 0.30 - w * 0.06, -h * 0.22, w * 0.12, h * 0.07, 2);
    ctx.fill();
  }

  // Translucent cyan-tinted glass bead dome with crisp specular highlight.
  const domeR = w * 0.25;
  const domeY = -h * 0.62;
  const domeGrad = ctx.createRadialGradient(-domeR * 0.3, domeY - domeR * 0.3, domeR * 0.08, 0, domeY, domeR);
  domeGrad.addColorStop(0, 'rgba(245, 253, 255, 0.96)');
  domeGrad.addColorStop(0.35, 'rgba(130, 224, 248, 0.86)');
  domeGrad.addColorStop(0.85, 'rgba(54, 148, 198, 0.78)');
  domeGrad.addColorStop(1, 'rgba(22, 68, 108, 0.88)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(0, domeY, domeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 248, 255, 0.92)';
  ctx.lineWidth = Math.max(1.5, w * 0.015);
  ctx.stroke();

  // Specular glint on dome.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-domeR * 0.36, domeY - domeR * 0.36, domeR * 0.22, domeR * 0.12, -0.6, 0, Math.PI * 2);
  ctx.fill();

  // Bold white number centered on the body.
  const numSize = Math.max(11, Math.round(h * 0.20));
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${numSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(craft.num), 0, -h * 0.34);

  ctx.restore();

  return {
    name: craft.name,
    num: craft.num,
    isPlayer: craft.isPlayer,
    color: craft.color,
    anchorX: sx,
    anchorY: sy - h * 0.98,
    scale,
  };
}

export function placeNameplates(ctx, plates) {
  const sorted = [...plates].sort((a, b) => b.scale - a.scale);
  const placed = [
    { x: 0, y: 0, w: 320, h: 132 },
    { x: WIDTH / 2 - 225, y: 0, w: 450, h: 92 },
    { x: WIDTH - 250, y: 0, w: 250, h: 222 },
  ];

  for (const p of sorted) {
    if (p.scale < 28) continue;
    const label = p.name;
    ctx.font = '800 11px system-ui, sans-serif';
    const pw = ctx.measureText(label).width + 14;
    const ph = 18;

    let px = Math.max(20, Math.min(WIDTH - 20 - pw, p.anchorX - pw / 2));
    let py = Math.max(96, Math.min(HEIGHT - 165, p.anchorY - ph - 6));

    const offsets = [
      [0, 0], [-36, -6], [36, -6], [0, -22], [-58, -16], [58, -16], [0, -40],
    ];
    for (const [ox, oy] of offsets) {
      const tx = Math.max(20, Math.min(WIDTH - 20 - pw, p.anchorX - pw / 2 + ox));
      const ty = Math.max(96, Math.min(HEIGHT - 165, p.anchorY - ph - 6 + oy));
      const hit = placed.some((b) => !(tx + pw + 6 < b.x || tx > b.x + b.w + 6 || ty + ph + 4 < b.y || ty > b.y + b.h + 4));
      if (!hit) {
        px = tx;
        py = ty;
        break;
      }
    }

    placed.push({ x: px, y: py, w: pw, h: ph });

    ctx.save();
    ctx.strokeStyle = p.isPlayer ? '#2ee6d6' : 'rgba(200, 225, 255, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py + ph);
    ctx.lineTo(p.anchorX, p.anchorY);
    ctx.stroke();

    ctx.fillStyle = p.isPlayer ? '#2ee6d6' : 'rgba(10, 15, 30, 0.88)';
    ctx.strokeStyle = p.isPlayer ? '#2ee6d6' : 'rgba(170, 200, 240, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.isPlayer ? '#06131c' : '#eef5ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
  }
}

// 8 bead-locomotive crafts with 3 distinct silhouettes (stack, twin fins, wide side bar),
// glass dome with specular rim, darker lower body, twin red tail lamps, and leader-line nameplates.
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
  const w = scale * (craft.silhouette === 'wide' ? 1.24 : craft.silhouette === 'fin' ? 0.92 : 0.98);
  const h = scale * (craft.silhouette === 'stack' ? 1.02 : craft.silhouette === 'fin' ? 0.98 : 0.86);

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate((craft.lean || 0) * 0.14);

  // Ground contact shadow on the soap film.
  ctx.fillStyle = 'rgba(4, 6, 16, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.02, w * 0.56, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Droplet / frost / scrape spark trail behind wheels.
  if (craft.ridingFringe || craft.sliding || craft.scraping) {
    const sparkColor = craft.scraping ? '#ffae38' : craft.sliding ? '#d6f4ff' : '#3df2ff';
    for (let i = 0; i < 6; i++) {
      const ox = (i - 2.5) * w * 0.13;
      const oy = -h * (0.06 + (i % 3) * 0.05);
      ctx.fillStyle = sparkColor;
      ctx.beginPath();
      ctx.arc(ox, oy, Math.max(2, w * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Twin spoked wheels.
  const wheelR = h * 0.16;
  const wheelY = -wheelR;
  for (const side of [-1, 1]) {
    const wx = side * w * 0.41;
    ctx.fillStyle = '#12182b';
    ctx.strokeStyle = '#9bb8db';
    ctx.lineWidth = Math.max(2, w * 0.022);
    ctx.beginPath();
    ctx.ellipse(wx, wheelY, wheelR * 0.55, wheelR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = craft.trim;
    ctx.lineWidth = Math.max(1.2, w * 0.012);
    ctx.beginPath();
    ctx.ellipse(wx, wheelY, wheelR * 0.28, wheelR * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Silhouette-specific upper aero structures (behind/above chassis).
  ctx.strokeStyle = '#090d1a';
  ctx.lineWidth = Math.max(1.8, w * 0.02);

  if (craft.silhouette === 'wide') {
    // Wide side bar + outer aero pods.
    ctx.fillStyle = craft.trim;
    ctx.beginPath();
    ctx.roundRect(-w * 0.60, -h * 0.44, w * 1.20, h * 0.14, w * 0.04);
    ctx.fill();
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.fillStyle = craft.color;
      ctx.beginPath();
      ctx.roundRect(side * w * 0.52 - w * 0.06, -h * 0.56, w * 0.12, h * 0.30, w * 0.03);
      ctx.fill();
      ctx.stroke();
    }
  } else if (craft.silhouette === 'fin') {
    // Twin angled fins.
    for (const side of [-1, 1]) {
      ctx.fillStyle = craft.trim;
      ctx.beginPath();
      ctx.moveTo(side * w * 0.18, -h * 0.46);
      ctx.lineTo(side * w * 0.36, -h * 0.96);
      ctx.lineTo(side * w * 0.04, -h * 0.50);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // 'stack' silhouette: twin vertical boiler smokestacks.
    for (const sxOff of [-w * 0.22, w * 0.22]) {
      ctx.fillStyle = '#182238';
      ctx.fillRect(sxOff - w * 0.06, -h * 0.88, w * 0.12, h * 0.40);
      ctx.strokeRect(sxOff - w * 0.06, -h * 0.88, w * 0.12, h * 0.40);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(sxOff - w * 0.08, -h * 0.92, w * 0.16, h * 0.06);
    }
  }

  // Main upper chassis body.
  ctx.fillStyle = craft.color;
  ctx.beginPath();
  ctx.roundRect(-w * 0.42, -h * 0.50, w * 0.84, h * 0.36, w * 0.08);
  ctx.fill();
  ctx.stroke();

  // Darker lower body skirt.
  ctx.fillStyle = '#161c2e';
  ctx.beginPath();
  ctx.roundRect(-w * 0.44, -h * 0.24, w * 0.88, h * 0.14, w * 0.05);
  ctx.fill();
  ctx.stroke();

  // Two red tail lamps on the lower rear skirt.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ff2e4c';
    ctx.beginPath();
    ctx.roundRect(side * w * 0.28 - w * 0.07, -h * 0.21, w * 0.14, h * 0.08, 3);
    ctx.fill();
  }

  // Translucent glass dome with specular highlight and rim.
  const domeR = w * 0.21;
  const domeY = -h * 0.62;
  const domeGrad = ctx.createRadialGradient(-domeR * 0.28, domeY - domeR * 0.28, domeR * 0.08, 0, domeY, domeR);
  domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  domeGrad.addColorStop(0.35, craft.trim);
  domeGrad.addColorStop(0.8, craft.color);
  domeGrad.addColorStop(1, 'rgba(10, 18, 36, 0.88)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(0, domeY, domeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = Math.max(1.5, w * 0.015);
  ctx.stroke();

  // Bold number centered on the body.
  const numSize = Math.max(11, Math.round(h * 0.20));
  ctx.fillStyle = '#080c18';
  ctx.font = `900 ${numSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${craft.num}`, 0, -h * 0.36);

  ctx.restore();

  return {
    name: craft.name,
    num: craft.num,
    isPlayer: craft.isPlayer,
    color: craft.color,
    anchorX: sx,
    anchorY: sy - h * 0.96,
    scale,
  };
}

export function placeNameplates(ctx, plates) {
  // Nearest crafts first; place right above each craft with short leader line if shifted.
  const sorted = [...plates].sort((a, b) => b.scale - a.scale);
  const placed = [
    // Reserve HUD & callout zones so nameplates never overlap them.
    { x: 0, y: 0, w: 320, h: 132 },
    { x: WIDTH / 2 - 225, y: 0, w: 450, h: 92 },
    { x: WIDTH - 250, y: 0, w: 250, h: 222 },
  ];

  for (const p of sorted) {
    if (p.scale < 28) continue;
    const label = p.isPlayer ? `YOU #${p.num}` : `${p.name} #${p.num}`;
    ctx.font = '800 12px system-ui, sans-serif';
    const pw = ctx.measureText(label).width + 16;
    const ph = 20;

    let px = Math.max(20, Math.min(WIDTH - 20 - pw, p.anchorX - pw / 2));
    let py = Math.max(96, Math.min(HEIGHT - 165, p.anchorY - ph - 8));

    // Try small horizontal/vertical offsets near the craft instead of stacking in the sky.
    const offsets = [
      [0, 0], [-42, -8], [42, -8], [0, -24], [-68, -18], [68, -18], [0, -44], [-85, -32], [85, -32],
    ];
    for (const [ox, oy] of offsets) {
      const tx = Math.max(20, Math.min(WIDTH - 20 - pw, p.anchorX - pw / 2 + ox));
      const ty = Math.max(96, Math.min(HEIGHT - 165, p.anchorY - ph - 8 + oy));
      const hit = placed.some((b) => !(tx + pw + 6 < b.x || tx > b.x + b.w + 6 || ty + ph + 4 < b.y || ty > b.y + b.h + 4));
      if (!hit) {
        px = tx;
        py = ty;
        break;
      }
    }

    placed.push({ x: px, y: py, w: pw, h: ph });

    // Draw short leader line from plate bottom to craft anchor.
    ctx.save();
    ctx.strokeStyle = p.isPlayer ? '#2ee6d6' : p.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py + ph);
    ctx.lineTo(p.anchorX, p.anchorY);
    ctx.stroke();

    ctx.fillStyle = p.isPlayer ? 'rgba(6, 26, 36, 0.94)' : 'rgba(9, 13, 26, 0.88)';
    ctx.strokeStyle = p.isPlayer ? '#2ee6d6' : p.color;
    ctx.lineWidth = p.isPlayer ? 2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.isPlayer ? '#6ef7ff' : '#eef5ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
  }
}

// Real non-circular track minimap with numbered corners, WAND finish, Aether meridian cut, and 8 craft dots.
import { TOTAL_LAPS } from './config.js';

export function drawMinimap(ctx, state, x, y, w, h, showLabels = false) {
  const { track, crafts } = state;
  const pad = showLabels ? 26 : 16;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2 - (showLabels ? 10 : 18);
  const ox = x + pad;
  const oy = y + (showLabels ? 22 : 24);

  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 26, 0.88)';
  ctx.strokeStyle = track.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = track.accent;
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`3 LAPS · WAND FINISH`, x + 12, y + 8);

  // Main track loop.
  ctx.strokeStyle = track.accent;
  ctx.lineWidth = showLabels ? 5 : 3.5;
  ctx.beginPath();
  for (let i = 0; i < track.segs.length; i++) {
    const px = ox + track.segs[i].mx * innerW;
    const py = oy + track.segs[i].my * innerH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Aether pink meridian cut & thin-spot mark.
  if (track.hasMeridian && track.meridianCut) {
    const s0 = track.segs[track.meridianCut.start];
    const s1 = track.segs[track.meridianCut.end];
    ctx.strokeStyle = '#ff4fd8';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(ox + s0.mx * innerW, oy + s0.my * innerH);
    ctx.lineTo(ox + s1.mx * innerW, oy + s1.my * innerH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Irregular thin-spot mark on meridian.
    const mx = ox + ((s0.mx + s1.mx) * 0.5) * innerW;
    const my = oy + ((s0.my + s1.my) * 0.5) * innerH;
    ctx.fillStyle = '#1d0a24';
    ctx.strokeStyle = '#ff4b5c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Numbered corners.
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const c of track.corners) {
    const s = track.segs[c.apex % track.totalSegs];
    const cxp = ox + s.mx * innerW;
    const cyp = oy + s.my * innerH;
    ctx.fillStyle = '#090d1c';
    ctx.beginPath();
    ctx.arc(cxp, cyp, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8f4ff';
    ctx.fillText(c.id, cxp, cyp);
    if (showLabels) {
      ctx.fillStyle = '#9ec0e6';
      ctx.fillText(c.name, cxp, cyp + 13);
    }
  }

  // Gold WAND start/finish marker.
  const ws = track.segs[track.wandSeg];
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(ox + ws.mx * innerW - 4, oy + ws.my * innerH - 4, 8, 8);

  // All 8 craft dots.
  if (crafts) {
    for (const c of crafts) {
      if (c.isPlayer) continue;
      const seg = track.segs[Math.floor(c.s) % track.totalSegs];
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(ox + seg.mx * innerW, oy + seg.my * innerH, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const player = crafts.find((c) => c.isPlayer);
    if (player) {
      const seg = track.segs[Math.floor(player.s) % track.totalSegs];
      ctx.fillStyle = '#2ee6d6';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ox + seg.mx * innerW, oy + seg.my * innerH, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawDynGraph(ctx, track, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
  ctx.strokeStyle = 'rgba(130, 225, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8eb0d4';
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('DYN ALONG THE LAP (LOWER = FASTER)', x + 10, y + 6);

  const pts = track.dynProfile || [72, 60, 50, 44, 38, 34];
  ctx.strokeStyle = track.accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const px = x + 14 + (i / (pts.length - 1)) * (w - 28);
    const py = y + h - 10 - ((pts[i] - 18) / 60) * (h - 32);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

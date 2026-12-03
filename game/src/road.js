// Pseudo-3D OutRun-style road, sky, trackside signs, fringe/meridian/pinch overlays, and WAND finish arch.
import { DRAW_DIST, HEIGHT, HORIZ, SEG_LEN, WIDTH } from './config.js';
import { projectCamera } from './camera.js';
import { narrowPinchGate } from './physics.js';

export function drawSky(ctx, state) {
  const { track, player } = state;
  const segIdx = Math.floor(player.s) % track.totalSegs;
  const camShift = -track.segs[segIdx].curv * 28;

  ctx.save();
  if (track.id === 'rime') {
    // RIME: Ice-moon aurora + huge ringed Aether hanging in the sky + ice ridges.
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZ);
    sky.addColorStop(0, '#07142b');
    sky.addColorStop(0.55, '#102b4f');
    sky.addColorStop(1, '#26587a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    // Aurora ribbons.
    const aur = ctx.createLinearGradient(120, 20, 900, 180);
    aur.addColorStop(0, 'rgba(72, 245, 194, 0)');
    aur.addColorStop(0.35, 'rgba(72, 245, 194, 0.28)');
    aur.addColorStop(0.7, 'rgba(110, 212, 255, 0.34)');
    aur.addColorStop(1, 'rgba(110, 212, 255, 0)');
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.quadraticCurveTo(380, 20, 740, 110);
    ctx.quadraticCurveTo(1040, 180, 1280, 70);
    ctx.lineTo(1280, 190);
    ctx.lineTo(0, 190);
    ctx.closePath();
    ctx.fill();

    // Huge Aether gas giant WITH its ring in the sky.
    const ax = 930 + camShift * 0.4;
    const ay = 132;
    const ar = 74;
    const aGrad = ctx.createRadialGradient(ax - 24, ay - 20, 10, ax, ay, ar);
    aGrad.addColorStop(0, '#72f7ff');
    aGrad.addColorStop(0.6, '#2382b8');
    aGrad.addColorStop(1, '#0e2847');
    ctx.fillStyle = aGrad;
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.fill();

    // Aether's ring.
    ctx.strokeStyle = 'rgba(190, 244, 255, 0.72)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(ax, ay + 6, 134, 26, -0.22, -0.2, Math.PI + 0.2);
    ctx.stroke();

    // Distant jagged ice ridges along horizon.
    ctx.fillStyle = '#183d5e';
    ctx.beginPath();
    ctx.moveTo(0, HORIZ);
    for (let x = 0; x <= WIDTH; x += 64) {
      const peak = 28 + Math.abs(Math.sin(x * 0.015 + 1.2)) * 46;
      ctx.lineTo(x, HORIZ - peak);
    }
    ctx.lineTo(WIDTH, HORIZ);
    ctx.closePath();
    ctx.fill();
  } else if (track.id === 'vesper') {
    // VESPER: Tidally locked! Left side sun-orange, right side deep night-blue.
    const split = ctx.createLinearGradient(0, 0, WIDTH, 0);
    split.addColorStop(0, '#ff8c2b');
    split.addColorStop(0.38, '#a6431e');
    split.addColorStop(0.52, '#1f2647');
    split.addColorStop(1, '#060c22');
    ctx.fillStyle = split;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    // Blazing Solenne sun low on the left.
    const sun = ctx.createRadialGradient(180 + camShift * 0.3, 188, 12, 180 + camShift * 0.3, 188, 120);
    sun.addColorStop(0, '#fff7d6');
    sun.addColorStop(0.35, '#ffb020');
    sun.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(180 + camShift * 0.3, 188, 120, 0, Math.PI * 2);
    ctx.fill();

    // Stars on the right night side.
    ctx.fillStyle = 'rgba(220, 240, 255, 0.75)';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect(700 + ((i * 73) % 560), 18 + ((i * 41) % 190), 2, 2);
    }
  } else {
    // AETHER: Purple/navy space, Solenne low on left, Rime and small moon in sky.
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZ);
    sky.addColorStop(0, '#090924');
    sky.addColorStop(0.6, '#1a1547');
    sky.addColorStop(1, '#2b2468');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    // Stars.
    ctx.fillStyle = 'rgba(225, 240, 255, 0.75)';
    for (let i = 0; i < 36; i++) {
      ctx.fillRect((i * 137) % WIDTH, 14 + ((i * 53) % 210), 2, 2);
    }

    // Solenne low on the left.
    const sx = 175 + camShift * 0.3;
    const sy = 212;
    const sol = ctx.createRadialGradient(sx, sy, 8, sx, sy, 86);
    sol.addColorStop(0, '#fff2c2');
    sol.addColorStop(0.4, '#ff9d3b');
    sol.addColorStop(1, 'rgba(255, 110, 40, 0)');
    ctx.fillStyle = sol;
    ctx.beginPath();
    ctx.arc(sx, sy, 86, 0, Math.PI * 2);
    ctx.fill();

    // Rime ice moon + small companion moon.
    const rx = 860 + camShift * 0.45;
    ctx.fillStyle = '#9adfff';
    ctx.beginPath();
    ctx.arc(rx, 118, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d3b8ff';
    ctx.beginPath();
    ctx.arc(rx + 92, 86, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower ground plane below horizon.
  if (track.id === 'rime') {
    ctx.fillStyle = '#122944';
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  } else if (track.id === 'vesper') {
    const gSplit = ctx.createLinearGradient(0, HORIZ, WIDTH, HORIZ);
    gSplit.addColorStop(0, '#4f2110');
    gSplit.addColorStop(0.49, '#2a1618');
    gSplit.addColorStop(0.51, '#101836');
    gSplit.addColorStop(1, '#080c1f');
    ctx.fillStyle = gSplit;
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  } else {
    const g = ctx.createLinearGradient(0, HORIZ, 0, HEIGHT);
    g.addColorStop(0, '#13163b');
    g.addColorStop(1, '#070a1c');
    ctx.fillStyle = g;
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  }
  ctx.restore();
}

function drawTrackSign(ctx, sx, sy, scale, text, sub, bg = '#101933', border = '#ffd166') {
  const w = Math.max(46, scale * 0.56);
  const h = Math.max(22, scale * 0.24);
  ctx.save();
  ctx.fillStyle = '#8fa6cc';
  ctx.fillRect(sx - 2, sy - h - scale * 0.14, 4, h + scale * 0.14);
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(1.5, scale * 0.015);
  ctx.beginPath();
  ctx.roundRect(sx - w / 2, sy - h - scale * 0.16, w, h, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(9, Math.round(h * 0.42))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, sx, sy - h * 0.62 - scale * 0.16);
  if (sub) {
    ctx.fillStyle = border;
    ctx.font = `800 ${Math.max(8, Math.round(h * 0.28))}px system-ui, sans-serif`;
    ctx.fillText(sub, sx, sy - h * 0.26 - scale * 0.16);
  }
  ctx.restore();
}

export function drawWand(ctx, sx, sy, scale, roadHalfW) {
  const archW = roadHalfW * scale * 1.15;
  const archH = scale * 1.42;

  ctx.save();
  // Checkered line on the film at the wand.
  const sq = Math.max(6, (archW * 2) / 16);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#101424';
    ctx.fillRect(sx - archW + i * sq, sy - 6, sq, 10);
  }

  // Soap-film string & gold hoop arch.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = Math.max(4, scale * 0.055);
  ctx.beginPath();
  ctx.ellipse(sx, sy - archH * 0.42, archW * 0.92, archH * 0.56, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 240, 255, 0.85)';
  ctx.lineWidth = Math.max(2, scale * 0.025);
  ctx.beginPath();
  ctx.ellipse(sx, sy - archH * 0.42, archW * 0.86, archH * 0.51, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  // Checkered ribbon tied to right post.
  const rx = sx + archW * 0.92;
  const ry = sy - archH * 0.42;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#11162a';
    ctx.fillRect(rx + i * 8, ry, 8, 12);
    ctx.fillStyle = i % 2 === 1 ? '#ffffff' : '#11162a';
    ctx.fillRect(rx + i * 8, ry + 12, 8, 12);
  }

  // "WAND · FINISH" banner label.
  const bw = Math.max(120, scale * 1.05);
  const bh = Math.max(24, scale * 0.22);
  ctx.fillStyle = 'rgba(10, 14, 28, 0.92)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sx - bw / 2, sy - archH - bh * 0.3, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = `900 ${Math.max(11, Math.round(bh * 0.55))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WAND · FINISH', sx, sy - archH + bh * 0.2);
  ctx.restore();
}

export function drawRoad(ctx, state) {
  const { track, player } = state;
  const baseIdx = Math.floor(player.s);
  const frac = player.s - baseIdx;
  const total = track.totalSegs;

  // Build projected slices from near (z=0.9) to far (z=DRAW_DIST), accumulating curve & hill.
  const slices = [];
  let cx = 0;
  let dx = 0;
  let cy = 0;

  for (let i = 0; i < DRAW_DIST; i++) {
    const segIdx = (baseIdx + i) % total;
    const seg = track.segs[segIdx];
    const z = Math.max(0.65, (i - frac) * SEG_LEN + 0.95);
    dx += seg.curv * 0.0085;
    cx += dx;
    cy += seg.hill * 0.06;

    const halfW = narrowPinchGate(track, segIdx, track.halfWidth);
    const p = projectCamera(cx - player.x, z, cy);
    slices.push({
      i,
      segIdx,
      z,
      sx: p.sx,
      sy: p.sy,
      scale: p.scale,
      halfW,
      roadW: halfW * p.scale,
    });
  }

  // Draw FAR TO NEAR.
  const propsToDraw = [];
  for (let k = slices.length - 1; k >= 1; k--) {
    const far = slices[k];
    const near = slices[k - 1];
    if (near.sy <= far.sy) continue; // Behind horizon/occluded

    const alt = far.segIdx % 2 === 0;
    const isFringe = track.fringeZones.some(([a, b]) => far.segIdx >= a && far.segIdx <= b);

    // Road film color by world.
    let roadColor = alt ? '#18244b' : '#131d3d';
    let kerbL = alt ? '#2ee6d6' : '#ff4fd8';
    let kerbR = kerbL;

    if (track.id === 'rime') {
      roadColor = alt ? '#8fc6e8' : '#7ab4db';
      kerbL = alt ? '#ffffff' : '#3aa8e8';
      kerbR = kerbL;
    } else if (track.id === 'vesper') {
      roadColor = alt ? '#2e2538' : '#241e30';
      kerbL = alt ? '#ff9d2e' : '#ffd166';
      kerbR = alt ? '#3a78ff' : '#80b3ff';
    }

    // Draw road quad.
    ctx.fillStyle = roadColor;
    ctx.beginPath();
    ctx.moveTo(far.sx - far.roadW, far.sy);
    ctx.lineTo(far.sx + far.roadW, far.sy);
    ctx.lineTo(near.sx + near.roadW, near.sy);
    ctx.lineTo(near.sx - near.roadW, near.sy);
    ctx.closePath();
    ctx.fill();

    // Left & right kerbs.
    const kwFar = far.roadW * 0.10;
    const kwNear = near.roadW * 0.10;
    ctx.fillStyle = kerbL;
    ctx.beginPath();
    ctx.moveTo(far.sx - far.roadW - kwFar, far.sy);
    ctx.lineTo(far.sx - far.roadW, far.sy);
    ctx.lineTo(near.sx - near.roadW, near.sy);
    ctx.lineTo(near.sx - near.roadW - kwNear, near.sy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = kerbR;
    ctx.beginPath();
    ctx.moveTo(far.sx + far.roadW, far.sy);
    ctx.lineTo(far.sx + far.roadW + kwFar, far.sy);
    ctx.lineTo(near.sx + near.roadW + kwNear, near.sy);
    ctx.lineTo(near.sx + near.roadW, near.sy);
    ctx.closePath();
    ctx.fill();

    // Vesper close canyon walls (warm left, cold right).
    if (track.hasWalls) {
      const wallH_far = far.scale * 0.68;
      const wallH_near = near.scale * 0.68;
      ctx.fillStyle = alt ? '#b8501c' : '#8f3812';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW - kwFar, far.sy);
      ctx.lineTo(far.sx - far.roadW - kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx - near.roadW - kwNear, near.sy - wallH_near);
      ctx.lineTo(near.sx - near.roadW - kwNear, near.sy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = alt ? '#1b3d82' : '#122b60';
      ctx.beginPath();
      ctx.moveTo(far.sx + far.roadW + kwFar, far.sy);
      ctx.lineTo(far.sx + far.roadW + kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx + near.roadW + kwNear, near.sy - wallH_near);
      ctx.lineTo(near.sx + near.roadW + kwNear, near.sy);
      ctx.closePath();
      ctx.fill();

      // Bright center SEAM line on Vesper.
      ctx.fillStyle = alt ? '#ffe28a' : '#ffae2b';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.06, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.06, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.06, near.sy);
      ctx.lineTo(near.sx - near.roadW * 0.06, near.sy);
      ctx.closePath();
      ctx.fill();
    }

    // Aether outer rainbow FRINGE lane.
    if (track.id === 'aether' && isFringe) {
      const fColors = ['#ff4fd8', '#ffd166', '#2ee6d6'];
      for (let c = 0; c < fColors.length; c++) {
        const f0 = 0.62 + c * 0.11;
        const f1 = f0 + 0.09;
        ctx.fillStyle = fColors[c];
        ctx.beginPath();
        ctx.moveTo(far.sx + far.roadW * f0, far.sy);
        ctx.lineTo(far.sx + far.roadW * f1, far.sy);
        ctx.lineTo(near.sx + near.roadW * f1, near.sy);
        ctx.lineTo(near.sx + near.roadW * f0, near.sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Aether pink MERIDIAN CUT lane & irregular iridescent thin-spot.
    if (track.hasMeridian && track.meridianCut && far.segIdx >= track.meridianCut.start && far.segIdx <= track.meridianCut.end) {
      ctx.fillStyle = alt ? 'rgba(255, 79, 216, 0.55)' : 'rgba(180, 40, 150, 0.55)';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.44, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.12, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.12, near.sy);
      ctx.lineTo(near.sx - near.roadW * 0.44, near.sy);
      ctx.closePath();
      ctx.fill();

      if (Math.abs(far.segIdx - track.thinSpotSeg) < 4) {
        ctx.fillStyle = 'rgba(24, 8, 34, 0.85)';
        ctx.beginPath();
        ctx.ellipse(far.sx - far.roadW * 0.16, far.sy, far.roadW * 0.24, Math.max(4, far.scale * 0.08), 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center chevron dashes.
    if (alt && track.id !== 'vesper') {
      ctx.fillStyle = track.id === 'rime' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(120, 240, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.03, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.03, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.03, near.sy);
      ctx.lineTo(near.sx - near.roadW * 0.03, near.sy);
      ctx.closePath();
      ctx.fill();
    }

    // Trackside props: ice crystals on Rime, brake boards & corner signs, and Wand arch.
    if (track.id === 'rime' && far.segIdx % 7 === 0) {
      propsToDraw.push({ kind: 'crystal', slice: far });
    }
    for (const c of track.corners) {
      if (c.boards && far.segIdx === c.start - 10) propsToDraw.push({ kind: 'board', slice: far, label: String(c.boards[0]) });
      if (c.boards && far.segIdx === c.start - 5) propsToDraw.push({ kind: 'board', slice: far, label: String(c.boards[1]) });
      if (c.signSeg && far.segIdx === c.signSeg) propsToDraw.push({ kind: 'sign', slice: far, label: c.name.toUpperCase(), sub: c.id });
    }
    if (far.segIdx === track.wandSeg && far.i > 1) {
      propsToDraw.push({ kind: 'wand', slice: far });
    }
  }

  // Draw collected trackside signs, ice crystals, and wand arch.
  for (const prop of propsToDraw) {
    const s = prop.slice;
    if (prop.kind === 'crystal') {
      const ch = s.scale * 0.65;
      const cw = s.scale * 0.16;
      for (const side of [-1, 1]) {
        const cxp = s.sx + side * (s.roadW * 1.28);
        ctx.fillStyle = 'rgba(160, 232, 255, 0.85)';
        ctx.beginPath();
        ctx.moveTo(cxp, s.sy - ch);
        ctx.lineTo(cxp + cw, s.sy);
        ctx.lineTo(cxp - cw, s.sy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (prop.kind === 'board') {
      drawTrackSign(ctx, s.sx - s.roadW * 1.25, s.sy, s.scale, prop.label, 'BRAKE', '#1a0e18', '#ff4b5c');
    } else if (prop.kind === 'sign') {
      drawTrackSign(ctx, s.sx + s.roadW * 1.25, s.sy, s.scale, prop.label, prop.sub, '#0b142c', track.accent);
    } else if (prop.kind === 'wand') {
      drawWand(ctx, s.sx, s.sy, s.scale, s.halfW);
    }
  }

  return slices;
}

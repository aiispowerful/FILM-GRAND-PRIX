// Pseudo-3D OutRun-style road, sky, trackside signs, wide outer fringe, ice crystals, split sun/night road, and WAND arch.
import { DRAW_DIST, HEIGHT, HORIZ, SEG_LEN, WIDTH } from './config.js';
import { projectCamera } from './camera.js';
import { narrowPinchGate } from './physics.js';

export function drawSky(ctx, state) {
  const { track, player } = state;
  const segIdx = Math.floor(player.s) % track.totalSegs;
  const camShift = -track.segs[segIdx].curv * 28;

  ctx.save();
  if (track.id === 'rime') {
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZ);
    sky.addColorStop(0, '#07142b');
    sky.addColorStop(0.55, '#102b4f');
    sky.addColorStop(1, '#1d4466');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    // Aurora ribbons.
    const aur = ctx.createLinearGradient(120, 20, 900, 180);
    aur.addColorStop(0, 'rgba(72, 245, 194, 0)');
    aur.addColorStop(0.35, 'rgba(72, 245, 194, 0.34)');
    aur.addColorStop(0.7, 'rgba(110, 212, 255, 0.38)');
    aur.addColorStop(1, 'rgba(110, 212, 255, 0)');
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, 110);
    ctx.quadraticCurveTo(380, 15, 740, 105);
    ctx.quadraticCurveTo(1040, 175, 1280, 65);
    ctx.lineTo(1280, 195);
    ctx.lineTo(0, 195);
    ctx.closePath();
    ctx.fill();

    // Huge banded purple/cyan Aether rising on the left behind ice mountains.
    const ax = 210 + camShift * 0.35;
    const ay = 225;
    const ar = 158;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.clip();
    const aGrad = ctx.createLinearGradient(ax, ay - ar, ax, ay + ar);
    aGrad.addColorStop(0, '#3a1f66');
    aGrad.addColorStop(0.28, '#8b4fd9');
    aGrad.addColorStop(0.45, '#2ee6d6');
    aGrad.addColorStop(0.62, '#6c3aa8');
    aGrad.addColorStop(0.82, '#c868c8');
    aGrad.addColorStop(1, '#221040');
    ctx.fillStyle = aGrad;
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.restore();

    // Ring around Aether.
    ctx.strokeStyle = 'rgba(195, 240, 255, 0.72)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(ax, ay + 10, 235, 38, -0.15, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Jagged ice mountain ridges along horizon.
    ctx.fillStyle = '#143352';
    ctx.strokeStyle = 'rgba(140, 215, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, HORIZ);
    for (let x = 0; x <= WIDTH; x += 52) {
      const peak = 22 + Math.abs(Math.sin(x * 0.019 + 0.8)) * 44;
      ctx.lineTo(x, HORIZ - peak);
    }
    ctx.lineTo(WIDTH, HORIZ);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (track.id === 'vesper') {
    // Tidally locked sun-orange left, night-blue right.
    const split = ctx.createLinearGradient(0, 0, WIDTH, 0);
    split.addColorStop(0, '#a6431e');
    split.addColorStop(0.38, '#54261c');
    split.addColorStop(0.55, '#192242');
    split.addColorStop(1, '#060c22');
    ctx.fillStyle = split;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    // Layered concentric Solenne sun low on the left.
    const sx = 200 + camShift * 0.25;
    const sy = HORIZ;
    for (const [r, col] of [[155, 'rgba(255, 168, 52, 0.28)'], [120, 'rgba(255, 196, 86, 0.45)'], [84, '#ffcf70'], [56, '#fff4cc']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, r, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(220, 240, 255, 0.8)';
    for (let i = 0; i < 32; i++) {
      ctx.fillRect(620 + ((i * 73) % 640), 18 + ((i * 41) % 210), 2, 2);
    }
  } else {
    // AETHER: Purple/navy space, Solenne low on left, banded gas giant on right, floating soap bubbles.
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZ);
    sky.addColorStop(0, '#090924');
    sky.addColorStop(0.6, '#1c164f');
    sky.addColorStop(1, '#31256e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HORIZ);

    ctx.fillStyle = 'rgba(225, 240, 255, 0.78)';
    for (let i = 0; i < 42; i++) {
      ctx.fillRect((i * 137) % WIDTH, 14 + ((i * 53) % 210), 2, 2);
    }

    // Floating faint soap bubbles in sky.
    for (const [bx, by, br] of [[310, 140, 22], [440, 96, 14], [780, 108, 18]]) {
      ctx.strokeStyle = 'rgba(170, 235, 255, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sx = 185 + camShift * 0.3;
    const sol = ctx.createRadialGradient(sx, 224, 10, sx, 224, 90);
    sol.addColorStop(0, '#fff2c2');
    sol.addColorStop(0.42, '#ff9d3b');
    sol.addColorStop(1, 'rgba(255, 110, 40, 0)');
    ctx.fillStyle = sol;
    ctx.beginPath();
    ctx.arc(sx, 224, 90, 0, Math.PI * 2);
    ctx.fill();

    // Banded gas giant on right.
    const gx = 925 + camShift * 0.45;
    const gy = 148;
    const gr = 56;
    ctx.save();
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.clip();
    const gGrad = ctx.createLinearGradient(gx, gy - gr, gx, gy + gr);
    gGrad.addColorStop(0, '#a6d8ef');
    gGrad.addColorStop(0.3, '#548eb8');
    gGrad.addColorStop(0.55, '#cfe8f5');
    gGrad.addColorStop(0.8, '#447096');
    gGrad.addColorStop(1, '#263f59');
    ctx.fillStyle = gGrad;
    ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    ctx.restore();

    // Small companion moon.
    ctx.fillStyle = '#9b8ec4';
    ctx.beginPath();
    ctx.arc(570 + camShift * 0.35, 128, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground beside the road.
  if (track.id === 'rime') {
    const g = ctx.createLinearGradient(0, HORIZ, 0, HEIGHT);
    g.addColorStop(0, '#102845');
    g.addColorStop(1, '#08182e');
    ctx.fillStyle = g;
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  } else if (track.id === 'vesper') {
    const gSplit = ctx.createLinearGradient(0, HORIZ, WIDTH, HORIZ);
    gSplit.addColorStop(0, '#6e2e14');
    gSplit.addColorStop(0.49, '#361a1b');
    gSplit.addColorStop(0.51, '#121b3d');
    gSplit.addColorStop(1, '#080c1f');
    ctx.fillStyle = gSplit;
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  } else {
    const g = ctx.createLinearGradient(0, HORIZ, WIDTH, HEIGHT);
    g.addColorStop(0, '#1e184b');
    g.addColorStop(0.5, '#13244a');
    g.addColorStop(1, '#1f123d');
    ctx.fillStyle = g;
    ctx.fillRect(0, HORIZ, WIDTH, HEIGHT - HORIZ);
  }
  ctx.restore();
}

function drawBrakeBoard(ctx, sx, sy, scale, numText) {
  const w = Math.max(36, scale * 0.42);
  const h = Math.max(28, scale * 0.32);
  ctx.save();
  ctx.fillStyle = '#7e94b8';
  ctx.fillRect(sx - 2, sy - h - scale * 0.16, 4, h + scale * 0.16);
  ctx.fillStyle = '#12182b';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = Math.max(2, scale * 0.02);
  ctx.beginPath();
  ctx.roundRect(sx - w / 2, sy - h - scale * 0.18, w, h, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = `900 ${Math.max(12, Math.round(h * 0.56))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numText, sx, sy - h * 0.5 - scale * 0.18);
  ctx.restore();
}

function drawChevronSign(ctx, sx, sy, scale, title, accent, dir = '>>>') {
  const w = Math.max(66, scale * 0.72);
  const h = Math.max(44, scale * 0.48);
  ctx.save();
  ctx.fillStyle = '#7e94b8';
  ctx.fillRect(sx - 2.5, sy - h - scale * 0.16, 5, h + scale * 0.16);
  ctx.fillStyle = '#0c1428';
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(2, scale * 0.02);
  ctx.beginPath();
  ctx.roundRect(sx - w / 2, sy - h - scale * 0.18, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `900 ${Math.max(11, Math.round(h * 0.34))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dir, sx, sy - h * 0.72 - scale * 0.18);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(9, Math.round(h * 0.24))}px system-ui, sans-serif`;
  ctx.fillText(title, sx, sy - h * 0.32 - scale * 0.18);
  ctx.restore();
}

function drawIceCrystal(ctx, sx, sy, scale) {
  const ch = scale * 0.85;
  const cw = scale * 0.20;
  ctx.save();
  const grad = ctx.createLinearGradient(sx - cw, sy - ch, sx + cw, sy);
  grad.addColorStop(0, '#eefaff');
  grad.addColorStop(0.5, '#8fd8ff');
  grad.addColorStop(1, '#3986bd');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sx, sy - ch);
  ctx.lineTo(sx + cw, sy - ch * 0.22);
  ctx.lineTo(sx + cw * 0.7, sy);
  ctx.lineTo(sx - cw * 0.7, sy);
  ctx.lineTo(sx - cw, sy - ch * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawWand(ctx, sx, sy, scale, roadHalfW) {
  const archW = roadHalfW * scale * 1.15;
  const archH = scale * 1.52;

  ctx.save();
  // Checkered line on the film at the wand.
  const sq = Math.max(6, (archW * 2) / 16);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#101424';
    ctx.fillRect(sx - archW + i * sq, sy - 6, sq, 10);
  }

  // Soap-film string & gold hoop arch.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = Math.max(5, scale * 0.065);
  ctx.beginPath();
  ctx.ellipse(sx, sy - archH * 0.42, archW * 0.92, archH * 0.56, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 240, 255, 0.92)';
  ctx.lineWidth = Math.max(2.5, scale * 0.032);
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
  const bw = Math.max(132, scale * 1.15);
  const bh = Math.max(26, scale * 0.25);
  ctx.fillStyle = 'rgba(10, 14, 28, 0.94)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sx - bw / 2, sy - archH - bh * 0.3, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = `900 ${Math.max(11, Math.round(bh * 0.54))}px system-ui, sans-serif`;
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

  const propsToDraw = [];
  for (let k = slices.length - 1; k >= 1; k--) {
    const far = slices[k];
    const near = slices[k - 1];
    if (near.sy <= far.sy) continue;

    const alt = far.segIdx % 2 === 0;
    const sheen = far.segIdx % 4 === 0;
    const isFringe = track.fringeZones.some(([a, b]) => far.segIdx >= a && far.segIdx <= b);

    if (track.id === 'vesper') {
      // VESPER: Left half warm amber/brown, right half night-blue, bright SEAM down middle.
      ctx.fillStyle = alt ? '#8f593c' : '#7a4b32';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW, far.sy);
      ctx.lineTo(far.sx, far.sy);
      ctx.lineTo(near.sx, near.sy);
      ctx.lineTo(near.sx - near.roadW, near.sy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = alt ? '#1d2d6e' : '#152254';
      ctx.beginPath();
      ctx.moveTo(far.sx, far.sy);
      ctx.lineTo(far.sx + far.roadW, far.sy);
      ctx.lineTo(near.sx + near.roadW, near.sy);
      ctx.lineTo(near.sx, near.sy);
      ctx.closePath();
      ctx.fill();
    } else {
      const roadColor = track.id === 'rime'
        ? (alt ? '#a9d7f2' : '#94c5e3')
        : (alt ? '#221d52' : sheen ? '#1d2a5c' : '#182147');

      ctx.fillStyle = roadColor;
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW, far.sy);
      ctx.lineTo(far.sx + far.roadW, far.sy);
      ctx.lineTo(near.sx + near.roadW, near.sy);
      ctx.lineTo(near.sx - near.roadW, near.sy);
      ctx.closePath();
      ctx.fill();
    }

    // Rime dark-blue ice cracks on the frozen film.
    if (track.id === 'rime' && far.segIdx % 4 === 0) {
      ctx.strokeStyle = 'rgba(30, 82, 130, 0.55)';
      ctx.lineWidth = Math.max(1.2, far.scale * 0.015);
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.65, far.sy);
      ctx.lineTo(near.sx - far.roadW * 0.15, near.sy);
      ctx.lineTo(near.sx + far.roadW * 0.35, near.sy);
      ctx.stroke();
    }

    // Left & right kerbs with rumble strips.
    const kwFar = far.roadW * 0.11;
    const kwNear = near.roadW * 0.11;
    const kerbL = track.id === 'rime'
      ? (alt ? '#ffffff' : '#58b8f0')
      : track.id === 'vesper'
        ? (alt ? '#ff9d2e' : '#ffd166')
        : (alt ? '#2ee6d6' : '#ffffff');
    const kerbR = track.id === 'rime'
      ? (alt ? '#ffffff' : '#58b8f0')
      : track.id === 'vesper'
        ? (alt ? '#3a78ff' : '#8ec5ff')
        : (alt ? '#ff4fd8' : '#ffd166');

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

    // Vesper close walls with lit caps (warm left, cold right).
    if (track.hasWalls) {
      const wallH_far = far.scale * 0.56;
      const wallH_near = near.scale * 0.56;
      ctx.fillStyle = alt ? '#b8501c' : '#8f3812';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW - kwFar, far.sy);
      ctx.lineTo(far.sx - far.roadW - kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx - near.roadW - kwNear, near.sy - wallH_near);
      ctx.lineTo(near.sx - near.roadW - kwNear, near.sy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ffcf70';
      ctx.lineWidth = Math.max(2.5, far.scale * 0.03);
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW - kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx - near.roadW - kwNear, near.sy - wallH_near);
      ctx.stroke();

      ctx.fillStyle = alt ? '#1b3d82' : '#122b60';
      ctx.beginPath();
      ctx.moveTo(far.sx + far.roadW + kwFar, far.sy);
      ctx.lineTo(far.sx + far.roadW + kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx + near.roadW + kwNear, near.sy - wallH_near);
      ctx.lineTo(near.sx + near.roadW + kwNear, near.sy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#8ad4ff';
      ctx.beginPath();
      ctx.moveTo(far.sx + far.roadW + kwFar, far.sy - wallH_far);
      ctx.lineTo(near.sx + near.roadW + kwNear, near.sy - wallH_near);
      ctx.stroke();

      // Bright center SEAM line on Vesper.
      ctx.fillStyle = '#fff0b3';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.06, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.06, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.06, near.sy);
      ctx.lineTo(near.sx - near.roadW * 0.06, near.sy);
      ctx.closePath();
      ctx.fill();
    }

    // Aether WIDE rainbow FRINGE band on OUTER (right) lane (~24% of road width).
    if (track.id === 'aether' && isFringe) {
      const fColors = ['#ff4fd8', '#ffd166', '#2ee6d6', '#7b5cff'];
      for (let c = 0; c < fColors.length; c++) {
        const f0 = 0.50 + c * 0.12;
        const f1 = f0 + 0.12;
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
      ctx.fillStyle = alt ? 'rgba(255, 79, 216, 0.52)' : 'rgba(180, 40, 150, 0.52)';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.44, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.12, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.12, near.sy);
      ctx.lineTo(near.sx - far.roadW * 0.44, near.sy);
      ctx.closePath();
      ctx.fill();

      if (Math.abs(far.segIdx - track.thinSpotSeg) < 4) {
        ctx.fillStyle = 'rgba(24, 8, 34, 0.85)';
        ctx.beginPath();
        ctx.ellipse(far.sx - far.roadW * 0.16, far.sy, far.roadW * 0.24, Math.max(4, far.scale * 0.08), 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center dashed marks rushing toward camera.
    if (alt && track.id !== 'vesper') {
      ctx.fillStyle = track.id === 'rime' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(180, 238, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(far.sx - far.roadW * 0.035, far.sy);
      ctx.lineTo(far.sx + far.roadW * 0.035, far.sy);
      ctx.lineTo(near.sx + near.roadW * 0.045, near.sy);
      ctx.lineTo(near.sx - near.roadW * 0.045, near.sy);
      ctx.closePath();
      ctx.fill();
    }

    if (track.id === 'rime' && far.segIdx % 6 === 0) {
      propsToDraw.push({ kind: 'crystal', slice: far });
    }
    for (const c of track.corners) {
      if (c.boards && far.segIdx === c.start - 10) propsToDraw.push({ kind: 'board', slice: far, label: String(c.boards[0]) });
      if (c.boards && far.segIdx === c.start - 5) propsToDraw.push({ kind: 'board', slice: far, label: String(c.boards[1]) });
      if (c.signSeg && far.segIdx === c.signSeg) propsToDraw.push({ kind: 'sign', slice: far, label: c.name.toUpperCase() });
    }
    if (far.segIdx === track.wandSeg && far.i > 1) {
      propsToDraw.push({ kind: 'wand', slice: far });
    }
  }

  for (const prop of propsToDraw) {
    const s = prop.slice;
    if (prop.kind === 'crystal') {
      drawIceCrystal(ctx, s.sx - s.roadW * 1.32, s.sy, s.scale);
      drawIceCrystal(ctx, s.sx + s.roadW * 1.32, s.sy, s.scale);
    } else if (prop.kind === 'board') {
      drawBrakeBoard(ctx, s.sx - s.roadW * 1.24, s.sy, s.scale, prop.label);
    } else if (prop.kind === 'sign') {
      const dir = track.id === 'vesper' ? '<<<' : '>>>';
      drawChevronSign(ctx, s.sx + s.roadW * 1.28, s.sy, s.scale, prop.label, track.accent, dir);
    } else if (prop.kind === 'wand') {
      drawWand(ctx, s.sx, s.sy, s.scale, s.halfW);
    }
  }

  return slices;
}

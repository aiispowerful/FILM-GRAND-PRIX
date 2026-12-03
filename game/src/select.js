// 4-level keyboard & mouse select UI: 1 GALAXY -> 2 SOLAR SYSTEM -> 3 PLANET -> 4 TRACK.
import { HEIGHT, WIDTH } from './config.js';
import { GALAXIES, PLANETS, SYSTEMS, TRACK_CARDS } from './worlds.js';
import { buildTrack } from './tracks.js';
import { drawDynGraph, drawMinimap } from './minimap.js';

export function createSelectState() {
  return {
    level: 0,
    galaxyIdx: 0,
    systemIdx: 0,
    planetIdx: 0,
    trackIdx: 0,
    selectedTrackId: 'aether',
  };
}

export function stepSelectAction(sel, dir, confirm, back) {
  if (back) {
    if (sel.level > 0) sel.level -= 1;
    return null;
  }
  if (sel.level === 0) {
    if (dir !== 0) sel.galaxyIdx = (sel.galaxyIdx + dir + GALAXIES.length) % GALAXIES.length;
    if (confirm && !GALAXIES[sel.galaxyIdx].locked) sel.level = 1;
  } else if (sel.level === 1) {
    if (dir !== 0) sel.systemIdx = (sel.systemIdx + dir + SYSTEMS.length) % SYSTEMS.length;
    if (confirm && !SYSTEMS[sel.systemIdx].locked) sel.level = 2;
  } else if (sel.level === 2) {
    if (dir !== 0) sel.planetIdx = (sel.planetIdx + dir + PLANETS.length) % PLANETS.length;
    if (confirm && !PLANETS[sel.planetIdx].locked) {
      sel.trackIdx = 0;
      sel.level = 3;
    }
  } else if (sel.level === 3) {
    const p = PLANETS[sel.planetIdx];
    const planetTracks = TRACK_CARDS.filter((t) => p.tracks.includes(t.id));
    if (dir !== 0 && planetTracks.length > 0) {
      sel.trackIdx = (sel.trackIdx + dir + planetTracks.length) % planetTracks.length;
    }
    const card = planetTracks[sel.trackIdx];
    if (confirm && card && !card.locked) {
      sel.selectedTrackId = card.id;
      return card.id;
    }
  }
  return null;
}

function drawSpiralGalaxy(ctx, cx, cy, r, coreCol, armCol) {
  ctx.save();
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const angle = arm * Math.PI + t * 5.2 + (i % 3) * 0.14;
      const dist = t * r;
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist * 0.56;
      ctx.fillStyle = t < 0.35 ? coreCol : armCol;
      ctx.globalAlpha = 1 - t * 0.65;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (1 - t) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBandedAether(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#462678');
  g.addColorStop(0.25, '#9d58d8');
  g.addColorStop(0.45, '#3ee6de');
  g.addColorStop(0.65, '#723da6');
  g.addColorStop(0.85, '#c466ba');
  g.addColorStop(1, '#291547');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

export function drawSelectScreen(ctx, sel) {
  ctx.save();
  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Starfield.
  ctx.fillStyle = 'rgba(210, 232, 255, 0.55)';
  for (let i = 0; i < 60; i++) {
    ctx.fillRect((i * 197) % WIDTH, (i * 89) % HEIGHT, 1.5, 1.5);
  }

  // Breadcrumb pill header.
  const selGalaxy = GALAXIES[sel.galaxyIdx]?.name ?? 'HALCYON VEIL';
  const selSystem = SYSTEMS[sel.systemIdx]?.name ?? 'SOLENNE';
  const selPlanet = PLANETS[sel.planetIdx]?.name ?? 'AETHER';
  const crumbs = [
    { num: '1', label: 'GALAXY', val: sel.level > 0 ? selGalaxy : 'choose...' },
    { num: '2', label: 'SOLAR SYSTEM', val: sel.level > 1 ? selSystem : sel.level === 1 ? 'choose...' : '—' },
    { num: '3', label: 'PLANET', val: sel.level > 2 ? selPlanet : sel.level === 2 ? 'choose...' : '—' },
    { num: '4', label: 'TRACK', val: sel.level === 3 ? 'choose...' : '—' },
  ];

  for (let i = 0; i < 4; i++) {
    const bx = 34 + i * 308;
    const by = 14;
    const bw = 286;
    const bh = 48;
    const active = i === sel.level;
    ctx.fillStyle = active ? '#2ee6d6' : 'rgba(11, 18, 40, 0.9)';
    ctx.strokeStyle = active ? '#2ee6d6' : 'rgba(130, 225, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#06141c' : '#2ee6d6';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.fillText(`${crumbs[i].num}  ${crumbs[i].label}`, bx + 14, by + 16);

    ctx.fillStyle = active ? '#06141c' : '#e6f2ff';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText(crumbs[i].val, bx + 14, by + 35);
  }

  // Right info card.
  ctx.fillStyle = 'rgba(10, 16, 36, 0.92)';
  ctx.strokeStyle = 'rgba(46, 230, 214, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(850, 88, 396, 586, 16);
  ctx.fill();
  ctx.stroke();

  if (sel.level === 0) {
    const gx = [285, 620, 600];
    const gy = [370, 230, 510];
    const cols = [['#fff5d6', '#3ee6de'], ['#fff0c2', '#ff8c42'], ['#ffffff', '#8af5b8']];
    for (let i = 0; i < GALAXIES.length; i++) {
      const g = GALAXIES[i];
      drawSpiralGalaxy(ctx, gx[i], gy[i], i === 0 ? 155 : 96, cols[i][0], cols[i][1]);
      ctx.fillStyle = i === sel.galaxyIdx ? '#2ee6d6' : 'rgba(10, 16, 36, 0.9)';
      ctx.strokeStyle = i === sel.galaxyIdx ? '#2ee6d6' : 'rgba(130, 225, 255, 0.4)';
      ctx.beginPath();
      ctx.roundRect(gx[i] - 82, gy[i] + (i === 0 ? 120 : 72), 164, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === sel.galaxyIdx ? '#06141c' : '#ffffff';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.locked ? `${g.name} · LOCKED` : g.name, gx[i], gy[i] + (i === 0 ? 140 : 92));
    }
    const g = GALAXIES[sel.galaxyIdx];
    drawInfoCard(ctx, g.name, g.subtitle, [
      `RECORD: ${g.record}`,
      'SYSTEMS: SOLENNE (OPEN) · KITE GATE (LOCKED) · MERIDIAN WELL (LOCKED)',
      'OPEN WORLDS: AETHER · RIME · VESPER',
    ], g.locked ? `LOCKED (${g.lockReason})` : 'ENTER ▶');
  } else if (sel.level === 1) {
    ctx.fillStyle = '#ffdf9e';
    ctx.beginPath();
    ctx.arc(135, 390, 60, 0, Math.PI * 2);
    ctx.fill();
    drawBandedAether(ctx, 410, 410, 68);
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(410, 410, 128, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    const sys = SYSTEMS[sel.systemIdx];
    drawInfoCard(ctx, sys.name, sys.subtitle, [
      'AETHER: Storm-banded giant + moon RIME (Wide film, +48% fringe)',
      'VESPER: Tidally locked seam world (Narrow film, close walls)',
      'CINDER & TALLOW: Locked until Solenne Cup progress',
    ], sys.locked ? `LOCKED (${sys.lockReason})` : 'ENTER ▶');
  } else if (sel.level === 2) {
    drawBandedAether(ctx, 370, 390, 160);
    ctx.strokeStyle = '#2ee6d6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(370, 390, 200, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ff4fd8';
    ctx.beginPath();
    ctx.ellipse(370, 390, 52, 160, 0, 0, Math.PI * 2);
    ctx.stroke();
    const p = PLANETS[sel.planetIdx];
    drawInfoCard(ctx, p.name, p.type, [
      `FILM WIDTH: ${p.stats.width}`,
      `FRINGE: ${p.stats.fringe}`,
      `DRAIN: ${p.stats.drain}  ·  CORNERS: ${p.stats.corners}`,
    ], p.locked ? `LOCKED (${p.lockReason})` : 'ENTER ▶');
  } else {
    const p = PLANETS[sel.planetIdx];
    const planetTracks = TRACK_CARDS.filter((t) => p.tracks.includes(t.id));
    const card = planetTracks[sel.trackIdx % Math.max(1, planetTracks.length)] || TRACK_CARDS[0];
    const tObj = buildTrack(card.locked ? 'aether' : card.id);
    drawMinimap(ctx, { track: tObj, crafts: null }, 36, 92, 788, 396, true);
    drawDynGraph(ctx, tObj, 36, 506, 788, 166);
    drawInfoCard(ctx, `${card.worldName} · ${card.name}`, `${card.difficulty}  ·  ${card.simLengthKm}`, [
      card.howItPlays,
      '3 LAPS · 8 RIVALS · WAND FINISH',
      `BEST LAP: ${card.simBestLap}   ·   BEST RACE: ${card.simBestRace}`,
    ], card.locked ? `LOCKED (${card.lockReason})` : 'START RACE');
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9ec0e6';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('ARROWS choose  ·  ENTER open / start  ·  ESC back', 34, HEIGHT - 18);
  ctx.restore();
}

function drawInfoCard(ctx, title, sub, lines, cta) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#2ee6d6';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(sub.toUpperCase(), 878, 114);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText(title, 878, 138);

  let y = 194;
  ctx.fillStyle = '#cde2fa';
  ctx.font = '600 14px system-ui, sans-serif';
  for (const text of lines) {
    const words = text.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 344) {
        ctx.fillText(line, 878, y);
        line = w;
        y += 20;
      } else line = test;
    }
    if (line) {
      ctx.fillText(line, 878, y);
      y += 28;
    }
  }

  ctx.fillStyle = cta.startsWith('LOCKED') ? '#3c4a66' : '#2ee6d6';
  ctx.beginPath();
  ctx.roundRect(878, 602, 344, 48, 10);
  ctx.fill();
  ctx.fillStyle = cta.startsWith('LOCKED') ? '#b0bdd6' : '#06141c';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cta, 1050, 617);
  ctx.restore();
}

// 4-level keyboard & mouse select UI: 1 GALAXY -> 2 SOLAR SYSTEM -> 3 PLANET -> 4 TRACK.
import { HEIGHT, WIDTH } from './config.js';
import { GALAXIES, PLANETS, SYSTEMS, TRACK_CARDS } from './worlds.js';
import { buildTrack } from './tracks.js';
import { drawDynGraph, drawMinimap } from './minimap.js';

export function createSelectState() {
  return {
    level: 0, // 0=galaxy, 1=system, 2=planet, 3=track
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
      const p = PLANETS[sel.planetIdx];
      const firstOpen = p.tracks.find((id) => !TRACK_CARDS.find((t) => t.id === id)?.locked) || p.tracks[0];
      sel.trackIdx = Math.max(0, TRACK_CARDS.findIndex((t) => t.id === firstOpen));
      sel.level = 3;
    }
  } else if (sel.level === 3) {
    const openTracks = TRACK_CARDS;
    if (dir !== 0) sel.trackIdx = (sel.trackIdx + dir + openTracks.length) % openTracks.length;
    const card = openTracks[sel.trackIdx];
    if (confirm && card && !card.locked) {
      sel.selectedTrackId = card.id;
      return card.id; // Start race!
    }
  }
  return null;
}

export function drawSelectScreen(ctx, sel) {
  ctx.save();
  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Breadcrumb header.
  const crumbs = ['1 GALAXY', '2 SOLAR SYSTEM', '3 PLANET', '4 TRACK'];
  ctx.fillStyle = '#0c132b';
  ctx.fillRect(0, 0, WIDTH, 64);
  ctx.strokeStyle = 'rgba(110, 212, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(WIDTH, 64);
  ctx.stroke();

  let cx = 36;
  ctx.textBaseline = 'middle';
  for (let i = 0; i < crumbs.length; i++) {
    const active = i === sel.level;
    ctx.fillStyle = active ? '#2ee6d6' : i < sel.level ? '#dceaff' : '#566b8f';
    ctx.font = active ? '900 18px system-ui, sans-serif' : '700 16px system-ui, sans-serif';
    ctx.fillText(crumbs[i], cx, 32);
    cx += ctx.measureText(crumbs[i]).width + 18;
    if (i < 3) {
      ctx.fillStyle = '#485d80';
      ctx.fillText('→', cx, 32);
      cx += 28;
    }
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9ec0e6';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('ARROWS Move  ·  ENTER Open / Start  ·  ESC Back', WIDTH - 32, 32);
  ctx.textAlign = 'left';

  // Left map panel (x=32..750) + Right info card (x=776..1248).
  ctx.fillStyle = 'rgba(11, 18, 40, 0.9)';
  ctx.strokeStyle = 'rgba(46, 230, 214, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(32, 86, 720, 602, 16);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(776, 86, 472, 602, 16);
  ctx.fill();
  ctx.stroke();

  if (sel.level === 0) {
    // 1. GALAXY STAR MAP
    const gx = [240, 520, 390];
    const gy = [280, 250, 490];
    for (let i = 0; i < GALAXIES.length; i++) {
      const g = GALAXIES[i];
      const active = i === sel.galaxyIdx;
      ctx.fillStyle = g.locked ? 'rgba(80, 95, 130, 0.25)' : 'rgba(46, 230, 214, 0.22)';
      ctx.strokeStyle = active ? '#ffd166' : g.locked ? '#4d5d7a' : '#2ee6d6';
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(gx[i], gy[i], 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.fillText(g.name, gx[i], gy[i] - 6);
      if (g.locked) {
        ctx.fillStyle = '#ff6b7a';
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.fillText(`LOCKED · ${g.lockReason}`, gx[i], gy[i] + 16);
      }
    }
    const g = GALAXIES[sel.galaxyIdx];
    drawInfoCard(ctx, g.name, g.subtitle, [
      `RECORD: ${g.record}`,
      'SYSTEMS: SOLENNE (OPEN) · KITE GATE (LOCKED) · MERIDIAN WELL (LOCKED)',
      'OPEN WORLDS: AETHER · RIME · VESPER',
    ], g.locked ? `LOCKED (${g.lockReason})` : 'ENTER TO OPEN GALAXY');
  } else if (sel.level === 1) {
    // 2. SOLAR SYSTEM (SOLENNE)
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.arc(165, 388, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOLENNE', 165, 462);

    const px = [340, 480, 595, 680];
    const pr = [36, 24, 22, 18];
    for (let i = 0; i < PLANETS.length; i++) {
      const p = PLANETS[i];
      ctx.strokeStyle = 'rgba(130, 200, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(165, 388, px[i] - 165, -0.7, 0.7);
      ctx.stroke();

      ctx.fillStyle = p.locked ? '#3c4a66' : p.accent;
      ctx.beginPath();
      ctx.arc(px[i], 388, pr[i], 0, Math.PI * 2);
      ctx.fill();
      if (i === 0) {
        ctx.strokeStyle = '#9cf5ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(px[i], 388, 52, 12, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillText(p.name, px[i], 446);
    }
    const sys = SYSTEMS[sel.systemIdx];
    drawInfoCard(ctx, sys.name, sys.subtitle, [
      'AETHER: Ringed gas giant + moon RIME (Wide film, +48% fringe)',
      'VESPER: Tidally locked seam world (Narrow film, close walls)',
      'CINDER & TALLOW: Locked until Solenne Cup progress',
    ], sys.locked ? `LOCKED (${sys.lockReason})` : 'ENTER TO SELECT PLANET');
  } else if (sel.level === 2) {
    // 3. PLANET VIEW
    const p = PLANETS[sel.planetIdx];
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(390, 380, 126, 0, Math.PI * 2);
    ctx.fill();
    if (p.id === 'aether') {
      ctx.strokeStyle = '#ff4fd8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(390, 380, 44, 126, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2ee6d6';
      ctx.beginPath();
      ctx.ellipse(390, 380, 126, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#6ed4ff';
      ctx.beginPath();
      ctx.arc(590, 230, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIME MOON', 590, 278);
    }
    drawInfoCard(ctx, p.name, p.type, [
      `FILM WIDTH: ${p.stats.width}`,
      `FRINGE: ${p.stats.fringe}`,
      `DRAIN: ${p.stats.drain}  ·  CORNERS: ${p.stats.corners}`,
      'TRACKS: EQUATOR CIRCUIT (OPEN), MERIDIAN LOOP (LOCKED), RIME (OPEN)',
    ], p.locked ? `LOCKED (${p.lockReason})` : 'ENTER TO PICK TRACK');
  } else {
    // 4. TRACK LOCK-IN
    const card = TRACK_CARDS[sel.trackIdx];
    const tObj = buildTrack(card.locked ? 'aether' : card.id);
    drawMinimap(ctx, { track: tObj, crafts: null }, 56, 112, 672, 390, true);
    drawDynGraph(ctx, tObj, 56, 520, 672, 144);
    drawInfoCard(ctx, `${card.worldName} · ${card.name}`, `${card.difficulty}  ·  ${card.simLengthKm}`, [
      card.howItPlays,
      `3 LAPS · 8 RIVALS · WAND FINISH`,
      `BEST LAP: ${card.simBestLap}   ·   BEST RACE: ${card.simBestRace}`,
    ], card.locked ? `LOCKED (${card.lockReason})` : 'ENTER · START RACE');
  }
  ctx.restore();
}

function drawInfoCard(ctx, title, sub, lines, cta) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#2ee6d6';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(sub.toUpperCase(), 804, 118);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(title, 804, 144);

  let y = 206;
  ctx.fillStyle = '#cde2fa';
  ctx.font = '600 15px system-ui, sans-serif';
  for (const text of lines) {
    const words = text.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 416) {
        ctx.fillText(line, 804, y);
        line = w;
        y += 22;
      } else line = test;
    }
    if (line) {
      ctx.fillText(line, 804, y);
      y += 32;
    }
  }

  ctx.fillStyle = cta.startsWith('LOCKED') ? '#3c4a66' : '#ffd166';
  ctx.beginPath();
  ctx.roundRect(804, 608, 416, 52, 10);
  ctx.fill();
  ctx.fillStyle = cta.startsWith('LOCKED') ? '#b0bdd6' : '#080c18';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cta, 1012, 624);
  ctx.restore();
}

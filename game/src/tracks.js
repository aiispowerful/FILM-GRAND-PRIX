// Builds the 3 playable tracks (Aether, Rime, Vesper) with real non-circular minimap geometry,
// segment curvature/hills, named corners, brake boards, fringe/meridian/pinch zones, and dyn profiles.

function buildPolyline(waypoints, totalSegs) {
  // Interpolate closed loop waypoints with Catmull-Rom-like smoothing, then compute real curvature.
  const n = waypoints.length;
  const pts = [];
  for (let i = 0; i < totalSegs; i++) {
    const t = (i / totalSegs) * n;
    const i0 = Math.floor(t) % n;
    const f = t - Math.floor(t);
    const pPrev = waypoints[(i0 - 1 + n) % n];
    const p0 = waypoints[i0];
    const p1 = waypoints[(i0 + 1) % n];
    const p2 = waypoints[(i0 + 2) % n];
    const f2 = f * f;
    const f3 = f2 * f;
    const x = 0.5 * ((2 * p0[0]) + (-pPrev[0] + p1[0]) * f + (2 * pPrev[0] - 5 * p0[0] + 4 * p1[0] - p2[0]) * f2 + (-pPrev[0] + 3 * p0[0] - 3 * p1[0] + p2[0]) * f3);
    const y = 0.5 * ((2 * p0[1]) + (-pPrev[1] + p1[1]) * f + (2 * pPrev[1] - 5 * p0[1] + 4 * p1[1] - p2[1]) * f2 + (-pPrev[1] + 3 * p0[1] - 3 * p1[1] + p2[1]) * f3);
    pts.push({ x, y });
  }

  const segs = [];
  for (let i = 0; i < totalSegs; i++) {
    const a = pts[(i - 1 + totalSegs) % totalSegs];
    const b = pts[i];
    const c = pts[(i + 1) % totalSegs];
    const h1 = Math.atan2(b.y - a.y, b.x - a.x);
    const h2 = Math.atan2(c.y - b.y, c.x - b.x);
    let d = h2 - h1;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    segs.push({ mx: b.x, my: b.y, curv: d * 14.5, hill: 0 });
  }
  return segs;
}

export function buildTrack(trackId) {
  if (trackId === 'rime') {
    const totalSegs = 320;
    // Switchback ice-moon shape (distinct from Aether and Vesper).
    const wp = [
      [0.14, 0.78], [0.48, 0.80], [0.84, 0.72], [0.90, 0.50],
      [0.58, 0.48], [0.46, 0.62], [0.22, 0.52], [0.20, 0.26],
      [0.54, 0.18], [0.82, 0.26], [0.66, 0.38], [0.12, 0.36],
    ];
    const segs = buildPolyline(wp, totalSegs);
    for (let i = 0; i < totalSegs; i++) {
      segs[i].hill = Math.sin((i / totalSegs) * Math.PI * 6) * 0.24;
    }
    const corners = [
      { id: 'T1', name: 'Rime Hairpin', start: 42, end: 78, apex: 58, brakeSpeed: 0.72, boards: [80, 50], signSeg: 46 },
      { id: 'T2', name: 'Sleet Chicane', start: 102, end: 138, apex: 118, brakeSpeed: 0.80 },
      { id: 'T3', name: 'Glass Crevasse', start: 162, end: 196, apex: 178, brakeSpeed: 0.76 },
      { id: 'T4', name: 'Switchback', start: 218, end: 256, apex: 236, brakeSpeed: 0.70 },
      { id: 'T5', name: 'Hoar Sweep', start: 274, end: 304, apex: 288, brakeSpeed: 0.86 },
    ];
    return {
      id: 'rime',
      worldName: 'RIME',
      name: 'HOARFROST LOOP',
      accent: '#6ed4ff',
      totalSegs,
      halfWidth: 1.45,
      drainMult: 0.60, // -40% dyn drain
      iceSlide: 1.45,
      hasWalls: false,
      hasMeridian: false,
      defaultCallout: 'FROZEN FILM · DRAIN -40% · SLIDES WIDE',
      segs,
      corners,
      fringeZones: [[12, 40], [140, 165], [260, 290]],
      meridianCut: null,
      pinchZone: null,
      thinSpotSeg: -1,
      wandSeg: 0,
      dynProfile: [72, 66, 61, 57, 52, 49, 46, 44, 42, 40],
    };
  }

  if (trackId === 'vesper') {
    const totalSegs = 300;
    // Narrow figure-hook / knife-edge seam shape.
    const wp = [
      [0.18, 0.78], [0.56, 0.82], [0.88, 0.66], [0.76, 0.44],
      [0.44, 0.50], [0.64, 0.24], [0.34, 0.16], [0.14, 0.34],
      [0.24, 0.56],
    ];
    const segs = buildPolyline(wp, totalSegs);
    for (let i = 0; i < totalSegs; i++) {
      segs[i].hill = Math.sin((i / totalSegs) * Math.PI * 4) * 0.16;
    }
    const corners = [
      { id: 'T1', name: 'Pinch Gate', start: 24, end: 64, apex: 44, brakeSpeed: 0.84, boards: [80, 50], signSeg: 26 },
      { id: 'T2', name: 'Knife Edge', start: 86, end: 118, apex: 102, brakeSpeed: 0.78 },
      { id: 'T3', name: 'Dusk Kink', start: 140, end: 172, apex: 156, brakeSpeed: 0.82 },
      { id: 'T4', name: 'Penumbra Bend', start: 196, end: 234, apex: 214, brakeSpeed: 0.76 },
      { id: 'T5', name: 'Last Light', start: 254, end: 286, apex: 270, brakeSpeed: 0.86 },
    ];
    return {
      id: 'vesper',
      worldName: 'VESPER',
      name: 'TWILIGHT SEAM',
      accent: '#ffb020',
      totalSegs,
      halfWidth: 1.12, // Narrower canyon film with close walls
      drainMult: 1.05,
      iceSlide: 1.0,
      hasWalls: true,
      hasMeridian: false,
      defaultCallout: 'HUG THE SEAM · FILM -3%/s',
      segs,
      corners,
      fringeZones: [[0, 299]], // Center seam runs down the whole track
      meridianCut: null,
      pinchZone: { start: 26, end: 64, scale: 0.75 }, // 25% narrower at Pinch Gate
      thinSpotSeg: -1,
      wandSeg: 0,
      dynProfile: [72, 62, 54, 48, 42, 38, 35, 33, 31, 29],
    };
  }

  // Default: AETHER · EQUATOR CIRCUIT
  const totalSegs = 340;
  // Kidney / peanut-hook circuit shape (never a circle or ellipse).
  const wp = [
    [0.18, 0.76], [0.52, 0.84], [0.85, 0.72], [0.88, 0.44],
    [0.64, 0.34], [0.56, 0.52], [0.38, 0.44], [0.46, 0.18],
    [0.18, 0.22], [0.12, 0.50],
  ];
  const segs = buildPolyline(wp, totalSegs);
  for (let i = 0; i < totalSegs; i++) {
    segs[i].hill = Math.sin((i / totalSegs) * Math.PI * 4) * 0.22;
  }
  const corners = [
    { id: 'T1', name: 'Fringe Bend', start: 18, end: 50, apex: 34, brakeSpeed: 0.88 },
    { id: 'T2', name: 'Darkside Hairpin', start: 68, end: 112, apex: 90, brakeSpeed: 0.68, boards: [100, 50], signSeg: 70 },
    { id: 'T3', name: 'Fringe Esses', start: 136, end: 184, apex: 160, brakeSpeed: 0.82 },
    { id: 'T4', name: 'Terminator Sweep', start: 208, end: 252, apex: 230, brakeSpeed: 0.80 },
    { id: 'T5', name: 'Meniscus Hook', start: 278, end: 318, apex: 298, brakeSpeed: 0.76 },
  ];
  return {
    id: 'aether',
    worldName: 'AETHER',
    name: 'EQUATOR CIRCUIT',
    accent: '#2ee6d6',
    totalSegs,
    halfWidth: 1.65,
    drainMult: 1.0,
    iceSlide: 1.0,
    hasWalls: false,
    hasMeridian: true,
    defaultCallout: 'FRINGE +48% OUTER · W/S MERIDIAN CUT',
    segs,
    corners,
    fringeZones: [[12, 82], [128, 194], [218, 286]],
    meridianCut: { start: 148, end: 212, thinSpotSeg: 182 },
    pinchZone: null,
    thinSpotSeg: 182,
    wandSeg: 0,
    dynProfile: [72, 60, 51, 47, 42, 36, 33, 30, 28, 26],
  };
}

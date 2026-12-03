// Soap-film physics: surface tension (dyn), film integrity (%), fringe boost,
// Aether meridian dive + thin-spot pop, Rime ice slide, and Vesper pinch gate + wall scrape.
import { MAX_DYN, MIN_DYN, START_DYN, TOTAL_LAPS } from './config.js';
import { updateRivals } from './ai.js';

export const EVENT_NONE = 0;
export const EVENT_LAP = 1 << 0;
export const EVENT_WIN = 1 << 1;
export const EVENT_POP = 1 << 2;

export function computeTension(state, player) {
  let dyn = state.dyn;
  if (player.diving) dyn = Math.min(dyn, 26);
  return Math.max(MIN_DYN, Math.min(MAX_DYN, Math.round(dyn)));
}

export function narrowPinchGate(track, segIdx, baseHalfW) {
  if (!track.pinchZone) return baseHalfW;
  if (segIdx >= track.pinchZone.start && segIdx <= track.pinchZone.end) {
    return baseHalfW * track.pinchZone.scale;
  }
  return baseHalfW;
}

export function rideFringe(track, player, segIdx, boostHeld) {
  if (!boostHeld) {
    player.ridingFringe = false;
    return false;
  }
  if (track.id === 'vesper') {
    // Vesper: hug the bright center SEAM.
    player.ridingFringe = Math.abs(player.x) < 0.24;
    return player.ridingFringe;
  }
  if (track.id === 'aether') {
    const inZone = track.fringeZones.some(([a, b]) => segIdx >= a && segIdx <= b);
    player.ridingFringe = inZone && Math.abs(player.x) > track.halfWidth * 0.56;
    return player.ridingFringe;
  }
  player.ridingFringe = false;
  return false;
}

export function startMeridianDive(track, player, segIdx, diveHeld) {
  if (!track.hasMeridian || !track.meridianCut) {
    player.diving = false;
    return false;
  }
  const inCut = segIdx >= track.meridianCut.start && segIdx <= track.meridianCut.end;
  player.diving = inCut && diveHeld;
  return player.diving;
}

export function checkThinSpotPop(state, track, player, segIdx, dt) {
  if (!player.diving || track.thinSpotSeg < 0) return false;
  if (Math.abs(segIdx - track.thinSpotSeg) < 7 && Math.abs(player.x) < 0.45) {
    state.film = Math.max(0, state.film - 42 * dt);
    state.callout = 'THIN SPOT! FILM TEARING!';
    if (state.film <= 0) return true;
  }
  return false;
}

export function applyIceSlide(track, player, seg, dt) {
  if (track.id !== 'rime') {
    player.sliding = false;
    return;
  }
  const driftForce = seg.curv * (player.speed / 22) * 0.48;
  if (Math.abs(driftForce) > 0.14) {
    player.x += driftForce * dt;
    player.sliding = true;
  } else {
    player.sliding = false;
  }
}

export function applyWallScrape(state, track, player, halfW, dt) {
  if (!track.hasWalls) {
    player.scraping = false;
    return;
  }
  const limit = halfW - 0.14;
  if (Math.abs(player.x) > limit) {
    player.x = Math.sign(player.x) * limit;
    player.scraping = true;
    state.film = Math.max(0, state.film - 3.0 * dt); // -3%/s wall scrape damage
    player.speed *= 0.96;
    state.callout = 'WALL SCRAPE · FILM -3%/s';
  } else {
    player.scraping = false;
  }
}

export function advanceFilm(state, track, player, dt) {
  const dynDrop = (0.85 * track.drainMult + (player.diving ? 6.5 : 0)) * dt;
  state.dyn = Math.max(MIN_DYN, state.dyn - dynDrop);

  // Lower dyn = faster and higher film integrity drain.
  const riskFactor = Math.max(0.15, (START_DYN - state.dyn) / 48);
  const integrityDrain = (0.75 + riskFactor * 1.15) * track.drainMult * dt;
  state.film = Math.max(0, state.film - integrityDrain);
}

export function stepRace(state, controls, dt, rng) {
  let events = EVENT_NONE;
  const { track, player, crafts } = state;
  const segIdx = Math.floor(player.s) % track.totalSegs;
  const seg = track.segs[segIdx];
  const halfW = narrowPinchGate(track, segIdx, track.halfWidth);

  player.prevS = player.s;
  state.callout = track.defaultCallout;

  const diving = startMeridianDive(track, player, segIdx, controls.dive);
  const boosting = rideFringe(track, player, segIdx, controls.boost);

  // Steering & lane physics.
  const steerRate = track.id === 'rime' ? 1.55 : 2.15;
  player.vx += (controls.steer * steerRate - player.vx) * Math.min(1, dt * 8);
  player.x += player.vx * dt;
  player.lean = player.vx * 0.36;

  // Curve centrifugal pull.
  player.x -= seg.curv * (player.speed / 26) * 0.24 * dt;

  applyIceSlide(track, player, seg, dt);
  applyWallScrape(state, track, player, halfW, dt);

  if (!track.hasWalls) {
    player.x = Math.max(-halfW * 1.12, Math.min(halfW * 1.12, player.x));
  }

  // Speed from surface tension (lower dyn = faster!).
  const dynBonus = (START_DYN - computeTension(state, player)) * 0.22;
  let targetSpeed = 16.5 + dynBonus;
  if (controls.brake) targetSpeed *= 0.62;
  if (boosting) {
    targetSpeed *= 1.48;
    state.callout = track.id === 'vesper' ? 'SEAM BOOST · HUG THE LINE' : 'FRINGE BOOST +48%';
  }
  if (diving) {
    targetSpeed *= 1.24;
    state.callout = 'THIN DIVE · MERIDIAN CUT (-1.8s)';
  }

  player.speed += (targetSpeed - player.speed) * Math.min(1, dt * 4.5);
  const stepS = player.speed * dt;
  player.s = (player.s + stepS) % track.totalSegs;
  player.totalS += stepS;

  advanceFilm(state, track, player, dt);
  if (checkThinSpotPop(state, track, player, segIdx, dt) || state.film <= 0) {
    state.film = 0;
    return EVENT_POP;
  }

  // Lap & wand finish check.
  if (player.prevS > track.totalSegs * 0.8 && player.s < track.totalSegs * 0.2 && player.totalS > 20) {
    const lapTime = state.elapsed - player.lapStartTime;
    player.lastLapTime = lapTime;
    if (!player.bestLapTime || lapTime < player.bestLapTime) player.bestLapTime = lapTime;
    player.lapStartTime = state.elapsed;

    if (player.lap >= TOTAL_LAPS) {
      return EVENT_WIN;
    }
    player.lap += 1;
    events |= EVENT_LAP;
  }

  updateRivals(state, dt, rng);

  // Sort standings and compute gaps.
  const sorted = [...crafts].sort((a, b) => b.totalS - a.totalS);
  state.standings = sorted;
  state.rank = sorted.findIndex((c) => c.isPlayer) + 1;
  state.elapsed += dt;

  return events;
}

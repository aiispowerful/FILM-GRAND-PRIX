// Living soap bubble state: film thickness, surface tension (dynes), spreading thin-spot, and rainbow fringe.
import {
  FILM_THIN_RATE,
  MERIDIAN_THIN_PENALTY,
  MIN_SAFE_TENSION,
  POP_TENSION,
  START_TENSION,
  WAND_ANGLE,
} from './config.js';
import { wrapAngle, angleDiff } from './track.js';

export function createBubble() {
  return {
    tension: START_TENSION,
    filmAge: 0,
    phase: 0,
    // Traveling rainbow interference fringe boost lane.
    fringeAngle: WAND_ANGLE + 1.55,
    fringeSpan: 0.92,
    fringeSpeed: 0.28,
    // Spreading dark thin-spot blot chasing behind the field.
    thinSpotAngle: WAND_ANGLE + 3.25,
    thinSpotRadius: 0.42,
    thinSpotLat: 0.14,
    popped: false,
    popReason: '',
    warningLevel: 0,
  };
}

export function advanceFilm(bubble, dt, playerLat, playerAngle, ridingFringe) {
  bubble.filmAge += dt;
  bubble.phase += dt * 1.4;
  bubble.fringeAngle = wrapAngle(bubble.fringeAngle + bubble.fringeSpeed * dt);

  // Thin-spot creeps forward along the equator and expands slowly.
  bubble.thinSpotAngle = wrapAngle(bubble.thinSpotAngle + 0.18 * dt);
  bubble.thinSpotRadius = Math.min(1.18, bubble.thinSpotRadius + 0.015 * dt);

  const inMeridian = Math.abs(playerLat) > 0.12;
  const distToThin = Math.abs(angleDiff(playerAngle, bubble.thinSpotAngle));
  const insideThin = distToThin < bubble.thinSpotRadius * 0.65 && Math.abs(playerLat - bubble.thinSpotLat) < 0.45;

  let decay = FILM_THIN_RATE;
  if (inMeridian) decay += MERIDIAN_THIN_PENALTY * (Math.abs(playerLat) / 0.9);
  if (insideThin) decay += 6.5;
  if (ridingFringe) decay = Math.max(0.15, decay - 0.35);

  bubble.tension = Math.max(0, bubble.tension - decay * dt);

  const tensionWarn = Math.max(0, Math.min(1, (MIN_SAFE_TENSION + 10 - bubble.tension) / 14));
  const thinWarn = insideThin ? 0.95 : Math.max(0, 1 - distToThin / (bubble.thinSpotRadius * 1.1));
  bubble.warningLevel = Math.max(tensionWarn, thinWarn);
}

export function computeTension(bubble, playerLat) {
  // Effective surface tension felt at the vehicle's latitude (meridians are thinner).
  const latFactor = 1 - Math.abs(playerLat) * 0.24;
  return Math.max(0, Math.round(bubble.tension * latFactor));
}

export function checkPop(bubble, playerLat) {
  const effective = computeTension(bubble, playerLat);
  if (effective <= POP_TENSION) {
    bubble.popped = true;
    bubble.popReason = Math.abs(playerLat) > 0.18
      ? 'Film popped in the thin meridian!'
      : 'The dark thin-spot popped the bubble!';
    return true;
  }
  return false;
}

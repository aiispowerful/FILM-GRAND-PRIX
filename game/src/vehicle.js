// Player glass bead-locomotive: steering along equator, meridian latitude dive, fringe boost, and droplet trail.
import {
  BASE_ANGULAR_SPEED,
  BRAKE_MULT,
  FRINGE_BOOST_MULT,
  MAX_LATITUDE,
  MERIDIAN_CUT_SPEED,
  START_ANGLE,
  START_TENSION,
} from './config.js';
import { isOnFringe, trackPoint, wrapAngle } from './track.js';

export function createPlayer() {
  return {
    id: 'player',
    name: 'Brass Comet',
    angle: START_ANGLE,
    prevAngle: START_ANGLE,
    lat: 0,
    latVel: 0,
    angularSpeed: 0,
    lean: 0,
    lap: 1,
    totalProgress: 0,
    ridingFringe: false,
    diving: false,
    scraping: false,
    trail: [],
    body: '#f6b93b',
    trim: '#fff1c1',
    sail: '#ffe082',
  };
}

export function applyMeridianDive(player, latInput, dt) {
  const targetLat = Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, player.lat + latInput * 1.45 * dt));
  // Gentle return toward equator when no vertical input is held.
  const spring = Math.abs(latInput) < 0.05 ? -player.lat * 2.2 * dt : 0;
  player.lat = Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, targetLat + spring));
  player.diving = Math.abs(player.lat) > 0.14;
  player.lean = Math.max(-1, Math.min(1, latInput * 0.9 + (player.ridingFringe ? 0.35 : 0)));
}

export function rideFringe(player, bubble, boostHeld) {
  const onFringe = isOnFringe(player.angle, player.lat, bubble);
  player.ridingFringe = onFringe && (boostHeld || Math.abs(player.lat) < 0.08);
  return player.ridingFringe;
}

export function driveLocomotive(player, bubble, controls, dt) {
  player.prevAngle = player.angle;
  applyMeridianDive(player, controls.latInput, dt);
  const boosting = rideFringe(player, bubble, controls.boost);

  // Lower surface tension makes the film slicker and faster, up to a point.
  const tensionFactor = 1 + Math.max(0, (START_TENSION - bubble.tension) / 140);
  let speed = BASE_ANGULAR_SPEED * tensionFactor;

  if (controls.throttle > 0) speed *= 1 + 0.18 * controls.throttle;
  else if (controls.throttle < 0) speed *= BRAKE_MULT;

  if (boosting) speed *= FRINGE_BOOST_MULT;
  if (player.diving) {
    // Diving off the equator cuts angular distance faster (smaller circle) at tension cost.
    speed *= MERIDIAN_CUT_SPEED;
  }

  player.angularSpeed = speed;
  player.angle = wrapAngle(player.angle + speed * dt);
  player.totalProgress += speed * dt;
  player.scraping = player.diving && Math.abs(player.lat) > 0.55;

  // Record droplet trail in screen space.
  const pt = trackPoint(player.angle, player.lat);
  player.trail.push({ x: pt.x, y: pt.y, life: 1.0, fringe: boosting });
  if (player.trail.length > 26) player.trail.shift();
  for (const drop of player.trail) drop.life -= dt * 1.9;
  player.trail = player.trail.filter((d) => d.life > 0);
}

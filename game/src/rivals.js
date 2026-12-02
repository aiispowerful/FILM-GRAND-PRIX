// Rival bead-locomotives with competitive rubber-banding, occasional meridian cuts, and droplet trails.
import { BASE_ANGULAR_SPEED, RIVAL_SPECS, START_ANGLE, START_TENSION } from './config.js';
import { isOnFringe, trackPoint, wrapAngle } from './track.js';

export function createRivals() {
  return RIVAL_SPECS.map((spec, idx) => ({
    id: spec.id,
    name: spec.name,
    body: spec.body,
    trim: spec.trim,
    sail: spec.sail,
    baseSpeed: spec.baseSpeed,
    angle: wrapAngle(START_ANGLE + spec.offset - 0.04 * (idx + 1)),
    prevAngle: wrapAngle(START_ANGLE + spec.offset - 0.04 * (idx + 1)),
    lat: (idx - 1) * 0.05,
    angularSpeed: BASE_ANGULAR_SPEED * spec.baseSpeed,
    lean: 0,
    lap: 1,
    totalProgress: spec.offset - 0.04 * (idx + 1),
    ridingFringe: false,
    diving: false,
    trail: [],
    aiPhase: idx * 2.1,
  }));
}

export function stepRivals(rivals, player, bubble, dt, rng) {
  const tensionFactor = 1 + Math.max(0, (START_TENSION - bubble.tension) / 150);

  for (const r of rivals) {
    r.prevAngle = r.angle;
    r.aiPhase += dt * 1.3;

    // Keep the pack contested: gentle rubber-banding toward player progress.
    const gap = player.totalProgress - r.totalProgress;
    const rubber = Math.max(-0.12, Math.min(0.18, gap * 0.14));

    const onFringe = isOnFringe(r.angle, r.lat, bubble);
    r.ridingFringe = onFringe;

    // Occasional tactical meridian wobble.
    const targetLat = Math.sin(r.aiPhase) * 0.11 + (rng ? (rng.next() - 0.5) * 0.02 : 0);
    r.lat += (targetLat - r.lat) * Math.min(1, dt * 3.0);
    r.diving = Math.abs(r.lat) > 0.14;
    r.lean = Math.sin(r.aiPhase) * 0.35;

    let speed = BASE_ANGULAR_SPEED * r.baseSpeed * tensionFactor * (1 + rubber);
    if (onFringe) speed *= 1.24;

    r.angularSpeed = speed;
    r.angle = wrapAngle(r.angle + speed * dt);
    r.totalProgress += speed * dt;

    const pt = trackPoint(r.angle, r.lat);
    r.trail.push({ x: pt.x, y: pt.y, life: 1.0, fringe: onFringe });
    if (r.trail.length > 18) r.trail.shift();
    for (const drop of r.trail) drop.life -= dt * 2.2;
    r.trail = r.trail.filter((d) => d.life > 0);
  }
}

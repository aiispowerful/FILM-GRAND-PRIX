// Equator circuit geometry, meridian shortcut arcs, rainbow fringe check, and wand finish arch.
import {
  BUBBLE_CX,
  BUBBLE_RX,
  BUBBLE_RY,
  EQUATOR_RY,
  WAND_ANGLE,
} from './config.js';

export const TAU = Math.PI * 2;

export function wrapAngle(a) {
  let x = a % TAU;
  if (x < 0) x += TAU;
  return x;
}

export function angleDiff(a, b) {
  let d = wrapAngle(a - b);
  if (d > Math.PI) d -= TAU;
  return d;
}

// Project (angle, latitude) onto the 2D squashed sphere.
// lat = 0 is the equator; lat > 0 curves over the upper hemisphere, lat < 0 over the lower.
export function trackPoint(angle, lat = 0, radialOffset = 0) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const latScale = Math.cos(lat * 0.88);
  const rx = (BUBBLE_RX + radialOffset) * latScale;
  const ry = (EQUATOR_RY + radialOffset * 0.34) * latScale;
  const x = BUBBLE_CX + cosA * rx;
  const y = 392 + sinA * ry - Math.sin(lat * 0.92) * (BUBBLE_RY * 0.72);
  return { x, y, depth: sinA * latScale };
}

export function trackTangent(angle, lat = 0) {
  const p0 = trackPoint(angle - 0.02, lat);
  const p1 = trackPoint(angle + 0.02, lat);
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

// Four meridian shortcut gates around the bubble that connect across high/low latitude.
export const MERIDIAN_ARCS = [
  { entry: 0.95, exit: 2.15, dir: 1 },
  { entry: 2.55, exit: 3.75, dir: -1 },
  { entry: 4.15, exit: 5.35, dir: 1 },
];

export function isOnFringe(angle, lat, bubble) {
  if (Math.abs(lat) > 0.16) return false;
  return Math.abs(angleDiff(angle, bubble.fringeAngle)) <= bubble.fringeSpan * 0.5;
}

export function isNearMeridianGate(angle) {
  for (const arc of MERIDIAN_ARCS) {
    if (Math.abs(angleDiff(angle, arc.entry)) < 0.45 || Math.abs(angleDiff(angle, arc.exit)) < 0.45) {
      return arc;
    }
  }
  return null;
}

export function crossWand(prevAngle, nextAngle) {
  const dPrev = angleDiff(prevAngle, WAND_ANGLE);
  const dNext = angleDiff(nextAngle, WAND_ANGLE);
  return dPrev < 0 && dNext >= 0 && Math.abs(dPrev) < 1.2 && Math.abs(dNext) < 1.2;
}

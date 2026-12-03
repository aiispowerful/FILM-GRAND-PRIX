// Rival AI: distinct racing lines, corner braking, aggression, and close-pack rubber-banding.
import { TOTAL_LAPS } from './config.js';
import { computeTension } from './physics.js';

export function updateRivals(state, dt, rng) {
  const { track, crafts, player } = state;
  const baseSpeed = 16.5 + (72 - state.dyn) * 0.18;

  for (const r of crafts) {
    if (r.isPlayer) continue;
    r.prevS = r.s;

    const segIdx = Math.floor(r.s) % track.totalSegs;
    const seg = track.segs[segIdx];

    // Gentle pack rubber-banding so rivals stay between z = 2.5 and 8+ and contest the race.
    const gap = player.totalS - r.totalS;
    const rubber = Math.max(-0.14, Math.min(0.22, gap * 0.025));

    // Preferred line + slight corner apex hugging.
    const targetX = r.prefLine * track.halfWidth - Math.sign(seg.curv) * 0.16 * r.aggression;
    r.x += (targetX - r.x) * Math.min(1, dt * 2.6);
    r.lean = (targetX - r.x) * 1.4;

    // Slow slightly in sharp corners.
    const cornerDrag = Math.max(0.76, 1 - Math.abs(seg.curv) * 0.11);
    const jitter = rng ? (rng.next() - 0.5) * 0.04 : 0;

    r.speed = baseSpeed * r.basePace * cornerDrag * (1 + rubber + jitter);
    r.ridingFringe = track.id === 'aether' && Math.abs(r.x) > track.halfWidth * 0.65;
    if (r.ridingFringe) r.speed *= 1.08;

    const stepS = r.speed * dt;
    r.s = (r.s + stepS) % track.totalSegs;
    r.totalS += stepS;

    if (r.prevS > track.totalSegs * 0.8 && r.s < track.totalSegs * 0.2 && r.totalS > 20) {
      r.lap = Math.min(TOTAL_LAPS + 1, r.lap + 1);
    }
  }
}

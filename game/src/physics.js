// Race physics: advances bubble film, player and rival locomotives, lap counting, wand exit, and pop detection.
import { TOTAL_LAPS } from './config.js';
import { advanceFilm, checkPop } from './bubble.js';
import { crossWand } from './track.js';
import { driveLocomotive } from './vehicle.js';
import { stepRivals } from './rivals.js';

export const EVENT_NONE = 0;
export const EVENT_LAP = 1 << 0;
export const EVENT_WIN = 1 << 1;
export const EVENT_POP = 1 << 2;
export const EVENT_MISS_WAND = 1 << 3;
export const EVENT_FRINGE = 1 << 4;

export function completeLap(racer) {
  if (crossWand(racer.prevAngle, racer.angle) && racer.totalProgress > 1.0) {
    racer.lap += 1;
    return true;
  }
  return false;
}

export function stepRace(state, controls, dt, rng) {
  let events = EVENT_NONE;
  const { bubble, player, rivals } = state;

  const wasFringe = player.ridingFringe;
  driveLocomotive(player, bubble, controls, dt);
  if (player.ridingFringe && !wasFringe) events |= EVENT_FRINGE;

  stepRivals(rivals, player, bubble, dt, rng);
  for (const r of rivals) completeLap(r);

  advanceFilm(bubble, dt, player.lat, player.angle, player.ridingFringe);

  // Check wand crossing: if on final lap and diver is too far off the equator, they miss the wand!
  if (crossWand(player.prevAngle, player.angle) && player.totalProgress > 1.0) {
    if (player.lap >= TOTAL_LAPS) {
      if (Math.abs(player.lat) <= 0.36) {
        player.lap = TOTAL_LAPS;
        state.finished = true;
        events |= EVENT_WIN;
        return events;
      }
      // Missed the wand arch while too high/low on a meridian!
      bubble.popped = true;
      bubble.popReason = 'Missed the wand arch and fell into open air!';
      events |= EVENT_MISS_WAND;
      return events;
    }
    player.lap += 1;
    events |= EVENT_LAP;
  }

  if (checkPop(bubble, player.lat)) {
    events |= EVENT_POP;
  }

  // Compute live race rank (1 to 4).
  let rank = 1;
  for (const r of rivals) {
    if (r.totalProgress > player.totalProgress) rank += 1;
  }
  state.rank = rank;
  state.elapsed += dt;

  return events;
}

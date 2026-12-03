// Pseudo-3D OutRun-style chase-cam projection.
import { A, CX, HORIZ, K } from './config.js';

export function projectCamera(x, z, yOffset = 0) {
  const safeZ = Math.max(0.18, z);
  const scale = K / safeZ;
  const sx = CX + x * scale;
  const sy = HORIZ + A / safeZ - yOffset * scale;
  return { sx, sy, scale, z: safeZ };
}

// Logical canvas dimensions, fixed simulation timestep, bubble geometry, and tuning constants.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const TOTAL_LAPS = 3;
export const BEST_KEY = 'meniscus-best-time-v1';

// Bubble sphere geometry centered slightly low to leave top HUD headroom off the sphere.
export const BUBBLE_CX = 640;
export const BUBBLE_CY = 392;
export const BUBBLE_RX = 348;
export const BUBBLE_RY = 262;
export const EQUATOR_TILT = 0.34; // Perspective compression of the equator loop.
export const EQUATOR_RY = BUBBLE_RX * EQUATOR_TILT;

// Wand finish arch angle (radians around the equator, 0 = right rim, PI/2 = front bottom).
export const WAND_ANGLE = 0.22;
export const START_ANGLE = WAND_ANGLE - 0.14;

// Surface tension & film thinning constants (in dynes).
export const START_TENSION = 72;
export const MIN_SAFE_TENSION = 22;
export const POP_TENSION = 14;
export const FILM_THIN_RATE = 0.58; // dynes per second base decay
export const MERIDIAN_THIN_PENALTY = 5.2; // extra dynes/sec while diving a meridian

// Vehicle & race tuning.
export const BASE_ANGULAR_SPEED = 0.56; // rad/s around equator
export const FRINGE_BOOST_MULT = 1.48;
export const BRAKE_MULT = 0.62;
export const MERIDIAN_CUT_SPEED = 1.25;
export const MAX_LATITUDE = 0.92;

export const PITCH_TEXT =
  'The bubble has one equator left. Ride the thinning film. Exit the wand before the dark patch eats the world.';

export const RIVAL_SPECS = [
  { id: 'ink', name: 'Ink-Blue Dart', body: '#2c6bff', trim: '#8ec5ff', sail: '#58b8ff', baseSpeed: 0.985, offset: -0.05 },
  { id: 'rose', name: 'Rose-Glass Wasp', body: '#ff3d8b', trim: '#ffc2dc', sail: '#ff7eb6', baseSpeed: 0.96, offset: 0.06 },
  { id: 'mint', name: 'Sea-Mint Needle', body: '#19d4a6', trim: '#a6ffe7', sail: '#56f5cc', baseSpeed: 0.935, offset: -0.11 },
];

export const PALETTE = {
  bgTop: '#060813',
  bgBottom: '#0e1326',
  cyan: '#3df2ff',
  magenta: '#ff4fd8',
  gold: '#ffd166',
  white: '#f4f8ff',
  thinSpot: '#090710',
  warn: '#ff4b5c',
  hudBg: 'rgba(9, 13, 28, 0.82)',
  hudBorder: 'rgba(130, 225, 255, 0.35)',
};

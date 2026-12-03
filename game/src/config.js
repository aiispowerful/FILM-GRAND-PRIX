// Core constants, pseudo-3D camera parameters, craft roster, and physics tuning.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const TOTAL_LAPS = 3;
export const BEST_KEY = 'film-gp-best-v1';

// Non-negotiable OutRun-style pseudo-3D projection constants.
export const K = 340;
export const A = 310;
export const HORIZ = 268;
export const CX = 640;
export const PLAYER_Z = 1.3;
export const DRAW_DIST = 95;
export const SEG_LEN = 1.0;

// Surface tension & film integrity tuning.
export const START_DYN = 72;
export const MIN_DYN = 18;
export const MAX_DYN = 82;
export const START_FILM = 100;

// 8 bead-locomotives with distinct silhouettes: stack, fin, wide.
export const CRAFT_ROSTER = [
  { id: 'you', name: 'YOU', num: 7, color: '#ff7a1a', trim: '#ffd6a8', silhouette: 'stack', isPlayer: true, basePace: 1.0, prefLine: 0.0, aggression: 0.6 },
  { id: 'vortex', name: 'VORTEX', num: 1, color: '#2b7bff', trim: '#a6d1ff', silhouette: 'fin', isPlayer: false, basePace: 1.015, prefLine: -0.35, aggression: 0.85 },
  { id: 'apex', name: 'APEX', num: 3, color: '#20c96b', trim: '#a8ffcf', silhouette: 'wide', isPlayer: false, basePace: 1.005, prefLine: 0.42, aggression: 0.72 },
  { id: 'zephyr', name: 'ZEPHYR', num: 5, color: '#9c4dff', trim: '#dec4ff', silhouette: 'fin', isPlayer: false, basePace: 0.995, prefLine: -0.15, aggression: 0.65 },
  { id: 'titan', name: 'TITAN', num: 9, color: '#f5c418', trim: '#fff1a8', silhouette: 'wide', isPlayer: false, basePace: 0.985, prefLine: 0.18, aggression: 0.9 },
  { id: 'spectre', name: 'SPECTRE', num: 4, color: '#384359', trim: '#a8b7d4', silhouette: 'stack', isPlayer: false, basePace: 0.975, prefLine: -0.48, aggression: 0.55 },
  { id: 'comet', name: 'COMET', num: 8, color: '#1fd6e8', trim: '#b8f8ff', silhouette: 'fin', isPlayer: false, basePace: 0.968, prefLine: 0.3, aggression: 0.6 },
  { id: 'blaze', name: 'BLAZE', num: 2, color: '#f03a47', trim: '#ffb8be', silhouette: 'wide', isPlayer: false, basePace: 0.958, prefLine: 0.05, aggression: 0.78 },
];

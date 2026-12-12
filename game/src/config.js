// Tidebound — shared constants, palette and tuning.
export const W = 1280;
export const H = 720;

export const COL = {
  abyss: '#04121f',
  deep: '#07273d',
  sea: '#0b3d5c',
  teal: '#12808a',
  foam: '#bfeef2',
  parchment: '#f3e5c3',
  parchmentDark: '#d9c08d',
  ink: '#1c2b3a',
  gold: '#f2c14e',
  goldDark: '#b9822e',
  coral: '#ff7a66',
  brine: '#7fe07a',
  violet: '#b388ff',
  rare: '#ffd75e',
  uncommon: '#6fd3e7',
  common: '#c9d6df',
  hp: '#ff5d6c',
  hpDark: '#7c2432',
  block: '#7fd4ff',
  energy: '#ffd75e',
};

export const TUNING = {
  playerMaxHp: 72,
  startGold: 99,
  energyPerTurn: 3,
  drawPerTurn: 5,
  handLimit: 10,
  floors: 13,
  columns: 4,
  potionSlots: 3,
  cardRewardChoices: 3,
  removeCardPrice: 75,
};

export const RARITY_COLOR = {
  common: COL.common,
  uncommon: COL.uncommon,
  rare: COL.rare,
  starter: '#9fb6c4',
};

export const KEYWORDS = {
  sink: 'Sink — removed from the fight after use.',
  foam: 'Foam — dissolves if still in hand at end of turn.',
  anchored: 'Anchored — always in your opening hand.',
  chant: 'Chant — a lasting effect for this fight.',
};

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
export function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

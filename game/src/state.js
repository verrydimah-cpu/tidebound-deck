// Central game state G plus run lifecycle helpers.
import { TUNING } from './config.js';
import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard } from './cards.js';
import { generateMap } from './mapgen.js';
import { RELICS } from './relics.js';

export const G = {
  screen: 'title',        // title | map | combat | reward | shop | rest | event | treasure | win | lose
  overlay: null,          // null | 'deck' | 'help' | 'upgrade' | 'remove'
  rng: makeRng(7),
  seed: 7,
  time: 0,
  mouse: { x: 0, y: 0, down: false },
  hits: [],
  hover: null,
  shake: 0,
  particles: [],
  floaters: [],
  banner: null,           // {text, sub, t}
  toast: null,            // {text, t}
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  selectedCard: null,     // hand index awaiting a target
  muted: false,
  startedAt: 0,
};

export function newRun(seed) {
  const rng = makeRng(seed);
  G.rng = rng;
  G.seed = seed;
  G.run = {
    hp: TUNING.playerMaxHp,
    maxHp: TUNING.playerMaxHp,
    gold: TUNING.startGold,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: [],
    map: generateMap(rng),
    currentNode: null,     // node id or null before first pick
    floor: 0,
    kills: 0,
    cardsPlayed: 0,
    goldEarned: 0,
    startedAt: performance.now(),
    bossDefeated: false,
  };
  G.combat = null;
  G.reward = null;
  G.selectedCard = null;
  return G.run;
}

export function hasRelic(id) {
  return !!(G.run && G.run.relics.includes(id));
}

export function relicFx(flag) {
  if (!G.run) return 0;
  let total = 0;
  for (const id of G.run.relics) {
    const fx = RELICS[id].fx;
    if (fx[flag]) total += fx[flag];
  }
  return total;
}

export function gainRelic(id) {
  if (!id || G.run.relics.includes(id)) return false;
  G.run.relics.push(id);
  const fx = RELICS[id].fx;
  if (fx.maxHp) {
    G.run.maxHp += fx.maxHp;
    healPlayer(fx.maxHp);
  }
  return true;
}

export function healPlayer(n) {
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + n);
}

export function gainGold(n) {
  G.run.gold += n;
  if (n > 0) G.run.goldEarned += n;
}

export function addPotion(id) {
  if (G.run.potions.length >= TUNING.potionSlots) return false;
  G.run.potions.push(id);
  return true;
}

export function reachableNodes() {
  const run = G.run;
  if (!run) return [];
  if (run.currentNode === null) return run.map.byFloor[0];
  const current = run.map.nodes.find((n) => n.id === run.currentNode);
  if (!current) return [];
  return current.next.map((id) => run.map.nodes.find((n) => n.id === id)).filter(Boolean);
}

export function showBanner(text, sub = '') {
  G.banner = { text, sub, t: 0 };
}

export function showToast(text) {
  G.toast = { text, t: 0 };
}

export function spawnParticles(x, y, n, color, speed = 130, life = 0.7, size = 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      t: 0, life: life * (0.6 + Math.random() * 0.8), color,
      size: size * (0.5 + Math.random()),
    });
  }
}

export function spawnFloater(x, y, text, color = '#ffffff', big = false) {
  G.floaters.push({ x, y, text, color, t: 0, big, vy: -46 });
}

export function updateFx(dt) {
  G.shake = Math.max(0, G.shake - dt * 26);
  for (const p of G.particles) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy -= 55 * dt; p.vx *= (1 - dt * 1.6);
  }
  G.particles = G.particles.filter((p) => p.t < p.life);
  for (const f of G.floaters) { f.t += dt; f.y += f.vy * dt; f.vy *= (1 - dt * 2); }
  G.floaters = G.floaters.filter((f) => f.t < 1.25);
  if (G.banner) { G.banner.t += dt; if (G.banner.t > 2.4) G.banner = null; }
  if (G.toast) { G.toast.t += dt; if (G.toast.t > 2.6) G.toast = null; }
}

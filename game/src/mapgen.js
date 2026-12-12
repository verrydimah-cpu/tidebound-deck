// Branching descent map: floors bottom→top, boss on the final floor.
import { TUNING } from './config.js';

export const NODE_INFO = {
  battle:   { label: 'Battle', icon: 'swords', color: '#ff8a75' },
  elite:    { label: 'Elite', icon: 'horns', color: '#ff5d6c' },
  rest:     { label: 'Rest', icon: 'moon', color: '#7fd4ff' },
  shop:     { label: 'Shop', icon: 'coin', color: '#f2c14e' },
  event:    { label: 'Mystery', icon: 'question', color: '#b388ff' },
  treasure: { label: 'Treasure', icon: 'chest', color: '#ffd75e' },
  boss:     { label: 'Boss', icon: 'crown', color: '#ff3860' },
};

export function generateMap(rng) {
  const floors = TUNING.floors;
  const cols = TUNING.columns;
  const nodes = [];
  const byFloor = [];

  for (let f = 0; f < floors; f++) {
    const row = [];
    if (f === floors - 1) {
      row.push(makeNode(f, 1.5, 'boss'));
    } else {
      // 2–4 nodes per floor, always including a spread of columns.
      const count = f === 0 ? rng.int(2, 3) : rng.weighted([[2, 2], [3, 5], [4, 3]]);
      const chosen = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
      for (const c of chosen) row.push(makeNode(f, c, pickType(rng, f, floors)));
    }
    byFloor.push(row);
    nodes.push(...row);
  }

  // Guarantee a rest before the boss and a treasure mid-descent.
  const preBoss = byFloor[floors - 2];
  preBoss[rng.int(0, preBoss.length - 1)].type = 'rest';
  const mid = byFloor[Math.floor(floors / 2)];
  mid[rng.int(0, mid.length - 1)].type = 'treasure';

  // Edges: each node links upward to nearby columns; repair orphans.
  for (let f = 0; f < floors - 1; f++) {
    for (const node of byFloor[f]) {
      const targets = byFloor[f + 1].filter((t) => Math.abs(t.col - node.col) <= 1.5);
      const pool = targets.length ? targets : byFloor[f + 1];
      const shuffled = rng.shuffle(pool);
      const linkCount = Math.min(pool.length, rng.weighted([[1, 4], [2, 5], [3, 1]]));
      node.next = shuffled.slice(0, linkCount).map((t) => t.id);
    }
    for (const target of byFloor[f + 1]) {
      const hasParent = byFloor[f].some((n) => n.next.includes(target.id));
      if (!hasParent) {
        const nearest = byFloor[f].slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }

  // Layout jitter (deterministic from rng) for an organic chart feel.
  for (const node of nodes) {
    node.jx = rng.range(-16, 16);
    node.jy = rng.range(-7, 7);
  }
  return { nodes, byFloor, floors };
}

let nodeId = 0;
function makeNode(floor, col, type) {
  return { id: nodeId++, floor, col, type, next: [], visited: false, jx: 0, jy: 0 };
}

function pickType(rng, floor, floors) {
  if (floor === 0) return 'battle';
  const options = [
    ['battle', 46],
    ['event', 16],
    ['rest', floor > 2 ? 12 : 4],
    ['shop', 10],
    ['elite', floor >= 3 ? 11 : 0],
    ['treasure', floor >= 4 ? 5 : 0],
  ].filter(([, w]) => w > 0);
  return rng.weighted(options);
}

export function nodePos(node, floors) {
  const left = 300, right = 980, top = 162, bottom = 656;
  const x = left + (node.col / (TUNING.columns - 1)) * (right - left) + node.jx;
  const y = bottom - (node.floor / (floors - 1)) * (bottom - top) + node.jy;
  return { x, y };
}

// Enemy catalogue. Intents cycle through `moves` with light randomisation.
// move: {k:'attack',dmg,hits} {k:'defend',block} {k:'buff',str} {k:'debuff',weak|vuln}
//       {k:'brine',n} (player takes brine ticks) {k:'summon'} boss only.
export const ENEMIES = {
  jelly:   { name: 'Ink Jelly', kind: 'jelly', hp: [28, 34], hue: 275, scale: 1.0,
    moves: [{ k: 'attack', dmg: 7 }, { k: 'debuff', weak: 1 }, { k: 'attack', dmg: 4, hits: 2 }] },
  angler:  { name: 'Lantern Angler', kind: 'angler', hp: [34, 42], hue: 45, scale: 1.05,
    moves: [{ k: 'attack', dmg: 9 }, { k: 'buff', str: 2 }, { k: 'attack', dmg: 12 }] },
  crab:    { name: 'Crab Knight', kind: 'crab', hp: [42, 50], hue: 15, scale: 1.1,
    moves: [{ k: 'defend', block: 10 }, { k: 'attack', dmg: 8 }, { k: 'attack', dmg: 6, hits: 2 }] },
  eel:     { name: 'Ink Eel', kind: 'eel', hp: [30, 38], hue: 160, scale: 1.0,
    moves: [{ k: 'attack', dmg: 5, hits: 2 }, { k: 'attack', dmg: 10 }, { k: 'debuff', vuln: 1 }] },
  golem:   { name: 'Barnacle Golem', kind: 'golem', hp: [56, 68], hue: 100, scale: 1.25,
    moves: [{ k: 'attack', dmg: 14 }, { k: 'defend', block: 14 }, { k: 'attack', dmg: 9, hits: 2 }] },
  moth:    { name: 'Moth Librarian', kind: 'moth', hp: [32, 40], hue: 320, scale: 1.0,
    moves: [{ k: 'debuff', weak: 1 }, { k: 'attack', dmg: 8 }, { k: 'buff', str: 2 }, { k: 'attack', dmg: 6, hits: 2 }] },
  scribe:  { name: 'Drowned Scribe', kind: 'scribe', hp: [36, 44], hue: 210, scale: 1.05,
    moves: [{ k: 'attack', dmg: 8 }, { k: 'brine', n: 2 }, { k: 'attack', dmg: 11 }] },
  clam:    { name: 'Pearl Clam', kind: 'clam', hp: [40, 48], hue: 340, scale: 1.1,
    moves: [{ k: 'defend', block: 12 }, { k: 'attack', dmg: 13 }, { k: 'defend', block: 8 }] },
  serpent: { name: 'Kelp Serpent', kind: 'serpent', hp: [44, 54], hue: 130, scale: 1.15,
    moves: [{ k: 'attack', dmg: 7, hits: 2 }, { k: 'debuff', vuln: 2 }, { k: 'attack', dmg: 15 }] },
  wraith:  { name: 'Shelf Wraith', kind: 'wraith', hp: [38, 46], hue: 255, scale: 1.05,
    moves: [{ k: 'attack', dmg: 10 }, { k: 'debuff', weak: 1 }, { k: 'attack', dmg: 5, hits: 3 }] },
  // Elites
  captain: { name: 'Captain of the Stacks', kind: 'crab', hp: [96, 104], hue: 5, scale: 1.45, elite: true,
    moves: [{ k: 'defend', block: 16 }, { k: 'attack', dmg: 12, hits: 2 }, { k: 'buff', str: 2 }, { k: 'attack', dmg: 20 }] },
  indexer: { name: 'The Indexer', kind: 'moth', hp: [88, 96], hue: 290, scale: 1.4, elite: true,
    moves: [{ k: 'debuff', vuln: 2 }, { k: 'attack', dmg: 9, hits: 3 }, { k: 'buff', str: 3 }, { k: 'attack', dmg: 18 }] },
  // Boss — three phases keyed to HP fraction.
  leviathan: { name: 'The Leviathan Librarian', kind: 'leviathan', hp: [210, 210], hue: 225, scale: 1.9, boss: true,
    moves: [{ k: 'attack', dmg: 13, hits: 2 }, { k: 'debuff', weak: 1 }, { k: 'defend', block: 20 }, { k: 'attack', dmg: 24 }],
    phase2: [{ k: 'attack', dmg: 9, hits: 3 }, { k: 'buff', str: 2 }, { k: 'attack', dmg: 28 }, { k: 'brine', n: 3 }],
    phase3: [{ k: 'attack', dmg: 12, hits: 3 }, { k: 'attack', dmg: 34 }, { k: 'buff', str: 3 }, { k: 'debuff', vuln: 2 }] },
};

const EARLY = ['jelly', 'angler', 'eel', 'moth'];
const MID = ['crab', 'scribe', 'clam', 'wraith', 'jelly', 'angler'];
const LATE = ['golem', 'serpent', 'wraith', 'clam', 'crab', 'scribe'];

export function encounterFor(rng, floor, nodeType) {
  if (nodeType === 'boss') return ['leviathan'];
  if (nodeType === 'elite') return [rng.pick(['captain', 'indexer'])];
  const pool = floor <= 3 ? EARLY : floor <= 8 ? MID : LATE;
  const count = floor <= 1 ? 1 : rng.weighted([[1, 3], [2, 5], [3, 2]]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  // Avoid triple golems: cap total bulk.
  const bulk = group.filter((id) => id === 'golem').length;
  if (bulk > 1) group[group.lastIndexOf('golem')] = 'jelly';
  return group;
}

export function makeEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const hpScale = 1 + Math.max(0, floor - 4) * 0.04;
  const maxHp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : hpScale));
  return {
    id, def, name: def.name, kind: def.kind, hue: def.hue, scale: def.scale,
    maxHp, hp: maxHp, block: 0, strength: 0,
    vuln: 0, weak: 0, brine: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, phase: 1, flash: 0, bobSeed: rng.range(0, Math.PI * 2),
    x: 0, y: 0, dead: false, deathT: 0,
  };
}

export function rollIntent(rng, enemy) {
  const def = enemy.def;
  let moves = def.moves;
  if (def.boss) {
    const frac = enemy.hp / enemy.maxHp;
    enemy.phase = frac <= 0.34 ? 3 : frac <= 0.67 ? 2 : 1;
    moves = enemy.phase === 3 ? def.phase3 : enemy.phase === 2 ? def.phase2 : def.moves;
  }
  enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
  // Occasionally skip a defensive move so fights keep pressure on.
  if (moves[enemy.moveIndex].k === 'defend' && rng.chance(0.3)) {
    enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
  }
  enemy.intent = moves[enemy.moveIndex];
  return enemy.intent;
}

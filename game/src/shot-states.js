// Deterministic screenshot states: rich, real mid-game situations from a seed.
import { G, newRun, gainRelic, addPotion } from './state.js';
import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { makeEnemy, rollIntent } from './enemies.js';
import { layoutEnemies } from './combat.js';

function richRun(seed) {
  newRun(seed);
  const run = G.run;
  // A developed deck: starters partly upgraded plus build pieces.
  run.deck = [
    makeCard('ink-slash', true), makeCard('ink-slash'), makeCard('tide-guard', true),
    makeCard('tide-guard'), makeCard('brine-dart', true), makeCard('deep-breath'),
    makeCard('whirlpool'), makeCard('undertow', true), makeCard('moon-tide'),
    makeCard('brine-bloom'), makeCard('coral-ward'), makeCard('surge'),
    makeCard('harpoon', true), makeCard('archivist-eye'), makeCard('barnacle-armor'),
    makeCard('tide-of-teeth'),
  ];
  run.hp = 54;
  run.maxHp = 84;
  run.gold = 187;
  run.floor = 7;
  run.kills = 11;
  run.cardsPlayed = 63;
  run.goldEarned = 412;
  gainRelic('tide-pearl');
  gainRelic('lantern-heart');
  gainRelic('coral-crown');
  gainRelic('brine-vial');
  gainRelic('gilded-bookmark');
  addPotion('healing-draught');
  addPotion('brine-bomb');
  return run;
}

function stageMapProgress(run) {
  // Walk a plausible path through the first six floors.
  let node = run.map.byFloor[0][0];
  for (let f = 0; f < 6 && node; f++) {
    node.visited = true;
    run.currentNode = node.id;
    run.floor = node.floor + 1;
    const nextId = node.next[0];
    node = run.map.nodes.find((n) => n.id === nextId);
  }
  run.floor = 7;
}

export function stageShot(shot, seed) {
  G.seed = seed;
  if (shot === 'cover') {
    G.screen = 'title';
    G.run = null;
    return;
  }
  const run = richRun(seed);
  if (shot === 'map') {
    stageMapProgress(run);
    G.screen = 'map';
    return;
  }
  if (shot === 'combat') {
    stageMapProgress(run);
    startCombat('battle');
    const c = G.combat;
    // Curated trio for a readable, dramatic fight.
    c.enemies = ['crab', 'moth', 'jelly'].map((id) => makeEnemy(G.rng, id, 7));
    layoutEnemies(c.enemies);
    for (const e of c.enemies) rollIntent(G.rng, e);
    c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
    c.enemies[0].block = 10;
    c.enemies[0].vuln = 2;
    c.enemies[0].intent = { k: 'attack', dmg: 8 };
    c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.8);
    c.enemies[1].brine = 4;
    c.enemies[1].intent = { k: 'debuff', weak: 1 };
    c.enemies[2].hp = Math.round(c.enemies[2].maxHp * 0.45);
    c.enemies[2].brine = 6;
    c.enemies[2].weak = 1;
    c.enemies[2].intent = { k: 'attack', dmg: 4, hits: 2 };
    // Mid-fight player state + a strong hand.
    c.turn = 3;
    c.energy = 4;
    c.block = 13;
    c.strength = 2;
    c.powers = [{ name: 'Moon Tide', fx: { energy: 1 } }, { name: 'Barnacle Armor', fx: { block: 4 } }];
    c.hand = [
      makeCard('whirlpool'), makeCard('undertow', true), makeCard('coral-ward'),
      makeCard('brine-dart', true), makeCard('tide-of-teeth'), makeCard('surge'),
    ];
    c.drawPile = run.deck.slice(0, 7).map((card) => ({ ...card }));
    c.discardPile = run.deck.slice(7, 11).map((card) => ({ ...card }));
    c.exhaustPile = [makeCard('pearl-heart')];
    G.mouse.x = 640;
    G.mouse.y = 300;
    G.screen = 'combat';
    return;
  }
  if (shot === 'reward') {
    stageMapProgress(run);
    G.reward = {
      gold: 58,
      cardChoices: ['abyssal-maw', 'pressure-wave', 'drowned-choir'],
      potion: 'fury-ink',
      relic: 'abyssal-lens',
      pickedCard: false,
      tookPotion: false,
      tookRelic: false,
      from: 'elite',
    };
    G.screen = 'reward';
    return;
  }
  G.screen = 'title';
}

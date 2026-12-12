// Card catalogue for Tidebound. Effects are data; combat.js interprets them.
// fx fields: dmg, hits, aoe, block, draw, energy, heal, brine, vuln, weak,
// strength, selfVuln, bonusVsVuln, xDmg (damage per energy spent),
// power: {energy, strength, block, brineAll, draw, thorns} applied each turn.
export const CARDS = {
  'ink-slash':     { name: 'Ink Slash', type: 'attack', rarity: 'starter', cost: 1, art: 'slash', hue: 205,
    text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  'tide-guard':    { name: 'Tide Guard', type: 'skill', rarity: 'starter', cost: 1, art: 'wave', hue: 190,
    text: 'Gain 5 Block.', fx: { block: 5 }, up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  'brine-dart':    { name: 'Brine Dart', type: 'attack', rarity: 'common', cost: 1, art: 'dart', hue: 130,
    text: 'Deal 4 damage. Apply 3 Brine.', fx: { dmg: 4, brine: 3 },
    up: { text: 'Deal 6 damage. Apply 4 Brine.', fx: { dmg: 6, brine: 4 } } },
  'rip-current':   { name: 'Rip Current', type: 'attack', rarity: 'common', cost: 0, art: 'wave', hue: 175,
    text: 'Deal 3 damage.', fx: { dmg: 3 }, up: { text: 'Deal 5 damage.', fx: { dmg: 5 } } },
  'shell-wall':    { name: 'Shell Wall', type: 'skill', rarity: 'common', cost: 1, art: 'shell', hue: 35,
    text: 'Gain 8 Block.', fx: { block: 8 }, up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  'deep-breath':   { name: 'Deep Breath', type: 'skill', rarity: 'common', cost: 1, art: 'bubbles', hue: 195,
    text: 'Draw 2 cards.', fx: { draw: 2 }, up: { cost: 0, text: 'Draw 2 cards.', fx: { draw: 2 } } },
  'double-eddy':   { name: 'Double Eddy', type: 'attack', rarity: 'common', cost: 1, art: 'swirl', hue: 210,
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } } },
  'current-step':  { name: 'Current Step', type: 'skill', rarity: 'common', cost: 0, art: 'wave', hue: 160,
    text: 'Gain 4 Block. Draw 1 card.', fx: { block: 4, draw: 1 },
    up: { text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 } } },
  'glass-eel':     { name: 'Glass Eel', type: 'attack', rarity: 'common', cost: 1, art: 'eel', hue: 150,
    text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 },
    up: { text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 } } },
  'foam-veil':     { name: 'Foam Veil', type: 'skill', rarity: 'common', cost: 1, art: 'foam', hue: 185, foam: true,
    text: 'Foam. Gain 6 Block. ALL enemies gain 1 Weak.', fx: { block: 6, weakAll: 1 },
    up: { text: 'Foam. Gain 9 Block. ALL enemies gain 1 Weak.', fx: { block: 9, weakAll: 1 } } },
  'undertow':      { name: 'Undertow', type: 'attack', rarity: 'uncommon', cost: 2, art: 'swirl', hue: 230,
    text: 'Deal 11 damage. Apply 2 Vulnerable.', fx: { dmg: 11, vuln: 2 },
    up: { text: 'Deal 14 damage. Apply 3 Vulnerable.', fx: { dmg: 14, vuln: 3 } } },
  'salt-lash':     { name: 'Salt Lash', type: 'attack', rarity: 'uncommon', cost: 1, art: 'lash', hue: 45,
    text: 'Deal 7 damage, +3 for each Vulnerable on the target.', fx: { dmg: 7, bonusVsVuln: 3 },
    up: { text: 'Deal 9 damage, +4 for each Vulnerable on the target.', fx: { dmg: 9, bonusVsVuln: 4 } } },
  'whirlpool':     { name: 'Whirlpool', type: 'attack', rarity: 'uncommon', cost: 2, art: 'swirl', hue: 200,
    text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, aoe: true },
    up: { text: 'Deal 11 damage to ALL enemies.', fx: { dmg: 11, aoe: true } } },
  'brine-bloom':   { name: 'Brine Bloom', type: 'skill', rarity: 'uncommon', cost: 1, art: 'bloom', hue: 120,
    text: 'Apply 5 Brine to ALL enemies.', fx: { brineAll: 5 },
    up: { text: 'Apply 7 Brine to ALL enemies.', fx: { brineAll: 7 } } },
  'coral-ward':    { name: 'Coral Ward', type: 'skill', rarity: 'uncommon', cost: 2, art: 'coral', hue: 350,
    text: 'Gain 14 Block.', fx: { block: 14 }, up: { text: 'Gain 18 Block.', fx: { block: 18 } } },
  'surge':         { name: 'Surge', type: 'skill', rarity: 'uncommon', cost: 0, art: 'bolt', hue: 50, sink: true,
    text: 'Sink. Gain 1 Energy. Draw 1 card.', fx: { energy: 1, draw: 1 },
    up: { text: 'Sink. Gain 1 Energy. Draw 2 cards.', fx: { energy: 1, draw: 2 } } },
  'harpoon':       { name: 'Archive Harpoon', type: 'attack', rarity: 'uncommon', cost: 2, art: 'harpoon', hue: 20,
    text: 'Deal 16 damage.', fx: { dmg: 16 }, up: { text: 'Deal 20 damage.', fx: { dmg: 20 } } },
  'pearl-heart':   { name: 'Pearl Heart', type: 'skill', rarity: 'uncommon', cost: 1, art: 'pearl', hue: 320, sink: true,
    text: 'Sink. Heal 4 HP.', fx: { heal: 4 }, up: { text: 'Sink. Heal 7 HP.', fx: { heal: 7 } } },
  'archivist-eye': { name: "Archivist's Eye", type: 'skill', rarity: 'uncommon', cost: 1, art: 'eye', hue: 265, anchored: true,
    text: 'Anchored. Draw 3 cards.', fx: { draw: 3 },
    up: { cost: 0, text: 'Anchored. Draw 3 cards.', fx: { draw: 3 } } },
  'riptide-dance': { name: 'Riptide Dance', type: 'attack', rarity: 'uncommon', cost: 1, art: 'lash', hue: 170,
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 },
    up: { text: 'Deal 4 damage 3 times.', fx: { dmg: 4, hits: 3 } } },
  'moon-tide':     { name: 'Moon Tide', type: 'power', rarity: 'rare', cost: 2, art: 'moon', hue: 250,
    text: 'Chant. At the start of your turn, gain 1 Energy.', fx: { power: { energy: 1 } },
    up: { cost: 1, text: 'Chant. At the start of your turn, gain 1 Energy.', fx: { power: { energy: 1 } } } },
  'leviathan-might': { name: 'Leviathan Might', type: 'power', rarity: 'rare', cost: 2, art: 'maw', hue: 280,
    text: 'Chant. At the start of your turn, gain 1 Strength.', fx: { power: { strength: 1 } },
    up: { text: 'Chant. At the start of your turn, gain 2 Strength.', fx: { power: { strength: 2 } } } },
  'barnacle-armor': { name: 'Barnacle Armor', type: 'power', rarity: 'uncommon', cost: 1, art: 'shell', hue: 90,
    text: 'Chant. At the start of your turn, gain 4 Block.', fx: { power: { block: 4 } },
    up: { text: 'Chant. At the start of your turn, gain 6 Block.', fx: { power: { block: 6 } } } },
  'brine-ink':     { name: 'Brine Ink', type: 'power', rarity: 'uncommon', cost: 1, art: 'bloom', hue: 140,
    text: 'Chant. At the start of your turn, apply 2 Brine to ALL enemies.', fx: { power: { brineAll: 2 } },
    up: { text: 'Chant. At the start of your turn, apply 3 Brine to ALL enemies.', fx: { power: { brineAll: 3 } } } },
  'abyssal-maw':   { name: 'Abyssal Maw', type: 'attack', rarity: 'rare', cost: 3, art: 'maw', hue: 300,
    text: 'Deal 24 damage. Heal 6 HP.', fx: { dmg: 24, heal: 6 },
    up: { text: 'Deal 30 damage. Heal 9 HP.', fx: { dmg: 30, heal: 9 } } },
  'tide-of-teeth': { name: 'Tide of Teeth', type: 'attack', rarity: 'rare', cost: 'X', art: 'teeth', hue: 10,
    text: 'Spend all Energy. Deal 5 damage per Energy spent.', fx: { xDmg: 5 },
    up: { text: 'Spend all Energy. Deal 7 damage per Energy spent.', fx: { xDmg: 7 } } },
  'pressure-wave': { name: 'Pressure Wave', type: 'attack', rarity: 'rare', cost: 2, art: 'wave', hue: 215,
    text: 'Deal 10 damage and apply 1 Vulnerable to ALL enemies.', fx: { dmg: 10, aoe: true, vulnAll: 1 },
    up: { text: 'Deal 13 damage and apply 2 Vulnerable to ALL enemies.', fx: { dmg: 13, aoe: true, vulnAll: 2 } } },
  'drowned-choir': { name: 'Drowned Choir', type: 'skill', rarity: 'rare', cost: 2, art: 'choir', hue: 275,
    text: 'Draw 3 cards. Gain 1 Energy.', fx: { draw: 3, energy: 1 },
    up: { cost: 1, text: 'Draw 3 cards. Gain 1 Energy.', fx: { draw: 3, energy: 1 } } },
};

export const STARTER_DECK = [
  'ink-slash', 'ink-slash', 'ink-slash', 'ink-slash',
  'tide-guard', 'tide-guard', 'tide-guard', 'tide-guard',
  'brine-dart', 'deep-breath',
];

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.upgraded || !base.up) return base;
  return Object.assign({}, base, base.up, { name: base.name + '+' });
}

export function needsTarget(card) {
  const fx = cardDef(card).fx;
  return !!(fx.dmg || fx.xDmg || fx.brine || fx.vuln) && !fx.aoe;
}

export function rewardPool(rng, count, rarityBoost = 0) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const [id, def] of Object.entries(CARDS)) {
    if (byRarity[def.rarity]) byRarity[def.rarity].push(id);
  }
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const roll = rng.next() + rarityBoost;
    const rarity = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const id = rng.pick(byRarity[rarity]);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

export function cardPrice(id) {
  const r = CARDS[id].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 75 : 45;
}

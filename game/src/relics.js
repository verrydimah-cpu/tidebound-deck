// Relics and potions. Relic fx flags are read by combat/state hooks.
export const RELICS = {
  'tide-pearl':    { name: 'Tide Pearl', art: 'pearl', hue: 320, text: 'At the start of each fight, gain 8 Block.', fx: { startBlock: 8 } },
  'lantern-heart': { name: 'Lantern Heart', art: 'lantern', hue: 45, text: 'Gain 1 extra Energy on your first turn of each fight.', fx: { firstEnergy: 1 } },
  'inkwell':       { name: 'Bottomless Inkwell', art: 'ink', hue: 230, text: 'Draw 2 extra cards on your first turn of each fight.', fx: { firstDraw: 2 } },
  'coral-crown':   { name: 'Coral Crown', art: 'coral', hue: 350, text: 'Start each fight with 1 Strength.', fx: { startStrength: 1 } },
  'brine-vial':    { name: 'Brine Vial', art: 'vial', hue: 130, text: 'Your Brine effects apply 1 extra Brine.', fx: { brineBonus: 1 } },
  'gilded-bookmark': { name: 'Gilded Bookmark', art: 'bookmark', hue: 50, text: 'Gain 25% more gold from fights.', fx: { goldBonus: 0.25 } },
  'drowned-bell':  { name: 'Drowned Bell', art: 'bell', hue: 200, text: 'Heal 6 HP after each fight.', fx: { healAfter: 6 } },
  'barnacle-mail': { name: 'Barnacle Mail', art: 'shell', hue: 90, text: 'Attackers take 3 damage when they hit you.', fx: { thorns: 3 } },
  'abyssal-lens':  { name: 'Abyssal Lens', art: 'eye', hue: 265, text: 'Card rewards offer 1 extra choice.', fx: { extraChoice: 1 } },
  'sailors-knot':  { name: "Sailor's Knot", art: 'knot', hue: 25, text: 'Raise Max HP by 12 and heal 12.', fx: { maxHp: 12 } },
  'moon-compass':  { name: 'Moon Compass', art: 'moon', hue: 250, text: 'Shop prices are 20% lower.', fx: { shopDiscount: 0.2 } },
  'leviathan-tooth': { name: 'Leviathan Tooth', art: 'teeth', hue: 10, text: 'Your attacks deal 2 extra damage.', fx: { attackBonus: 2 } },
};

export const POTIONS = {
  'healing-draught': { name: 'Healing Draught', hue: 350, text: 'Heal 14 HP.', fx: { heal: 14 } },
  'surge-elixir':    { name: 'Surge Elixir', hue: 50, text: 'Gain 2 Energy.', fx: { energy: 2 } },
  'shell-tonic':     { name: 'Shell Tonic', hue: 190, text: 'Gain 14 Block.', fx: { block: 14 } },
  'fury-ink':        { name: 'Fury Ink', hue: 280, text: 'Gain 2 Strength.', fx: { strength: 2 } },
  'brine-bomb':      { name: 'Brine Bomb', hue: 130, text: 'Apply 8 Brine to ALL enemies.', fx: { brineAll: 8 } },
};

export function randomRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

export function randomPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}

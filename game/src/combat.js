// Turn-based combat engine. Pure logic + fx spawns; rendering lives elsewhere.
import { TUNING } from './config.js';
import { cardDef, needsTarget } from './cards.js';
import { encounterFor, makeEnemy, rollIntent } from './enemies.js';
import { POTIONS, randomPotion, randomRelic } from './relics.js';
import { rewardPool } from './cards.js';
import { G, relicFx, healPlayer, gainGold, addPotion, spawnParticles, spawnFloater, showBanner } from './state.js';
import { sfx } from './audio.js';

export const PLAYER_POS = { x: 250, y: 356 };

export function startCombat(nodeType) {
  const run = G.run;
  const rng = G.rng;
  const ids = encounterFor(rng, run.floor, nodeType);
  const enemies = ids.map((id) => makeEnemy(rng, id, run.floor));
  layoutEnemies(enemies);
  for (const e of enemies) rollIntent(rng, e);

  const drawPile = rng.shuffle(run.deck.map((c) => ({ ...c })));
  // Anchored cards start in hand.
  const anchored = drawPile.filter((c) => cardDef(c).anchored);
  const rest = drawPile.filter((c) => !cardDef(c).anchored);

  G.combat = {
    nodeType,
    enemies,
    drawPile: rest,
    hand: anchored,
    discardPile: [],
    exhaustPile: [],
    energy: TUNING.energyPerTurn + relicFx('firstEnergy'),
    maxEnergy: TUNING.energyPerTurn,
    block: relicFx('startBlock'),
    strength: relicFx('startStrength'),
    vuln: 0, weak: 0, brine: 0,
    powers: [],            // [{name, fx}]
    turn: 1,
    phase: 'player',       // player | enemy | won | lost
    animQueue: [],
    busy: 0,
    log: [],
  };
  drawCards(TUNING.drawPerTurn + relicFx('firstDraw') - anchored.length);
  G.screen = 'combat';
  G.selectedCard = null;
  const boss = enemies.find((e) => e.def.boss);
  const elite = enemies.find((e) => e.def.elite);
  if (boss) showBanner(boss.name, 'Keeper of the last page');
  else if (elite) showBanner(elite.name, 'An elite guardian bars the stacks');
  return G.combat;
}

export function layoutEnemies(enemies) {
  const n = enemies.length;
  enemies.forEach((e, i) => {
    if (e.def.boss) { e.x = 880; e.y = 330; return; }
    const spread = n === 1 ? [880] : n === 2 ? [760, 1010] : [660, 880, 1100];
    e.x = spread[i];
    e.y = 342 + (i % 2 === 0 ? -10 : 12);
  });
}

export function livingEnemies() {
  return G.combat ? G.combat.enemies.filter((e) => e.hp > 0) : [];
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= TUNING.handLimit) break;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) break;
      c.drawPile = G.rng.shuffle(c.discardPile);
      c.discardPile = [];
      spawnFloater(120, 560, 'Reshuffled', '#bfeef2');
    }
    const card = c.drawPile.pop();
    card.drawT = 0;
    c.hand.push(card);
  }
  sfx.draw();
}

function damageEnemy(enemy, amount, opts = {}) {
  if (enemy.hp <= 0) return;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  spawnFloater(enemy.x + (Math.random() * 40 - 20), enemy.y - 110, String(dealt > 0 ? dealt : 'Blocked'),
    dealt >= 18 ? '#ffd75e' : dealt > 0 ? '#ffffff' : '#7fd4ff', dealt >= 18);
  spawnParticles(enemy.x, enemy.y - 40, dealt > 0 ? 16 : 8, dealt > 0 ? '#ff9d8a' : '#7fd4ff', 170, 0.6, 3.4);
  if (dealt >= 14) { G.shake = Math.min(9, 3 + dealt / 4); sfx.bigHit(); } else sfx.hit();
  if (enemy.hp <= 0) killEnemy(enemy);
  return dealt;
}

function killEnemy(enemy) {
  enemy.hp = 0;
  enemy.dead = true;
  enemy.deathT = 0;
  G.run.kills++;
  spawnParticles(enemy.x, enemy.y - 40, 42, `hsl(${enemy.hue},80%,70%)`, 230, 1.0, 4);
  spawnFloater(enemy.x, enemy.y - 150, 'DISSOLVED', '#bfeef2', true);
  sfx.death();
}

function damagePlayer(amount, source) {
  const c = G.combat;
  let dmg = amount;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  if (dealt > 0) {
    G.run.hp -= dealt;
    G.shake = Math.min(10, 3 + dealt / 3);
    sfx.hurt();
    spawnParticles(PLAYER_POS.x, PLAYER_POS.y - 60, 18, '#ff7a66', 180, 0.6, 3.4);
  } else {
    sfx.block();
  }
  spawnFloater(PLAYER_POS.x + 30, PLAYER_POS.y - 170, dealt > 0 ? `-${dealt}` : 'Blocked',
    dealt > 0 ? '#ff5d6c' : '#7fd4ff', dealt >= 15);
  const thorns = relicFx('thorns') + c.powers.reduce((s, p) => s + (p.fx.thorns || 0), 0);
  if (source && thorns > 0 && source.hp > 0) damageEnemy(source, thorns);
  if (G.run.hp <= 0) {
    G.run.hp = 0;
    c.phase = 'lost';
    setTimeout(() => { G.screen = 'lose'; sfx.lose(); }, 900);
  }
  return dealt;
}

export function canPlay(card) {
  const c = G.combat;
  if (!c || c.phase !== 'player') return false;
  const def = cardDef(card);
  if (def.cost === 'X') return c.energy > 0;
  return c.energy >= def.cost;
}

export function playCard(handIndex, target) {
  const c = G.combat;
  const card = c.hand[handIndex];
  if (!card || !canPlay(card)) return false;
  const def = cardDef(card);
  const fx = def.fx;
  const living = livingEnemies();
  if (needsTarget(card) && !target) {
    if (living.length === 1) target = living[0];
    else return false;
  }

  let spent = 0;
  if (def.cost === 'X') { spent = c.energy; c.energy = 0; }
  else { spent = def.cost; c.energy -= def.cost; }

  c.hand.splice(handIndex, 1);
  G.selectedCard = null;
  G.run.cardsPlayed++;
  sfx.card();
  spawnParticles(640, 500, 10, `hsl(${def.hue},85%,72%)`, 120, 0.5, 3);

  const brineBonus = relicFx('brineBonus');
  const applyBrine = (e, n) => { e.brine += n + brineBonus; spawnFloater(e.x, e.y - 140, `Brine +${n + brineBonus}`, '#7fe07a'); };

  if (fx.dmg || fx.xDmg) {
    const base = fx.xDmg ? fx.xDmg * spent : fx.dmg;
    const hits = fx.hits || 1;
    const targets = fx.aoe ? livingEnemies() : [target];
    for (const t of targets) {
      if (!t || t.hp <= 0) continue;
      for (let h = 0; h < hits; h++) {
        let dmg = base + c.strength + relicFx('attackBonus');
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (fx.bonusVsVuln) dmg += fx.bonusVsVuln * t.vuln;
        damageEnemy(t, Math.max(0, dmg));
        if (t.hp <= 0) break;
      }
    }
  }
  if (fx.brine && target && target.hp > 0) applyBrine(target, fx.brine);
  if (fx.brineAll) for (const e of livingEnemies()) applyBrine(e, fx.brineAll);
  if (fx.vuln && target && target.hp > 0) { target.vuln += fx.vuln; spawnFloater(target.x, target.y - 140, `Vulnerable +${fx.vuln}`, '#ffb3c2'); }
  if (fx.vulnAll) for (const e of livingEnemies()) e.vuln += fx.vulnAll;
  if (fx.weakAll) for (const e of livingEnemies()) e.weak += fx.weakAll;
  if (fx.block) {
    c.block += fx.block;
    spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 150, `+${fx.block} Block`, '#7fd4ff');
    sfx.block();
  }
  if (fx.heal) { healPlayer(fx.heal); spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 180, `+${fx.heal} HP`, '#7fe07a'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.strength) c.strength += fx.strength;
  if (fx.power) {
    c.powers.push({ name: def.name, fx: fx.power });
    spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 190, def.name, '#b388ff', true);
    sfx.power();
  }
  if (fx.draw) drawCards(fx.draw);

  if (def.type === 'power' || def.sink) c.exhaustPile.push(card);
  else c.discardPile.push(card);

  checkVictory();
  return true;
}

export function usePotion(index) {
  const c = G.combat;
  if (!c || c.phase !== 'player') return false;
  const id = G.run.potions[index];
  if (!id) return false;
  const fx = POTIONS[id].fx;
  G.run.potions.splice(index, 1);
  sfx.potion();
  if (fx.heal) { healPlayer(fx.heal); spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 180, `+${fx.heal} HP`, '#7fe07a', true); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.block) c.block += fx.block;
  if (fx.strength) c.strength += fx.strength;
  if (fx.brineAll) for (const e of livingEnemies()) e.brine += fx.brineAll + relicFx('brineBonus');
  spawnParticles(PLAYER_POS.x, PLAYER_POS.y - 80, 24, '#bfeef2', 150, 0.8, 3);
  checkVictory();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.phase !== 'player') return;
  // Foam cards dissolve; the rest are discarded.
  for (const card of c.hand) {
    if (cardDef(card).foam) c.exhaustPile.push(card);
    else c.discardPile.push(card);
  }
  c.hand = [];
  G.selectedCard = null;
  c.phase = 'enemy';
  sfx.turn();
  setTimeout(enemyTurn, 420);
}

function enemyTurn() {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return;
  // Brine ticks on enemies at the start of their turn.
  for (const e of livingEnemies()) {
    if (e.brine > 0) {
      e.hp -= e.brine;
      e.flash = 1;
      spawnFloater(e.x, e.y - 130, `Brine ${e.brine}`, '#7fe07a');
      spawnParticles(e.x, e.y - 50, 12, '#7fe07a', 110, 0.7, 3);
      e.brine = Math.max(0, e.brine - 1);
      if (e.hp <= 0) killEnemy(e);
    }
  }
  if (checkVictory()) return;

  let delay = 150;
  for (const e of livingEnemies()) {
    const intent = e.intent;
    setTimeout(() => {
      if (!G.combat || G.screen !== 'combat' || e.hp <= 0) return;
      e.lunge = 1;
      if (intent.k === 'attack') {
        const hits = intent.hits || 1;
        for (let h = 0; h < hits; h++) {
          let dmg = intent.dmg + e.strength;
          if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
          setTimeout(() => { if (G.combat) damagePlayer(Math.max(0, dmg), e); }, h * 220);
        }
      } else if (intent.k === 'defend') {
        e.block += intent.block;
        spawnFloater(e.x, e.y - 140, `+${intent.block} Block`, '#7fd4ff');
        sfx.block();
      } else if (intent.k === 'buff') {
        e.strength += intent.str;
        spawnFloater(e.x, e.y - 140, `Strength +${intent.str}`, '#ffd75e');
        sfx.power();
      } else if (intent.k === 'debuff') {
        if (intent.weak) { c.weak += intent.weak; spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 180, `Weak +${intent.weak}`, '#ffb3c2'); }
        if (intent.vuln) { c.vuln += intent.vuln; spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 180, `Vulnerable +${intent.vuln}`, '#ffb3c2'); }
      } else if (intent.k === 'brine') {
        c.brine += intent.n;
        spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 180, `Brine +${intent.n}`, '#7fe07a');
      }
    }, delay);
    delay += 520;
  }
  setTimeout(() => { if (G.combat && G.screen === 'combat' && G.run.hp > 0) startPlayerTurn(); }, delay + 350);
}

function startPlayerTurn() {
  const c = G.combat;
  c.turn++;
  // Player brine ticks, then statuses decay.
  if (c.brine > 0) {
    G.run.hp -= c.brine;
    spawnFloater(PLAYER_POS.x, PLAYER_POS.y - 170, `Brine ${c.brine}`, '#7fe07a');
    c.brine = Math.max(0, c.brine - 1);
    if (G.run.hp <= 0) { G.run.hp = 0; c.phase = 'lost'; setTimeout(() => { G.screen = 'lose'; sfx.lose(); }, 700); return; }
  }
  for (const e of c.enemies) {
    e.block = 0;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    if (e.hp > 0) rollIntent(G.rng, e);
  }
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  c.block = 0;
  c.energy = c.maxEnergy;
  // Chant powers trigger.
  let extraDraw = 0;
  for (const p of c.powers) {
    if (p.fx.energy) c.energy += p.fx.energy;
    if (p.fx.strength) c.strength += p.fx.strength;
    if (p.fx.block) c.block += p.fx.block;
    if (p.fx.draw) extraDraw += p.fx.draw;
    if (p.fx.brineAll) for (const e of livingEnemies()) e.brine += p.fx.brineAll + relicFx('brineBonus');
  }
  c.phase = 'player';
  drawCards(TUNING.drawPerTurn + extraDraw);
  spawnFloater(640, 300, `Turn ${c.turn}`, '#bfeef2', true);
}

export function checkVictory() {
  const c = G.combat;
  if (!c || c.phase === 'won' || c.phase === 'lost') return false;
  if (livingEnemies().length > 0) return false;
  c.phase = 'won';
  setTimeout(() => finishCombat(), 850);
  return true;
}

function finishCombat() {
  const c = G.combat;
  if (!c) return;
  const run = G.run;
  const nodeType = c.nodeType;
  const healAfter = relicFx('healAfter');
  if (healAfter) healPlayer(healAfter);

  if (nodeType === 'boss') {
    run.bossDefeated = true;
    G.screen = 'win';
    sfx.win();
    return;
  }

  const rng = G.rng;
  const baseGold = nodeType === 'elite' ? rng.int(45, 65) : rng.int(14, 28) + run.floor * 2;
  const gold = Math.round(baseGold * (1 + relicFx('goldBonus')));
  gainGold(gold);
  sfx.coin();

  const choices = TUNING.cardRewardChoices + relicFx('extraChoice');
  const boost = nodeType === 'elite' ? 0.12 : 0;
  const cardChoices = rewardPool(rng, choices, boost);
  let potion = null;
  if (rng.chance(nodeType === 'elite' ? 0.6 : 0.38)) potion = randomPotion(rng);
  let relic = null;
  if (nodeType === 'elite') relic = randomRelic(rng, run.relics);

  G.reward = { gold, cardChoices, potion, relic, pickedCard: false, tookPotion: false, tookRelic: false, from: nodeType };
  G.screen = 'reward';
  showBanner('The stacks fall silent', `+${gold} gold`);
}

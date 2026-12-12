// Run flow: entering nodes, rewards, shop, rest, events, treasure, actions.
import { TUNING } from './config.js';
import { makeCard, rewardPool, cardPrice, cardDef } from './cards.js';
import { RELICS, POTIONS, randomRelic, randomPotion } from './relics.js';
import { G, newRun, gainRelic, healPlayer, gainGold, addPotion, relicFx, showBanner, showToast, spawnParticles } from './state.js';
import { startCombat, playCard, endTurn, usePotion, livingEnemies, canPlay } from './combat.js';
import { needsTarget } from './cards.js';
import { sfx, setMuted } from './audio.js';

export function beginRun(seed) {
  newRun(seed);
  G.screen = 'map';
  showBanner('The Drowned Library', 'Choose your first descent');
  sfx.power();
}

export function enterNode(node) {
  const run = G.run;
  run.currentNode = node.id;
  run.floor = node.floor + 1;
  node.visited = true;
  sfx.click();
  switch (node.type) {
    case 'battle': case 'elite': case 'boss':
      startCombat(node.type);
      break;
    case 'shop': openShop(); break;
    case 'rest':
      G.rest = { done: false };
      G.screen = 'rest';
      break;
    case 'event': openEvent(); break;
    case 'treasure':
      G.treasure = { opened: false, gold: 0, relic: null };
      G.screen = 'treasure';
      break;
    default:
      G.screen = 'map';
  }
}

function backToMap() {
  G.overlay = null;
  G.screen = 'map';
}

function openShop() {
  const rng = G.rng;
  const discount = 1 - relicFx('shopDiscount');
  const price = (n) => Math.max(1, Math.round(n * discount));
  G.shop = {
    cards: rewardPool(rng, 5, 0.06).map((id) => ({ id, price: price(cardPrice(id) + rng.int(-6, 10)), sold: false })),
    relic: (() => { const id = randomRelic(rng, G.run.relics); return id ? { id, price: price(160), sold: false } : null; })(),
    potion: { id: randomPotion(rng), price: price(48), sold: false },
    removePrice: price(TUNING.removeCardPrice),
    removed: false,
  };
  G.screen = 'shop';
}

const EVENTS = [
  {
    title: 'The Whispering Catalogue',
    text: 'A catalogue floats open, its pages turning themselves. One entry bears your name, written in fresh ink. The price column is blank — for now.',
    choices: [
      { label: 'Read your entry', desc: 'Gain a random card. Lose 6 HP.', apply() {
        const id = rewardPool(G.rng, 1, 0.15)[0];
        G.run.deck.push(makeCard(id));
        G.run.hp = Math.max(1, G.run.hp - 6);
        return `The ink dries into a new page of your deck: ${cardDef(makeCard(id)).name}. It costs you a little blood.`;
      } },
      { label: 'Close the book', desc: 'Heal 10 HP.', apply() {
        healPlayer(10);
        return 'You press the covers shut. The silence that follows is almost kind.';
      } },
      { label: 'Tear out the page', desc: 'Remove a card from your deck.', apply() {
        G.overlay = 'remove-event';
        return 'The page comes away like wet silk. Choose a memory to forget.';
      } },
    ],
  },
  {
    title: 'A Drowned Offering Bowl',
    text: 'Pearls and old coins glimmer in a barnacled bowl. Something below the shelf is breathing very slowly, waiting to see what you do.',
    choices: [
      { label: 'Take the offering', desc: 'Gain 70 gold. The guardian stirs…', apply() {
        gainGold(70);
        sfx.coin();
        return 'Gold, all of it. From the dark between shelves, something begins to swim toward you — but you are already gone.';
      } },
      { label: 'Add a coin of your own', desc: 'Lose 30 gold. Gain a relic.', apply() {
        if (G.run.gold < 30) return 'Your pockets are too light. The breathing slows, disappointed.';
        G.run.gold -= 30;
        const id = randomRelic(G.rng, G.run.relics);
        if (id) { gainRelic(id); return `The bowl accepts your coin and offers up the ${RELICS[id].name}.`; }
        healPlayer(14);
        return 'The bowl glows warm. Old wounds close.';
      } },
      { label: 'Bow and pass', desc: 'Nothing happens.', apply() {
        return 'You bow to the dark. The dark, politely, bows back.';
      } },
    ],
  },
  {
    title: 'The Inkwell Shrine',
    text: 'A shrine of black glass, filled with ink that reflects a sky you have never seen. Dip a card and it will come back changed — sharper, stranger.',
    choices: [
      { label: 'Dip a card', desc: 'Upgrade a random card.', apply() {
        const pool = G.run.deck.filter((c) => !c.upgraded);
        if (!pool.length) { healPlayer(8); return 'Every page already gleams. The ink heals you instead.'; }
        const card = G.rng.pick(pool);
        card.upgraded = true;
        return `${cardDef(card).name} rises from the ink, dripping and perfect.`;
      } },
      { label: 'Drink the ink', desc: 'Gain 8 Max HP. Lose 8 HP.', apply() {
        G.run.maxHp += 8;
        G.run.hp = Math.max(1, G.run.hp - 8);
        return 'It tastes of storms and footnotes. You feel… larger inside.';
      } },
      { label: 'Fill a vial', desc: 'Gain a random potion.', apply() {
        const id = randomPotion(G.rng);
        if (addPotion(id)) return `You bottle the shrine's gift: ${POTIONS[id].name}.`;
        gainGold(40);
        return 'No room for another vial — you sell the ink to a passing eel for 40 gold.';
      } },
    ],
  },
  {
    title: 'The Reading Room of Teeth',
    text: 'Rows of chairs face a lectern. On it, a single open book reads aloud in your own voice, describing this exact moment.',
    choices: [
      { label: 'Listen to the end', desc: 'Gain 2 card choices worth of knowledge: add 1 of… a rare card.', apply() {
        const id = rewardPool(G.rng, 1, 0.35)[0];
        G.run.deck.push(makeCard(id));
        return `The book closes itself. You remember everything: ${cardDef(makeCard(id)).name} joins your deck.`;
      } },
      { label: 'Interrupt it', desc: 'Heal 16 HP.', apply() {
        healPlayer(16);
        return 'You slam the cover. The room exhales. So do you.';
      } },
    ],
  },
];

function openEvent() {
  const def = G.rng.pick(EVENTS);
  G.event = { def, result: null };
  G.screen = 'event';
}

export function handleAction(action, data) {
  const run = G.run;
  switch (action) {
    case 'begin':
      beginRun(G.seed);
      break;
    case 'again':
      beginRun(Math.floor(Math.random() * 1e9));
      break;
    case 'node': {
      const node = run.map.nodes.find((n) => n.id === data);
      if (node) enterNode(node);
      break;
    }
    case 'card': {
      const c = G.combat;
      if (!c || c.phase !== 'player') break;
      const card = c.hand[data];
      if (!card) break;
      if (!canPlay(card)) { showToast('Not enough Energy'); break; }
      if (needsTarget(card) && livingEnemies().length > 1) {
        G.selectedCard = G.selectedCard === data ? null : data;
        sfx.click();
      } else {
        playCard(data, livingEnemies()[0] || null);
      }
      break;
    }
    case 'enemy': {
      const c = G.combat;
      if (!c || G.selectedCard === null) break;
      const enemy = c.enemies[data];
      if (enemy && enemy.hp > 0) playCard(G.selectedCard, enemy);
      break;
    }
    case 'endturn': endTurn(); break;
    case 'potion': usePotion(data); break;
    case 'deck': G.overlay = 'deck'; sfx.click(); break;
    case 'pile-draw': G.overlay = 'draw'; sfx.click(); break;
    case 'pile-discard': G.overlay = 'discard'; sfx.click(); break;
    case 'help': G.overlay = 'help'; sfx.click(); break;
    case 'overlay-close': G.overlay = null; break;
    case 'mute': setMuted(!G.muted); showToast(G.muted ? 'Sound off' : 'Sound on'); break;

    case 'reward-card': {
      const r = G.reward;
      if (r && !r.pickedCard) {
        run.deck.push(makeCard(r.cardChoices[data]));
        r.pickedCard = true;
        sfx.power();
        showToast(`${cardDef(makeCard(r.cardChoices[data])).name} added to your deck`);
      }
      break;
    }
    case 'reward-skip':
      if (G.reward) G.reward.pickedCard = true;
      break;
    case 'reward-potion': {
      const r = G.reward;
      if (r && r.potion && !r.tookPotion) {
        if (addPotion(r.potion)) { r.tookPotion = true; sfx.potion(); }
        else showToast('Potion belt is full');
      }
      break;
    }
    case 'reward-relic': {
      const r = G.reward;
      if (r && r.relic && !r.tookRelic) {
        gainRelic(r.relic);
        r.tookRelic = true;
        sfx.power();
        showToast(`${RELICS[r.relic].name} claimed`);
      }
      break;
    }
    case 'reward-continue': backToMap(); break;

    case 'shop-card': {
      const item = G.shop.cards[data];
      if (item && !item.sold) {
        if (run.gold < item.price) { showToast('Not enough gold'); break; }
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(makeCard(item.id));
        sfx.coin();
      }
      break;
    }
    case 'shop-relic': {
      const item = G.shop.relic;
      if (item && !item.sold) {
        if (run.gold < item.price) { showToast('Not enough gold'); break; }
        run.gold -= item.price;
        item.sold = true;
        gainRelic(item.id);
        sfx.power();
      }
      break;
    }
    case 'shop-potion': {
      const item = G.shop.potion;
      if (item && !item.sold) {
        if (run.gold < item.price) { showToast('Not enough gold'); break; }
        if (!addPotion(item.id)) { showToast('Potion belt is full'); break; }
        run.gold -= item.price;
        item.sold = true;
        sfx.potion();
      }
      break;
    }
    case 'shop-remove':
      if (!G.shop.removed) {
        if (run.gold < G.shop.removePrice) { showToast('Not enough gold'); break; }
        G.overlay = 'remove-shop';
      }
      break;
    case 'shop-leave': backToMap(); break;

    case 'rest-heal':
      if (!G.rest.done) {
        const amount = Math.round(run.maxHp * 0.3);
        healPlayer(amount);
        G.rest.done = true;
        sfx.potion();
        showToast(`Rested. +${amount} HP`);
        spawnParticles(640, 380, 30, '#7fe07a', 120, 1.0, 3.4);
      }
      break;
    case 'rest-upgrade':
      if (!G.rest.done) G.overlay = 'upgrade';
      break;
    case 'rest-leave': backToMap(); break;

    case 'event-choice': {
      const ev = G.event;
      if (ev && !ev.result) {
        ev.result = ev.def.choices[data].apply();
        sfx.power();
      }
      break;
    }
    case 'event-continue':
      if (G.overlay) { /* removal pending */ break; }
      backToMap();
      break;

    case 'treasure-open': {
      const tr = G.treasure;
      if (tr && !tr.opened) {
        tr.opened = true;
        tr.gold = G.rng.int(45, 80);
        tr.relic = randomRelic(G.rng, run.relics);
        gainGold(tr.gold);
        if (tr.relic) gainRelic(tr.relic);
        sfx.coin();
        spawnParticles(640, 400, 60, '#ffd75e', 240, 1.1, 4);
      }
      break;
    }
    case 'treasure-continue': backToMap(); break;

    case 'pick-upgrade': {
      const card = run.deck[data];
      if (card && !card.upgraded) {
        card.upgraded = true;
        sfx.power();
        showToast(`${cardDef(card).name} — the ink dries sharper`);
      }
      G.overlay = null;
      if (G.screen === 'rest') G.rest.done = true;
      break;
    }
    case 'pick-remove': {
      const card = run.deck[data];
      if (card) {
        run.deck.splice(data, 1);
        sfx.death();
        showToast(`${cardDef(card).name} forgotten`);
      }
      if (G.overlay === 'remove-shop') {
        run.gold -= G.shop.removePrice;
        G.shop.removed = true;
      }
      G.overlay = null;
      break;
    }
    default:
      break;
  }
}

export function scoreRun() {
  const run = G.run;
  if (!run) return 0;
  return run.floor * 120 + run.kills * 45 + run.deck.length * 18 +
    run.relics.length * 160 + run.goldEarned + (run.bossDefeated ? 1500 : 0) +
    Math.max(0, run.hp) * 6;
}

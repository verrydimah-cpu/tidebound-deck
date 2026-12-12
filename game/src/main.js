// Tidebound — The Drowned Deck. Entry point: canvas, loop, screen dispatch.
import { W, H } from './config.js';
import { G, updateFx } from './state.js';
import { seedFromUrl } from './rng.js';
import { drawCombat } from './render-combat.js';
import {
  drawHud, drawTitle, drawMap, drawReward, drawShop, drawRest,
  drawEvent, drawTreasure, drawEnd, drawOverlay, drawFx,
} from './render-screens.js';
import { attachInput } from './input.js';
import { stageShot } from './shot-states.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
attachInput(canvas);

// Boot: screenshot staging or a fresh title screen.
const params = new URLSearchParams(location.search);
const seed = seedFromUrl();
G.seed = seed;
const shot = params.get('shot');
if (shot) {
  stageShot(shot, seed);
} else {
  G.screen = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += dt;
  updateFx(dt);

  // Per-frame animation bookkeeping.
  if (G.combat) {
    for (const card of G.combat.hand) {
      if (card.drawT !== undefined && card.drawT < 1) card.drawT = Math.min(1, card.drawT + dt * 3.2);
    }
    for (const e of G.combat.enemies) {
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 3.4);
      if (e.lunge) e.lunge = Math.max(0, e.lunge - dt * 2.6);
      if (e.dead) e.deathT += dt;
    }
  }

  G.hits = [];
  ctx.save();
  if (G.shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  }
  switch (G.screen) {
    case 'title': drawTitle(ctx); break;
    case 'map': drawMap(ctx); break;
    case 'combat': drawCombat(ctx); break;
    case 'reward': drawReward(ctx); break;
    case 'shop': drawShop(ctx); break;
    case 'rest': drawRest(ctx); break;
    case 'event': drawEvent(ctx); break;
    case 'treasure': drawTreasure(ctx); break;
    case 'win': drawEnd(ctx, true); break;
    case 'lose': drawEnd(ctx, false); break;
    default: drawTitle(ctx);
  }
  drawHud(ctx);
  drawOverlay(ctx);
  drawFx(ctx);
  ctx.restore();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Harmless debug hooks for smoke tests.
window.__tidebound = {
  state: () => ({
    screen: G.screen,
    floor: G.run ? G.run.floor : 0,
    hp: G.run ? G.run.hp : 0,
    deck: G.run ? G.run.deck.length : 0,
    hand: G.combat ? G.combat.hand.length : 0,
    enemies: G.combat ? G.combat.enemies.filter((e) => e.hp > 0).length : 0,
    energy: G.combat ? G.combat.energy : 0,
  }),
};

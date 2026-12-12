// Title, map, reward, shop, rest, event, treasure, end screens, overlays, HUD.
import { W, H, COL } from './config.js';
import { G, reachableNodes } from './state.js';
import { drawBackdrop, panel, roundRect, text, wrapText } from './render-backdrop.js';
import { drawCard, drawCardBack } from './render-cards.js';
import { drawPlayer, drawEnemy, drawRelicIcon, drawPotionIcon } from './render-actors.js';
import { button } from './render-combat.js';
import { NODE_INFO, nodePos } from './mapgen.js';
import { RELICS, POTIONS } from './relics.js';
import { cardDef, makeCard } from './cards.js';
import { scoreRun } from './flow.js';

export function drawHud(ctx) {
  const run = G.run;
  if (!run || G.screen === 'title') return;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 52);
  g.addColorStop(0, 'rgba(3,14,24,0.92)');
  g.addColorStop(1, 'rgba(3,14,24,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 52);
  ctx.strokeStyle = 'rgba(150,220,240,0.25)';
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(W, 52); ctx.stroke();

  // HP heart + bar
  drawHeart(ctx, 34, 26, 13);
  roundRect(ctx, 54, 16, 150, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  const frac = Math.max(0, run.hp / run.maxHp);
  if (frac > 0) {
    roundRect(ctx, 56, 18, 146 * frac, 16, 8);
    const hg = ctx.createLinearGradient(0, 16, 0, 36);
    hg.addColorStop(0, '#ff8a94'); hg.addColorStop(1, '#c22e42');
    ctx.fillStyle = hg; ctx.fill();
  }
  text(ctx, `${run.hp} / ${run.maxHp}`, 129, 27, 14.5, '#ffffff', 'center', 800, 'Verdana, sans-serif');

  // Gold
  drawCoin(ctx, 238, 26, 12);
  text(ctx, String(run.gold), 258, 27, 17, COL.gold, 'left', 800, 'Verdana, sans-serif');

  // Floor
  text(ctx, `Floor ${Math.max(1, run.floor)} / 13`, 352, 27, 15.5, '#cfeef7', 'left', 700, 'Verdana, sans-serif');

  // Relics row
  let rx = 500;
  for (const id of run.relics) {
    drawRelicIcon(ctx, RELICS[id], rx, 26, 17);
    if (Math.abs(G.mouse.x - rx) < 19 && Math.abs(G.mouse.y - 26) < 19) {
      drawTooltip(ctx, rx, 58, RELICS[id].name, RELICS[id].text);
    }
    rx += 42;
  }
  // Potions
  let px = Math.max(rx + 16, 760);
  run.potions.forEach((id, i) => {
    drawPotionIcon(ctx, POTIONS[id], px, 27, 15);
    if (Math.abs(G.mouse.x - px) < 18 && Math.abs(G.mouse.y - 27) < 20) {
      drawTooltip(ctx, px, 58, POTIONS[id].name, POTIONS[id].text + (G.screen === 'combat' ? '  (click to use)' : ''));
    }
    if (G.screen === 'combat') {
      G.hits.push({ x: px - 18, y: 6, w: 36, h: 42, action: 'potion', data: i, priority: 4 });
    }
    px += 42;
  });

  // Deck / help / mute buttons
  hudButton(ctx, W - 238, 9, 104, 34, `Deck ${run.deck.length}`, 'deck');
  hudButton(ctx, W - 124, 9, 52, 34, '?', 'help');
  hudButton(ctx, W - 64, 9, 52, 34, G.muted ? 'Muted' : 'Sound', 'mute');
  ctx.restore();
}

function hudButton(ctx, x, y, w, h, label, action) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fillStyle = hover ? 'rgba(23,93,125,0.95)' : 'rgba(10,44,66,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,225,245,0.5)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, label.length > 3 ? 14.5 : 16, '#eaf6fa', 'center', 700, 'Verdana, sans-serif');
  G.hits.push({ x, y, w, h, action, data: null, priority: 5 });
}

function drawTooltip(ctx, x, y, title, body) {
  const w = 264;
  const tx = Math.min(Math.max(10, x - w / 2), W - w - 10);
  panel(ctx, tx, y, w, 76, 10, 'rgba(5,20,34,0.96)', 'rgba(242,193,78,0.65)');
  text(ctx, title, tx + w / 2, y + 19, 15.5, COL.gold, 'center', 700);
  wrapText(ctx, body, tx + w / 2, y + 42, w - 24, 17, 13.5, '#eaf6fa', 500);
}

function drawHeart(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff5d6c';
  ctx.shadowColor = 'rgba(255,93,108,0.8)';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.95);
  ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.85, -r * 1.15, 0, -r * 0.42);
  ctx.bezierCurveTo(r * 0.85, -r * 1.15, r * 1.5, -r * 0.1, 0, r * 0.95);
  ctx.fill();
  ctx.restore();
}

export function drawCoin(ctx, x, y, r) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
  g.addColorStop(0, '#fff0b8'); g.addColorStop(0.6, COL.gold); g.addColorStop(1, COL.goldDark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5f1c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,95,28,0.7)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '◉', x, y + 0.5, r * 0.95, '#8a5f1c', 'center', 800, 'Verdana, sans-serif');
  ctx.restore();
}

// ---------------------------------------------------------------- title
export function drawTitle(ctx) {
  drawBackdrop(ctx, { depth: 0.12 });
  const t = G.time;
  // Witch left, leviathan silhouette right
  ctx.save();
  ctx.translate(268, 428);
  ctx.scale(1.28, 1.28);
  ctx.translate(-268, -428);
  drawPlayer(ctx, 268, 428);
  ctx.restore();
  const fakeBoss = {
    kind: 'leviathan', hue: 225, scale: 1.38, x: 1052, y: 452,
    bobSeed: 1.2, flash: 0, dead: false, deathT: 0, phase: 1, lunge: 0,
  };
  ctx.save();
  ctx.globalAlpha = 0.92;
  drawEnemy(ctx, fakeBoss);
  ctx.restore();
  const fakeJelly = {
    kind: 'jelly', hue: 275, scale: 0.66, x: 128, y: 196,
    bobSeed: 3.1, flash: 0, dead: false, deathT: 0, phase: 1, lunge: 0,
  };
  drawEnemy(ctx, fakeJelly);

  // Title
  ctx.save();
  ctx.shadowColor = 'rgba(80,210,240,0.85)';
  ctx.shadowBlur = 30;
  text(ctx, 'TIDEBOUND', W / 2, 128 + Math.sin(t * 0.9) * 4, 96, '#eafcff', 'center', 800);
  ctx.restore();
  ctx.save();
  const lg = ctx.createLinearGradient(W / 2 - 320, 0, W / 2 + 320, 0);
  lg.addColorStop(0, 'rgba(242,193,78,0)');
  lg.addColorStop(0.5, 'rgba(242,193,78,0.95)');
  lg.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(W / 2 - 320, 182, 640, 2.6);
  ctx.restore();
  text(ctx, '—  THE  DROWNED  DECK  —', W / 2, 210, 27, COL.gold, 'center', 700);
  wrapText(ctx, 'Descend the flooded library. Build a deck of tide-ink cards. '
    + 'Outwit the guardians of the stacks — and face the Leviathan Librarian.',
    W / 2, 248, 540, 24, 17.5, '#cfeef7', 500);

  button(ctx, W / 2 - 170, 306, 340, 62, 'Begin the Descent', 'begin', null, { primary: true, size: 23 });
  button(ctx, W / 2 - 120, 382, 240, 46, 'How to Play', 'help', null, { size: 17 });
  text(ctx, `Seed ${G.seed}  ·  13 floors  ·  28 cards  ·  12 relics  ·  one very large librarian`,
    W / 2, 462, 14.5, '#9fc6d4', 'center', 500, 'Verdana, sans-serif');

  // Decorative fanned cards
  const showcase = ['abyssal-maw', 'moon-tide', 'whirlpool'];
  showcase.forEach((id, i) => {
    drawCard(ctx, makeCard(id, i === 1), W / 2 + (i - 1) * 128, 612 + Math.abs(i - 1) * 14, 0.72,
      { rot: (i - 1) * 0.13, glow: i === 1 });
  });
  drawCardBack(ctx, 118, 612, 0.66, -0.1);
  drawCardBack(ctx, W - 118, 612, 0.66, 0.1);
}

// ---------------------------------------------------------------- map
export function drawMap(ctx) {
  const run = G.run;
  drawBackdrop(ctx, { depth: 0.3 + run.floor * 0.04 });
  const map = run.map;
  const reachable = reachableNodes();
  const reachableIds = new Set(reachable.map((n) => n.id));

  panel(ctx, 196, 66, 888, 622, 18, 'rgba(7,30,48,0.82)', 'rgba(150,220,240,0.4)');
  text(ctx, 'Chart of the Drowned Stacks', W / 2, 94, 25, '#eafcff', 'center', 700);
  text(ctx, run.currentNode === null
    ? 'Choose where your descent begins'
    : `You are on floor ${run.floor} — choose the next room`,
    W / 2, 122, 15.5, '#9fc6d4', 'center', 500);

  // Edges
  for (const node of map.nodes) {
    const p = nodePos(node, map.floors);
    for (const nextId of node.next) {
      const target = map.nodes.find((n) => n.id === nextId);
      const q = nodePos(target, map.floors);
      const active = node.id === run.currentNode && reachableIds.has(nextId);
      const travelled = node.visited && target.visited;
      ctx.save();
      ctx.strokeStyle = active ? 'rgba(255,215,94,0.95)'
        : travelled ? 'rgba(127,224,170,0.75)' : 'rgba(150,210,230,0.34)';
      ctx.lineWidth = active ? 3.4 : 2.2;
      ctx.setLineDash(active ? [9, 7] : [3, 7]);
      ctx.lineDashOffset = active ? -G.time * 34 : 0;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 8, q.x, q.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Nodes
  for (const node of map.nodes) {
    const p = nodePos(node, map.floors);
    const info = NODE_INFO[node.type];
    const isReachable = reachableIds.has(node.id);
    const isCurrent = node.id === run.currentNode;
    const r = node.type === 'boss' ? 26 : 16.5;
    ctx.save();
    if (isReachable) {
      const pulse = 1 + Math.sin(G.time * 4.4) * 0.14;
      ctx.shadowColor = info.color;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = info.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, (r + 7) * pulse, 0, Math.PI * 2); ctx.stroke();
    }
    const g = ctx.createRadialGradient(p.x - 6, p.y - 8, 3, p.x, p.y, r + 4);
    g.addColorStop(0, node.visited && !isCurrent ? '#33505f' : '#17455f');
    g.addColorStop(1, '#081f30');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isCurrent ? '#7fe0aa' : info.color;
    ctx.lineWidth = isCurrent ? 3.4 : 2.2;
    ctx.stroke();
    drawNodeIcon(ctx, node.type, p.x, p.y, node.type === 'boss' ? 15 : 10.5,
      node.visited && !isCurrent ? 'rgba(200,225,235,0.55)' : info.color);
    if (node.visited && !isCurrent) {
      text(ctx, '✓', p.x + r - 2, p.y - r + 4, 15, '#7fe0aa', 'center', 800, 'Verdana, sans-serif');
    }
    if (isReachable || node.type === 'boss') {
      panel(ctx, p.x - 38, p.y + r + 3, 76, 19, 9, 'rgba(4,16,26,0.88)', 'rgba(150,220,240,0.35)');
      text(ctx, info.label, p.x, p.y + r + 13, 12, isReachable ? '#ffffff' : '#ffb3c2',
        'center', 700, 'Verdana, sans-serif');
    }
    ctx.restore();
    if (isReachable) {
      G.hits.push({ x: p.x - r - 6, y: p.y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2, action: 'node', data: node.id, priority: 3 });
    }
  }

  // Legend
  panel(ctx, 22, 120, 152, 300, 14, 'rgba(5,22,36,0.85)');
  text(ctx, 'LEGEND', 98, 144, 14, COL.gold, 'center', 800, 'Verdana, sans-serif');
  Object.entries(NODE_INFO).forEach(([type, info], i) => {
    const y = 176 + i * 36;
    drawNodeIcon(ctx, type, 52, y, 11, info.color);
    text(ctx, info.label, 76, y + 1, 14.5, '#eaf6fa', 'left', 600);
  });
  panel(ctx, 22, 442, 152, 132, 14, 'rgba(5,22,36,0.85)');
  text(ctx, 'Your deck', 98, 466, 14, COL.gold, 'center', 800, 'Verdana, sans-serif');
  text(ctx, `${run.deck.length} cards`, 98, 494, 16, '#eaf6fa', 'center', 600);
  text(ctx, `${run.relics.length} relics`, 98, 520, 16, '#eaf6fa', 'center', 600);
  text(ctx, `${run.kills} guardians sunk`, 98, 546, 14, '#9fc6d4', 'center', 500);

  // Depth meter right
  panel(ctx, W - 140, 120, 118, 454, 14, 'rgba(5,22,36,0.85)');
  text(ctx, 'DEPTH', W - 81, 144, 14, COL.gold, 'center', 800, 'Verdana, sans-serif');
  const meterX = W - 81, meterTop = 168, meterH = 360;
  roundRect(ctx, meterX - 13, meterTop, 26, meterH, 13);
  const mg = ctx.createLinearGradient(0, meterTop, 0, meterTop + meterH);
  mg.addColorStop(0, '#1b7f9c'); mg.addColorStop(1, '#0a1030');
  ctx.fillStyle = mg; ctx.fill();
  ctx.strokeStyle = 'rgba(160,225,245,0.5)'; ctx.stroke();
  const depthFrac = Math.max(0, (run.floor - 1) / 12);
  const markerY = meterTop + depthFrac * meterH;
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath(); ctx.arc(meterX, markerY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5f1c'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${run.floor * 40} fathoms`, W - 81, meterTop + meterH + 24, 13, '#cfeef7', 'center', 600, 'Verdana, sans-serif');
}

function drawNodeIcon(ctx, type, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  switch (type) {
    case 'battle':
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-s * 0.75 * d, s * 0.8); ctx.lineTo(s * 0.75 * d, -s * 0.85); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.75 * d, -s * 0.85); ctx.lineTo(s * 0.3 * d, -s * 0.8); ctx.lineTo(s * 0.68 * d, -s * 0.4);
        ctx.closePath(); ctx.fill();
      }
      break;
    case 'elite':
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.7); ctx.quadraticCurveTo(-s * 0.4, s * 0.5, 0, s * 0.75);
      ctx.quadraticCurveTo(s * 0.4, s * 0.5, s, -s * 0.7);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.1, 0, 0);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.1, -s, -s * 0.7);
      ctx.fill();
      break;
    case 'rest':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.85, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.42, 0, s * 0.68, Math.PI * 0.42, Math.PI * 1.58, true); ctx.stroke();
      break;
    case 'shop':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); ctx.stroke();
      text(ctx, '◉', 0, 1, s * 1.1, color, 'center', 800, 'Verdana, sans-serif');
      break;
    case 'event':
      text(ctx, '?', 0, 1, s * 1.9, color, 'center', 800);
      break;
    case 'treasure':
      roundRect(ctx, -s * 0.95, -s * 0.45, s * 1.9, s * 1.15, 3);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.45, s * 0.95, Math.PI, 0); ctx.stroke();
      ctx.fillRect(-s * 0.16, -s * 0.3, s * 0.32, s * 0.5);
      break;
    case 'boss':
      ctx.beginPath();
      ctx.moveTo(-s, s * 0.65); ctx.lineTo(-s, -s * 0.45); ctx.lineTo(-s * 0.45, s * 0.05);
      ctx.lineTo(0, -s * 0.85); ctx.lineTo(s * 0.45, s * 0.05); ctx.lineTo(s, -s * 0.45);
      ctx.lineTo(s, s * 0.65); ctx.closePath(); ctx.fill();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- reward
export function drawReward(ctx) {
  const r = G.reward;
  drawBackdrop(ctx, { depth: 0.4 });
  drawPlayer(ctx, 170, 440);
  panel(ctx, 330, 78, 720, 566, 18, 'rgba(7,30,48,0.88)', 'rgba(242,193,78,0.5)');
  text(ctx, r.from === 'elite' ? 'Elite Spoils' : 'Spoils of the Stacks', 690, 118, 32, '#eafcff', 'center', 800);
  drawCoin(ctx, 596, 156, 13);
  text(ctx, `+${r.gold} gold claimed`, 618, 157, 18, COL.gold, 'left', 700, 'Verdana, sans-serif');

  // Claimable extras
  let claimY = 196;
  if (r.relic) {
    drawRelicIcon(ctx, RELICS[r.relic], 452, claimY, 24);
    text(ctx, RELICS[r.relic].name, 490, claimY - 10, 18, '#ffffff', 'left', 700);
    text(ctx, RELICS[r.relic].text, 490, claimY + 13, 14, '#9fc6d4', 'left', 500);
    button(ctx, 876, claimY - 22, 140, 44, r.tookRelic ? 'Claimed ✓' : 'Claim Relic',
      'reward-relic', null, { disabled: r.tookRelic, primary: !r.tookRelic, size: 16 });
    claimY += 64;
  }
  if (r.potion) {
    drawPotionIcon(ctx, POTIONS[r.potion], 452, claimY, 22);
    text(ctx, POTIONS[r.potion].name, 490, claimY - 10, 18, '#ffffff', 'left', 700);
    text(ctx, POTIONS[r.potion].text, 490, claimY + 13, 14, '#9fc6d4', 'left', 500);
    button(ctx, 876, claimY - 22, 140, 44, r.tookPotion ? 'Taken ✓' : 'Take Potion',
      'reward-potion', null, { disabled: r.tookPotion, size: 16 });
    claimY += 64;
  }

  text(ctx, r.pickedCard ? 'Your deck grows heavier with ink.' : 'Choose a card for your deck',
    690, claimY + 6, 19, '#cfeef7', 'center', 600);
  const n = r.cardChoices.length;
  const spacing = n > 3 ? 172 : 196;
  r.cardChoices.forEach((id, i) => {
    const cx = 690 + (i - (n - 1) / 2) * spacing;
    const cy = claimY + 148;
    const hover = Math.abs(G.mouse.x - cx) < 80 && Math.abs(G.mouse.y - cy) < 112;
    drawCard(ctx, makeCard(id), cx, cy + (hover && !r.pickedCard ? -12 : 0), n > 3 ? 0.92 : 1.0,
      { glow: hover && !r.pickedCard, dim: r.pickedCard });
    if (!r.pickedCard) {
      G.hits.push({ x: cx - 82, y: cy - 112, w: 164, h: 224, action: 'reward-card', data: i, priority: 3 });
    }
  });

  if (!r.pickedCard) {
    button(ctx, 690 - 190, 588, 170, 46, 'Skip Card', 'reward-skip', null, { size: 16 });
  }
  button(ctx, 690 + 20, 588, 200, 46, 'Continue  →', 'reward-continue', null,
    { primary: r.pickedCard, size: 17 });
}

// ---------------------------------------------------------------- shop
export function drawShop(ctx) {
  const shop = G.shop;
  drawBackdrop(ctx, { depth: 0.35 });
  const merchant = {
    kind: 'moth', hue: 320, scale: 1.06, x: 168, y: 330,
    bobSeed: 0.7, flash: 0, dead: false, deathT: 0, phase: 1, lunge: 0,
  };
  drawEnemy(ctx, merchant);
  panel(ctx, 36, 486, 264, 96, 14, 'rgba(5,22,36,0.9)');
  text(ctx, 'Madame Moth, Curator', 168, 510, 16.5, COL.gold, 'center', 700);
  wrapText(ctx, '“Every page has a price, dear. Some are merely… overdue.”',
    168, 540, 236, 19, 14, '#cfeef7', 500);

  text(ctx, 'The Curator’s Stall', 790, 96, 32, '#eafcff', 'center', 800);
  drawCoin(ctx, 700, 132, 12);
  text(ctx, `You carry ${G.run.gold} gold`, 722, 133, 17, COL.gold, 'left', 700, 'Verdana, sans-serif');

  shop.cards.forEach((item, i) => {
    const cx = 430 + i * 180;
    const cy = 290;
    const afford = G.run.gold >= item.price;
    const hover = Math.abs(G.mouse.x - cx) < 78 && Math.abs(G.mouse.y - cy) < 108;
    drawCard(ctx, makeCard(item.id), cx, cy + (hover && !item.sold ? -10 : 0), 0.94,
      { glow: hover && !item.sold && afford, dim: item.sold || !afford });
    if (item.sold) text(ctx, 'SOLD', cx, cy, 26, '#ffd75e', 'center', 800, 'Verdana, sans-serif');
    drawCoin(ctx, cx - 26, cy + 126, 11);
    text(ctx, String(item.price), cx - 8, cy + 127, 17, afford ? COL.gold : '#ff8a94', 'left', 800, 'Verdana, sans-serif');
    if (!item.sold) G.hits.push({ x: cx - 76, y: cy - 104, w: 152, h: 216, action: 'shop-card', data: i, priority: 3 });
  });

  // Relic / potion / removal row
  const rowY = 500;
  if (shop.relic) {
    panel(ctx, 356, rowY - 44, 252, 104, 14, 'rgba(5,22,36,0.88)');
    drawRelicIcon(ctx, RELICS[shop.relic.id], 398, rowY + 8, 26);
    text(ctx, RELICS[shop.relic.id].name, 436, rowY - 14, 16, '#ffffff', 'left', 700);
    wrapText(ctx, RELICS[shop.relic.id].text, 512, rowY + 16, 176, 16, 12.5, '#9fc6d4', 500);
    drawCoin(ctx, 436, rowY + 44, 10);
    text(ctx, shop.relic.sold ? 'SOLD' : String(shop.relic.price), 454, rowY + 45, 15,
      COL.gold, 'left', 800, 'Verdana, sans-serif');
    if (!shop.relic.sold) G.hits.push({ x: 356, y: rowY - 44, w: 252, h: 104, action: 'shop-relic', data: null, priority: 3 });
  }
  panel(ctx, 632, rowY - 44, 212, 104, 14, 'rgba(5,22,36,0.88)');
  drawPotionIcon(ctx, POTIONS[shop.potion.id], 672, rowY + 8, 24);
  text(ctx, POTIONS[shop.potion.id].name, 706, rowY - 14, 15.5, '#ffffff', 'left', 700);
  text(ctx, POTIONS[shop.potion.id].text, 706, rowY + 10, 12.5, '#9fc6d4', 'left', 500);
  drawCoin(ctx, 706, rowY + 40, 10);
  text(ctx, shop.potion.sold ? 'SOLD' : String(shop.potion.price), 724, rowY + 41, 15,
    COL.gold, 'left', 800, 'Verdana, sans-serif');
  if (!shop.potion.sold) G.hits.push({ x: 632, y: rowY - 44, w: 212, h: 104, action: 'shop-potion', data: null, priority: 3 });

  panel(ctx, 868, rowY - 44, 252, 104, 14, 'rgba(5,22,36,0.88)');
  text(ctx, 'Forget a Card', 994, rowY - 18, 17, '#ffffff', 'center', 700);
  text(ctx, 'Remove one card from your deck', 994, rowY + 6, 13, '#9fc6d4', 'center', 500);
  drawCoin(ctx, 962, rowY + 36, 10);
  text(ctx, shop.removed ? 'DONE' : String(shop.removePrice), 980, rowY + 37, 15,
    COL.gold, 'left', 800, 'Verdana, sans-serif');
  if (!shop.removed) G.hits.push({ x: 868, y: rowY - 44, w: 252, h: 104, action: 'shop-remove', data: null, priority: 3 });

  button(ctx, 790 - 110, 636, 220, 50, 'Leave the Stall  →', 'shop-leave', null, { primary: true, size: 17 });
}

// ---------------------------------------------------------------- rest / event / treasure
export function drawRest(ctx) {
  drawBackdrop(ctx, { depth: 0.45 });
  drawPlayer(ctx, 330, 420);
  // Glowing reading lamp shrine
  const t = G.time;
  ctx.save();
  const lg = ctx.createRadialGradient(330, 300, 6, 330, 300, 190);
  lg.addColorStop(0, `rgba(255,220,150,${0.34 + Math.sin(t * 2.6) * 0.06})`);
  lg.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(330, 300, 190, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  panel(ctx, 560, 120, 560, 440, 18, 'rgba(7,30,48,0.9)', 'rgba(127,212,255,0.5)');
  text(ctx, 'A Dry Reading Nook', 840, 172, 32, '#eafcff', 'center', 800);
  wrapText(ctx, 'For once, the water keeps its distance. A lamp burns with bottled '
    + 'sunlight, and the chair remembers how to be kind.',
    840, 218, 470, 23, 16.5, '#cfeef7', 500);
  const healAmt = Math.round(G.run.maxHp * 0.3);
  const done = G.rest.done;
  button(ctx, 840 - 230, 292, 460, 64,
    done ? 'You have rested' : `Rest — Heal ${healAmt} HP  (${G.run.hp}/${G.run.maxHp})`,
    'rest-heal', null, { primary: !done, disabled: done, size: 19 });
  button(ctx, 840 - 230, 372, 460, 64,
    done ? 'The lamp dims' : 'Study — Upgrade a Card',
    'rest-upgrade', null, { disabled: done, size: 19 });
  text(ctx, 'Choose one. The tide will not wait forever.', 840, 474, 14.5, '#9fc6d4', 'center', 500);
  button(ctx, 840 - 110, 500, 220, 48, 'Descend  →', 'rest-leave', null,
    { primary: done, size: 17 });
}

export function drawEvent(ctx) {
  const ev = G.event;
  drawBackdrop(ctx, { depth: 0.5 });
  const wraith = {
    kind: 'wraith', hue: 255, scale: 1.15, x: 226, y: 400,
    bobSeed: 2.2, flash: 0, dead: false, deathT: 0, phase: 1, lunge: 0,
  };
  drawEnemy(ctx, wraith);
  panel(ctx, 420, 96, 720, 520, 18, 'rgba(16,12,40,0.9)', 'rgba(179,136,255,0.55)');
  text(ctx, '?  MYSTERY  ?', 780, 138, 15, '#c9a8ff', 'center', 800, 'Verdana, sans-serif');
  text(ctx, ev.def.title, 780, 178, 33, '#f2eaff', 'center', 800);
  wrapText(ctx, ev.def.text, 780, 238, 620, 25, 17.5, '#d9d2f2', 500);

  if (!ev.result) {
    ev.def.choices.forEach((choice, i) => {
      const y = 320 + i * 92;
      const hover = G.mouse.x >= 500 && G.mouse.x <= 1060 && G.mouse.y >= y && G.mouse.y <= y + 76;
      panel(ctx, 500, y, 560, 76, 14,
        hover ? 'rgba(52,36,96,0.95)' : 'rgba(30,22,64,0.9)',
        hover ? 'rgba(255,215,94,0.85)' : 'rgba(179,136,255,0.5)');
      text(ctx, choice.label, 780, y + 26, 19, '#ffffff', 'center', 700);
      text(ctx, choice.desc, 780, y + 53, 14.5, '#c9bce8', 'center', 500);
      G.hits.push({ x: 500, y, w: 560, h: 76, action: 'event-choice', data: i, priority: 3 });
    });
  } else {
    panel(ctx, 500, 330, 560, 130, 14, 'rgba(30,22,64,0.9)', 'rgba(179,136,255,0.5)');
    wrapText(ctx, ev.result, 780, 378, 500, 24, 17, '#f2eaff', 500);
    button(ctx, 780 - 110, 500, 220, 52, 'Descend  →', 'event-continue', null, { primary: true, size: 17 });
  }
}

export function drawTreasure(ctx) {
  const tr = G.treasure;
  drawBackdrop(ctx, { depth: 0.45 });
  text(ctx, 'A Sunken Strongbox', W / 2, 130, 38, '#eafcff', 'center', 800);
  // Chest
  const cx = W / 2, cy = 400;
  const t = G.time;
  if (tr.opened) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(cx, cy - 40, 8, cx, cy - 40, 280);
    lg.addColorStop(0, 'rgba(255,225,150,0.5)');
    lg.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(cx, cy - 40, 280, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 1.4) * 4);
  // Body
  const bg = ctx.createLinearGradient(0, -30, 0, 110);
  bg.addColorStop(0, '#7a4a26'); bg.addColorStop(1, '#4a2c14');
  ctx.fillStyle = bg;
  roundRect(ctx, -150, -16, 300, 126, 12); ctx.fill();
  ctx.strokeStyle = '#2e1a0a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 4; i++) ctx.fillRect(-150, 12 + i * 26, 300, 3);
  // Lid
  ctx.save();
  ctx.translate(0, -16);
  ctx.rotate(tr.opened ? -0.92 : 0);
  const lg2 = ctx.createLinearGradient(0, -84, 0, 0);
  lg2.addColorStop(0, '#8f5a30'); lg2.addColorStop(1, '#5c3a1c');
  ctx.fillStyle = lg2;
  ctx.beginPath();
  ctx.moveTo(-150, 0);
  ctx.quadraticCurveTo(-150, -84, 0, -88);
  ctx.quadraticCurveTo(150, -84, 150, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e1a0a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  // Gold pile when open
  if (tr.opened) {
    for (let i = 0; i < 26; i++) {
      const gx = -120 + (i * 47) % 240;
      const gy = -22 - ((i * 29) % 26);
      drawCoin(ctx, gx, gy, 11);
    }
  }
  // Bands + lock
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(-158, -20, 316, 12);
  ctx.fillRect(-112, -16, 20, 126);
  ctx.fillRect(92, -16, 20, 126);
  ctx.fillStyle = '#f2c14e';
  roundRect(ctx, -24, -34, 48, 54, 9); ctx.fill();
  ctx.strokeStyle = '#8a5f1c'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#5c3f10';
  ctx.beginPath(); ctx.arc(0, -12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-3.4, -12, 6.8, 16);
  ctx.restore();

  if (!tr.opened) {
    wrapText(ctx, 'Barnacles, a brass lock, and something inside that shifts '
      + 'when you lean close. It sounds like pages. It sounds like gold.',
      W / 2, 566, 620, 23, 16.5, '#cfeef7', 500);
    button(ctx, W / 2 - 130, 616, 260, 54, 'Open the Strongbox', 'treasure-open', null, { primary: true, size: 18 });
  } else {
    drawCoin(ctx, W / 2 - 120, 566, 13);
    text(ctx, `+${tr.gold} gold`, W / 2 - 96, 567, 19, COL.gold, 'left', 800, 'Verdana, sans-serif');
    if (tr.relic) {
      drawRelicIcon(ctx, RELICS[tr.relic], W / 2 + 66, 566, 21);
      text(ctx, RELICS[tr.relic].name, W / 2 + 96, 567, 18, '#ffffff', 'left', 700);
    }
    button(ctx, W / 2 - 110, 616, 220, 54, 'Descend  →', 'treasure-continue', null, { primary: true, size: 18 });
  }
}

// ---------------------------------------------------------------- end screens
export function drawEnd(ctx, won) {
  const run = G.run;
  drawBackdrop(ctx, { depth: won ? 0.08 : 0.85 });
  if (won) {
    ctx.save();
    ctx.translate(320, 440); ctx.scale(1.3, 1.3); ctx.translate(-320, -440);
    drawPlayer(ctx, 320, 440);
    ctx.restore();
  } else {
    const wraith = {
      kind: 'wraith', hue: 255, scale: 1.5, x: 320, y: 420,
      bobSeed: 0.4, flash: 0, dead: false, deathT: 0, phase: 1, lunge: 0,
    };
    drawEnemy(ctx, wraith);
  }
  ctx.save();
  ctx.shadowColor = won ? 'rgba(255,215,94,0.8)' : 'rgba(255,80,100,0.6)';
  ctx.shadowBlur = 26;
  text(ctx, won ? 'THE LAST PAGE TURNS' : 'THE TIDE TAKES YOU', 820, 150, 46,
    won ? '#ffe9a8' : '#ffb3c2', 'center', 800);
  ctx.restore();
  wrapText(ctx, won
    ? 'The Leviathan Librarian bows — actually bows — and shelves itself. '
      + 'Above you, impossibly, the library begins to drain toward dawn.'
    : 'Your deck drifts apart, page by page, into the dark between shelves. '
      + 'Somewhere below, a catalogue writes your name in fresh ink.',
    820, 212, 560, 25, 17, '#cfeef7', 500);

  const mins = Math.max(0, Math.round((performance.now() - run.startedAt) / 1000));
  const rows = [
    ['Floors descended', `${run.floor} / 13`],
    ['Guardians sunk', String(run.kills)],
    ['Cards in deck', String(run.deck.length)],
    ['Relics gathered', String(run.relics.length)],
    ['Gold earned', String(run.goldEarned)],
    ['Cards played', String(run.cardsPlayed)],
    ['Time below', `${Math.floor(mins / 60)}m ${String(mins % 60).padStart(2, '0')}s`],
  ];
  panel(ctx, 600, 268, 440, 272, 16, 'rgba(5,22,36,0.88)', 'rgba(242,193,78,0.5)');
  rows.forEach(([label, value], i) => {
    const y = 300 + i * 34;
    text(ctx, label, 640, y, 16, '#9fc6d4', 'left', 500);
    text(ctx, value, 1000, y, 16.5, '#ffffff', 'right', 700, 'Verdana, sans-serif');
  });
  text(ctx, 'SCORE', 820, 566, 15, COL.gold, 'center', 800, 'Verdana, sans-serif');
  text(ctx, String(scoreRun()), 820, 600, 42, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  button(ctx, 820 - 150, 640, 300, 54, 'Descend Again', 'again', null, { primary: true, size: 19 });
}

// ---------------------------------------------------------------- overlays
export function drawOverlay(ctx) {
  if (!G.overlay) return;
  ctx.save();
  ctx.fillStyle = 'rgba(2,10,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  if (G.overlay === 'help') drawHelp(ctx);
  else drawCardGrid(ctx);
}

function drawHelp(ctx) {
  panel(ctx, 290, 84, 700, 552, 18, 'rgba(7,30,48,0.97)', 'rgba(150,220,240,0.55)');
  text(ctx, 'How to Play', W / 2, 128, 32, '#eafcff', 'center', 800);
  const lines = [
    ['The Descent', 'Pick a glowing room on the chart. Battles earn gold and new cards; elites and strongboxes hide relics. Rest to heal or upgrade. The Leviathan waits on floor 13.'],
    ['Combat', 'You have 3 Energy each turn. Click a card to play it — attacks ask for a target when several enemies remain. Watch the intent bubble above each guardian: it shows exactly what they will do.'],
    ['Statuses', 'Vulnerable: take 50% more attack damage. Weak: deal 25% less. Brine: poison that ticks each turn and fades by 1. Block absorbs damage and resets each turn.'],
    ['Keywords', 'Sink: removed after use. Foam: dissolves if unplayed. Anchored: starts in hand. Chant: a lasting power for the fight.'],
    ['Keys', '1–9 play cards · E or Space ends turn · D deck · H help · M mute · Esc closes panels.'],
  ];
  let y = 176;
  for (const [title, body] of lines) {
    text(ctx, title, 340, y, 17.5, COL.gold, 'left', 700);
    const used = wrapText(ctx, body, 670, y + 24, 590, 20, 14.5, '#d9eef5', 500);
    y += 34 + used * 20 + 14;
  }
  button(ctx, W / 2 - 100, 566, 200, 48, 'Close', 'overlay-close', null, { primary: true, size: 17 });
}

function drawCardGrid(ctx) {
  const mode = G.overlay;
  let cards;
  let title;
  if (mode === 'deck') { cards = G.run.deck; title = `Your Deck (${cards.length})`; }
  else if (mode === 'draw') { cards = G.combat.drawPile; title = `Draw Pile (${cards.length}) — shuffled order hidden`; }
  else if (mode === 'discard') { cards = G.combat.discardPile; title = `Discard Pile (${cards.length})`; }
  else if (mode === 'upgrade') { cards = G.run.deck; title = 'Choose a card to upgrade'; }
  else { cards = G.run.deck; title = 'Choose a card to forget'; }

  panel(ctx, 110, 66, 1060, 588, 18, 'rgba(7,30,48,0.96)', 'rgba(150,220,240,0.5)');
  text(ctx, title, W / 2, 102, 27, '#eafcff', 'center', 800);
  const perRow = 7;
  const rows = Math.max(1, Math.ceil(cards.length / perRow));
  const scale = rows <= 2 ? 0.86 : rows === 3 ? 0.72 : 0.58;
  const spacingX = 146;
  const spacingY = 208 * scale + 14;
  const startY = 146 + 104 * scale;
  cards.forEach((card, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, cards.length - row * perRow);
    const col = i % perRow;
    const cx = W / 2 + (col - (inRow - 1) / 2) * spacingX;
    const cy = startY + row * spacingY;
    const eligible = mode === 'upgrade' ? !card.upgraded
      : (mode === 'remove-shop' || mode === 'remove-event') ? true : false;
    const hover = Math.abs(G.mouse.x - cx) < 70 && Math.abs(G.mouse.y - cy) < 100 * scale;
    drawCard(ctx, card, cx, cy, scale, {
      glow: eligible && hover,
      dim: (mode === 'upgrade' && card.upgraded),
    });
    if (eligible) {
      G.hits.push({
        x: cx - 72, y: cy - 104 * scale, w: 144, h: 208 * scale,
        action: mode === 'upgrade' ? 'pick-upgrade' : 'pick-remove',
        data: i, priority: 6,
      });
    }
  });
  if (!cards.length) text(ctx, 'Nothing here but bubbles.', W / 2, 360, 18, '#9fc6d4', 'center', 500);
  button(ctx, W / 2 - 100, 596, 200, 46, 'Close  (Esc)', 'overlay-close', null, { size: 16 });
}

// ---------------------------------------------------------------- fx layer
export function drawFx(ctx) {
  for (const p of G.particles) {
    const a = 1 - p.t / p.life;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.7), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const f of G.floaters) {
    const a = f.t < 0.15 ? f.t / 0.15 : Math.max(0, 1 - (f.t - 0.55) / 0.7);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 6;
    text(ctx, f.text, f.x, f.y, f.big ? 30 : 21, f.color, 'center', 800, 'Verdana, sans-serif');
    ctx.restore();
  }
  if (G.banner) {
    const t = G.banner.t;
    const a = t < 0.3 ? t / 0.3 : t > 1.9 ? Math.max(0, (2.4 - t) / 0.5) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, W / 2 - 340, 236, 680, G.banner.sub ? 104 : 76, 16,
      'rgba(5,20,34,0.82)', 'rgba(242,193,78,0.65)');
    text(ctx, G.banner.text, W / 2, G.banner.sub ? 272 : 274, 36, '#ffe9a8', 'center', 800);
    if (G.banner.sub) text(ctx, G.banner.sub, W / 2, 310, 17, '#cfeef7', 'center', 500);
    ctx.restore();
  }
  if (G.toast) {
    const t = G.toast.t;
    const a = t < 0.2 ? t / 0.2 : t > 2.1 ? Math.max(0, (2.6 - t) / 0.5) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, W / 2 - 260, H - 64, 520, 42, 21, 'rgba(5,20,34,0.92)', 'rgba(150,220,240,0.6)');
    text(ctx, G.toast.text, W / 2, H - 42, 16.5, '#eaf6fa', 'center', 600);
    ctx.restore();
  }
  void cardDef;
}

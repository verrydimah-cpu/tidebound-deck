// Combat screen rendering: actors, intents, hand fan, piles, energy.
import { W, H, COL, clamp } from './config.js';
import { G } from './state.js';
import { drawBackdrop, panel, roundRect, text } from './render-backdrop.js';
import { drawCard, drawCardBack, CARD_W } from './render-cards.js';
import { drawPlayer, drawEnemy, hpBar, statusPips } from './render-actors.js';
import { PLAYER_POS, canPlay, livingEnemies } from './combat.js';
import { needsTarget } from './cards.js';

export function button(ctx, x, y, w, h, label, action, data = null, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  if (hover && !opts.disabled) { ctx.shadowColor = 'rgba(255,215,94,0.75)'; ctx.shadowBlur = 16; }
  roundRect(ctx, x, y, w, h, 11);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.disabled) { g.addColorStop(0, '#3c4a55'); g.addColorStop(1, '#28333c'); }
  else if (opts.primary) { g.addColorStop(0, '#f2c14e'); g.addColorStop(1, '#c98f2b'); }
  else { g.addColorStop(0, hover ? '#175d7d' : '#114863'); g.addColorStop(1, hover ? '#0e425c' : '#0a3349'); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.primary ? '#ffe9a8' : 'rgba(160,225,245,0.55)';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 18,
    opts.disabled ? '#93a5b1' : opts.primary ? '#3a2a08' : '#eaf6fa', 'center', 700);
  ctx.restore();
  if (!opts.disabled) G.hits.push({ x, y, w, h, action, data });
  return hover;
}

export function drawCombat(ctx) {
  const c = G.combat;
  const run = G.run;
  drawBackdrop(ctx, { depth: 0.25 + run.floor * 0.05 });

  // Turn / floor ribbon
  panel(ctx, W / 2 - 150, 58, 300, 34, 17, 'rgba(5,22,36,0.78)');
  text(ctx, `Floor ${run.floor}  ·  Turn ${c.turn}  ·  ${c.phase === 'player' ? 'Your move' : c.phase === 'enemy' ? 'Enemy move' : ''}`,
    W / 2, 76, 16.5, '#cfeef7', 'center', 600);

  // Player
  drawPlayer(ctx, PLAYER_POS.x, PLAYER_POS.y);
  text(ctx, 'The Tide-Witch Archivist', PLAYER_POS.x, PLAYER_POS.y + 140, 15, '#d9f2f8', 'center', 600);
  hpBar(ctx, PLAYER_POS.x, PLAYER_POS.y + 152, 168, run.hp, run.maxHp, c.block);
  statusPips(ctx, PLAYER_POS.x, PLAYER_POS.y + 188, [
    { label: 'STR', n: c.strength, color: '#ffd75e' },
    { label: 'VUL', n: c.vuln, color: '#ff8aa0' },
    { label: 'WEAK', n: c.weak, color: '#c9a8ff' },
    { label: 'BRINE', n: c.brine, color: '#7fe07a' },
  ]);
  // Active chants
  c.powers.forEach((p, i) => {
    const x = 66 + i * 8, y = 150 + i * 30;
    panel(ctx, 34, y - 13, 196, 26, 13, 'rgba(44,24,74,0.82)', 'rgba(179,136,255,0.6)');
    text(ctx, `✦ ${p.name}`, 132, y + 1, 13.5, '#e2d2ff', 'center', 600);
    void x;
  });

  // Enemies
  c.enemies.forEach((e, i) => {
    drawEnemy(ctx, e);
    if (e.hp <= 0) return;
    drawIntent(ctx, e, e.x, e.y - 116 * e.scale);
    text(ctx, e.name, e.x, e.y + 134 * e.scale, 16, '#eaf6fa', 'center', 700);
    if (e.def.elite || e.def.boss) {
      text(ctx, e.def.boss ? `— Phase ${e.phase} —` : '— Elite —', e.x, e.y + 154 * e.scale, 12.5,
        e.def.boss ? '#ff8aa0' : '#ffb35c', 'center', 600);
    }
    hpBar(ctx, e.x, e.y + 146 * e.scale + (e.def.elite || e.def.boss ? 16 : 0),
      e.def.boss ? 250 : 168, e.hp, e.maxHp, e.block);
    statusPips(ctx, e.x, e.y + 182 * e.scale + (e.def.elite || e.def.boss ? 16 : 0), [
      { label: 'STR', n: e.strength, color: '#ffd75e' },
      { label: 'VUL', n: e.vuln, color: '#ff8aa0' },
      { label: 'WEAK', n: e.weak, color: '#c9a8ff' },
      { label: 'BRINE', n: e.brine, color: '#7fe07a' },
    ]);
    // Targeting reticle
    if (G.selectedCard !== null) {
      const pulse = 1 + Math.sin(G.time * 6) * 0.06;
      ctx.save();
      ctx.strokeStyle = '#ffd75e';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -G.time * 40;
      ctx.beginPath();
      ctx.arc(e.x, e.y - 10, 104 * e.scale * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      G.hits.push({ x: e.x - 100 * e.scale, y: e.y - 130 * e.scale, w: 200 * e.scale, h: 250 * e.scale, action: 'enemy', data: i, priority: 1 });
    }
  });

  if (G.selectedCard !== null) {
    panel(ctx, W / 2 - 210, 104, 420, 36, 18, 'rgba(58,42,8,0.88)', 'rgba(255,215,94,0.8)');
    text(ctx, 'Choose a target  (Esc to cancel)', W / 2, 123, 17, '#ffe9a8', 'center', 700);
  }

  drawEnergyOrb(ctx, 118, 612, c.energy, c.maxEnergy);
  drawPile(ctx, 52, 470, c.drawPile.length, 'Draw', 'pile-draw');
  drawPile(ctx, W - 52, 470, c.discardPile.length, 'Discard', 'pile-discard', true);
  if (c.exhaustPile.length) {
    text(ctx, `Sunk: ${c.exhaustPile.length}`, W - 52, 560, 13, '#9fc6d4', 'center', 600, 'Verdana, sans-serif');
  }

  // End turn
  const canEnd = c.phase === 'player';
  button(ctx, W - 196, 592, 164, 54, canEnd ? 'End Turn  ⏎' : '…', 'endturn', null,
    { primary: canEnd, disabled: !canEnd, size: 19 });

  drawHand(ctx);
}

function drawIntent(ctx, e, x, y) {
  if (!e.intent) return;
  const intent = e.intent;
  let label = '';
  let color = '#ffb35c';
  if (intent.k === 'attack') {
    let dmg = intent.dmg + e.strength;
    if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
    label = intent.hits > 1 ? `${dmg} × ${intent.hits}` : `${dmg}`;
    color = '#ff7a66';
  } else if (intent.k === 'defend') { label = `${intent.block}`; color = '#7fd4ff'; }
  else if (intent.k === 'buff') { label = `+${intent.str} STR`; color = '#ffd75e'; }
  else if (intent.k === 'debuff') { label = intent.weak ? `Weak ${intent.weak}` : `Vuln ${intent.vuln}`; color = '#c9a8ff'; }
  else if (intent.k === 'brine') { label = `Brine ${intent.n}`; color = '#7fe07a'; }

  ctx.save();
  // Bubble
  const w = Math.max(64, label.length * 11 + 44);
  roundRect(ctx, x - w / 2, y - 19, w, 38, 19);
  ctx.fillStyle = 'rgba(5,18,30,0.88)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 17); ctx.lineTo(x + 7, y + 17); ctx.lineTo(x, y + 28);
  ctx.closePath();
  ctx.fillStyle = 'rgba(5,18,30,0.88)';
  ctx.fill();
  // Icon
  const ix = x - w / 2 + 21;
  ctx.translate(ix, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (intent.k === 'attack') {
    // crossed blades
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-8 * s, 9); ctx.lineTo(8 * s, -10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8 * s, -10); ctx.lineTo(3 * s, -9); ctx.lineTo(7 * s, -4);
      ctx.closePath(); ctx.fill();
    }
  } else if (intent.k === 'defend') {
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(10, -8, 9, 2);
    ctx.quadraticCurveTo(8, 10, 0, 13);
    ctx.quadraticCurveTo(-8, 10, -9, 2);
    ctx.quadraticCurveTo(-10, -8, 0, -11);
    ctx.fill();
  } else if (intent.k === 'buff') {
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(9, 0); ctx.lineTo(3.4, 0); ctx.lineTo(3.4, 11);
    ctx.lineTo(-3.4, 11); ctx.lineTo(-3.4, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
  } else if (intent.k === 'debuff') {
    ctx.beginPath();
    ctx.moveTo(0, 12); ctx.lineTo(9, 0); ctx.lineTo(3.4, 0); ctx.lineTo(3.4, -11);
    ctx.lineTo(-3.4, -11); ctx.lineTo(-3.4, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(9, 1, 6, 7);
    ctx.quadraticCurveTo(0, 13, -6, 7);
    ctx.quadraticCurveTo(-9, 1, 0, -12);
    ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x + 14, y + 1, 16.5, '#ffffff', 'center', 800, 'Verdana, sans-serif');
}

function drawEnergyOrb(ctx, x, y, energy, maxEnergy) {
  const pulse = 1 + Math.sin(G.time * 3.2) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  const g = ctx.createRadialGradient(-12, -14, 4, 0, 0, 46);
  g.addColorStop(0, '#fff6cf');
  g.addColorStop(0.45, '#ffd75e');
  g.addColorStop(1, '#b9822e');
  ctx.shadowColor = 'rgba(255,215,94,0.85)';
  ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#6b4d16'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(107,77,22,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${energy}`, 0, -4, 34, '#3a2a08', 'center', 800);
  text(ctx, `/ ${maxEnergy}`, 0, 20, 14, '#6b4d16', 'center', 700, 'Verdana, sans-serif');
  ctx.restore();
  text(ctx, 'ENERGY', x, y + 60, 12, '#ffe9a8', 'center', 700, 'Verdana, sans-serif');
}

function drawPile(ctx, x, y, count, label, action, faceUp = false) {
  ctx.save();
  if (faceUp) {
    roundRect(ctx, x - 34, y - 48, 68, 96, 8);
    ctx.fillStyle = '#e8d9b0';
    ctx.fill();
    ctx.strokeStyle = '#8a6f3c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,40,0.6)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x - 24, y - 30 + i * 14); ctx.lineTo(x + 24, y - 30 + i * 14); ctx.stroke();
    }
  } else {
    drawCardBack(ctx, x, y, 0.46);
  }
  // Count badge
  ctx.beginPath(); ctx.arc(x + 30, y - 42, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#0a3349'; ctx.fill();
  ctx.strokeStyle = COL.gold; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, String(count), x + 30, y - 41, 15, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  text(ctx, label, x, y + 62, 13, '#cfeef7', 'center', 600, 'Verdana, sans-serif');
  ctx.restore();
  G.hits.push({ x: x - 40, y: y - 54, w: 80, h: 108, action, data: null });
}

function drawHand(ctx) {
  const c = G.combat;
  const hand = c.hand;
  const n = hand.length;
  if (!n) {
    if (c.phase === 'player') text(ctx, 'Your hand is empty — End Turn', W / 2, 640, 17, '#9fc6d4', 'center', 600);
    return;
  }
  const spacing = Math.min(110, 760 / Math.max(1, n - 0.4));
  const totalW = spacing * (n - 1);
  const startX = W / 2 + 38 - totalW / 2;
  const rects = hand.map((card, i) => {
    const cx = startX + i * spacing;
    const fan = n > 1 ? (i / (n - 1) - 0.5) : 0;
    return { cx, cy: 656 + Math.abs(fan) * 24, rot: fan * 0.16, fan };
  });
  // Hover: topmost card under mouse
  let hoverIndex = -1;
  for (let i = n - 1; i >= 0; i--) {
    const r = rects[i];
    if (Math.abs(G.mouse.x - r.cx) < CARD_W * 0.5 && G.mouse.y > r.cy - 118 && G.mouse.y < H) {
      hoverIndex = i;
      break;
    }
  }
  G.hoverCard = hoverIndex;
  const order = hand.map((_, i) => i).sort((a, b) => (a === hoverIndex ? 1 : 0) - (b === hoverIndex ? 1 : 0));
  for (const i of order) {
    const card = hand[i];
    const r = rects[i];
    const isHover = i === hoverIndex;
    const isSelected = G.selectedCard === i;
    const playable = canPlay(card) && c.phase === 'player';
    const lift = isHover ? -52 : isSelected ? -34 : 0;
    const drawT = card.drawT !== undefined ? Math.min(1, card.drawT) : 1;
    const slideY = (1 - drawT) * 130;
    const scale = (isHover ? 1.06 : 0.94) * (0.7 + drawT * 0.3);
    drawCard(ctx, card, r.cx, r.cy + lift + slideY, scale, {
      rot: isHover || isSelected ? 0 : r.rot,
      affordable: playable,
      dim: !playable && c.phase === 'player',
      glow: isHover && playable,
      selected: isSelected,
    });
    // Number key hint
    if (i < 9) {
      ctx.save();
      ctx.beginPath(); ctx.arc(r.cx - 60, r.cy + lift + 88, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5,18,30,0.85)'; ctx.fill();
      ctx.strokeStyle = 'rgba(160,225,245,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      text(ctx, String(i + 1), r.cx - 60, r.cy + lift + 89, 12, '#cfeef7', 'center', 700, 'Verdana, sans-serif');
      ctx.restore();
    }
    G.hits.push({
      x: r.cx - spacing / 2, y: r.cy - 112, w: spacing, h: 190,
      action: 'card', data: i, priority: isHover ? 3 : 2,
    });
  }
  void clamp;
  void needsTarget;
}

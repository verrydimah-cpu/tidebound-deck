// Parchment-and-ink card rendering with procedural art panels.
import { COL, RARITY_COLOR } from './config.js';
import { cardDef } from './cards.js';
import { roundRect, text, wrapText } from './render-backdrop.js';
import { G } from './state.js';

export const CARD_W = 148;
export const CARD_H = 208;

export function drawCard(ctx, card, cx, cy, scale = 1, opts = {}) {
  const def = cardDef(card);
  const w = CARD_W * scale;
  const h = CARD_H * scale;
  ctx.save();
  ctx.translate(cx, cy);
  if (opts.rot) ctx.rotate(opts.rot);

  // Shadow + glow
  ctx.save();
  ctx.shadowColor = opts.glow ? `hsla(${def.hue},95%,70%,0.9)` : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.glow ? 26 : 14;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12 * scale);
  const pg = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  pg.addColorStop(0, '#f7ecd0');
  pg.addColorStop(0.55, COL.parchment);
  pg.addColorStop(1, '#e2cb9c');
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore();

  // Frame
  roundRect(ctx, -w / 2, -h / 2, w, h, 12 * scale);
  ctx.strokeStyle = opts.selected ? '#ffd75e' : `hsl(${def.hue},45%,32%)`;
  ctx.lineWidth = (opts.selected ? 3.4 : 2.2) * scale;
  ctx.stroke();
  roundRect(ctx, -w / 2 + 5 * scale, -h / 2 + 5 * scale, w - 10 * scale, h - 10 * scale, 9 * scale);
  ctx.strokeStyle = `hsla(${def.hue},50%,40%,0.45)`;
  ctx.lineWidth = 1 * scale;
  ctx.stroke();

  // Name banner
  const bannerH = 27 * scale;
  ctx.save();
  roundRect(ctx, -w / 2 + 7 * scale, -h / 2 + 7 * scale, w - 14 * scale, bannerH, 6 * scale);
  const bg = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + bannerH);
  bg.addColorStop(0, `hsl(${def.hue},52%,30%)`);
  bg.addColorStop(1, `hsl(${def.hue},58%,20%)`);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
  const nameSize = (def.name.length > 15 ? 13.5 : 15.5) * scale;
  text(ctx, def.name, 4 * scale, -h / 2 + 7 * scale + bannerH / 2 + 1, nameSize, '#fdf6e0', 'center', 700);

  // Art panel
  const artY = -h / 2 + 40 * scale;
  const artH = 82 * scale;
  ctx.save();
  roundRect(ctx, -w / 2 + 9 * scale, artY, w - 18 * scale, artH, 7 * scale);
  ctx.clip();
  drawCardArt(ctx, def, -w / 2 + 9 * scale, artY, w - 18 * scale, artH, scale);
  ctx.restore();
  roundRect(ctx, -w / 2 + 9 * scale, artY, w - 18 * scale, artH, 7 * scale);
  ctx.strokeStyle = `hsla(${def.hue},45%,30%,0.7)`;
  ctx.lineWidth = 1.2 * scale;
  ctx.stroke();

  // Type ribbon + rarity gem
  const ribY = artY + artH + 11 * scale;
  text(ctx, def.type.toUpperCase(), 0, ribY, 10.5 * scale, `hsl(${def.hue},55%,30%)`, 'center', 700, 'Verdana, sans-serif');
  ctx.save();
  ctx.translate(0, ribY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = RARITY_COLOR[def.rarity];
  ctx.strokeStyle = 'rgba(28,43,58,0.6)';
  ctx.lineWidth = 1;
  const gs = 5.5 * scale;
  ctx.fillRect(-w / 2 + 16 * scale - gs / 2, -gs / 2, gs, gs);
  ctx.strokeRect(-w / 2 + 16 * scale - gs / 2, -gs / 2, gs, gs);
  ctx.fillRect(w / 2 - 16 * scale - gs / 2, -gs / 2, gs, gs);
  ctx.strokeRect(w / 2 - 16 * scale - gs / 2, -gs / 2, gs, gs);
  ctx.restore();

  // Rules text
  wrapText(ctx, def.text, 0, ribY + 22 * scale, w - 24 * scale, 16.5 * scale, 13 * scale, COL.ink, 500);

  // Cost orb
  const orbR = 17 * scale;
  const ox = -w / 2 + 4 * scale;
  const oy = -h / 2 + 4 * scale;
  const og = ctx.createRadialGradient(ox - 5 * scale, oy - 6 * scale, 2, ox, oy, orbR);
  const affordable = opts.affordable !== false;
  og.addColorStop(0, affordable ? '#fff3c4' : '#c8cdd2');
  og.addColorStop(0.55, affordable ? COL.energy : '#8b939c');
  og.addColorStop(1, affordable ? COL.goldDark : '#5c646d');
  ctx.save();
  ctx.shadowColor = affordable ? 'rgba(255,215,94,0.8)' : 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = affordable ? 12 : 4;
  ctx.beginPath();
  ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
  ctx.fillStyle = og;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
  ctx.strokeStyle = '#6b4d16';
  ctx.lineWidth = 1.8 * scale;
  ctx.stroke();
  text(ctx, String(def.cost), ox, oy + 1, 19 * scale, '#3a2a08', 'center', 800, 'Georgia, serif');

  if (opts.dim) {
    roundRect(ctx, -w / 2, -h / 2, w, h, 12 * scale);
    ctx.fillStyle = 'rgba(10,24,38,0.42)';
    ctx.fill();
  }
  ctx.restore();
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function drawCardBack(ctx, cx, cy, scale = 1, rot = 0) {
  const w = CARD_W * scale, h = CARD_H * scale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12 * scale);
  const g = ctx.createRadialGradient(0, 0, 8, 0, 0, h * 0.7);
  g.addColorStop(0, '#14506e');
  g.addColorStop(1, '#062338');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = COL.gold;
  ctx.lineWidth = 2 * scale;
  ctx.stroke();
  // Spiral shell emblem
  ctx.strokeStyle = 'rgba(242,193,78,0.9)';
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 5.2; a += 0.12) {
    const r = 3 + a * 3.4 * scale;
    const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.92;
    if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  text(ctx, 'TIDEBOUND', 0, h / 2 - 20 * scale, 11 * scale, 'rgba(191,238,242,0.85)', 'center', 700, 'Verdana, sans-serif');
  ctx.restore();
}

// Procedural iconic scenes per card art key.
function drawCardArt(ctx, def, x, y, w, h, scale) {
  const t = G.time;
  const hue = def.hue;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, `hsl(${hue},62%,34%)`);
  g.addColorStop(1, `hsl(${hue},70%,14%)`);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // light rays + bubbles in every panel
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(200,245,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y); ctx.lineTo(x + w * 0.52, y);
  ctx.lineTo(x + w * 0.78, y + h); ctx.lineTo(x + w * 0.44, y + h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(230,250,255,0.55)';
  for (let i = 0; i < 7; i++) {
    const bx = x + ((i * 37 + hue) % 100) / 100 * w;
    const by = y + h - ((i * 23 + Math.floor(t * 14)) % Math.floor(h));
    ctx.beginPath(); ctx.arc(bx, by, 1.4 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }

  const cx = x + w / 2, cy = y + h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const ink = `hsl(${hue},85%,82%)`;
  const dark = `hsl(${hue},70%,16%)`;
  ctx.lineCap = 'round';
  switch (def.art) {
    case 'slash': case 'lash': {
      ctx.strokeStyle = ink; ctx.lineWidth = 5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-34 + i * 10, 26);
        ctx.quadraticCurveTo(6 + i * 8, -4, 36 + i * 6, -28);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      star(ctx, 30, -24, 7);
      break;
    }
    case 'wave': case 'foam': {
      for (let row = 0; row < 3; row++) {
        ctx.strokeStyle = `hsla(${hue},90%,${78 - row * 14}%,0.95)`;
        ctx.lineWidth = 4.5 - row * 0.7;
        ctx.beginPath();
        for (let px = -52; px <= 52; px += 4) {
          const py = -16 + row * 17 + Math.sin(px * 0.09 + row * 1.6 + t * 1.6) * 7;
          if (px === -52) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    }
    case 'shell': {
      ctx.fillStyle = `hsl(${hue},65%,62%)`;
      ctx.strokeStyle = dark; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 30);
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.18) {
        const r = 42 + Math.sin(a * 7) * 4;
        ctx.lineTo(Math.cos(a) * r, 30 + Math.sin(a) * r * 0.95);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = `hsla(${hue},60%,30%,0.7)`;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(0, 28); ctx.lineTo(i * 13, -14 - (3 - Math.abs(i)) * 5); ctx.stroke();
      }
      break;
    }
    case 'swirl': {
      ctx.strokeStyle = ink; ctx.lineWidth = 4;
      for (let arm = 0; arm < 3; arm++) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 1.7; a += 0.14) {
          const r = 4 + a * 8.4;
          const px = Math.cos(a + arm * 2.1 + t * 0.7) * r;
          const py = Math.sin(a + arm * 2.1 + t * 0.7) * r * 0.72;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    }
    case 'eel': case 'serpent': {
      ctx.strokeStyle = ink; ctx.lineWidth = 9;
      ctx.beginPath();
      for (let px = -48; px <= 40; px += 4) {
        const py = Math.sin(px * 0.07 + t * 2.2) * 15;
        if (px === -48) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.ellipse(44, Math.sin(40 * 0.07 + t * 2.2) * 15, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.arc(47, Math.sin(40 * 0.07 + t * 2.2) * 15 - 2, 2.2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moon': {
      ctx.fillStyle = '#f7ecd0';
      ctx.beginPath(); ctx.arc(0, -6, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `hsl(${hue},62%,30%)`;
      ctx.beginPath(); ctx.arc(13, -13, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let px = -48; px <= 48; px += 4) {
        const py = 26 + Math.sin(px * 0.1 + t * 1.8) * 4.5;
        if (px === -48) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      star(ctx, -36, -24, 5); star(ctx, 38, 8, 4);
      break;
    }
    case 'maw': case 'teeth': {
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fdf6e0';
      for (let i = 0; i < 7; i++) {
        const tx = -36 + i * 12;
        ctx.beginPath(); ctx.moveTo(tx, -24 + Math.abs(i - 3) * 3); ctx.lineTo(tx + 6, -24 + Math.abs(i - 3) * 3); ctx.lineTo(tx + 3, -8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(tx, 24 - Math.abs(i - 3) * 3); ctx.lineTo(tx + 6, 24 - Math.abs(i - 3) * 3); ctx.lineTo(tx + 3, 9); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = `hsla(${hue},90%,65%,0.8)`;
      ctx.beginPath(); ctx.ellipse(0, 12, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'pearl': {
      const pg2 = ctx.createRadialGradient(-8, -10, 3, 0, 0, 30);
      pg2.addColorStop(0, '#ffffff'); pg2.addColorStop(0.6, `hsl(${hue},70%,82%)`); pg2.addColorStop(1, `hsl(${hue},55%,55%)`);
      ctx.fillStyle = pg2;
      ctx.beginPath(); ctx.arc(0, -2, 27, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(-10, -13, 6, 0, Math.PI * 2); ctx.fill();
      star(ctx, 26, -22, 6);
      break;
    }
    case 'eye': {
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath();
      ctx.moveTo(-44, 0); ctx.quadraticCurveTo(0, -34, 44, 0); ctx.quadraticCurveTo(0, 34, -44, 0);
      ctx.fill();
      ctx.fillStyle = `hsl(${hue},75%,45%)`;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0a1622';
      ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-4, -5, 3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'dart': case 'harpoon': {
      ctx.save(); ctx.rotate(-0.6);
      ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.moveTo(26, -9); ctx.lineTo(50, 0); ctx.lineTo(26, 9); ctx.lineTo(32, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `hsla(${hue},90%,80%,0.7)`; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(-46 - i * 6, -8 + i * 8); ctx.lineTo(-30 - i * 6, -8 + i * 8); ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'bloom': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.25;
        ctx.fillStyle = `hsla(${hue},80%,${62 + (i % 2) * 12}%,0.92)`;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 22, Math.sin(a) * 18, 15, 8, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'coral': {
      ctx.strokeStyle = `hsl(${hue},80%,68%)`; ctx.lineWidth = 6;
      branch(ctx, 0, 34, -Math.PI / 2, 34, 3);
      ctx.strokeStyle = `hsl(${hue + 30},80%,72%)`;
      branch(ctx, -26, 34, -Math.PI / 2 - 0.4, 24, 2);
      branch(ctx, 26, 34, -Math.PI / 2 + 0.4, 24, 2);
      break;
    }
    case 'bolt': {
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.moveTo(8, -38); ctx.lineTo(-16, 6); ctx.lineTo(-2, 6); ctx.lineTo(-10, 38);
      ctx.lineTo(18, -8); ctx.lineTo(3, -8); ctx.closePath(); ctx.fill();
      break;
    }
    case 'bubbles': {
      for (let i = 0; i < 9; i++) {
        const bx = -38 + (i * 19) % 76;
        const by = 26 - ((i * 17 + Math.floor(t * 22)) % 58);
        ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(bx, by, 4 + (i % 4) * 2.4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(bx - 2, by - 2.5, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'choir': {
      for (let i = -1; i <= 1; i++) {
        const hx = i * 30, hy = i === 0 ? -12 : 2;
        ctx.fillStyle = `hsla(${hue},70%,80%,0.95)`;
        ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(hx, hy + 6, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(hx - 7, hy - 4, 3.4, 3.4); ctx.fillRect(hx + 3.6, hy - 4, 3.4, 3.4);
        ctx.strokeStyle = `hsla(${hue},80%,85%,0.8)`; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(hx, hy + 22, 13, 0.25, Math.PI - 0.25); ctx.stroke();
      }
      break;
    }
    default: {
      ctx.strokeStyle = ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
      star(ctx, 0, 0, 12);
    }
  }
  ctx.restore();
}

function star(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,240,0.95)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.34;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function branch(ctx, x, y, angle, len, depth) {
  if (depth === 0 || len < 6) {
    ctx.fillStyle = 'rgba(255,240,220,0.95)';
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const nx = x + Math.cos(angle) * len;
  const ny = y + Math.sin(angle) * len;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
  branch(ctx, nx, ny, angle - 0.48, len * 0.72, depth - 1);
  branch(ctx, nx, ny, angle + 0.42, len * 0.76, depth - 1);
}

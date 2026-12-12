// Procedural deep-sea library backdrop: gradient, god rays, shelves, bubbles.
import { W, H } from './config.js';
import { G } from './state.js';

const bubbles = [];
const plankton = [];
for (let i = 0; i < 70; i++) {
  bubbles.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 4.5, s: 12 + Math.random() * 34, wob: Math.random() * 6.28 });
}
for (let i = 0; i < 110; i++) {
  plankton.push({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.8, ph: Math.random() * 6.28, hue: 160 + Math.random() * 90 });
}

export function drawBackdrop(ctx, opts = {}) {
  const t = G.time;
  const depth = opts.depth ?? 0.4; // 0 surface … 1 abyss
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, mix('#0d4a6b', '#04101e', depth));
  grad.addColorStop(0.45, mix('#0a3a5c', '#051a2e', depth));
  grad.addColorStop(1, mix('#062238', '#020a14', depth));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawGodRays(ctx, t, depth);
  drawShelves(ctx, t);
  drawArches(ctx);
  drawFloor(ctx, t);
  drawPlankton(ctx, t);
  drawBubbles(ctx, t);
  drawVignette(ctx);
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawGodRays(ctx, t, depth) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const alpha = 0.16 * (1 - depth * 0.75);
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 230 + Math.sin(t * 0.11 + i * 1.7) * 46;
    const wTop = 46 + i * 9;
    const wBot = 150 + i * 26;
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.92);
    g.addColorStop(0, `rgba(170,235,255,${alpha})`);
    g.addColorStop(1, 'rgba(170,235,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - wTop, -20);
    ctx.lineTo(x + wTop, -20);
    ctx.lineTo(x + wBot + 90, H * 0.92);
    ctx.lineTo(x - wBot + 90, H * 0.92);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawShelves(ctx, t) {
  // Silhouetted book stacks on both sides with faint glowing spines.
  for (const side of [0, 1]) {
    const baseX = side === 0 ? -30 : W - 150;
    for (let shelf = 0; shelf < 5; shelf++) {
      const y = 96 + shelf * 118;
      ctx.fillStyle = 'rgba(3,14,24,0.82)';
      ctx.fillRect(baseX, y + 78, 180, 12);
      let x = baseX + 8;
      let seed = shelf * 37 + side * 101;
      while (x < baseX + 158) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        const bw = 9 + (seed % 13);
        const bh = 52 + (seed >> 4) % 26;
        const hue = 180 + (seed >> 7) % 130;
        ctx.fillStyle = `hsla(${hue},42%,${13 + (seed >> 9) % 10}%,0.92)`;
        ctx.fillRect(x, y + 78 - bh, bw, bh);
        ctx.fillStyle = `hsla(${hue},80%,72%,${0.16 + 0.1 * Math.sin(t * 0.8 + seed % 7)})`;
        ctx.fillRect(x + 1.5, y + 78 - bh + 6, bw - 3, 2);
        x += bw + 2.5;
      }
    }
    // Leaning column
    ctx.fillStyle = 'rgba(4,18,30,0.9)';
    const cx = side === 0 ? 128 : W - 158;
    ctx.fillRect(cx, 40, 30, H - 40);
    ctx.fillRect(cx - 8, 40, 46, 22);
    ctx.fillRect(cx - 8, H - 96, 46, 22);
    ctx.strokeStyle = 'rgba(140,220,240,0.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + 6 + i * 7, 66);
      ctx.lineTo(cx + 6 + i * 7, H - 100);
      ctx.stroke();
    }
  }
}

function drawArches(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(6,26,42,0.85)';
  ctx.lineWidth = 34;
  for (const cx of [330, 640, 950]) {
    ctx.beginPath();
    ctx.arc(cx, 250, 215, Math.PI, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,225,245,0.10)';
  ctx.lineWidth = 2.5;
  for (const cx of [330, 640, 950]) {
    ctx.beginPath();
    ctx.arc(cx, 250, 196, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloor(ctx, t) {
  const y = 520;
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, 'rgba(16,70,96,0.55)');
  g.addColorStop(0.25, 'rgba(8,38,58,0.75)');
  g.addColorStop(1, 'rgba(2,10,18,0.95)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, H - y);
  // Caustic shimmer lines
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const yy = y + 8 + i * 7.4;
    const amp = 26 + i * 3;
    ctx.strokeStyle = `rgba(140,225,245,${0.10 - i * 0.003})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const off = Math.sin(x * 0.012 + t * 0.9 + i * 1.3) * amp * 0.16;
      if (x === 0) ctx.moveTo(x, yy + off); else ctx.lineTo(x, yy + off);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Scattered fallen books / debris
  let seed = 4242;
  for (let i = 0; i < 16; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const x = 90 + (seed % 1100);
    const yy = 548 + ((seed >> 5) % 130);
    const w = 26 + (seed >> 9) % 30;
    ctx.save();
    ctx.translate(x, yy);
    ctx.rotate(((seed >> 13) % 40 - 20) * 0.02);
    ctx.fillStyle = `hsla(${190 + (seed >> 3) % 120},40%,16%,0.8)`;
    ctx.fillRect(-w / 2, -4, w, 8);
    ctx.fillStyle = 'rgba(243,229,195,0.35)';
    ctx.fillRect(-w / 2 + 3, -2.5, w - 6, 2);
    ctx.restore();
  }
}

function drawPlankton(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of plankton) {
    const x = p.x + Math.sin(t * 0.24 + p.ph) * 16;
    const y = (p.y - t * 4 % H + H) % H;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + p.ph));
    ctx.fillStyle = `hsla(${p.hue},95%,76%,${0.5 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBubbles(ctx, t) {
  ctx.save();
  for (const b of bubbles) {
    const y = H - ((H - b.y + t * b.s) % (H + 30));
    const x = b.x + Math.sin(t * 1.4 + b.wob) * 7;
    ctx.strokeStyle = 'rgba(190,240,250,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, b.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(x - b.r * 0.35, y - b.r * 0.35, Math.max(0.6, b.r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.98);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,4,10,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function panel(ctx, x, y, w, h, r = 14, fill = 'rgba(6,26,42,0.88)', stroke = 'rgba(150,220,240,0.35)') {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size = 16, color = '#eaf6fa', align = 'center', weight = 600, font = 'Georgia, "Times New Roman", serif') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size = 15, color = '#1c2b3a', weight = 500) {
  ctx.save();
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  ctx.restore();
  return lines.length;
}

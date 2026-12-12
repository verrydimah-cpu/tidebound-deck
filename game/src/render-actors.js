// Vector-drawn original sea-library creatures + the tide-witch archivist.
import { G } from './state.js';
import { text, roundRect } from './render-backdrop.js';

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,6,12,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlayer(ctx, x, y, opts = {}) {
  const t = G.time;
  const bob = Math.sin(t * 1.5) * 5;
  shadow(ctx, x, y + 128, 74);
  ctx.save();
  ctx.translate(x, y + bob);
  if (opts.flash) ctx.globalAlpha = 0.75;

  // Cloak — layered flowing teal shapes
  for (let layer = 0; layer < 3; layer++) {
    const sway = Math.sin(t * 1.8 + layer) * (5 + layer * 3);
    const grad = ctx.createLinearGradient(0, -70, 0, 130);
    grad.addColorStop(0, ['#1b7f8c', '#14616e', '#0d4653'][layer]);
    grad.addColorStop(1, ['#0d4a58', '#093642', '#062730'][layer]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -78 + layer * 6);
    ctx.bezierCurveTo(44 - layer * 6, -52, 58 - layer * 8 + sway, 40, 44 - layer * 7 + sway, 126);
    ctx.quadraticCurveTo(18, 112 + Math.sin(t * 2.2 + layer * 2) * 5, 0, 124);
    ctx.quadraticCurveTo(-20, 110, -46 + layer * 7 - sway, 124);
    ctx.bezierCurveTo(-58 + layer * 8 - sway, 36, -42 + layer * 6, -54, 0, -78 + layer * 6);
    ctx.fill();
  }
  // Gold trim + belt
  ctx.strokeStyle = 'rgba(242,193,78,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-30, 20); ctx.quadraticCurveTo(0, 32, 30, 20);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(0, 27, 6, 0, Math.PI * 2); ctx.fill();

  // Hood + face in shadow with glowing eyes
  ctx.fillStyle = '#0d4a58';
  ctx.beginPath();
  ctx.moveTo(-34, -52);
  ctx.quadraticCurveTo(-38, -108, 2, -116);
  ctx.quadraticCurveTo(40, -108, 34, -50);
  ctx.quadraticCurveTo(16, -66, 0, -64);
  ctx.quadraticCurveTo(-18, -66, -34, -52);
  ctx.fill();
  ctx.fillStyle = '#f2d7b8';
  ctx.beginPath(); ctx.ellipse(1, -76, 19, 23, 0, 0, Math.PI * 2); ctx.fill();
  // Hair strands
  ctx.strokeStyle = '#274b63';
  ctx.lineWidth = 4;
  for (const sx of [-19, -15, 17, 21]) {
    ctx.beginPath();
    ctx.moveTo(sx, -96);
    ctx.quadraticCurveTo(sx + Math.sin(t * 2 + sx) * 4, -66, sx * 1.25, -38);
    ctx.stroke();
  }
  ctx.fillStyle = '#12303f';
  ctx.beginPath(); ctx.arc(-7, -78, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -78, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,70,60,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(1, -64, 5, 0.25, Math.PI - 0.25); ctx.stroke();
  // Circlet with pearl
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -84, 19, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  const pg = ctx.createRadialGradient(-2, -104, 1, 1, -101, 8);
  pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#9fd8e8');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(1, -101, 7, 0, Math.PI * 2); ctx.fill();

  // Arm + tide staff with glowing orb
  const staffSway = Math.sin(t * 1.5) * 3;
  ctx.strokeStyle = '#f2d7b8';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(24, -34); ctx.quadraticCurveTo(52, -16, 62, 8); ctx.stroke();
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(58 + staffSway, 116); ctx.lineTo(72 + staffSway, -96); ctx.stroke();
  ctx.strokeStyle = '#7a5730';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(60 + staffSway, 116); ctx.lineTo(74 + staffSway, -96); ctx.stroke();
  const orbPulse = 15 + Math.sin(t * 3) * 2.2;
  const og = ctx.createRadialGradient(74 + staffSway, -112, 2, 74 + staffSway, -112, orbPulse + 16);
  og.addColorStop(0, 'rgba(220,252,255,0.98)');
  og.addColorStop(0.4, 'rgba(110,220,240,0.85)');
  og.addColorStop(1, 'rgba(60,170,220,0)');
  ctx.fillStyle = og;
  ctx.beginPath(); ctx.arc(74 + staffSway, -112, orbPulse + 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eafcff';
  ctx.beginPath(); ctx.arc(74 + staffSway, -112, orbPulse * 0.55, 0, Math.PI * 2); ctx.fill();
  // Orbiting ink droplets
  for (let i = 0; i < 3; i++) {
    const a = t * 1.9 + (i / 3) * Math.PI * 2;
    ctx.fillStyle = 'rgba(140,230,250,0.9)';
    ctx.beginPath();
    ctx.arc(74 + staffSway + Math.cos(a) * 26, -112 + Math.sin(a) * 13, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Left arm reaching to the spell book
  ctx.strokeStyle = '#14616e';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-24, -30); ctx.quadraticCurveTo(-48, -8, -50, 4); ctx.stroke();
  ctx.strokeStyle = '#f2d7b8';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-50, 2); ctx.lineTo(-52, 10); ctx.stroke();
  // Spell book in other hand
  ctx.save();
  ctx.translate(-52, 6);
  ctx.rotate(-0.16 + Math.sin(t * 1.5) * 0.04);
  ctx.fillStyle = '#6e2434';
  roundRect(ctx, -24, -17, 48, 36, 4); ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, -20, -13, 40, 28, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.7)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-15, -7 + i * 6); ctx.lineTo(15, -7 + i * 6); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

export function drawEnemy(ctx, e) {
  const t = G.time;
  const bob = Math.sin(t * 1.6 + e.bobSeed) * 6;
  const lunge = e.lunge ? -Math.sin(Math.min(1, e.lunge) * Math.PI) * 46 : 0;
  const alpha = e.dead ? Math.max(0, 1 - e.deathT * 1.6) : 1;
  if (alpha <= 0) return;
  shadow(ctx, e.x, e.y + 118 * e.scale, 72 * e.scale * alpha);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(e.x + lunge, e.y + bob - (e.dead ? e.deathT * 34 : 0));
  ctx.scale(e.scale, e.scale);
  const flash = e.flash > 0.35;
  const body = (l) => flash ? '#ffffff' : `hsl(${e.hue},62%,${l}%)`;
  const dark = (l) => flash ? '#e8f4f8' : `hsl(${e.hue},58%,${l}%)`;

  switch (e.kind) {
    case 'jelly': drawJelly(ctx, t, e, body, dark); break;
    case 'angler': drawAngler(ctx, t, e, body, dark); break;
    case 'crab': drawCrab(ctx, t, e, body, dark); break;
    case 'eel': case 'serpent': drawSerpent(ctx, t, e, body, dark); break;
    case 'golem': drawGolem(ctx, t, e, body, dark); break;
    case 'moth': drawMoth(ctx, t, e, body, dark); break;
    case 'scribe': drawScribe(ctx, t, e, body, dark); break;
    case 'clam': drawClam(ctx, t, e, body, dark); break;
    case 'wraith': drawWraith(ctx, t, e, body, dark); break;
    case 'leviathan': drawLeviathan(ctx, t, e, body, dark); break;
    default: drawJelly(ctx, t, e, body, dark);
  }
  ctx.restore();
}

function eyes(ctx, positions, glow = '#ffe98a', r = 4) {
  for (const [x, y] of positions) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#101c26';
    ctx.beginPath(); ctx.arc(x - 1, y, r * 0.42, 0, Math.PI * 2); ctx.fill();
  }
}

function drawJelly(ctx, t, e, body, dark) {
  // Tentacles
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = -42 + i * 14;
    ctx.strokeStyle = `hsla(${e.hue},80%,72%,0.75)`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 18);
    for (let s = 1; s <= 4; s++) {
      ctx.lineTo(x + Math.sin(t * 2.4 + i * 1.3 + s * 1.1) * 9, 18 + s * 22);
    }
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(-14, -42, 6, 0, -16, 74);
  g.addColorStop(0, body(78)); g.addColorStop(0.6, body(56)); g.addColorStop(1, dark(34));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-56, 20);
  ctx.bezierCurveTo(-58, -44, -30, -76, 0, -76);
  ctx.bezierCurveTo(32, -76, 58, -42, 56, 20);
  for (let i = 0; i < 6; i++) {
    ctx.quadraticCurveTo(46 - i * 18.6, 34, 37 - i * 18.6, 20);
  }
  ctx.closePath(); ctx.fill();
  // Inner ink swirls + spots
  ctx.strokeStyle = `hsla(${e.hue},90%,86%,0.65)`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-18 + i * 18, -30 + (i % 2) * 14, 9 - i, t * 0.8, t * 0.8 + 4.2);
    ctx.stroke();
  }
  eyes(ctx, [[-16, -22], [16, -22]], '#c8f7ff', 5);
  ctx.strokeStyle = dark(22); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -4, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
}

function drawAngler(ctx, t, e, body, dark) {
  // Tail fin
  ctx.fillStyle = dark(36);
  ctx.beginPath();
  ctx.moveTo(46, 0); ctx.lineTo(84, -34 + Math.sin(t * 3) * 6); ctx.lineTo(78, 4);
  ctx.lineTo(86, 34 - Math.sin(t * 3) * 6); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -56, 0, 56);
  g.addColorStop(0, body(58)); g.addColorStop(1, dark(26));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly + scales
  ctx.fillStyle = `hsla(${e.hue},70%,80%,0.5)`;
  ctx.beginPath(); ctx.ellipse(-6, 22, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `hsla(${e.hue},60%,30%,0.55)`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(6 + i * 13, -16 + (i % 2) * 20, 13, -0.9, 0.9); ctx.stroke();
  }
  // Mouth with needle teeth
  ctx.fillStyle = '#2a0f16';
  ctx.beginPath(); ctx.ellipse(-38, 14, 26, 17, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  for (let i = 0; i < 6; i++) {
    const tx = -58 + i * 8.4;
    ctx.beginPath(); ctx.moveTo(tx, 2); ctx.lineTo(tx + 4, 2); ctx.lineTo(tx + 2, 15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx, 27); ctx.lineTo(tx + 4, 27); ctx.lineTo(tx + 2, 15); ctx.closePath(); ctx.fill();
  }
  eyes(ctx, [[-30, -24]], '#ffe98a', 5.5);
  // Lure
  ctx.strokeStyle = dark(30); ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.quadraticCurveTo(-44, -84, -70, -70 + Math.sin(t * 2.2) * 6);
  ctx.stroke();
  const ly = -68 + Math.sin(t * 2.2) * 6;
  const lg = ctx.createRadialGradient(-72, ly, 1, -72, ly, 30);
  lg.addColorStop(0, 'rgba(255,248,200,1)');
  lg.addColorStop(0.35, 'rgba(255,214,110,0.85)');
  lg.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(-72, ly, 30, 0, Math.PI * 2); ctx.fill();
  // Fins
  ctx.fillStyle = `hsla(${e.hue},75%,62%,0.85)`;
  ctx.beginPath();
  ctx.moveTo(2, 30); ctx.quadraticCurveTo(-16, 62 + Math.sin(t * 3.4) * 5, -34, 52);
  ctx.quadraticCurveTo(-14, 36, 2, 30); ctx.fill();
}

function drawCrab(ctx, t, e, body, dark) {
  // Legs
  ctx.strokeStyle = dark(30); ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const hipX = side * (34 + i * 10);
      const footX = side * (72 + i * 14);
      const lift = Math.max(0, Math.sin(t * 4 + i * 2 + (side > 0 ? 3 : 0))) * 8;
      ctx.beginPath();
      ctx.moveTo(hipX, 30);
      ctx.quadraticCurveTo(side * 66, 18, footX, 76 - lift);
      ctx.stroke();
    }
  }
  // Claws — one holds a tiny shield, one a spear (knight!)
  for (const side of [-1, 1]) {
    const cx = side * 74, cy = -6 + Math.sin(t * 2 + side) * 4;
    ctx.strokeStyle = dark(34); ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(side * 40, 8); ctx.quadraticCurveTo(side * 66, 2, cx, cy + 12); ctx.stroke();
    ctx.fillStyle = body(56);
    ctx.beginPath(); ctx.ellipse(cx, cy, 24, 19, side * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + side * 6, cy - 14);
    ctx.quadraticCurveTo(cx + side * 34, cy - 26, cx + side * 30, cy - 2);
    ctx.quadraticCurveTo(cx + side * 18, cy + 2, cx + side * 8, cy + 4);
    ctx.closePath(); ctx.fill();
  }
  // Shell body
  const g = ctx.createRadialGradient(-16, -34, 8, 0, 0, 84);
  g.addColorStop(0, body(66)); g.addColorStop(1, dark(30));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 2, 60, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `hsla(${e.hue},60%,26%,0.7)`; ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(0, 2, 60 - Math.abs(i) * 4, 46, 0, Math.PI * (0.5 + i * 0.16), Math.PI * (0.5 + i * 0.16) + 0.01);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i * 20, -38); ctx.quadraticCurveTo(i * 26, 0, i * 18, 40); ctx.stroke();
  }
  // Barnacle crest + eye stalks
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-22 + i * 11, -40 - Math.sin(i / 4 * Math.PI) * 7, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = dark(30); ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(-18, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(18, -58); ctx.stroke();
  eyes(ctx, [[-19, -62], [19, -62]], '#ffe98a', 5);
  // Knight plume
  ctx.fillStyle = '#b03a4b';
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.quadraticCurveTo(30, -74 + Math.sin(t * 3) * 4, 52, -58);
  ctx.quadraticCurveTo(28, -56, 4, -38);
  ctx.closePath(); ctx.fill();
}

function drawSerpent(ctx, t, e, body, dark) {
  ctx.lineCap = 'round';
  // Coiled body
  for (let seg = 0; seg < 26; seg++) {
    const p = seg / 25;
    const x = 58 - p * 128;
    const y = 52 - p * 96 + Math.sin(p * 9 + t * 2.4) * 17;
    const r = 7 + Math.sin(p * Math.PI) * 15;
    ctx.fillStyle = seg % 2 ? body(48) : body(58);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Kelp fronds
  ctx.strokeStyle = `hsla(${e.hue + 40},70%,52%,0.85)`;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const p = 0.18 + i * 0.13;
    const x = 58 - p * 128;
    const y = 52 - p * 96 + Math.sin(p * 9 + t * 2.4) * 17;
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.quadraticCurveTo(x + 12, y - 34, x + 4 + Math.sin(t * 2 + i) * 8, y - 50);
    ctx.stroke();
  }
  // Head
  const hx = -70, hy = -44 + Math.sin(t * 2.4) * 6;
  ctx.fillStyle = body(56);
  ctx.beginPath(); ctx.ellipse(hx, hy, 27, 18, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a0f16';
  ctx.beginPath(); ctx.ellipse(hx - 17, hy + 8, 15, 7, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(hx - 28 + i * 8, hy + 3); ctx.lineTo(hx - 24 + i * 8, hy + 3); ctx.lineTo(hx - 26 + i * 8, hy + 12);
    ctx.closePath(); ctx.fill();
  }
  // Forked tongue
  ctx.strokeStyle = '#ff7a9c'; ctx.lineWidth = 2.6;
  const flick = Math.sin(t * 5) > 0.4 ? 16 : 5;
  ctx.beginPath();
  ctx.moveTo(hx - 30, hy + 9); ctx.lineTo(hx - 30 - flick, hy + 11);
  ctx.moveTo(hx - 30 - flick, hy + 11); ctx.lineTo(hx - 36 - flick, hy + 6);
  ctx.moveTo(hx - 30 - flick, hy + 11); ctx.lineTo(hx - 36 - flick, hy + 16);
  ctx.stroke();
  eyes(ctx, [[hx - 6, hy - 8]], '#b8ffb0', 5);
}

function drawGolem(ctx, t, e, body, dark) {
  // Rocky torso of stacked tomes and stone
  const rocks = [
    [-38, 58, 34, 30], [8, 62, 40, 32], [44, 56, 30, 28],
    [-30, 16, 40, 34], [22, 12, 42, 36],
    [-16, -30, 38, 34], [30, -26, 32, 30],
  ];
  for (const [x, y, w, h] of rocks) {
    const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    g.addColorStop(0, body(52)); g.addColorStop(1, dark(28));
    ctx.fillStyle = g;
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 9);
    ctx.fill();
    ctx.strokeStyle = `hsla(${e.hue},50%,20%,0.8)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Arms
  ctx.fillStyle = body(46);
  for (const side of [-1, 1]) {
    const swing = Math.sin(t * 1.6 + side * 2) * 5;
    ctx.save();
    ctx.translate(side * 56, -18);
    ctx.rotate(side * 0.24 + swing * 0.01);
    roundRect(ctx, -15, 0, 30, 66, 12); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 76, 19, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Barnacles + glowing cracks
  ctx.fillStyle = '#e8dcc0';
  let seed = 99;
  for (let i = 0; i < 16; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const x = -52 + (seed % 104), y = -44 + ((seed >> 6) % 118);
    ctx.beginPath(); ctx.arc(x, y, 3 + (seed >> 11) % 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a7a5c';
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
  }
  ctx.strokeStyle = 'rgba(140,255,210,0.85)';
  ctx.lineWidth = 2.2;
  ctx.save();
  ctx.shadowColor = '#7fe0c0'; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(-8, -44); ctx.lineTo(2, -18); ctx.lineTo(-6, 4); ctx.lineTo(6, 34);
  ctx.stroke();
  ctx.restore();
  eyes(ctx, [[-14, -56], [14, -56]], '#a8ffd8', 5);
  ctx.fillStyle = dark(24);
  roundRect(ctx, -24, -72, 48, 14, 6); ctx.fill();
}

function drawMoth(ctx, t, e, body, dark) {
  // Wings with eye-spots, flapping
  const flap = Math.sin(t * 7) * 0.34;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-flap * 0.7);
    const wg = ctx.createRadialGradient(30, -30, 6, 44, -6, 86);
    wg.addColorStop(0, body(74)); wg.addColorStop(1, dark(38));
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(6, -34);
    ctx.bezierCurveTo(52, -88, 96, -72, 92, -30);
    ctx.bezierCurveTo(88, 2, 40, 8, 8, -6);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.bezierCurveTo(56, -4, 80, 26, 66, 52);
    ctx.bezierCurveTo(52, 76, 18, 58, 6, 26);
    ctx.closePath(); ctx.fill();
    // Eye spots
    for (const [ex, ey, er] of [[58, -42, 15], [44, 32, 10]]) {
      ctx.fillStyle = `hsl(${e.hue + 60},85%,72%)`;
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark(20);
      ctx.beginPath(); ctx.arc(ex, ey, er * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 3, er * 0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // Fuzzy body
  const g = ctx.createLinearGradient(0, -56, 0, 66);
  g.addColorStop(0, body(68)); g.addColorStop(1, dark(36));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `hsla(${e.hue},80%,86%,0.8)`;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(0, -34 + i * 15, 21 - Math.abs(i - 2.5) * 2.4, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  // Head, spectacles, antennae
  ctx.fillStyle = body(72);
  ctx.beginPath(); ctx.arc(0, -58, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(-10, -58, 9.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(10, -58, 9.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -58); ctx.lineTo(1, -58); ctx.stroke();
  eyes(ctx, [[-10, -58], [10, -58]], '#ffd8f2', 3.6);
  ctx.strokeStyle = dark(30); ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 8, -76);
    ctx.quadraticCurveTo(side * 30, -102, side * 44, -94 + Math.sin(t * 3 + side) * 5);
    ctx.stroke();
    ctx.fillStyle = body(80);
    ctx.beginPath(); ctx.arc(side * 45, -93 + Math.sin(t * 3 + side) * 5, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Tiny book held in front
  ctx.save();
  ctx.translate(0, 34);
  ctx.fillStyle = '#4a2c5a';
  roundRect(ctx, -26, -15, 52, 32, 4); ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, -22, -11, 44, 24, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-17, -5 + i * 6); ctx.lineTo(-3, -5 + i * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -5 + i * 6); ctx.lineTo(17, -5 + i * 6); ctx.stroke();
  }
  ctx.restore();
}

function drawScribe(ctx, t, e, body, dark) {
  // Robed ghost with quill and scroll
  const g = ctx.createLinearGradient(0, -80, 0, 92);
  g.addColorStop(0, body(66)); g.addColorStop(1, `hsla(${e.hue},60%,30%,0.25)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-40, 88);
  ctx.bezierCurveTo(-48, 10, -42, -52, -16, -76);
  ctx.quadraticCurveTo(0, -88, 18, -76);
  ctx.bezierCurveTo(44, -50, 48, 14, 40, 88);
  for (let i = 0; i < 5; i++) {
    ctx.quadraticCurveTo(32 - i * 16, 72 + Math.sin(t * 3 + i * 1.7) * 6, 24 - i * 16, 88);
  }
  ctx.closePath(); ctx.fill();
  // Face void + eyes
  ctx.fillStyle = 'rgba(6,16,26,0.92)';
  ctx.beginPath(); ctx.ellipse(0, -52, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
  eyes(ctx, [[-9, -56], [9, -56]], '#aee6ff', 4.4);
  ctx.strokeStyle = 'rgba(174,230,255,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -38, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  // Scroll
  ctx.save();
  ctx.translate(-6, 18);
  ctx.rotate(Math.sin(t * 1.8) * 0.05);
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, -36, -24, 72, 52, 5); ctx.fill();
  ctx.fillStyle = '#d9c08d';
  ctx.beginPath(); ctx.ellipse(-36, 2, 6, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(36, 2, 6, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(70,52,30,0.8)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const wLine = 52 - (i % 3) * 12;
    ctx.beginPath(); ctx.moveTo(-wLine / 2, -14 + i * 9); ctx.lineTo(wLine / 2, -14 + i * 9); ctx.stroke();
  }
  ctx.restore();
  // Quill
  ctx.save();
  ctx.translate(44, -2);
  ctx.rotate(0.7 + Math.sin(t * 2.6) * 0.14);
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(26, -34, 12, -58);
  ctx.quadraticCurveTo(-6, -30, 0, 0);
  ctx.fill();
  ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, -54); ctx.stroke();
  ctx.restore();
}

function drawClam(ctx, t, e, body, dark) {
  const open = 0.34 + Math.sin(t * 1.3) * 0.1;
  // Bottom shell
  const g = ctx.createRadialGradient(0, 26, 8, 0, 20, 84);
  g.addColorStop(0, body(64)); g.addColorStop(1, dark(30));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-70, 6);
  ctx.bezierCurveTo(-66, 58, -30, 82, 0, 82);
  ctx.bezierCurveTo(32, 82, 66, 56, 70, 6);
  ctx.quadraticCurveTo(0, 26, -70, 6);
  ctx.fill();
  // Top shell, hinged open
  ctx.save();
  ctx.translate(0, 8);
  ctx.rotate(-open);
  const g2 = ctx.createLinearGradient(0, -78, 0, 8);
  g2.addColorStop(0, body(70)); g2.addColorStop(1, dark(34));
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.bezierCurveTo(-62, -62, -28, -84, 0, -84);
  ctx.bezierCurveTo(30, -84, 62, -60, 70, 0);
  ctx.quadraticCurveTo(0, -18, -70, 0);
  ctx.fill();
  ctx.strokeStyle = `hsla(${e.hue},60%,30%,0.65)`; ctx.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(i * 16, -44, i * 20, -74 + Math.abs(i) * 7);
    ctx.stroke();
  }
  ctx.restore();
  // Pearl with face
  const pg = ctx.createRadialGradient(-10, -16, 3, 0, 0, 40);
  pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.55, `hsl(${e.hue},72%,84%)`); pg.addColorStop(1, `hsl(${e.hue},55%,58%)`);
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(0, -2, 34, 0, Math.PI * 2); ctx.fill();
  eyes(ctx, [[-11, -8], [11, -8]], '#5a2c4a', 4);
  ctx.strokeStyle = '#5a2c4a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 8, 8, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,180,0.55)';
  ctx.beginPath(); ctx.arc(-20, 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, 4, 6, 0, Math.PI * 2); ctx.fill();
}

function drawWraith(ctx, t, e, body, dark) {
  // Tattered cloak of pages
  for (let layer = 0; layer < 3; layer++) {
    const g = ctx.createLinearGradient(0, -84, 0, 96);
    g.addColorStop(0, `hsla(${e.hue},55%,${58 - layer * 10}%,0.92)`);
    g.addColorStop(1, `hsla(${e.hue},60%,${26 - layer * 5}%,0.35)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-46 + layer * 9, 92);
    ctx.bezierCurveTo(-56 + layer * 8, -10, -40 + layer * 7, -70, 0, -84 + layer * 5);
    ctx.bezierCurveTo(42 - layer * 7, -68, 54 - layer * 8, -6, 46 - layer * 9, 92);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(36 - i * 18 - layer * 2, 66 + Math.sin(t * 3.4 + i * 2 + layer) * 9);
    }
    ctx.closePath(); ctx.fill();
  }
  // Floating pages
  for (let i = 0; i < 5; i++) {
    const a = t * 0.9 + (i / 5) * Math.PI * 2;
    const px = Math.cos(a) * 74, py = Math.sin(a) * 44 - 6;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.sin(a * 2) * 0.5);
    ctx.fillStyle = 'rgba(243,229,195,0.92)';
    roundRect(ctx, -11, -15, 22, 30, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 1.2;
    for (let l = 0; l < 4; l++) {
      ctx.beginPath(); ctx.moveTo(-7, -8 + l * 6); ctx.lineTo(7, -8 + l * 6); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(6,10,22,0.95)';
  ctx.beginPath(); ctx.ellipse(0, -50, 24, 29, 0, 0, Math.PI * 2); ctx.fill();
  eyes(ctx, [[-10, -56], [10, -56]], '#d8b8ff', 4.6);
  ctx.fillStyle = 'rgba(216,184,255,0.9)';
  ctx.beginPath(); ctx.ellipse(0, -32, 5.5, 9 + Math.sin(t * 4) * 2, 0, 0, Math.PI * 2); ctx.fill();
  // Claw hands
  ctx.strokeStyle = body(72); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const hx = side * 52, hy = 6 + Math.sin(t * 2.2 + side * 2) * 7;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx + side * 16, hy + f * 9, hx + side * 24, hy + f * 15 + 8);
      ctx.stroke();
    }
  }
}

function drawLeviathan(ctx, t, e, body, dark) {
  // Great coiled serpent-librarian with spectacles and a crown of keys.
  ctx.lineCap = 'round';
  // Coils
  for (let coil = 0; coil < 3; coil++) {
    const cy = 78 - coil * 30;
    const rx = 104 - coil * 22;
    const g = ctx.createLinearGradient(0, cy - 26, 0, cy + 26);
    g.addColorStop(0, body(52 - coil * 4)); g.addColorStop(1, dark(26));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(6, cy, rx, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `hsla(${e.hue},70%,78%,0.5)`; ctx.lineWidth = 2.4;
    for (let i = 0; i < 9; i++) {
      const sx = -rx + 14 + i * (rx * 2 - 28) / 8;
      ctx.beginPath(); ctx.arc(sx, cy - 4, 12, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
    }
  }
  // Neck rising in an S
  for (let seg = 0; seg < 16; seg++) {
    const p = seg / 15;
    const x = 26 - p * 58 + Math.sin(p * 4.6 + t * 1.1) * 15;
    const y = 34 - p * 116;
    const r = 30 - p * 11;
    ctx.fillStyle = seg % 2 ? body(50) : body(58);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Belly plates
  ctx.fillStyle = `hsla(${e.hue},65%,82%,0.75)`;
  for (let seg = 0; seg < 8; seg++) {
    const p = seg / 7;
    const x = 14 - p * 52 + Math.sin(p * 4.6 + t * 1.1) * 15;
    const y = 26 - p * 104;
    ctx.beginPath(); ctx.ellipse(x, y, 15 - p * 4, 7.5, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Head
  const hx = -44 + Math.sin(t * 1.1) * 6, hy = -96 + Math.cos(t * 1.4) * 5;
  const hg = ctx.createRadialGradient(hx - 14, hy - 18, 6, hx, hy, 58);
  hg.addColorStop(0, body(64)); hg.addColorStop(1, dark(32));
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(hx, hy, 48, 36, -0.12, 0, Math.PI * 2); ctx.fill();
  // Snout + jaw with teeth
  ctx.fillStyle = body(56);
  ctx.beginPath(); ctx.ellipse(hx - 36, hy + 8, 30, 17, 0.06, 0, Math.PI * 2); ctx.fill();
  const jawOpen = 5 + Math.max(0, Math.sin(t * 0.9)) * 7;
  ctx.fillStyle = '#2a0f16';
  ctx.beginPath(); ctx.ellipse(hx - 34, hy + 17, 27, 7 + jawOpen * 0.5, 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  for (let i = 0; i < 6; i++) {
    const tx = hx - 58 + i * 9.5;
    ctx.beginPath(); ctx.moveTo(tx, hy + 13); ctx.lineTo(tx + 5, hy + 13); ctx.lineTo(tx + 2.5, hy + 23); ctx.closePath(); ctx.fill();
  }
  // Fins / ears
  ctx.fillStyle = `hsla(${e.hue + 50},80%,66%,0.9)`;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx + 26, hy - 8 + side * 14);
    ctx.quadraticCurveTo(hx + 74, hy - 34 + side * 30, hx + 82, hy + 4 + side * 22);
    ctx.quadraticCurveTo(hx + 52, hy + 16 + side * 12, hx + 28, hy + 10 + side * 8);
    ctx.closePath(); ctx.fill();
  }
  // Spectacles
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(hx - 16, hy - 14, 14.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(hx + 17, hy - 16, 14.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 2, hy - 15); ctx.lineTo(hx + 3, hy - 15); ctx.stroke();
  const eyeColor = e.phase >= 3 ? '#ff5d6c' : e.phase === 2 ? '#ffb35c' : '#aee6ff';
  eyes(ctx, [[hx - 16, hy - 14], [hx + 17, hy - 16]], eyeColor, 5.4);
  // Crown of keys
  ctx.save();
  ctx.translate(hx + 2, hy - 44);
  ctx.rotate(Math.sin(t * 1.3) * 0.06);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-30, 6); ctx.lineTo(-30, -12); ctx.lineTo(-15, 0); ctx.lineTo(0, -18);
  ctx.lineTo(15, 0); ctx.lineTo(30, -12); ctx.lineTo(30, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b9822e';
  ctx.fillRect(-30, 2, 60, 5);
  for (const gx of [-18, 0, 18]) {
    ctx.fillStyle = gx === 0 ? '#ff5d6c' : '#6fd3e7';
    ctx.beginPath(); ctx.arc(gx, -2, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Phase aura
  if (e.phase >= 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createRadialGradient(0, -20, 30, 0, -20, 170);
    ag.addColorStop(0, e.phase >= 3 ? 'rgba(255,70,90,0.20)' : 'rgba(255,170,80,0.15)');
    ag.addColorStop(1, 'rgba(255,120,80,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, -20, 170, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawRelicIcon(ctx, relic, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 2, 0, 0, r);
  g.addColorStop(0, `hsl(${relic.hue},80%,78%)`);
  g.addColorStop(1, `hsl(${relic.hue},62%,38%)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.9)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const s = r / 16;
  ctx.scale(s, s);
  switch (relic.art) {
    case 'pearl':
      ctx.beginPath(); ctx.arc(0, 1, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `hsl(${relic.hue},70%,60%)`;
      ctx.beginPath(); ctx.arc(-3, -2, 2.6, 0, Math.PI * 2); ctx.fill();
      break;
    case 'lantern':
      ctx.strokeRect(-6, -8, 12, 16);
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(0, -13); ctx.lineTo(4, -8); ctx.stroke();
      break;
    case 'ink':
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, 2, 5, 7);
      ctx.quadraticCurveTo(0, 12, -5, 7); ctx.quadraticCurveTo(-8, 2, 0, -11); ctx.fill();
      break;
    case 'coral':
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -4);
      ctx.moveTo(0, 2); ctx.lineTo(-8, -7); ctx.moveTo(0, -1); ctx.lineTo(8, -10);
      ctx.moveTo(-8, -7); ctx.lineTo(-11, -12); ctx.moveTo(8, -10); ctx.lineTo(12, -13);
      ctx.stroke();
      break;
    case 'vial':
      ctx.strokeRect(-3.4, -12, 6.8, 5);
      ctx.beginPath(); ctx.moveTo(-3.4, -7); ctx.lineTo(-7, 4); ctx.quadraticCurveTo(0, 12, 7, 4);
      ctx.lineTo(3.4, -7); ctx.stroke();
      ctx.fillRect(-5.4, 2, 10.8, 5);
      break;
    case 'bookmark':
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(6, -12); ctx.lineTo(6, 12);
      ctx.lineTo(0, 6); ctx.lineTo(-6, 12); ctx.closePath(); ctx.stroke();
      break;
    case 'bell':
      ctx.beginPath(); ctx.arc(0, -2, 8, Math.PI, 0); ctx.lineTo(10, 8); ctx.lineTo(-10, 8);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 11, 2.6, 0, Math.PI * 2); ctx.fill();
      break;
    case 'shell':
      ctx.beginPath(); ctx.arc(0, 4, 10, Math.PI, 0); ctx.closePath(); ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(i * 4.6, -5); ctx.stroke(); }
      break;
    case 'eye':
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(0, -9, 11, 0);
      ctx.quadraticCurveTo(0, 9, -11, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
      break;
    case 'knot':
      ctx.beginPath(); ctx.arc(-4.4, 0, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(4.4, 0, 6, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'moon':
      ctx.beginPath(); ctx.arc(0, 0, 9.5, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
      ctx.beginPath(); ctx.arc(4.4, 0, 7.6, Math.PI * 0.42, Math.PI * 1.58, true); ctx.stroke();
      break;
    case 'teeth':
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-2, -10); ctx.lineTo(-5, 9);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(3, -10); ctx.lineTo(9, -10); ctx.lineTo(6, 6);
      ctx.closePath(); ctx.fill();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPotionIcon(ctx, potion, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(230,250,255,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-r * 0.22, -r, r * 0.44, r * 0.34);
  ctx.beginPath();
  ctx.moveTo(-r * 0.22, -r * 0.66);
  ctx.quadraticCurveTo(-r * 0.85, -r * 0.1, -r * 0.72, r * 0.45);
  ctx.quadraticCurveTo(0, r * 1.02, r * 0.72, r * 0.45);
  ctx.quadraticCurveTo(r * 0.85, -r * 0.1, r * 0.22, -r * 0.66);
  ctx.closePath();
  ctx.fillStyle = `hsla(${potion.hue},85%,58%,0.88)`;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(-r * 0.3, r * 0.05, r * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.22, r * 0.4, r * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function hpBar(ctx, x, y, w, hp, maxHp, block = 0) {
  const h = 15;
  ctx.save();
  roundRect(ctx, x - w / 2, y, w, h, 7);
  ctx.fillStyle = 'rgba(4,14,22,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,245,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    roundRect(ctx, x - w / 2 + 2, y + 2, (w - 4) * frac, h - 4, 5);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ff8a94');
    g.addColorStop(0.5, '#f24a5c');
    g.addColorStop(1, '#b02a3c');
    ctx.fillStyle = g;
    ctx.fill();
  }
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, x, y + h / 2 + 0.5, 12.5, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  if (block > 0) {
    const bx = x - w / 2 - 15;
    ctx.fillStyle = '#2c7fb8';
    ctx.strokeStyle = '#bfe9ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx, y - 4);
    ctx.quadraticCurveTo(bx + 13, y - 1, bx + 12, y + 8);
    ctx.quadraticCurveTo(bx + 11, y + 17, bx, y + 22);
    ctx.quadraticCurveTo(bx - 11, y + 17, bx - 12, y + 8);
    ctx.quadraticCurveTo(bx - 13, y - 1, bx, y - 4);
    ctx.fill(); ctx.stroke();
    text(ctx, String(block), bx, y + 8.5, 12.5, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  }
  ctx.restore();
}

export function statusPips(ctx, x, y, statuses) {
  // statuses: [{label, n, color}]
  const active = statuses.filter((s) => s.n > 0);
  if (!active.length) return;
  const wEach = 60;
  let cx = x - (active.length * wEach) / 2 + wEach / 2;
  for (const s of active) {
    ctx.save();
    roundRect(ctx, cx - 27, y - 11, 54, 22, 11);
    ctx.fillStyle = 'rgba(4,16,26,0.85)';
    ctx.fill();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(cx - 17, y, 5.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${s.label} ${s.n}`, cx + 5, y + 0.5, 11.5, '#ffffff', 'center', 700, 'Verdana, sans-serif');
    ctx.restore();
    cx += wEach;
  }
}

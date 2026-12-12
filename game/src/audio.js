// Synthesized WebAudio: no audio files. Starts on first user interaction.
import { G } from './state.js';

let ctx = null;
let master = null;
let ambientTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = G.muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startAmbient();
  } catch (e) { ctx = null; }
}

export function setMuted(m) {
  G.muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.15, filterFreq = 1200, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.16, 0.12, 1800); tone(520, 0.12, 'triangle', 0.06, 760); },
  draw() { noise(0.1, 0.06, 2400); },
  hit() { noise(0.14, 0.2, 500); tone(150, 0.16, 'square', 0.1, 70); },
  bigHit() { noise(0.3, 0.3, 380); tone(110, 0.34, 'square', 0.16, 45); },
  block() { tone(340, 0.14, 'triangle', 0.14, 260); noise(0.08, 0.06, 900); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.12, 120); },
  coin() { tone(990, 0.09, 'square', 0.07); tone(1320, 0.16, 'square', 0.07, null, 0.07); },
  potion() { tone(420, 0.18, 'sine', 0.14, 840); noise(0.2, 0.05, 700); },
  power() { tone(330, 0.3, 'triangle', 0.12, 660); tone(495, 0.34, 'sine', 0.1, 990, 0.08); },
  death() { tone(300, 0.5, 'sawtooth', 0.12, 55); noise(0.4, 0.12, 300); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, null, i * 0.18)); },
  click() { tone(700, 0.05, 'triangle', 0.06); },
  turn() { tone(440, 0.12, 'triangle', 0.09, 587); },
  bubble() { tone(600 + Math.random() * 500, 0.14, 'sine', 0.025, 1200); },
};

function startAmbient() {
  if (!ctx || ambientTimer) return;
  // Low drone: two detuned sines through a slow filter LFO.
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  for (const f of [55, 82.5, 110.3]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.connect(filter);
    osc.start();
  }
  filter.connect(droneGain).connect(master);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  ambientTimer = setInterval(() => { if (Math.random() < 0.6) sfx.bubble(); }, 1600);
}

// Mouse + keyboard input. Hit regions are registered during rendering.
import { W, H } from './config.js';
import { G } from './state.js';
import { handleAction } from './flow.js';
import { ensureAudio } from './audio.js';

export function attachInput(canvas) {
  const toLogical = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * W,
      y: (ev.clientY - rect.top) / rect.height * H,
    };
  };

  canvas.addEventListener('pointermove', (ev) => {
    const p = toLogical(ev);
    G.mouse.x = p.x;
    G.mouse.y = p.y;
  });

  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const p = toLogical(ev);
    G.mouse.x = p.x;
    G.mouse.y = p.y;
    G.mouse.down = true;
    // Highest priority hit wins; later registrations win ties.
    let best = null;
    for (const hit of G.hits) {
      if (p.x >= hit.x && p.x <= hit.x + hit.w && p.y >= hit.y && p.y <= hit.y + hit.h) {
        if (!best || (hit.priority || 0) >= (best.priority || 0)) best = hit;
      }
    }
    if (best) {
      handleAction(best.action, best.data);
    } else if (G.selectedCard !== null) {
      G.selectedCard = null;
    }
  });

  canvas.addEventListener('pointerup', () => { G.mouse.down = false; });

  window.addEventListener('keydown', (ev) => {
    ensureAudio();
    const key = ev.key.toLowerCase();
    if (key === 'escape') {
      if (G.overlay) G.overlay = null;
      else if (G.selectedCard !== null) G.selectedCard = null;
      return;
    }
    if (key === 'm') { handleAction('mute'); return; }
    if (key === 'h') { G.overlay = G.overlay === 'help' ? null : 'help'; return; }
    if (key === 'd' && G.run) { G.overlay = G.overlay === 'deck' ? null : 'deck'; return; }
    if (G.overlay) return;
    if (G.screen === 'title' && (key === 'enter' || key === ' ')) {
      ev.preventDefault();
      handleAction('begin');
      return;
    }
    if (G.screen === 'combat') {
      if (key === 'e' || key === ' ' || key === 'enter') {
        ev.preventDefault();
        handleAction('endturn');
        return;
      }
      const n = parseInt(key, 10);
      if (n >= 1 && n <= 9) handleAction('card', n - 1);
    }
  });
}

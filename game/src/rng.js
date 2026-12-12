// Seeded RNG (mulberry32) so runs and screenshot states are deterministic.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range(lo, hi) { return lo + next() * (hi - lo); },
    int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    chance(p) { return next() < p; },
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    weighted(items) {
      // items: [[value, weight], ...]
      let total = 0;
      for (const [, w] of items) total += w;
      let roll = next() * total;
      for (const [v, w] of items) { roll -= w; if (roll <= 0) return v; }
      return items[items.length - 1][0];
    },
  };
}

export function seedFromUrl() {
  try {
    const q = new URLSearchParams(location.search);
    const s = parseInt(q.get('seed') || '', 10);
    if (Number.isFinite(s)) return s;
  } catch (e) { /* offline file access */ }
  return Math.floor(Math.random() * 1e9);
}

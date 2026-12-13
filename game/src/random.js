// Seeded randomness: the Orrery is a deterministic machine. A run's seed decides
// its map, its draws and its rolls, so a recorded run replays card for card and a
// screenshot scene stages the same frame every time it is asked for.

/** mulberry32: small, fast, and unpredictable enough for a player. */
export function createRandom(seed) {
  let a = seed >>> 0;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(maxExclusive) {
      return Math.floor(next() * maxExclusive);
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    chance(p) {
      return next() < p;
    },
  };
}

export function seedFromNumber(n) {
  return (Math.imul(n >>> 0, 0x9e3779b9) ^ 0x5bd1e995) >>> 0;
}

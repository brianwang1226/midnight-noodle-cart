// A tiny seeded random generator (mulberry32). The rain, the steam and the
// fireflies all draw from it, so a scene with a fixed seed renders the same
// frame every time — the screenshots stay byte-identical between runs.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed number of rain drops with fixed lanes, so rain never pops in. */
export function makeRain(random, count, width, height) {
  const drops = [];
  for (let i = 0; i < count; i += 1) {
    drops.push({
      x: random() * width,
      y: random() * height,
      len: 10 + random() * 14,
      speed: 420 + random() * 260,
      drift: 60 + random() * 40,
    });
  }
  return drops;
}

/** Steam puffs above the pot, each with its own phase. */
export function makeSteam(random, count) {
  const puffs = [];
  for (let i = 0; i < count; i += 1) {
    puffs.push({ phase: random() * Math.PI * 2, size: 14 + random() * 22, speed: 0.5 + random() * 0.7 });
  }
  return puffs;
}

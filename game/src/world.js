// world.js — membangkitkan pulau NUSA BARA: pantai, pohon, batu, semak, kolam.
// Satu-satunya sumber angka acak dunia: mulberry32 dari seed, jadi dunia
// yang sama selalu muncul dari seed yang sama (penting untuk screenshot).

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WORLD_W = 2200;
export const WORLD_H = 1600;

export function generateWorld(seed) {
  const rnd = mulberry32(seed);
  const world = { trees: [], rocks: [], bushes: [], tufts: [], pond: null, saplings: [] };
  // Kolam di tengah pulau.
  world.pond = { x: WORLD_W * 0.5 + (rnd() - 0.5) * 200, y: WORLD_H * 0.46, r: 130 };
  const onIsland = (x, y) => {
    const dx = (x - WORLD_W / 2) / (WORLD_W / 2 - 130);
    const dy = (y - WORLD_H / 2) / (WORLD_H / 2 - 110);
    return dx * dx + dy * dy < 0.86;
  };
  const farFromPond = (x, y) => Math.hypot(x - world.pond.x, y - world.pond.y) > world.pond.r + 60;
  const farFromSpawn = (x, y) => Math.hypot(x - WORLD_W / 2, y - WORLD_H / 2) > 160;
  let guard = 0;
  const place = (list, n, minGap) => {
    let made = 0;
    while (made < n && guard++ < 4000) {
      const x = 120 + rnd() * (WORLD_W - 240);
      const y = 120 + rnd() * (WORLD_H - 240);
      if (!onIsland(x, y) || !farFromPond(x, y) || !farFromSpawn(x, y)) continue;
      if (list.some((o) => Math.hypot(o.x - x, o.y - y) < minGap)) continue;
      list.push({ x, y, hp: 3, maxHp: 3, sway: rnd() * Math.PI * 2 });
      made++;
    }
  };
  place(world.trees, 46, 90);
  place(world.rocks, 26, 110);
  place(world.bushes, 30, 100);
  place(world.tufts, 60, 70);
  return world;
}

// Pohon baru tumbuh lagi setelah ditebang, supaya pulau tidak habis.
export function regrowWorld(world, dt, rnd) {
  for (const s of world.saplings) s.t -= dt;
  const grown = world.saplings.filter((s) => s.t <= 0);
  world.saplings = world.saplings.filter((s) => s.t > 0);
  for (const s of grown) {
    world.trees.push({ x: s.x, y: s.y, hp: 3, maxHp: 3, sway: rnd() * Math.PI * 2 });
  }
}

export function nearestGatherable(world, px, py, range) {
  let best = null;
  let bestD = range;
  const scan = (list, kind) => {
    for (const o of list) {
      const d = Math.hypot(o.x - px, o.y - py);
      if (d < bestD) { bestD = d; best = { kind, obj: o, d }; }
    }
  };
  scan(world.trees, 'tree');
  scan(world.rocks, 'rock');
  scan(world.bushes, 'bush');
  scan(world.tufts, 'tuft');
  return best;
}

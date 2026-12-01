// crafting.js — 6 resep kerajinan NUSA BARA. Angka konkret: biaya, efek,
// dan jumlahnya tampil di panel kerajinan dan di layar judul.

export const RECIPES = [
  { id: 'fire', icon: '🔥', name: 'Api Unggun', cost: { wood: 5, stone: 3 }, key: '1',
    desc: 'Cahaya + hangat. Serigala takut mendekat. Isi ulang dengan kayu (E).' },
  { id: 'spear', icon: '🔱', name: 'Tombak', cost: { wood: 3, stone: 2 }, key: '2',
    desc: 'Serang dengan Spasi. Serigala tumbang dalam 2 tusukan.' },
  { id: 'torch', icon: '🕯️', name: 'Obor', cost: { wood: 2, fiber: 1 }, key: '3',
    desc: 'Cahaya yang ikut ke mana pun kamu pergi di malam hari.' },
  { id: 'shelter', icon: '⛺', name: 'Pondok', cost: { wood: 8, stone: 4 }, key: '4',
    desc: 'Tidur di malam hari (E): lewati malam, pulih 30 nyawa.' },
  { id: 'bandage', icon: '🩹', name: 'Perban', cost: { fiber: 2, fruit: 1 }, key: '5',
    desc: 'Langsung pulih 30 nyawa. Bisa dibuat kapan saja.' },
  { id: 'trap', icon: '🪤', name: 'Jebakan', cost: { wood: 3, fiber: 2 }, key: '6',
    desc: 'Dipasang di tanah. Serigala yang menginjaknya tertangkap, dapat daging.' },
];

export const COST_LABEL = { wood: 'kayu', stone: 'batu', fruit: 'buah', fiber: 'serat', meat: 'daging' };

export function costText(cost) {
  return Object.entries(cost).map(([k, v]) => `${v} ${COST_LABEL[k]}`).join(' + ');
}

export function canCraft(S, recipe) {
  return Object.entries(recipe.cost).every(([k, v]) => (S.inv[k] || 0) >= v);
}

export function payCost(S, recipe) {
  for (const [k, v] of Object.entries(recipe.cost)) S.inv[k] -= v;
}

export function craft(S, recipe) {
  if (S.over) return false;
  if (!canCraft(S, recipe)) { S.msg(`Bahan kurang untuk ${recipe.name}.`); return false; }
  payCost(S, recipe);
  S.crafted += 1;
  const p = S.player;
  if (recipe.id === 'fire') {
    S.structures.push({ kind: 'fire', x: p.x + 40, y: p.y + 30, fuel: 100 });
    S.msg('Api unggun menyala! Jaga tetap hidup dengan kayu.');
  } else if (recipe.id === 'spear') {
    p.spear = true;
    S.msg('Tombak siap! Tekan Spasi untuk menyerang.');
  } else if (recipe.id === 'torch') {
    p.torch = true;
    S.msg('Obor menyala — malam tidak segelap tadi.');
  } else if (recipe.id === 'shelter') {
    S.structures.push({ kind: 'shelter', x: p.x - 60, y: p.y + 40 });
    S.msg('Pondok berdiri. Tekan E di dekatnya saat malam untuk tidur.');
  } else if (recipe.id === 'bandage') {
    p.hp = Math.min(100, p.hp + 30);
    S.msg('Perban dipakai. Nyawa +30.');
  } else if (recipe.id === 'trap') {
    S.structures.push({ kind: 'trap', x: p.x + 50, y: p.y - 20, armed: true });
    S.msg('Jebakan terpasang. Serigala yang menginjaknya tertangkap.');
  }
  S.audio.craft();
  return true;
}

// Api unggun membakar bahan bakar; padam kalau habis.
export function updateStructures(S, dt) {
  for (const st of S.structures) {
    if (st.kind === 'fire') {
      const night = S.time >= 60;
      const drain = (night ? 1.0 : 0.4) * (S.storm ? 2 : 1);
      st.fuel = Math.max(0, st.fuel - drain * dt);
    }
  }
  S.structures = S.structures.filter((st) => !(st.kind === 'trap' && !st.armed && st.used));
  // Api yang padam tetap berdiri sebagai tungku dingin (bisa diisi ulang kayu). Jebakan yang sudah
  // dipakai (tidak bersenjata dan sudah menangkap) dibersihkan supaya tidak menumpuk.
}

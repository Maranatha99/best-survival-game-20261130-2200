// main.js — NUSA BARA: Bertahan 7 Malam.
// Bootstrap, loop game, HUD DOM, panel kerajinan, overlay, dan scene khusus
// untuk screenshot (?scene=day|night|craft|dawn).

import { createInput, endFrame } from './input.js';
import { createAudio } from './audio.js';
import { generateWorld, regrowWorld, WORLD_W, WORLD_H, mulberry32 } from './world.js';
import { createPlayer, updatePlayer } from './player.js';
import { updateBeasts, spawnDayBeasts } from './beasts.js';
import { updateDayNight, phaseText, stormToday } from './daynight.js';
import { RECIPES, costText, canCraft, craft, updateStructures } from './crafting.js';
import { drawWorld, createLightCanvas } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261201', 10) || 20261201;

const S = {
  seed,
  rnd: mulberry32(seed),
  world: null,
  player: createPlayer(WORLD_W / 2, WORLD_H / 2),
  inv: { wood: 0, stone: 0, fruit: 0, fiber: 0, meat: 0 },
  structures: [],
  beasts: [],
  floats: [],
  messages: [],
  time: 8,
  day: 1,
  light: 1,
  storm: stormToday(1),
  elapsed: 0,
  started: false,
  over: null,
  kills: 0,
  crafted: 0,
  gathered: 0,
  camera: { x: 0, y: 0 },
  input: createInput(canvas),
  audio: createAudio(),
  lightCanvas: createLightCanvas(),
};

S.world = generateWorld(seed);
spawnDayBeasts(S);

S.msg = (text) => {
  S.messages.push(text);
  if (S.messages.length > 3) S.messages.shift();
  const el = document.getElementById('hud-msg');
  el.innerHTML = S.messages.map((m) => `<div>${m}</div>`).join('');
};

S.floatText = (x, y, text) => {
  S.floats.push({ x, y, text, t: 0 });
};

S.die = (why) => {
  if (S.over) return;
  S.over = 'lose';
  S.audio.lose();
  S.overlay('lose', why);
};

S.overlay = (kind, why) => {
  const ov = document.getElementById('overlay');
  const title = document.getElementById('overlay-title');
  const sub = document.getElementById('overlay-sub');
  const text = document.getElementById('overlay-text');
  const btn = document.getElementById('overlay-btn');
  const foot = document.getElementById('overlay-foot');
  ov.classList.remove('hidden');
  if (kind === 'win') {
    title.textContent = 'KAMU BERTAHAN!';
    sub.textContent = 'Fajar hari ke-8 — 7 malam terlewati';
    text.textContent = `NUSA BARA berhasil kamu taklukkan. Binatang dikalahkan: ${S.kills}. Barang di-craft: ${S.crafted}. Bahan dikumpulkan: ${S.gathered}.`;
    btn.textContent = 'MAIN LAGI';
    foot.textContent = 'Kemenangan sejati seorang penyintas.';
  } else if (kind === 'lose') {
    title.textContent = 'TIDAK BERTAHAN';
    sub.textContent = `Gugur di hari ke-${S.day}`;
    text.textContent = `${why || ''} Binatang dikalahkan: ${S.kills}. Barang di-craft: ${S.crafted}. Coba lagi — pulau ini tidak kenal ampun.`;
    btn.textContent = 'COBA LAGI';
    foot.textContent = 'Kumpulkan lebih banyak, craft lebih cepat, jaga api tetap menyala.';
  }
  btn.onclick = () => location.reload();
};

// ---- Panel kerajinan (DOM) ----
const craftList = document.getElementById('craft-list');
for (const r of RECIPES) {
  const div = document.createElement('div');
  div.className = 'recipe';
  div.id = `recipe-${r.id}`;
  div.innerHTML = `<span class="r-icon">${r.icon}</span><span class="r-body"><span class="r-name">${r.name}</span><br><span class="r-cost">${costText(r.cost)}</span><br><span class="r-cost">${r.desc}</span></span><span class="r-key">${r.key}</span>`;
  div.addEventListener('click', () => craft(S, r));
  craftList.appendChild(div);
}
function refreshCraftPanel() {
  for (const r of RECIPES) {
    const el = document.getElementById(`recipe-${r.id}`);
    if (el) el.classList.toggle('cant', !canCraft(S, r));
  }
}
function toggleCraft(open) {
  const panel = document.getElementById('hud-craft');
  const want = open === undefined ? !panel.classList.contains('open') : open;
  panel.classList.toggle('open', want);
  refreshCraftPanel();
}

// ---- HUD ----
const INV_DEFS = [
  { key: 'wood', icon: '🪵', label: 'Kayu' },
  { key: 'stone', icon: '🪨', label: 'Batu' },
  { key: 'fruit', icon: '🍎', label: 'Buah' },
  { key: 'fiber', icon: '🌿', label: 'Serat' },
  { key: 'meat', icon: '🍖', label: 'Daging' },
];
const invEl = document.getElementById('hud-inv');
invEl.innerHTML = INV_DEFS.map((d) => `<div class="inv-slot" id="inv-${d.key}">${d.icon} <span>0</span><small>${d.label}</small></div>`).join('');

function refreshHud() {
  const p = S.player;
  document.getElementById('bar-hp').style.width = `${Math.max(0, p.hp)}%`;
  document.getElementById('hp-num').textContent = Math.ceil(p.hp);
  document.getElementById('bar-hunger').style.width = `${Math.max(0, p.hunger)}%`;
  document.getElementById('hunger-num').textContent = Math.ceil(p.hunger);
  const fire = S.structures.find((st) => st.kind === 'fire');
  document.getElementById('bar-fire').style.width = fire ? `${fire.fuel}%` : '0%';
  document.getElementById('fire-num').textContent = fire ? (fire.fuel > 0 ? Math.ceil(fire.fuel) : 'PADAM') : '—';
  document.getElementById('hud-day').textContent = `Hari ${S.day} / 7`;
  document.getElementById('hud-clock').textContent = phaseText(S.time);
  document.getElementById('hud-weather').textContent = S.storm ? '⛈️ Badai' : (S.time >= 68 ? '🌙 Malam' : '☀️ Cerah');
  for (const d of INV_DEFS) {
    const el = document.getElementById(`inv-${d.key}`);
    if (el) el.querySelector('span').textContent = S.inv[d.key] || 0;
  }
  refreshCraftPanel();
}

// ---- Scene khusus untuk screenshot (?scene=...) ----
function applyScene(scene) {
  const p = S.player;
  if (scene === 'day') {
    S.time = 12; S.day = 1;
    p.x = WORLD_W / 2 + 160; p.y = WORLD_H / 2 + 120;
    S.inv = { wood: 4, stone: 2, fruit: 3, fiber: 2, meat: 0 };
    S.msg('Siang hari — kumpulkan kayu, batu dan buah!');
  }
  if (scene === 'night') {
    S.time = 76; S.day = 2;
    p.x = WORLD_W / 2; p.y = WORLD_H / 2;
    p.hp = 78; p.hunger = 64; p.spear = true; p.torch = true;
    S.inv = { wood: 6, stone: 4, fruit: 2, fiber: 3, meat: 1 };
    S.structures.push({ kind: 'fire', x: p.x + 90, y: p.y + 60, fuel: 82 });
    S.beasts.push(
      { kind: 'wolf', x: p.x - 260, y: p.y - 120, hp: 2, speed: 118, atkCd: 0, kx: 0, ky: 0, phase: 1 },
      { kind: 'wolf', x: p.x + 300, y: p.y - 60, hp: 2, speed: 118, atkCd: 0, kx: 0, ky: 0, phase: 2 },
      { kind: 'wolf', x: p.x - 180, y: p.y + 220, hp: 1, speed: 118, atkCd: 0, kx: 0, ky: 0, phase: 3 },
    );
    S.msg('Malam! Serigala kelabu mendekat — tetap dekat api!');
  }
  if (scene === 'craft') {
    S.time = 30; S.day = 3;
    p.x = WORLD_W / 2; p.y = WORLD_H / 2;
    p.spear = true; p.torch = true;
    S.inv = { wood: 14, stone: 9, fruit: 6, fiber: 7, meat: 2 };
    S.structures.push({ kind: 'fire', x: p.x + 120, y: p.y + 80, fuel: 90 });
    S.structures.push({ kind: 'shelter', x: p.x - 140, y: p.y + 90 });
    toggleCraft(true);
    S.msg('Panel kerajinan: 6 resep siap dibuat.');
  }
  if (scene === 'dawn') {
    S.time = 59.5; S.day = 7;
    p.x = WORLD_W / 2 + 40; p.y = WORLD_H / 2 - 40;
    p.hp = 92; p.hunger = 71; p.spear = true; p.torch = true;
    S.inv = { wood: 10, stone: 6, fruit: 4, fiber: 4, meat: 3 };
    S.kills = 5; S.crafted = 6; S.gathered = 48;
    S.structures.push({ kind: 'fire', x: p.x + 110, y: p.y + 70, fuel: 64 });
    S.structures.push({ kind: 'shelter', x: p.x - 150, y: p.y + 80 });
    S.msg('Fajar hari ke-7 — satu malam lagi menuju kemenangan!');
  }
  S.light = 1;
}

// ---- Mulai ----
const scene = params.get('scene');
if (scene) {
  applyScene(scene);
  document.getElementById('overlay').classList.add('hidden');
  S.started = true;
  S.audio.unlock();
} else {
  document.getElementById('overlay-btn').addEventListener('click', () => {
    S.audio.unlock();
    document.getElementById('overlay').classList.add('hidden');
    S.started = true;
    S.msg('Selamat datang di NUSA BARA. Kumpulkan kayu, batu, buah dan serat!');
  });
}

function updateCamera() {
  S.camera.x = Math.max(0, Math.min(WORLD_W - 1280, S.player.x - 640));
  S.camera.y = Math.max(0, Math.min(WORLD_H - 800, S.player.y - 400));
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (S.started && !S.over) {
    S.elapsed += dt;
    if (S.input.pressed.has('KeyC')) toggleCraft();
    for (const r of RECIPES) {
      if (S.input.pressed.has(`Digit${r.key}`)) craft(S, r);
    }
    updateDayNight(S, dt);
    updatePlayer(S, dt);
    updateBeasts(S, dt);
    updateStructures(S, dt);
    regrowWorld(S.world, dt, S.rnd);
    for (const f of S.floats) f.t += dt;
    S.floats = S.floats.filter((f) => f.t < 1.2);
    updateCamera();
    refreshHud();
  }
  drawWorld(S, ctx, S.lightCanvas);
  endFrame(S.input);
  requestAnimationFrame(loop);
}
updateCamera();
refreshHud();
requestAnimationFrame(loop);

// Untuk playtest otomatis lewat CDP/Playwright.
window.__game = S;

// player.js — gerak, kumpul, makan, serang, dan interaksi (E) NUSA BARA.

import { nearestGatherable } from './world.js';
import { WORLD_W, WORLD_H } from './world.js';
import { moveVector } from './input.js';

export function createPlayer(x, y) {
  return {
    x, y, hp: 100, hunger: 100, speed: 175,
    face: 1, spear: false, torch: false,
    attackCd: 0, swing: 0, gatherCd: 0, hurtCd: 0, slow: 0,
  };
}

export function updatePlayer(S, dt) {
  const p = S.player;
  if (S.over) return;
  p.attackCd = Math.max(0, p.attackCd - dt);
  p.gatherCd = Math.max(0, p.gatherCd - dt);
  p.hurtCd = Math.max(0, p.hurtCd - dt);
  p.slow = Math.max(0, p.slow - dt);
  p.swing = Math.max(0, p.swing - dt);

  // Gerak.
  const mv = moveVector(S.input);
  const speed = p.speed * (p.slow > 0 ? 0.55 : 1);
  p.x += mv.x * speed * dt;
  p.y += mv.y * speed * dt;
  if (mv.x !== 0) p.face = mv.x > 0 ? 1 : -1;
  p.x = Math.max(60, Math.min(WORLD_W - 60, p.x));
  p.y = Math.max(60, Math.min(WORLD_H - 60, p.y));

  // Lapar berkurang; kalau lapar habis, nyawa ikut berkurang.
  p.hunger = Math.max(0, p.hunger - dt / 2.2);
  if (p.hunger <= 0) {
    p.hp = Math.max(0, p.hp - 2 * dt);
    if (p.hp <= 0) { S.die('Kelaparan di pulau ini.'); return; }
  }

  // Regenerasi di dekat api unggun yang menyala.
  const nearFire = S.structures.some((st) => st.kind === 'fire' && st.fuel > 0 && Math.hypot(st.x - p.x, st.y - p.y) < 190);
  if (nearFire && p.hp < 100) p.hp = Math.min(100, p.hp + 1.5 * dt);

  // Serang dengan tombak.
  if ((S.input.pressed.has('Space')) && p.spear && p.attackCd <= 0) {
    p.attackCd = 0.45;
    p.swing = 0.28;
    swingSpear(S);
  }

  // Makan buah (F) dan daging (G).
  if (S.input.pressed.has('KeyF')) eat(S, 'fruit', 25);
  if (S.input.pressed.has('KeyG')) eat(S, 'meat', 30);

  // Interaksi (E): kumpul / isi api / tidur di pondok.
  if (S.input.pressed.has('KeyE')) interact(S);

  // Kumpul dengan klik mouse di dekat sumber daya.
  if (S.input.mouse.clicked) {
    const wx = S.camera.x + S.input.mouse.x;
    const wy = S.camera.y + S.input.mouse.y;
    if (Math.hypot(wx - p.x, wy - p.y) < 130) gatherAt(S, wx, wy);
  }
}

function eat(S, kind, gain) {
  const p = S.player;
  if ((S.inv[kind] || 0) <= 0) { S.msg(kind === 'fruit' ? 'Tidak ada buah. Cari semak beri!' : 'Tidak ada daging.'); return; }
  if (p.hunger >= 100) { S.msg('Sudah kenyang.'); return; }
  S.inv[kind] -= 1;
  p.hunger = Math.min(100, p.hunger + gain);
  S.audio.eat();
  S.msg(kind === 'fruit' ? 'Buah dimakan. Lapar +25.' : 'Daging dimakan. Lapar +30.');
}

function gatherAt(S, wx, wy) {
  const target = nearestGatherable(S.world, wx, wy, 70);
  if (target) gather(S, target);
}

function interact(S) {
  const p = S.player;
  // Tidur di pondok (hanya malam hari).
  const shelter = S.structures.find((st) => st.kind === 'shelter' && Math.hypot(st.x - p.x, st.y - p.y) < 110);
  if (shelter && S.time >= 60) {
    S.time = 0;
    S.day += 1;
    S.storm = false;
    p.hp = Math.min(100, p.hp + 30);
    p.hunger = Math.min(100, p.hunger + 20);
    S.beasts = S.beasts.filter((b) => b.kind !== 'wolf');
    if (S.day > 7) { S.over = 'win'; S.audio.win(); S.overlay('win'); return; }
    S.msg(`Tidur nyenyak di pondok. Fajar hari ke-${S.day}! Nyawa +30.`);
    return;
  }
  // Isi ulang api unggun dengan kayu.
  const fire = S.structures.find((st) => st.kind === 'fire' && Math.hypot(st.x - p.x, st.y - p.y) < 110);
  if (fire) {
    if ((S.inv.wood || 0) > 0) {
      S.inv.wood -= 1;
      fire.fuel = Math.min(100, fire.fuel + 30);
      S.msg('Kayu ditambahkan ke api. Api +30.');
      S.audio.chop();
    } else {
      S.msg('Api butuh kayu! Kumpulkan kayu dulu.');
    }
    return;
  }
  // Kumpul sumber daya terdekat.
  const target = nearestGatherable(S.world, p.x, p.y, 60);
  if (target) gather(S, target);
}

function gather(S, target) {
  const p = S.player;
  if (p.gatherCd > 0) return;
  p.gatherCd = 0.35;
  const o = target.obj;
  o.hp -= 1;
  S.audio.chop();
  S.gathered += 1;
  if (target.kind === 'tree') { S.inv.wood += 2; S.floatText(o.x, o.y - 20, '+2 kayu'); }
  if (target.kind === 'rock') { S.inv.stone += 2; S.floatText(o.x, o.y - 20, '+2 batu'); }
  if (target.kind === 'bush') { S.inv.fruit += 2; S.inv.fiber += 1; S.floatText(o.x, o.y - 20, '+2 buah +1 serat'); }
  if (target.kind === 'tuft') { S.inv.fiber += 1; S.floatText(o.x, o.y - 20, '+1 serat'); }
  if (o.hp <= 0) {
    if (target.kind === 'tree') {
      S.world.trees = S.world.trees.filter((t) => t !== o);
      S.world.saplings.push({ x: o.x + 30, y: o.y + 20, t: 45 });
      S.msg('Pohon tumbang! Kayu +2. Tunas baru tumbuh lagi nanti.');
    } else if (target.kind === 'rock') {
      S.world.rocks = S.world.rocks.filter((t) => t !== o);
    } else if (target.kind === 'bush') {
      S.world.bushes = S.world.bushes.filter((t) => t !== o);
      S.world.saplings.push({ x: o.x, y: o.y, t: 60 });
    } else {
      S.world.tufts = S.world.tufts.filter((t) => t !== o);
    }
  }
}

function swingSpear(S) {
  const p = S.player;
  S.audio.chop();
  const reach = 78;
  const cx = p.x + p.face * 46;
  for (const b of S.beasts) {
    if (Math.hypot(b.x - cx, b.y - p.y) < reach) {
      b.hp -= 1;
      b.kx = p.face * 260;
      b.ky = (b.y - p.y) * 2;
      S.floatText(b.x, b.y - 24, 'Kena!');
      if (b.hp <= 0) killBeast(S, b);
    }
  }
}

export function killBeast(S, b) {
  S.beasts = S.beasts.filter((x) => x !== b);
  S.kills += 1;
  if (b.kind === 'wolf') { S.inv.meat += 1; S.floatText(b.x, b.y - 24, 'Serigala tumbang! +1 daging'); }
  if (b.kind === 'boar') { S.inv.meat += 2; S.floatText(b.x, b.y - 24, 'Babi hutan tumbang! +2 daging'); }
  if (b.kind === 'snake') { S.floatText(b.x, b.y - 24, 'Ular diusir!'); }
  S.msg(`Musuh dikalahkan (${S.kills} total).`);
}

export function hurtPlayer(S, dmg, fromX, fromY, why) {
  const p = S.player;
  if (p.hurtCd > 0 || S.over) return;
  p.hurtCd = 0.8;
  p.hp = Math.max(0, p.hp - dmg);
  p.x += (p.x - fromX) * 0.12;
  p.y += (p.y - fromY) * 0.12;
  S.audio.hurt();
  S.floatText(p.x, p.y - 30, `-${dmg} ${why}`);
  if (p.hp <= 0) S.die('Diserang binatang buas.');
}

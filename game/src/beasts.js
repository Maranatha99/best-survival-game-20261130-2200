// beasts.js — 3 binatang buas NUSA BARA: Serigala Kelabu (malam, berkelompok),
// Babi Hutan (siang, menyeruduk), Ular Belang (bersembunyi di rerumputan).

export function spawnWolves(S, n) {
  const rnd = S.rnd;
  for (let i = 0; i < n; i++) {
    const ang = rnd() * Math.PI * 2;
    const r = 700 + rnd() * 300;
    const x = Math.max(80, Math.min(2120, S.player.x + Math.cos(ang) * r));
    const y = Math.max(80, Math.min(1520, S.player.y + Math.sin(ang) * r));
    S.beasts.push({ kind: 'wolf', x, y, hp: 2, speed: 118, atkCd: 0, kx: 0, ky: 0, phase: rnd() * 6 });
  }
}

export function spawnDayBeasts(S) {
  const rnd = S.rnd;
  for (let i = 0; i < 2; i++) {
    S.beasts.push({ kind: 'boar', x: 300 + rnd() * 1600, y: 300 + rnd() * 1000, hp: 3, speed: 80, atkCd: 0, kx: 0, ky: 0, state: 'wander', tx: 0, ty: 0, phase: rnd() * 6 });
  }
  for (let i = 0; i < 3; i++) {
    const tuft = S.world.tufts[Math.floor(rnd() * S.world.tufts.length)];
    if (tuft) S.beasts.push({ kind: 'snake', x: tuft.x, y: tuft.y, hp: 1, speed: 150, atkCd: 0, kx: 0, ky: 0, state: 'hide', phase: rnd() * 6 });
  }
}

function nearestFire(S, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const st of S.structures) {
    if (st.kind !== 'fire' || st.fuel <= 0) continue;
    const d = Math.hypot(st.x - x, st.y - y);
    if (d < bestD) { bestD = d; best = st; }
  }
  return { fire: best, d: bestD };
}

export function updateBeasts(S, dt) {
  const p = S.player;
  for (const b of [...S.beasts]) {
    b.atkCd = Math.max(0, b.atkCd - dt);
    // Knockback meluruh.
    b.x += (b.kx || 0) * dt;
    b.y += (b.ky || 0) * dt;
    b.kx = (b.kx || 0) * 0.86;
    b.ky = (b.ky || 0) * 0.86;
    b.phase += dt * 6;

    // Jebakan: serigala yang menginjak jebakan bersenjata tertangkap.
    if (b.kind === 'wolf') {
      for (const st of S.structures) {
        if (st.kind === 'trap' && st.armed && Math.hypot(st.x - b.x, st.y - b.y) < 34) {
          st.armed = false;
          st.used = true;
          S.msg('Jebakan menangkap serigala! +1 daging.');
          S.inv.meat += 1;
          S.beasts = S.beasts.filter((x) => x !== b);
          break;
        }
      }
      if (!S.beasts.includes(b)) continue;
    }

    if (b.kind === 'wolf') updateWolf(S, b, dt);
    if (b.kind === 'boar') updateBoar(S, b, dt);
    if (b.kind === 'snake') updateSnake(S, b, dt);
  }
}

function updateWolf(S, b, dt) {
  const p = S.player;
  const { d: fireD } = nearestFire(S, b.x, b.y);
  const dp = Math.hypot(p.x - b.x, p.y - b.y);
  // Serigala takut api: jaga jarak 170 dari api yang menyala.
  if (fireD < 170) {
    const f = nearestFire(S, b.x, b.y).fire;
    const away = Math.atan2(b.y - f.y, b.x - f.x);
    b.x += Math.cos(away) * b.speed * 0.7 * dt;
    b.y += Math.sin(away) * b.speed * 0.7 * dt;
    return;
  }
  if (dp > 30) {
    const a = Math.atan2(p.y - b.y, p.x - b.x);
    b.x += Math.cos(a) * b.speed * dt;
    b.y += Math.sin(a) * b.speed * dt;
  } else if (b.atkCd <= 0) {
    b.atkCd = 1.1;
    hurtPlayerRef(S, 12, b.x, b.y, 'serigala');
  }
}

function updateBoar(S, b, dt) {
  const p = S.player;
  const dp = Math.hypot(p.x - b.x, p.y - b.y);
  if (b.state === 'wander') {
    if (dp < 130) { b.state = 'charge'; b.chargeT = 0.7; }
    else {
      b.tx -= dt;
      if (b.tx <= 0) { b.tx = 2 + Math.random() * 2; b.dir = Math.random() * Math.PI * 2; }
      b.x += Math.cos(b.dir || 0) * b.speed * 0.5 * dt;
      b.y += Math.sin(b.dir || 0) * b.speed * 0.5 * dt;
    }
  } else {
    b.chargeT -= dt;
    const a = Math.atan2(p.y - b.y, p.x - b.x);
    b.x += Math.cos(a) * 230 * dt;
    b.y += Math.sin(a) * 230 * dt;
    if (dp < 34 && b.atkCd <= 0) {
      b.atkCd = 1.4;
      b.state = 'wander';
      hurtPlayerRef(S, 10, b.x, b.y, 'babi hutan');
    }
    if (b.chargeT <= 0) b.state = 'wander';
  }
}

function updateSnake(S, b, dt) {
  const p = S.player;
  const dp = Math.hypot(p.x - b.x, p.y - b.y);
  if (b.state === 'hide') {
    if (dp < 46) {
      b.state = 'bite';
      if (b.atkCd <= 0) {
        b.atkCd = 1.6;
        hurtPlayerRef(S, 8, b.x, b.y, 'ular');
        p.slow = 1.5;
        S.msg('Ular belang menggigit! Gerak melambat.');
      }
    }
  } else {
    // Kabur setelah menggigit.
    const a = Math.atan2(b.y - p.y, b.x - p.x);
    b.x += Math.cos(a) * b.speed * dt;
    b.y += Math.sin(a) * b.speed * dt;
    if (dp > 260) b.state = 'hide';
  }
}

// Dipanggil lewat player.js supaya tidak ada import melingkar.
import { hurtPlayer } from './player.js';
function hurtPlayerRef(S, dmg, x, y, why) {
  hurtPlayer(S, dmg, x, y, why);
}

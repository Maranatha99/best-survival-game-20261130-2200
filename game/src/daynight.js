// daynight.js — siklus siang/malam NUSA BARA dan cuaca.
// Satu siklus = 100 detik: siang 0–60, senja 60–68, malam 68–100.
// Malam ke-3 ke atas bisa badai: hujan, api boros, serigala +1.

export const CYCLE = 100;
export const DAY_END = 60;
export const DUSK_END = 68;

export function phaseOf(t) {
  if (t < DAY_END) return 'day';
  if (t < DUSK_END) return 'dusk';
  return 'night';
}

// Terang 1.0 di siang hari, 0.22 di malam hari, transisi halus saat senja.
export function lightLevel(t) {
  if (t < DAY_END) return 1;
  if (t < DUSK_END) return 1 - ((t - DAY_END) / (DUSK_END - DAY_END)) * 0.78;
  return 0.22;
}

// Jam dalam game: 06:00 di awal siklus sampai 06:00 keesokan harinya.
export function clockText(t) {
  const mins = Math.floor((6 * 60 + (t / CYCLE) * 24 * 60) % (24 * 60));
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function phaseText(t) {
  const p = phaseOf(t);
  if (p === 'day') return `Siang ${clockText(t)}`;
  if (p === 'dusk') return `Senja ${clockText(t)}`;
  return `Malam ${clockText(t)}`;
}

// Badai ditentukan dari nomor hari (stabil untuk satu hari yang sama).
export function stormToday(day) {
  if (day < 3) return false;
  return (day * 2654435761) % 100 < 50;
}

export function updateDayNight(S, dt) {
  const prevPhase = phaseOf(S.time);
  S.time += dt;
  if (S.time >= CYCLE) {
    S.time -= CYCLE;
    S.day += 1;
    S.storm = stormToday(S.day);
    if (S.day > 7) {
      S.over = 'win';
      S.audio.win();
      S.overlay('win');
      return;
    }
    S.msg(`Fajar hari ke-${S.day}. Malam ${S.day - 1} terlewati!`);
  }
  const now = phaseOf(S.time);
  if (now !== prevPhase) {
    if (now === 'dusk') {
      S.msg(S.storm ? 'Senja datang — badai! Serigala makin banyak.' : 'Senja datang — serigala kelabu keluar dari hutan.');
      S.audio.wolf();
      spawnNightBeasts(S);
    }
    if (now === 'night') S.msg('Malam tiba. Tetap dekat api unggun!');
    if (now === 'day') S.msg('Pagi! Kumpulkan bekal untuk malam nanti.');
  }
  S.light = lightLevel(S.time);
}

// Serigala muncul di tepi pulau saat senja. Dipanggil dari beasts.js.
import { spawnWolves } from './beasts.js';
function spawnNightBeasts(S) {
  const n = Math.min(1 + S.day + (S.storm ? 1 : 0), 5);
  spawnWolves(S, n);
}

// render.js — menggambar dunia NUSA BARA di canvas: pulau, laut, tanaman,
// bangunan, binatang, pemain, lalu gelap malam + cahaya api, dan hujan badai.

import { WORLD_W, WORLD_H } from './world.js';

export function createLightCanvas() {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 800;
  return c;
}

export function drawWorld(S, ctx, lightCanvas) {
  const cam = S.camera;
  ctx.save();
  ctx.clearRect(0, 0, 1280, 800);
  // Laut di luar pulau.
  ctx.fillStyle = '#1f6fb2';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawSea(S, ctx);
  drawIsland(S, ctx);
  drawStructures(S, ctx);
  drawBeasts(S, ctx);
  drawPlayer(S, ctx);
  drawFloats(S, ctx);
  ctx.restore();
  drawLighting(S, ctx, lightCanvas);
  if (S.storm) drawRain(S, ctx);
  ctx.restore();
}

function drawSea(S, ctx) {
  // Ombak: garis-garis putih berdenyut di tepi pulau.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  const t = S.elapsed;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(WORLD_W / 2, WORLD_H / 2, WORLD_W / 2 - 90 + Math.sin(t * 0.7 + i) * 8 - i * 26, WORLD_H / 2 - 80 + Math.cos(t * 0.6 + i) * 8 - i * 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawIsland(S, ctx) {
  // Pasir tepi pulau.
  ctx.fillStyle = '#e8d29a';
  ctx.beginPath();
  ctx.ellipse(WORLD_W / 2, WORLD_H / 2, WORLD_W / 2 - 60, WORLD_H / 2 - 55, 0, 0, Math.PI * 2);
  ctx.fill();
  // Rumput dalam pulau.
  ctx.fillStyle = '#58a34a';
  ctx.beginPath();
  ctx.ellipse(WORLD_W / 2, WORLD_H / 2, WORLD_W / 2 - 130, WORLD_H / 2 - 110, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bercak rumput gelap.
  ctx.fillStyle = 'rgba(46, 125, 79, 0.5)';
  for (let i = 0; i < 40; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const r = (i * 137) % 900;
    ctx.beginPath();
    ctx.ellipse(WORLD_W / 2 + Math.cos(a) * r, WORLD_H / 2 + Math.sin(a) * r * 0.7, 60 + (i % 5) * 12, 34 + (i % 4) * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kolam.
  const pond = S.world.pond;
  ctx.fillStyle = '#3fa7c4';
  ctx.beginPath();
  ctx.arc(pond.x, pond.y, pond.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(pond.x - 30, pond.y - 24, 52, 20, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Rerumputan.
  for (const t of S.world.tufts) {
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(t.x + k * 6, t.y);
      ctx.lineTo(t.x + k * 8, t.y - 14 - Math.abs(k) * -2);
      ctx.stroke();
    }
  }
  // Semak beri.
  for (const b of S.world.bushes) {
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5484d';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(b.x + Math.cos(a) * 11, b.y + Math.sin(a) * 11, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Batu.
  for (const r of S.world.rocks) {
    ctx.fillStyle = '#8d9aa5';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 26, 19, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#aeb9c2';
    ctx.beginPath();
    ctx.ellipse(r.x - 6, r.y - 6, 12, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pohon kelapa.
  for (const tr of S.world.trees) {
    const sway = Math.sin(S.elapsed * 1.2 + tr.sway) * 3;
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tr.x, tr.y);
    ctx.quadraticCurveTo(tr.x + 6, tr.y - 26, tr.x + 10 + sway, tr.y - 44);
    ctx.stroke();
    ctx.fillStyle = '#2f9e44';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.ellipse(tr.x + 10 + sway + Math.cos(a) * 20, tr.y - 46 + Math.sin(a) * 12, 22, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.arc(tr.x + 4, tr.y - 34, 5, 0, Math.PI * 2);
    ctx.arc(tr.x + 16, tr.y - 30, 5, 0, Math.PI * 2);
    ctx.fill();
    if (tr.hp < tr.maxHp) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`${tr.hp}/${tr.maxHp}`, tr.x - 10, tr.y - 56);
    }
  }
}

function drawStructures(S, ctx) {
  for (const st of S.structures) {
    if (st.kind === 'fire') {
      // Tungku batu.
      ctx.fillStyle = '#6d6d6d';
      ctx.beginPath();
      ctx.arc(st.x, st.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3d3d3d';
      ctx.beginPath();
      ctx.arc(st.x, st.y, 18, 0, Math.PI * 2);
      ctx.fill();
      if (st.fuel > 0) {
        const flick = Math.sin(S.elapsed * 9) * 4 + Math.sin(S.elapsed * 13) * 3;
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - 34 - flick);
        ctx.quadraticCurveTo(st.x + 14, st.y - 8, st.x, st.y + 4);
        ctx.quadraticCurveTo(st.x - 14, st.y - 8, st.x, st.y - 34 - flick);
        ctx.fill();
        ctx.fillStyle = '#ffd23e';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - 20 - flick * 0.6);
        ctx.quadraticCurveTo(st.x + 8, st.y - 4, st.x, st.y + 3);
        ctx.quadraticCurveTo(st.x - 8, st.y - 4, st.x, st.y - 20 - flick * 0.6);
        ctx.fill();
      } else {
        ctx.fillStyle = '#9aa0a6';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('PADAM — tekan E + kayu', st.x - 62, st.y - 34);
      }
    }
    if (st.kind === 'shelter') {
      ctx.fillStyle = '#8d6e3f';
      ctx.beginPath();
      ctx.moveTo(st.x - 46, st.y + 22);
      ctx.lineTo(st.x, st.y - 34);
      ctx.lineTo(st.x + 46, st.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d4a26';
      ctx.beginPath();
      ctx.moveTo(st.x - 46, st.y + 22);
      ctx.lineTo(st.x, st.y - 34);
      ctx.lineTo(st.x + 14, st.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2b1f0e';
      ctx.fillRect(st.x - 12, st.y - 2, 24, 24);
    }
    if (st.kind === 'trap') {
      ctx.strokeStyle = st.armed ? '#c9a227' : '#777';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(st.x - 16, st.y);
      ctx.lineTo(st.x + 16, st.y);
      ctx.moveTo(st.x, st.y - 16);
      ctx.lineTo(st.x, st.y + 16);
      ctx.stroke();
    }
  }
}

function drawBeasts(S, ctx) {
  for (const b of S.beasts) {
    const bob = Math.sin(b.phase) * 2;
    if (b.kind === 'wolf') {
      ctx.fillStyle = '#7a7f8a';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + bob, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x + 24, b.y - 8 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(b.x + 18, b.y - 16 + bob);
      ctx.lineTo(b.x + 22, b.y - 26 + bob);
      ctx.lineTo(b.x + 26, b.y - 15 + bob);
      ctx.fill();
      ctx.fillStyle = '#e5484d';
      ctx.beginPath();
      ctx.arc(b.x + 27, b.y - 10 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a7f8a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(b.x - 24, b.y + bob);
      ctx.quadraticCurveTo(b.x - 38, b.y - 6 + bob, b.x - 34, b.y - 16 + bob);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Serigala Kelabu', b.x - 40, b.y - 32 + bob);
    }
    if (b.kind === 'boar') {
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + bob, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x + 22, b.y - 6 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5f0dc';
      ctx.beginPath();
      ctx.moveTo(b.x + 28, b.y - 12 + bob);
      ctx.lineTo(b.x + 36, b.y - 8 + bob);
      ctx.lineTo(b.x + 28, b.y - 4 + bob);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Babi Hutan', b.x - 28, b.y - 28 + bob);
    }
    if (b.kind === 'snake') {
      ctx.strokeStyle = '#3f9e4d';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(b.x - 16, b.y);
      ctx.quadraticCurveTo(b.x, b.y - 12 + bob, b.x + 16, b.y);
      ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.arc(b.x + 18, b.y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Ular Belang', b.x - 26, b.y - 20);
    }
    if (b.hp > 1 || b.kind !== 'snake') {
      const max = b.kind === 'wolf' ? 2 : 3;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(b.x - 18, b.y - 46, 36, 6);
      ctx.fillStyle = '#e5484d';
      ctx.fillRect(b.x - 18, b.y - 46, 36 * (b.hp / max), 6);
    }
  }
}

function drawPlayer(S, ctx) {
  const p = S.player;
  const bob = Math.sin(S.elapsed * 8) * 1.5;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Badan + kepala.
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -18, 10, 0, Math.PI * 2);
  ctx.fill();
  // Topi rimba.
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.ellipse(0, -22, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.arc(0, -24, 7, Math.PI, 0);
  ctx.fill();
  // Tombak di tangan (kalau sudah craft).
  if (p.spear) {
    const ang = p.swing > 0 ? -0.9 + (0.28 - p.swing) * 6 : -0.4;
    ctx.save();
    ctx.rotate(p.face * ang);
    ctx.strokeStyle = '#8d6e3f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.face * 10, 4);
    ctx.lineTo(p.face * 44, -14);
    ctx.stroke();
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath();
    ctx.moveTo(p.face * 44, -14);
    ctx.lineTo(p.face * 54, -20);
    ctx.lineTo(p.face * 46, -6);
    ctx.fill();
    ctx.restore();
  }
  // Obor di tangan kiri (kalau sudah craft).
  if (p.torch) {
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-p.face * 12, 2);
    ctx.lineTo(-p.face * 20, -16);
    ctx.stroke();
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.arc(-p.face * 20, -20, 6 + Math.sin(S.elapsed * 10) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloats(S, ctx) {
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (const f of S.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2);
    ctx.fillStyle = '#fff';
    ctx.fillText(f.text, f.x, f.y - f.t * 34);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawLighting(S, ctx, lightCanvas) {
  const lctx = lightCanvas.getContext('2d');
  const dark = (1 - S.light) * 0.8;
  if (dark <= 0.01) return;
  lctx.clearRect(0, 0, 1280, 800);
  lctx.globalCompositeOperation = 'source-over';
  lctx.fillStyle = `rgba(6, 12, 40, ${dark})`;
  lctx.fillRect(0, 0, 1280, 800);
  lctx.globalCompositeOperation = 'destination-out';
  const holes = [];
  const p = S.player;
  holes.push({ x: p.x - S.camera.x, y: p.y - S.camera.y, r: p.torch ? 210 : 130 });
  for (const st of S.structures) {
    if (st.kind === 'fire' && st.fuel > 0) holes.push({ x: st.x - S.camera.x, y: st.y - S.camera.y, r: 220 });
    if (st.kind === 'shelter') holes.push({ x: st.x - S.camera.x, y: st.y - S.camera.y, r: 90 });
  }
  for (const h of holes) {
    const g = lctx.createRadialGradient(h.x, h.y, 10, h.x, h.y, h.r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    lctx.fill();
  }
  ctx.drawImage(lightCanvas, 0, 0);
}

function drawRain(S, ctx) {
  ctx.strokeStyle = 'rgba(174, 194, 224, 0.55)';
  ctx.lineWidth = 2;
  const n = 90;
  for (let i = 0; i < n; i++) {
    const x = ((i * 173 + S.elapsed * 900) % 1400) - 60;
    const y = ((i * 311 + S.elapsed * 1400) % 900) - 50;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 22);
    ctx.stroke();
  }
}

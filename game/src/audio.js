// audio.js — semua bunyi dibuat dengan WebAudio, tanpa file suara.
// Oscillator sederhana: petik, pukul, craft, lolongan serigala, menang/kalah.

export function createAudio() {
  const audio = { ctx: null, enabled: true };
  audio.unlock = () => {
    if (!audio.ctx) {
      try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio.ctx = null; }
    }
    if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  };
  audio.tone = (freq, dur, type, vol, slideTo) => {
    if (!audio.ctx || !audio.enabled) return;
    const t0 = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(audio.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  };
  audio.pickup = () => { audio.tone(660, 0.12, 'sine', 0.12, 990); };
  audio.chop = () => { audio.tone(180, 0.09, 'square', 0.08, 90); };
  audio.craft = () => { audio.tone(523, 0.1, 'triangle', 0.12); setTimeout(() => audio.tone(784, 0.14, 'triangle', 0.12), 90); };
  audio.hurt = () => { audio.tone(220, 0.18, 'sawtooth', 0.14, 110); };
  audio.wolf = () => { audio.tone(392, 0.5, 'sawtooth', 0.05, 523); };
  audio.eat = () => { audio.tone(440, 0.08, 'sine', 0.1, 330); };
  audio.win = () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => audio.tone(f, 0.25, 'triangle', 0.12), i * 140)); };
  audio.lose = () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => audio.tone(f, 0.3, 'triangle', 0.1), i * 160)); };
  return audio;
}

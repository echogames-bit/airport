// Synthesized SFX: no audio files needed. Starts only after first user gesture.
let ctx = null;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function suspendAudio() {
  if (ctx && ctx.state === 'running') ctx.suspend();
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.2, delay = 0, toFreq = null) {
  if (!ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const sfx = {
  tap: () => tone(660, 0.08, 'triangle', 0.18),
  pick: () => tone(520, 0.07, 'sine', 0.15, 0, 780),
  drop: () => tone(300, 0.12, 'triangle', 0.22),
  beep: () => tone(1046, 0.14, 'square', 0.08),
  stamp: () => { tone(110, 0.18, 'square', 0.25, 0, 60); tone(60, 0.2, 'sine', 0.3); },
  print: () => { for (let i = 0; i < 10; i++) tone(1300 + (i % 2) * 250, 0.03, 'square', 0.05, i * 0.06); },
  whoosh: () => tone(200, 0.45, 'sawtooth', 0.06, 0, 900),
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.18, i * 0.09)),
  fail: () => { tone(220, 0.15, 'sawtooth', 0.07); tone(165, 0.2, 'sawtooth', 0.07, 0.1); }
};
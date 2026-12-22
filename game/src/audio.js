// audio.js - every sound is made live with WebAudio (oscillators and filtered noise): clicks, creaks, chimes, buzzes and
// a quiet ambient bed of wind and a low drone. No audio files, no network. Silent until the first user gesture.
let ac = null;
let master = null;
let muted = false;
let bedStarted = false;

function ctx() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, slideTo = 0) {
  const a = ctx();
  if (!a || muted) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur, vol, freq, q, delay = 0) {
  const a = ctx();
  if (!a || muted) return;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(a.currentTime + delay);
}

/** A bell-like chime: a fundamental plus two inharmonic partials, each with its own decay. */
function bell(freq, delay, vol = 0.16) {
  tone(freq, 1.2, 'sine', vol, delay);
  tone(freq * 2.01, 0.7, 'sine', vol * 0.4, delay);
  tone(freq * 3.97, 0.35, 'sine', vol * 0.18, delay);
}

const SOUNDS = {
  click: () => { noise(0.05, 0.5, 1800, 2); tone(220, 0.06, 'square', 0.04); },
  tick: () => noise(0.025, 0.4, 3200, 4),
  digit: (n = 0) => tone(500 + (n % 10) * 45, 0.09, 'triangle', 0.14),
  pickup: () => { tone(660, 0.1, 'triangle', 0.16); tone(990, 0.16, 'triangle', 0.14, 0.08); },
  combine: () => { noise(0.12, 0.35, 900, 3); tone(330, 0.3, 'sawtooth', 0.07, 0, 660); tone(880, 0.25, 'sine', 0.13, 0.18); },
  creak: () => { tone(90, 0.7, 'sawtooth', 0.06, 0, 62); tone(150, 0.6, 'sawtooth', 0.03, 0.05, 110); noise(0.5, 0.06, 420, 8); },
  nope: () => { tone(140, 0.28, 'square', 0.1); tone(110, 0.32, 'square', 0.09, 0.12); },
  hint: () => { tone(740, 0.2, 'triangle', 0.1); tone(587, 0.3, 'triangle', 0.1, 0.12); },
  success: () => { SOUNDS.creak(); [523, 659, 784, 1047].forEach((f, i) => bell(f, 0.1 + i * 0.12)); },
  win: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => bell(f, i * 0.16, 0.18)); },
};

export function sfx(name, arg) {
  const s = SOUNDS[name];
  if (s) s(arg);
}

/** Starts the ambient bed once: wind as slowly swept filtered noise plus a dark drone. */
export function startBed() {
  const a = ctx();
  if (!a || bedStarted) return;
  bedStarted = true;
  const len = a.sampleRate * 4;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 380;
  const lfo = a.createOscillator();
  const lg = a.createGain();
  lfo.frequency.value = 0.11;
  lg.gain.value = 160;
  lfo.connect(lg);
  lg.connect(f.frequency);
  lfo.start();
  const g = a.createGain();
  g.gain.value = 0.05;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start();
  const drone = a.createOscillator();
  const dg = a.createGain();
  drone.type = 'sine';
  drone.frequency.value = 55;
  dg.gain.value = 0.035;
  drone.connect(dg);
  dg.connect(master);
  drone.start();
  setInterval(() => { if (!muted && Math.random() < 0.5) SOUNDS.creak(); }, 14000);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

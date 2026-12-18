// Synthesised WebAudio: card snaps, elemental hits, combo chimes, win/lose
// stingers and a quiet tavern-duel music loop. No audio files, no network.

let ctx = null;
let muted = false;
let musicTimer = null;
let chordStep = 0;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.12, freq = 1200, delay = 0) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal() { noiseBurst(0.09, 0.1, 2400); },
  playCard() { noiseBurst(0.12, 0.16, 900); tone(320, 0.12, { type: 'triangle', slide: 240 }); },
  hit(big = false) { noiseBurst(0.2, big ? 0.3 : 0.18, 500); tone(big ? 90 : 130, 0.25, { type: 'sawtooth', gain: 0.14, slide: -60 }); },
  shield() { tone(520, 0.18, { type: 'triangle', gain: 0.12 }); tone(780, 0.22, { type: 'triangle', gain: 0.1, delay: 0.06 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { gain: 0.1, delay: i * 0.07 })); },
  combo() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.2, { type: 'triangle', gain: 0.13, delay: i * 0.06 })); },
  stun() { tone(900, 0.3, { type: 'square', gain: 0.07, slide: -650 }); },
  hurt() { tone(180, 0.25, { type: 'sawtooth', gain: 0.15, slide: -90 }); noiseBurst(0.15, 0.14, 400); },
  turn() { tone(440, 0.1, { type: 'triangle', gain: 0.08 }); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.15, delay: i * 0.12 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, { type: 'triangle', gain: 0.14, delay: i * 0.16 })); },
  click() { tone(700, 0.06, { type: 'triangle', gain: 0.08 }); },
};

// Slow minor-key pluck loop under the duel; starts on first user gesture.
const CHORDS = [[220, 262, 330], [175, 220, 262], [196, 247, 294], [165, 208, 247]];
export function startMusic() {
  if (musicTimer || muted || !ensureCtx()) return;
  const step = () => {
    const chord = CHORDS[chordStep % CHORDS.length];
    chord.forEach((f, i) => tone(f, 1.6, { type: 'triangle', gain: 0.035, delay: i * 0.28 }));
    tone(chord[0] / 2, 2.2, { type: 'sine', gain: 0.05 });
    chordStep++;
  };
  step();
  musicTimer = setInterval(step, 2400);
}
export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

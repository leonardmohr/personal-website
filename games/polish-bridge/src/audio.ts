// Minimal chiptune sfx + a tiny music scheduler using WebAudio.
// Lazy-init on first use to respect browser autoplay policies.
type Osc = 'sine' | 'square' | 'triangle' | 'sawtooth';

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let on = true;

// ---- music scheduler state ----
type TrackName = 'boss' | 'princess' | null;
let currentTrack: TrackName = null;
let scheduledUpTo = 0;        // audio-context time we've scheduled through
let stepIdx = 0;              // current step within the active track
let schedulerTimer: number | null = null;

function ctx(): AudioContext | null {
  if (!on) return null;
  if (ac) return ac;
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.25; master.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = 0.55; musicGain.connect(master);
    return ac;
  } catch { return null; }
}

function tone(freq: number, dur: number, wave: Osc = 'square', vol = 0.6, slide = 0) {
  const c = ctx(); if (!c || !master) return;
  const t0 = c.currentTime;
  const o = c.createOscillator(); o.type = wave;
  const g = c.createGain();
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
  g.gain.setValueAtTime(0.001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur: number, freq: number, vol = 0.4) {
  const c = ctx(); if (!c || !master) return;
  const t0 = c.currentTime;
  const bufferSize = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const src = c.createBufferSource(); src.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(bp); bp.connect(g); g.connect(master);
  src.start(t0);
}

// ---- music-note helper: schedules a note at an absolute audio time ----
function note(at: number, freq: number, dur: number, wave: Osc, vol: number) {
  const c = ac!; if (!c || !musicGain) return;
  const o = c.createOscillator(); o.type = wave;
  const g = c.createGain();
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.01, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g); g.connect(musicGain);
  o.start(at); o.stop(at + dur + 0.02);
}

// ---- Tracks (step = 16th note) ----

// Tense minor-key loop in E minor. 140 BPM → quarter = 0.4286s → 16th = 0.1071s
const BOSS_STEP = 0.1071;
const BOSS_LEN  = 32;  // 2 bars of 16 sixteenths
const BOSS_LINE = [
  // 16 bass notes (two bars). Lower octaves of E, G, B, D (E minor 7).
  // Each entry is [bass freq, melody freq (0 = rest)].
  // Bar 1 (urgent descending arpeggio)
  [82.4, 659.3], [82.4, 0],      [82.4, 783.99],[82.4, 0],
  [82.4, 987.77],[82.4, 0],      [82.4, 783.99],[82.4, 0],
  [97.99,587.33],[97.99,0],      [97.99,739.99],[97.99,0],
  [97.99,880.0], [97.99,0],      [97.99,739.99],[97.99,0],
  // Bar 2 (tension rise)
  [73.42,659.3], [73.42,0],      [73.42,739.99],[73.42,0],
  [73.42,880.0], [73.42,0],      [73.42,987.77],[73.42,0],
  [61.74,1174.7],[61.74,0],      [61.74,987.77],[61.74,0],
  [61.74,880.0], [61.74,0],      [61.74,739.99],[61.74,0],
] as const;

// Calm major-key princess loop in C. 90 BPM → quarter = 0.667s → 8th = 0.333s
const PRIN_STEP = 0.333;
const PRIN_LEN  = 16;  // 8 beats (two bars of 4/4 in eighth notes)
const PRIN_LINE = [
  // [chord root freq, melody freq (0 = rest)]
  [261.63, 523.25], [261.63, 659.25],
  [392.00, 783.99], [392.00, 659.25],
  [349.23, 523.25], [349.23, 659.25],
  [293.66, 587.33], [293.66, 523.25],
  [261.63, 523.25], [261.63, 659.25],
  [392.00, 987.77], [392.00, 783.99],
  [349.23, 659.25], [349.23, 523.25],
  [293.66, 587.33], [293.66, 523.25],
] as const;

function scheduleStep() {
  if (!ac || !on || currentTrack === null) return;
  const line = currentTrack === 'boss' ? BOSS_LINE : PRIN_LINE;
  const step = currentTrack === 'boss' ? BOSS_STEP : PRIN_STEP;
  const len  = currentTrack === 'boss' ? BOSS_LEN  : PRIN_LEN;
  const now  = ac.currentTime;
  const horizon = now + 0.4;   // schedule ~400ms ahead
  while (scheduledUpTo < horizon) {
    const i = stepIdx % len;
    const [bass, mel] = line[i];
    const bassWave: Osc = currentTrack === 'boss' ? 'sawtooth' : 'triangle';
    const bassVol = currentTrack === 'boss' ? 0.18 : 0.14;
    note(scheduledUpTo, bass, step * 0.9, bassWave, bassVol);
    if (mel) {
      note(scheduledUpTo, mel, step * 0.8, 'square', currentTrack === 'boss' ? 0.14 : 0.10);
    }
    scheduledUpTo += step;
    stepIdx++;
  }
}

function startMusic(name: TrackName) {
  const c = ctx(); if (!c) return;
  stopMusic();
  currentTrack = name;
  stepIdx = 0;
  scheduledUpTo = c.currentTime + 0.05;
  const run = () => { scheduleStep(); schedulerTimer = window.setTimeout(run, 100); };
  run();
}

function stopMusic() {
  if (schedulerTimer !== null) { window.clearTimeout(schedulerTimer); schedulerTimer = null; }
  currentTrack = null;
  // Any scheduled notes within the next ~400ms still play out, which is fine.
}

export const SFX = {
  init() { ctx(); },
  enable(v: boolean) {
    on = v;
    if (!v) { stopMusic(); if (musicGain) musicGain.gain.value = 0; }
    else if (musicGain) musicGain.gain.value = 0.55;
  },

  /** Start/stop a looping music track. */
  music(name: 'boss' | 'princess' | null) {
    if (name === null) { stopMusic(); return; }
    if (currentTrack === name) return;
    startMusic(name);
  },

  /** Short one-shot victory fanfare for defeating a boss. Does not loop. */
  victoryFanfare() {
    stopMusic();
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((f, i) => setTimeout(() => tone(f, 0.16, 'square', 0.45), i * 120));
    // Flourish
    setTimeout(() => tone(1318.5, 0.3, 'square', 0.4), 520);
  },

  correct() {
    tone(660,  0.08, 'square', 0.4);
    setTimeout(() => tone(880,  0.09, 'square', 0.4), 70);
    setTimeout(() => tone(1175, 0.14, 'square', 0.4), 160);
  },
  wrong() {
    tone(220, 0.18, 'sawtooth', 0.5, -120);
    setTimeout(() => tone(100, 0.28, 'sawtooth', 0.5, -60), 100);
  },
  jump() { tone(440, 0.09, 'square', 0.4, 220); },
  land() { tone(180, 0.08, 'triangle', 0.5); noise(0.08, 400, 0.15); },
  fall() {
    const c = ctx(); if (!c || !master) return;
    const t0 = c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth';
    const g = c.createGain();
    o.frequency.setValueAtTime(400, t0);
    o.frequency.exponentialRampToValueAtTime(40, t0 + 0.9);
    g.gain.setValueAtTime(0.4, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.0);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + 1.0);
  },
  tick() { tone(1200, 0.03, 'square', 0.25); },
  type() { tone(600, 0.015, 'square', 0.2); },
  checkpoint() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => setTimeout(() => tone(f, 0.12, 'square', 0.4), i * 80));
  },
  gameover() {
    tone(392, 0.22, 'triangle', 0.5);
    setTimeout(() => tone(330, 0.22, 'triangle', 0.5), 220);
    setTimeout(() => tone(294, 0.22, 'triangle', 0.5), 440);
    setTimeout(() => tone(262, 0.44, 'triangle', 0.5), 660);
  },
  combo(step: number) { tone(600 + step * 100, 0.06, 'square', 0.3); setTimeout(() => tone(900 + step * 100, 0.07, 'square', 0.3), 50); },

  /** Deep gong for the boss intro. */
  bossRoar() {
    tone(110, 0.5, 'sawtooth', 0.5, -40);
    tone(165, 0.5, 'sawtooth', 0.4, -40);
    noise(0.4, 180, 0.25);
  },
};

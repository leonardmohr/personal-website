// Chiptune audio: synthesized SFX + music sequencer.

export const SND: any = {
  ctx: null as AudioContext | null,
  master: null as GainNode | null,
  sfxBus: null as GainNode | null,
  musBus: null as GainNode | null,
  waves: {} as Record<string, PeriodicWave>,
  noiseBuf: null as AudioBuffer | null,
  musicOn: true,
  sfxOn: true,
  track: null as any,
  trackName: null as string | null,
  timer: null as any,
  pendingTrack: null as string | null,
  init(this: any) {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC: any = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c: AudioContext = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.55; this.master.connect(c.destination);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
    this.musBus = c.createGain(); this.musBus.gain.value = 0.42; this.musBus.connect(this.master);
    for (const d of [0.125, 0.25, 0.5]) this.waves[d] = this.pulse(d);
    const len = c.sampleRate * 1; const b = c.createBuffer(1, len, c.sampleRate); const data = b.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    if (this.pendingTrack) { const t = this.pendingTrack; this.pendingTrack = null; this.music(t); }
  },
  pulse(this: any, d: number): PeriodicWave {
    const n = 48, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) { re[k] = Math.sin(2 * Math.PI * k * d) / (k * Math.PI); im[k] = (1 - Math.cos(2 * Math.PI * k * d)) / (k * Math.PI); }
    return this.ctx.createPeriodicWave(re, im);
  },
  hz(this: any, n: any): number {
    if (typeof n === 'number') return n;
    const m = n.match(/^([A-G])(#|b)?(\d)$/); if (!m) return 0;
    const base = ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 } as any)[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12;
    return 440 * Math.pow(2, base / 12);
  },
  tone(this: any, freq: any, dur: number, o: any = {}) {
    if (!this.ctx) return; const c = this.ctx; const t0 = (o.at ?? c.currentTime) + (o.delay || 0);
    const osc = c.createOscillator(); const g = c.createGain();
    const w = o.wave ?? 0.25;
    if (typeof w === 'number') osc.setPeriodicWave(this.waves[w]); else osc.type = w;
    const f = this.hz(freq); osc.frequency.setValueAtTime(f, t0);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, this.hz(o.slide)), t0 + dur);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.vibDepth || 0.03); l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    const v = o.vol ?? 0.2; const a = o.attack ?? 0.004; const r = o.release ?? Math.min(0.06, dur * 0.5);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a);
    g.gain.setValueAtTime(v, t0 + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(o.bus || this.sfxBus); osc.start(t0); osc.stop(t0 + dur + 0.02);
  },
  noise(this: any, dur: number, o: any = {}) {
    if (!this.ctx) return; const c = this.ctx; const t0 = (o.at ?? c.currentTime) + (o.delay || 0);
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.playbackRate.value = o.rate || 1;
    const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.freq || 2000, t0);
    if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, t0 + dur);
    f.Q.value = o.q || 0.8;
    const g = c.createGain(); const v = o.vol ?? 0.2;
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  },
  seq(this: any, notes: any[], step: number, o: any = {}) {
    if (!this.ctx || !this.sfxOn) return; let t = 0;
    for (const n of notes) { if (n) this.tone(n, step * (o.len || 0.95), { ...o, delay: (o.delay || 0) + t }); t += step; }
  },
  sfx(this: any, name: string, arg?: any) {
    if (!this.ctx || !this.sfxOn) return;
    const S = (SFX as any)[name]; if (S) try { S.call(this, arg); } catch (e) {}
  },
  music(this: any, name: string | null) {
    if (this.trackName === name) return;
    this.stopMusic(); this.trackName = name;
    if (!name) return;
    if (!this.ctx) { this.pendingTrack = name; return; }
    const T = MUSIC[name]; if (!T) return;
    const c: AudioContext = this.ctx;
    const stepDur = 60 / T.bpm / 4;
    const chans = T.channels.map((ch: any) => ({ ...ch, i: 0, t: c.currentTime + 0.08 }));
    this.track = { T, chans, stepDur, startedAt: c.currentTime };
    const tick = () => {
      if (!this.track || !this.ctx) return;
      const now = this.ctx.currentTime;
      for (const ch of this.track.chans) {
        while (ch.t < now + 0.25) {
          const ev = ch.notes[ch.i];
          const [n, len] = ev; const d = len * stepDur;
          if (this.musicOn && n && n !== 'R') {
            const list = Array.isArray(n) ? n : [n];
            for (const nn of list) {
              if (ch.drum) { (DRUMS as any)[nn] && (DRUMS as any)[nn].call(this, ch.t); }
              else this.tone(nn, d * (ch.gate || 0.9), { wave: ch.wave, vol: ch.vol, at: ch.t, bus: this.musBus, release: ch.release ?? 0.03, attack: 0.005, vib: ch.vib, vibDepth: 0.012 });
            }
          }
          ch.t += d; ch.i = (ch.i + 1) % ch.notes.length;
        }
      }
    };
    tick(); this.timer = setInterval(tick, 40);
  },
  stopMusic(this: any) { if (this.timer) clearInterval(this.timer); this.timer = null; this.track = null; this.trackName = null; },
  setMusic(this: any, on: boolean) { this.musicOn = on; if (this.musBus) this.musBus.gain.value = on ? 0.42 : 0; },
};

export const DRUMS: any = {
  k(t: number) { SND.tone(150, 0.09, { wave: 'triangle', slide: 40, vol: 0.5, at: t, bus: SND.musBus }); },
  s(t: number) { SND.noise(0.1, { freq: 1800, vol: 0.22, at: t, bus: SND.musBus, q: 0.6 }); },
  h(t: number) { SND.noise(0.03, { freq: 8000, type: 'highpass', vol: 0.09, at: t, bus: SND.musBus }); },
};

export const SFX: any = {
  blip(this: any) { this.tone(1200 + Math.random() * 120, 0.022, { wave: 0.25, vol: 0.035, release: 0.01 }); },
  key(this: any) { this.noise(0.018, { freq: 5000, type: 'highpass', vol: 0.07 }); this.tone(1800, 0.012, { wave: 0.125, vol: 0.025 }); },
  advance(this: any) { this.tone(880, 0.035, { wave: 0.5, vol: 0.08 }); },
  select(this: any) { this.seq(['A5', 'E6'], 0.04, { wave: 0.25, vol: 0.1 }); },
  cursor(this: any) { this.tone(1320, 0.025, { wave: 0.125, vol: 0.07 }); },
  menu(this: any) { this.seq(['E5', 'A5', 'C#6'], 0.035, { wave: 0.25, vol: 0.1 }); },
  close(this: any) { this.seq(['C#6', 'A5'], 0.035, { wave: 0.25, vol: 0.08 }); },
  bump(this: any) { this.tone(110, 0.09, { wave: 0.5, slide: 70, vol: 0.16 }); },
  door(this: any) { this.noise(0.25, { freq: 600, sweep: 150, vol: 0.25, type: 'lowpass' }); this.seq(['C5', 'G4', 'C4'], 0.05, { wave: 0.25, vol: 0.08, delay: 0.05 }); },
  grass(this: any) { this.noise(0.06, { freq: 3500, vol: 0.08 }); },
  encounter(this: any) {
    for (let i = 0; i < 3; i++) this.seq(['C5', 'E5', 'G5', 'C6'], 0.035, { wave: 0.125, vol: 0.11, delay: i * 0.16 });
    this.noise(0.5, { freq: 400, sweep: 6000, vol: 0.12, delay: 0.05 });
  },
  hit(this: any) { this.noise(0.16, { freq: 1200, sweep: 200, vol: 0.4, q: 0.5 }); this.tone(420, 0.14, { wave: 0.5, slide: 70, vol: 0.16 }); },
  crit(this: any) { this.noise(0.25, { freq: 3000, sweep: 150, vol: 0.45, q: 0.4 }); this.tone(1600, 0.08, { wave: 0.125, vol: 0.12 }); this.tone(520, 0.2, { wave: 0.5, slide: 60, vol: 0.18, delay: 0.03 }); },
  hurt(this: any) { this.noise(0.18, { freq: 700, sweep: 120, vol: 0.4, q: 0.6 }); this.tone(300, 0.18, { wave: 'sawtooth', slide: 60, vol: 0.1 }); },
  correct(this: any) { this.seq(['C6', 'E6', 'G6', 'C7'], 0.05, { wave: 0.25, vol: 0.12 }); },
  almost(this: any) { this.seq(['G5', 'E5', 'G5'], 0.07, { wave: 0.25, vol: 0.11 }); },
  wrong(this: any) { this.tone(220, 0.14, { wave: 'sawtooth', vol: 0.09 }); this.tone(165, 0.24, { wave: 'sawtooth', vol: 0.09, delay: 0.15 }); },
  coin(this: any) { this.seq(['B5', 'E6'], 0.06, { wave: 0.5, vol: 0.1, len: 1.4 }); },
  heal(this: any) { const n = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7']; this.seq(n, 0.07, { wave: 0.125, vol: 0.1 }); this.seq(n, 0.07, { wave: 0.25, vol: 0.05, delay: 0.035 }); },
  faint(this: any) { this.tone(900, 0.7, { wave: 0.5, slide: 60, vol: 0.16 }); },
  levelup(this: any) { this.seq(['C5', 'E5', 'G5', 'C6', null, 'G5', 'C6'], 0.085, { wave: 0.25, vol: 0.12 }); this.seq(['E4', 'G4', 'C5', 'E5', null, 'E5', 'E5'], 0.085, { wave: 0.5, vol: 0.06 }); },
  item(this: any) { this.seq(['G5', 'G5', 'G5', 'C6', null, null, 'A5', 'B5', 'C6'], 0.08, { wave: 0.25, vol: 0.12 }); },
  sticker(this: any) {
    this.seq(['C5', 'E5', 'G5', 'C6', 'E6', null, 'D6', 'E6', null, 'G6'], 0.075, { wave: 0.25, vol: 0.12 });
    this.seq(['C4', null, 'G4', null, 'C5', null, 'B4', 'C5', null, 'E5'], 0.075, { wave: 'triangle', vol: 0.2 });
  },
  badge(this: any) {
    const m = ['G4', 'C5', 'E5', 'G5', null, 'E5', 'G5', null, 'C6', 'C6', 'C6', null, 'B5', 'A5', 'B5', 'C6', 'C6', 'C6'];
    this.seq(m, 0.1, { wave: 0.25, vol: 0.13 });
    this.seq(['C4', null, 'C4', null, 'E4', null, 'G4', null, 'F4', null, 'F4', null, 'G4', null, 'G4', null, 'C4', 'C4'], 0.1, { wave: 'triangle', vol: 0.22 });
  },
  victory(this: any) {
    this.seq(['G5', 'G5', 'G5', 'C6', null, 'B5', 'C6', 'D6', 'E6', null, 'C6'], 0.09, { wave: 0.25, vol: 0.12 });
    this.seq(['E4', null, 'G4', null, 'C5', null, 'G4', null, 'C5', null, 'C4'], 0.09, { wave: 'triangle', vol: 0.2 });
  },
  party(this: any) { const m = ['C6', 'E6', 'G6', 'E6', 'C6', 'E6', 'G6', 'C7']; this.seq(m, 0.06, { wave: 0.125, vol: 0.1 }); for (let i = 0; i < 5; i++) this.noise(0.06, { freq: 6000, type: 'highpass', vol: 0.1, delay: 0.5 + i * 0.07 }); },
  ring(this: any) { for (let i = 0; i < 2; i++) { for (let j = 0; j < 8; j++) this.tone(j % 2 ? 1100 : 1300, 0.04, { wave: 0.5, vol: 0.07, delay: i * 0.6 + j * 0.045 }); } },
  run(this: any) { for (let i = 0; i < 4; i++) this.noise(0.04, { freq: 1500, vol: 0.12, delay: i * 0.08 }); },
  chatter(this: any) { for (let i = 0; i < 22; i++) this.tone(700 + Math.random() * 700, 0.03, { wave: 0.25, vol: 0.05, delay: i * 0.035 }); },
  ball(this: any) { this.tone(300, 0.25, { wave: 0.5, slide: 1200, vol: 0.1 }); },
  swap(this: any) { this.seq(['E5', 'C5'], 0.05, { wave: 0.25, vol: 0.1 }); },
  save(this: any) { this.seq(['C6', 'G5', 'C6', 'E6'], 0.07, { wave: 0.25, vol: 0.1 }); },
  sleep(this: any) { this.seq(['G5', 'E5', 'C5', 'G4', 'E5', 'C5'], 0.16, { wave: 0.125, vol: 0.09, len: 1.3 }); },
  cry(this: any, sp: string) {
    const p = CREATURE_CRY[sp] || { f: 500, s: 800, v: 6 };
    this.tone(p.f, 0.12, { wave: 0.25, slide: p.s, vol: 0.13, vib: p.v, vibDepth: 0.08 });
    this.tone(p.s, 0.25, { wave: 0.125, slide: p.f * 0.8, vol: 0.11, delay: 0.12, vib: p.v * 1.5, vibDepth: 0.06 });
  },
  title(this: any) { this.seq(['C5', 'G5', 'C6', 'E6', 'G6'], 0.06, { wave: 0.25, vol: 0.11 }); },
};

export const CREATURE_CRY: Record<string, { f: number; s: number; v: number }> = {
  pierozek: { f: 520, s: 760, v: 9 }, kropelka: { f: 900, s: 1300, v: 12 }, listek: { f: 640, s: 480, v: 7 },
  kolorek: { f: 700, s: 1400, v: 14 }, dzionek: { f: 820, s: 1100, v: 5 }, cyferka: { f: 1000, s: 700, v: 18 },
  slowko: { f: 450, s: 900, v: 20 }, bananek: { f: 380, s: 620, v: 8 }, smok: { f: 180, s: 90, v: 6 },
};

// ---- Music tracks (original compositions) ----
function chordTones(root: string) {
  const minor = root.endsWith('m'); const r = minor ? root.slice(0, -1) : root;
  return { r, third: minor ? 3 : 4 };
}
function transpose(note: any, semis: number) { return SND.hz(note) * Math.pow(2, semis / 12); }

function buildMusic(): Record<string, any> {
  const T: Record<string, any> = {};
  const townLead = [
    ['G4', 3], ['A4', 1], ['B4', 4], ['D5', 4], ['C5', 3], ['B4', 1], ['A4', 4], ['F#4', 4],
    ['G4', 3], ['A4', 1], ['B4', 4], ['G4', 2], ['B4', 2], ['A4', 8], ['R', 4],
    ['G4', 3], ['A4', 1], ['B4', 4], ['D5', 4], ['E5', 3], ['D5', 1], ['C5', 4], ['A4', 4],
    ['D5', 3], ['C5', 1], ['B4', 4], ['A4', 4], ['G4', 8], ['R', 4],
    ['D5', 2], ['E5', 2], ['F#5', 4], ['D5', 4], ['E5', 2], ['D5', 2], ['C5', 4], ['A4', 4],
    ['B4', 2], ['C5', 2], ['D5', 4], ['B4', 4], ['A4', 2], ['B4', 2], ['C5', 4], ['A4', 4],
    ['D5', 2], ['E5', 2], ['F#5', 4], ['A5', 4], ['G5', 3], ['F#5', 1], ['E5', 4], ['C5', 4],
    ['B4', 4], ['A4', 4], ['F#4', 4], ['G4', 8], ['R', 4],
  ];
  const townChords = ['G', 'D', 'G', 'D', 'G', 'C', 'D', 'G', 'D', 'Am', 'G', 'D', 'D', 'C', 'D', 'G'];
  const NOTE_ST: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const nm = (st: number, oct: number) => { const n = ((st % 12) + 12) % 12; const o = oct + Math.floor(st / 12); return 440 * Math.pow(2, ((n - 9) + (o - 4) * 12) / 12); };
  const bass: any[] = [], stab: any[] = [], drums: any[] = [];
  for (const ch of townChords) {
    const { r, third } = chordTones(ch); const st = NOTE_ST[r];
    bass.push([nm(st, 2), 2], ['R', 2], [nm(st + 7, 2), 2], ['R', 2], [nm(st + 7, 2), 2], ['R', 2]);
    stab.push(['R', 4], [[nm(st + third, 4), nm(st + 7, 4)], 2], ['R', 2], [[nm(st + third, 4), nm(st + 7, 4)], 2], ['R', 2]);
    drums.push(['k', 4], ['h', 4], ['h', 2], ['h', 2]);
  }
  T.town = { bpm: 126, channels: [
    { notes: townLead, wave: 0.25, vol: 0.11, vib: 5 },
    { notes: bass, wave: 'triangle', vol: 0.3 },
    { notes: stab, wave: 0.5, vol: 0.035, gate: 0.6 },
    { notes: drums, drum: true },
  ] };
  const bl = [
    ['A4', 2], ['C5', 2], ['E5', 2], ['A5', 4], ['G5', 2], ['E5', 2], ['C5', 2],
    ['D5', 2], ['F5', 2], ['A5', 2], ['D6', 4], ['C6', 2], ['A5', 2], ['F5', 2],
    ['E5', 2], ['G5', 2], ['B5', 2], ['E6', 4], ['D6', 2], ['B5', 2], ['G5', 2],
    ['A5', 6], ['G#5', 2], ['A5', 4], ['R', 4],
    ['C6', 3], ['B5', 1], ['A5', 2], ['E5', 2], ['F5', 4], ['E5', 4],
    ['D5', 3], ['E5', 1], ['F5', 2], ['A5', 2], ['G5', 4], ['F5', 4],
    ['E5', 2], ['F5', 2], ['G#5', 2], ['A5', 2], ['B5', 2], ['C6', 2], ['D6', 2], ['B5', 2],
    ['A5', 8], ['E5', 4], ['R', 4],
  ];
  const bChords = ['Am', 'Dm', 'Em', 'Am', 'F', 'Dm', 'E', 'Am'];
  const bb: any[] = [], bd: any[] = [], bh: any[] = [];
  for (const ch of bChords) {
    const { r, third } = chordTones(ch); const st = NOTE_ST[r];
    for (let i = 0; i < 8; i++) bb.push([nm(st + (i % 2 ? 12 : 0), 2), 2]);
    bd.push(['k', 2], ['h', 2], ['s', 2], ['h', 2], ['k', 2], ['k', 2], ['s', 2], ['h', 2]);
    bh.push(['R', 2], [[nm(st + third, 4), nm(st + 7, 4)], 2], ['R', 4], ['R', 2], [[nm(st + third, 4), nm(st + 7, 4)], 2], ['R', 4]);
  }
  T.battle = { bpm: 164, channels: [
    { notes: bl, wave: 0.25, vol: 0.1, vib: 6 },
    { notes: bb, wave: 'triangle', vol: 0.3 },
    { notes: bh, wave: 0.125, vol: 0.04, gate: 0.5 },
    { notes: bd, drum: true },
  ] };
  const up = (arr: any[], s: number) => arr.map(([n, l]) => n === 'R' ? [n, l] : Array.isArray(n) ? [n.map((x: any) => transpose(x, s)), l] : [transpose(n, s), l]);
  T.boss = { bpm: 180, channels: [
    { notes: up(bl, 3), wave: 0.125, vol: 0.1, vib: 7 },
    { notes: up(bb, 3), wave: 'triangle', vol: 0.32 },
    { notes: up(bh, 3), wave: 0.5, vol: 0.035, gate: 0.5 },
    { notes: bd, drum: true },
  ] };
  const il = [
    ['C5', 4], ['A4', 4], ['F4', 4], ['A4', 4], ['Bb4', 4], ['G4', 4], ['E4', 4], ['G4', 4],
    ['A4', 4], ['F4', 4], ['C5', 4], ['F5', 4], ['E5', 8], ['C5', 8],
    ['D5', 4], ['Bb4', 4], ['F4', 4], ['Bb4', 4], ['C5', 4], ['A4', 4], ['F4', 4], ['A4', 4],
    ['G4', 4], ['Bb4', 4], ['E5', 4], ['D5', 4], ['F5', 12], ['R', 4],
  ];
  const iChords = ['F', 'C', 'F', 'C', 'Bb', 'F', 'C', 'F']; const ib: any[] = [];
  for (const ch of iChords) { const { r } = chordTones(ch); const st = NOTE_ST[r]; ib.push([nm(st, 2), 6], [nm(st + 7, 2), 2], [nm(st + 12, 2), 4], [nm(st + 7, 2), 4]); }
  T.indoor = { bpm: 96, channels: [{ notes: il, wave: 0.125, vol: 0.09, vib: 4 }, { notes: ib, wave: 'triangle', vol: 0.25 }] };
  const gl = [['E5', 2], ['R', 2], ['E5', 2], ['G5', 2], ['A5', 4], ['G5', 2], ['E5', 2], ['D5', 2], ['R', 2], ['D5', 2], ['E5', 2], ['G5', 4], ['E5', 4],
    ['C5', 2], ['R', 2], ['C5', 2], ['D5', 2], ['E5', 4], ['D5', 2], ['C5', 2], ['D5', 8], ['B4', 8]];
  const gb: any[] = []; for (const r of ['A', 'G', 'F', 'G']) { const st = NOTE_ST[r]; for (let i = 0; i < 8; i++) gb.push([nm(st + (i % 2 ? 12 : 0), 2), 2]); }
  const gd: any[] = []; for (let i = 0; i < 4; i++) gd.push(['k', 4], ['s', 4], ['k', 2], ['k', 2], ['s', 4]);
  T.gym = { bpm: 132, channels: [{ notes: gl, wave: 0.25, vol: 0.09, vib: 5 }, { notes: gb, wave: 'triangle', vol: 0.27 }, { notes: gd, drum: true }] };
  return T;
}

export let MUSIC: Record<string, any> = {};
export function initMusic(): void { MUSIC = buildMusic(); }

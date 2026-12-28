/* Every sound is made in code: engines, snow underfoot, horns, a phone that never stops, and an original winter tune.
   There is no background hiss of any kind (wind, rain, road, room). It was here once and it was unpleasant. Do not bring it back. */
(function () {
  'use strict';
  const ST = window.ST, { clamp } = ST, NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (NOTES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const bars = (s) => s.split('|').map((b) => b.trim().split(/\s+/).map((n) => (n === '.' ? 0 : hz(n))));
  const CH = { Dm: ['A3', 'D4', 'F4'], Bb: ['Bb3', 'D4', 'F4'], F: ['A3', 'C4', 'F4'], C: ['G3', 'C4', 'E4'], Gm: ['G3', 'Bb3', 'D4'], A: ['A3', 'C#4', 'E4'] };
  const song = (chords, lead) => { const c = chords.split(' '); return { ch: c.map((x) => CH[x].map(hz)), root: c.map((x) => hz(x.replace('m', '') + '2')), lead: bars(lead) }; };
  // "Minus Twenty-Two": a homesick tune in D minor that cheers up when the car moves
  const TUNE = song('Dm Bb F C Dm Bb Gm A Dm F C Gm Bb C Dm Dm', `A4 . . D5 . . C5 A4 | F4 . G4 . A4 . . . | C5 . . A4 . . G4 F4 | G4 . . . E4 . . . | A4 . . D5 . E5 F5 . | D5 . C5 . Bb4 . A4 . | G4 . Bb4 . A4 . G4 . | A4 . . . . . . . |
    F5 . . E5 D5 . C5 . | A4 . C5 . F5 . . . | E5 . D5 . C5 . G4 . | Bb4 . . A4 G4 . . . | D5 . . C5 Bb4 . A4 . | G4 . A4 . C5 . E5 . | D5 . . . A4 . . . | D4 . . . . . . .`);

  class Sound {
    constructor() { this.ctx = null; this.vol = { voices: 0.9, music: 0.55, effects: 0.8 }; this.mood = 'walk'; this.step = 0; this.last = {}; this.duck = 0; }
    unlock() {
      if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let c; try { c = this.ctx = new A(); } catch (e) { return; }
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination); this.master = c.createGain(); this.master.gain.value = 0.9; this.master.connect(comp);
      const bus = (v) => { const g = c.createGain(); g.gain.value = v; g.connect(this.master); return g; }; this.sfx = bus(0); this.mus = bus(0);
      const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = n;
      // your engine: two rough waves through a filter
      const g = c.createGain(), f = c.createBiquadFilter(), a = c.createOscillator(), b = c.createOscillator(), b2 = c.createGain(); a.type = 'sawtooth'; b.type = 'square'; b2.gain.value = 0.5; f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 1.5; g.gain.value = 0; a.connect(f); b.connect(b2).connect(f); f.connect(g).connect(this.sfx); a.start(); b.start(); this.eng = { g, f, a, b };
      this.setVol(); this.next = c.currentTime + 0.1; setInterval(() => this.tick(), 50); c.resume && c.resume().catch(() => {});
    }
    setVol(v) { if (v) Object.assign(this.vol, v); if (!this.ctx) return; const t = this.ctx.currentTime; this.sfx.gain.setTargetAtTime(this.vol.effects * 0.9, t, 0.04); this.mus.gain.setTargetAtTime(this.vol.music * 0.42 * (this.duck ? 0.45 : 1), t, 0.12); }
    /** quieter music while a recorded voice is playing */
    hush(on) { if (this.duck === on) return; this.duck = on; this.setVol(); }
    pause(on) { if (!this.ctx) return; this.master.gain.setTargetAtTime(on ? 0.0 : 0.9, this.ctx.currentTime, 0.05); }
    limit(k, gap) { const n = performance.now(); if (n - (this.last[k] || -1e9) < gap) return true; this.last[k] = n; return false; }
    /** engine note for what you are driving, or null for silence */
    engine(v, gas) {
      const E = this.eng; if (!E) return; const t = this.ctx.currentTime; if (!v || v.hp <= 0) { E.g.gain.setTargetAtTime(0, t, 0.08); return; } const s = Math.abs(v.speed);
      if (v.bike && !v.spec.motor) { E.a.frequency.setTargetAtTime(170 + s * 46, t, 0.06); E.b.frequency.setTargetAtTime(340 + s * 92, t, 0.06); E.f.frequency.setTargetAtTime(700, t, 0.1); E.g.gain.setTargetAtTime(s > 0.4 ? 0.018 + 0.012 * Math.abs(gas) : 0, t, 0.08); return; }
      const top = v.top, G = 5, k = clamp(s / top, 0, 1) * G, g = Math.min(G - 1, Math.floor(k)), r = 0.32 + 0.68 * (k - g), big = v.spec.note || (v.spec.mass > 4000 ? 0.6 : 1), low = v.spec.note ? 0.72 : 1, f = (34 + 62 * r + g * 5) * big; E.a.frequency.setTargetAtTime(f * (v.spec.old ? 1 + Math.sin(performance.now() * 0.02) * 0.02 : 1), t, 0.05); E.b.frequency.setTargetAtTime(f * 0.503, t, 0.05); E.f.frequency.setTargetAtTime((190 + 420 * r) * (v.spec.note ? 1.5 : 1) * (0.5 + Math.abs(gas) * 0.8), t, 0.06); E.g.gain.setTargetAtTime((0.075 + 0.075 * Math.abs(gas) + 0.02 * r) * low, t, 0.06);
    }
    /** louder when close, from the right side */
    at(x, z) { const G = this.G; if (!G) return { v: 1, pan: 0 }; const c = G.cam.position, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), y = G.rig.yaw; return { v: clamp(1.15 - d / 46, 0, 1) ** 1.6, pan: clamp((-dx * Math.cos(y) + dz * Math.sin(y)) / Math.max(6, d), -0.8, 0.8), d }; }
    out(bus, pan) { if (!pan || !this.ctx.createStereoPanner) return bus; const p = this.ctx.createStereoPanner(); p.pan.value = pan; p.connect(bus); return p; }
    tone(f, dur, o = {}) {
      const c = this.ctx; if (!c) return; const t = (o.at || c.currentTime) + (o.delay || 0), s = c.createOscillator(), g = c.createGain(), v = o.vol || 0.2;
      s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur * (o.bend || 1));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.006)); if (o.hold) g.gain.setValueAtTime(v, t + dur * o.hold); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(g).connect(o.bus || this.sfx); s.start(t); s.stop(t + dur + 0.02);
    }
    hiss(dur, o = {}) {
      const c = this.ctx; if (!c) return; const t = (o.at || c.currentTime) + (o.delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 0.2, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(o.bus || this.sfx); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    }
    horn(v) { const own = this.G.player.car === v; if (!own) this.G.ease.hear('horn', { x: v.pos.x, z: v.pos.z }); if (!this.ctx) return; const a = own ? { v: 1, pan: 0 } : this.at(v.pos.x, v.pos.z); if (a.v < 0.03 || (!own && this.limit('horn', 260))) return; const bus = this.out(this.sfx, a.pan); if (v.bike && !v.spec.motor) { for (let i = 0; i < 3; i++) this.tone(2350, 0.12, { delay: i * 0.07, vol: 0.09 * a.v, bus }); return; } if (v.id === 'streetcar') { for (let i = 0; i < 2; i++) this.tone(1240, 0.7, { delay: i * 0.32, vol: 0.12 * a.v, bus }); return; } const song = v.horn && this.G.data.unlocks.horns[v.horn]; if (song) { if (own && this.limit('mysong', 700)) return; for (const [f, at, len] of song.notes) this.tone(f, len, { type: song.type, delay: at, vol: song.vol * a.v, a: 0.012, hold: 0.8, bus }); return; } const big = v.spec.mass > 4000 ? 0.55 : 1, h = v.tune || (v.tune = 0.88 + Math.random() * 0.26), L = own ? 0.34 : 0.18 + Math.random() * 0.5; for (const f of [392, 494]) this.tone(f * h * big, L, { type: 'sawtooth', vol: 0.085 * a.v, a: 0.015, hold: 0.8, bus }); }
    play(k, o = {}) {
      if (this.G && this.G.ease) this.G.ease.hear(k, o);
      if (!this.ctx) return; let v = o.v === undefined ? 1 : o.v, bus = this.sfx; if (o.x !== undefined) { const a = this.at(o.x, o.z); v *= a.v; if (v < 0.02) return; bus = this.out(bus, a.pan); }
      const T = (f, d, q = {}) => this.tone(f, d, { bus, ...q, vol: (q.vol || 0.2) * v }), H = (d, q = {}) => this.hiss(d, { bus, ...q, vol: (q.vol || 0.2) * v }), seq = (n, st, d, q) => n.forEach((x, i) => T(hz(x), d, { ...q, delay: (q.delay || 0) + i * st }));
      switch (k) {
        case 'step': if (o.snow) { H(0.09, { f: 2400, to: 1500, q: 0.9, vol: 0.1 }); H(0.05, { f: 700, q: 1.2, vol: 0.06, delay: 0.03 }); } else H(0.055, { f: 620, q: 1.4, vol: 0.08 }); break;
        case 'jump': H(0.13, { f: 500, to: 1300, vol: 0.09 }); T(230, 0.13, { to: 420, vol: 0.06, type: 'triangle' }); break;
        case 'land': H(0.12, { f: 420, vol: 0.2 }); break;
        case 'trainhorn': for (const [f, v] of [[311, 0.16], [370, 0.13], [466, 0.12]]) { T(f, 0.9, { vol: v, type: 'sawtooth', a: 0.05, to: f * 0.985 }); } break;
        case 'bell': T(1180, 0.5, { vol: 0.12, type: 'triangle' }); T(1770, 0.3, { vol: 0.05 }); break;
        case 'clack': T(150, 0.05, { to: 80, vol: 0.22 }); T(140, 0.05, { to: 75, vol: 0.2, delay: 0.13 }); break;
        case 'thud': T(130, 0.2, { to: 50, vol: 0.4 }); H(0.14, { f: 500, vol: 0.24 }); break;
        case 'crash': { const s = clamp((o.power || 6) / 16, 0.25, 1); T(105, 0.26, { to: 38, vol: 0.5 * s }); H(0.4, { f: 900, to: 300, q: 0.6, vol: 0.5 * s }); H(0.2, { f: 3600, q: 1.4, vol: 0.2 * s, delay: 0.02 }); if (s > 0.55) for (let i = 0; i < 7; i++) T(2300 + Math.random() * 3200, 0.1, { delay: 0.05 + Math.random() * 0.35, vol: 0.035 }); break; }
        case 'skid': H(0.2, { f: 1500, to: 1150, q: 3, vol: 0.11, a: 0.03 }); break;
        case 'door': H(0.06, { f: 700, vol: 0.2 }); T(95, 0.11, { vol: 0.32, delay: 0.03 }); break;
        case 'trunk': T(80, 0.18, { vol: 0.4 }); H(0.1, { f: 420, vol: 0.3 }); break;
        case 'knock': for (let i = 0; i < 3; i++) { T(210, 0.07, { vol: 0.26, delay: i * 0.16, type: 'triangle' }); H(0.03, { f: 900, vol: 0.14, delay: i * 0.16 }); } break;
        case 'ui': T(660, 0.05, { type: 'triangle', vol: 0.12 }); break;
        case 'open': T(440, 0.07, { type: 'triangle', vol: 0.12 }); T(660, 0.1, { type: 'triangle', vol: 0.12, delay: 0.05 }); break;
        case 'close': T(660, 0.06, { type: 'triangle', vol: 0.1 }); T(440, 0.09, { type: 'triangle', vol: 0.1, delay: 0.05 }); break;
        case 'no': T(220, 0.16, { type: 'square', vol: 0.06, to: 150 }); break;
        case 'coin': T(1319, 0.07, { type: 'square', vol: 0.06 }); T(1760, 0.24, { type: 'square', vol: 0.06, delay: 0.06 }); break;
        case 'grab': H(0.1, { f: 900, to: 1600, vol: 0.14 }); T(520, 0.08, { type: 'triangle', vol: 0.1, delay: 0.04 }); break;
        case 'goal': seq(['A4', 'D5'], 0.07, 0.22, { type: 'triangle', vol: 0.16 }); break;
        case 'order': for (let i = 0; i < 2; i++) seq(['E5', 'B5', 'G#5'], 0.09, 0.13, { type: 'square', vol: 0.055, delay: i * 0.36 }); break;
        case 'ring': for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) T(j % 2 ? 940 : 1180, 0.055, { delay: i * 0.55 + j * 0.055, type: 'triangle', vol: 0.13 }); break;
        case 'buzz': for (let i = 0; i < 2; i++) T(140, 0.16, { type: 'sawtooth', vol: 0.07, delay: i * 0.24 }); break;
        case 'hangup': T(480, 0.12, { vol: 0.1 }); T(380, 0.18, { vol: 0.1, delay: 0.13 }); break;
        case 'clap': for (let i = 0; i < 16; i++) H(0.03, { f: 1100 + Math.random() * 900, q: 1.6, vol: 0.12, delay: Math.random() * 0.9 }); break;
        case 'ding': T(1568, 0.7, { vol: 0.13 }); T(1244, 0.9, { vol: 0.1, delay: 0.24 }); break;
        case 'beep': T(880, 0.06, { type: 'square', vol: 0.05 }); break;
        case 'star1': T(330, 0.3, { type: 'triangle', to: 300, vol: 0.18 }); T(262, 0.6, { type: 'triangle', to: 190, vol: 0.2, delay: 0.3 }); break;
        case 'star5': seq(['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.08, 0.32, { type: 'triangle', vol: 0.16 }); break;
        case 'passed': seq(['D4', 'F4', 'A4', 'D5', 'F5'], 0.13, 0.5, { type: 'triangle', vol: 0.22 }); seq(['D5', 'A5', 'D6'], 0.14, 0.9, { type: 'square', vol: 0.05, delay: 0.66 }); for (let i = 0; i < 6; i++) this.drum(this.ctx.currentTime + i * 0.13, i % 3 === 0, 0.5 * v); break;
        case 'failed': seq(['A4', 'F4', 'D4', 'C#4'], 0.2, 0.5, { type: 'triangle', vol: 0.2 }); break;
        case 'title': T(58, 2.8, { vol: 0.55, type: 'triangle', to: 36 }); H(1.6, { f: 300, to: 90, vol: 0.4 }); seq(['D3', 'A3', 'D4', 'F4', 'A4'], 0.05, 2.4, { type: 'sawtooth', vol: 0.045 }); break;
        case 'whoosh': H(0.5, { f: 400, to: 1800, vol: 0.12, a: 0.12 }); break;
        case 'splash': H(0.7, { f: 1500, to: 380, q: 0.6, vol: 0.4 }); T(180, 0.25, { to: 70, vol: 0.2 }); break;
        case 'shutter': H(0.04, { f: 3000, vol: 0.3 }); H(0.06, { f: 1800, vol: 0.24, delay: 0.08 }); break;
        case 'chime': seq(['G5', 'E5', 'C5'], 0.26, 0.7, { type: 'sine', vol: 0.15 }); break;
        case 'swing': H(0.16, { f: 500, to: 1500, q: 1.1, vol: 0.12, a: 0.04 }); break;
        case 'punch': T(170, 0.12, { to: 60, vol: 0.42 }); H(0.07, { f: 900, vol: 0.34 }); H(0.04, { f: 2600, vol: 0.12 }); break;
        case 'whack': T(240, 0.13, { to: 90, vol: 0.36, type: 'triangle' }); H(0.05, { f: 1900, vol: 0.4 }); T(620, 0.05, { to: 300, vol: 0.14, type: 'square' }); break;
        case 'slap': H(0.05, { f: 2300, q: 0.8, vol: 0.5 }); H(0.12, { f: 1100, vol: 0.18, delay: 0.02 }); break;
        case 'splat': H(0.1, { f: 1500, to: 700, vol: 0.3 }); break;
        case 'block': T(420, 0.08, { to: 260, vol: 0.2, type: 'square' }); H(0.05, { f: 1500, vol: 0.28 }); break;
        case 'snap': H(0.04, { f: 3000, vol: 0.4 }); T(500, 0.09, { to: 180, vol: 0.2, type: 'triangle' }); break;
        case 'shot': { const p = o.power || 1; H(0.05, { f: 3200, vol: 0.5 }); H(0.24 + p * 0.1, { f: 1100, to: 260, q: 0.6, vol: 0.45 * Math.min(1.3, p) }); T(190, 0.14, { to: 50, vol: 0.4 }); break; }
        case 'shotgun': H(0.06, { f: 2600, vol: 0.6 }); H(0.42, { f: 800, to: 180, q: 0.6, vol: 0.62 }); T(130, 0.24, { to: 40, vol: 0.5 }); H(0.05, { f: 1700, vol: 0.18, delay: 0.42 }); H(0.05, { f: 1300, vol: 0.2, delay: 0.55 }); break;
        case 'bolt': T(300, 0.09, { to: 90, vol: 0.2, type: 'triangle' }); H(0.2, { f: 1800, to: 700, vol: 0.12 }); break;
        case 'zap': for (let i = 0; i < 6; i++) T(1200 + (i % 2) * 700, 0.05, { type: 'sawtooth', vol: 0.09, delay: i * 0.05 }); break;
        case 'flame': if (!this.limit('flame', 120)) H(0.3, { f: 700, to: 420, q: 0.5, vol: 0.2, a: 0.05 }); break;
        case 'rocket': H(0.7, { f: 500, to: 2200, q: 0.6, vol: 0.5, a: 0.04 }); T(120, 0.3, { to: 50, vol: 0.4 }); break;
        case 'cannon': H(0.9, { f: 700, to: 60, q: 0.4, vol: 1 }); T(74, 0.6, { to: 22, vol: 0.9 }); H(0.07, { f: 3000, vol: 0.6 }); H(0.05, { f: 1500, vol: 0.2, delay: 0.75 }); T(420, 0.05, { vol: 0.05, type: 'square', delay: 1.05 }); break;
        case 'roar': /* tones only: held down, a hiss would turn into background noise */ T(58, 0.42, { to: 54, type: 'sawtooth', vol: 0.04 * (o.v || 1), a: 0.1 }); T(87, 0.42, { to: 82, type: 'triangle', vol: 0.05 * (o.v || 1), a: 0.12 }); break;
        case 'boom': H(1.1, { f: 420, to: 70, q: 0.4, vol: 0.95 }); T(90, 0.7, { to: 26, vol: 0.7 }); H(0.12, { f: 2400, vol: 0.4 }); break;
        case 'reload': H(0.04, { f: 1900, vol: 0.24 }); T(700, 0.04, { vol: 0.06, type: 'square' }); H(0.04, { f: 1500, vol: 0.24, delay: 0.5 }); H(0.05, { f: 2300, vol: 0.28, delay: 0.95 }); break;
        case 'ratchet': T(1250, 0.018, { type: 'square', vol: 0.035 }); T(980, 0.018, { type: 'square', vol: 0.03, delay: 0.05 }); break;
        case 'goose': for (let i = 0; i < (o.n || 2); i++) { T(330, 0.12, { type: 'sawtooth', to: 392, vol: 0.13, delay: i * 0.24 }); T(520, 0.14, { type: 'square', to: 410, vol: 0.07, delay: i * 0.24 + 0.09 }); } break;
        case 'dribble': T(150, 0.09, { to: 74, vol: 0.34 }); T(310, 0.035, { to: 190, vol: 0.09, type: 'triangle' }); break;
        case 'swish': H(0.2, { f: 5200, to: 2400, vol: 0.13, a: 0.02 }); break;
        case 'rim': for (const f of [412, 655, 1090]) T(f, 0.28, { vol: 0.09, type: 'triangle' }); T(120, 0.12, { to: 70, vol: 0.2 }); break;
        case 'zing': { const p = o.p || 1; for (let i = 0; i < 4; i++) T(1500 * p + i * 160, 0.035, { type: 'triangle', vol: 0.075, delay: i * 0.035, to: 2300 * p }); break; }
        case 'click': H(0.03, { f: 2600, vol: 0.2 }); break;
        case 'ping': T(1900 + Math.random() * 700, 0.12, { to: 1200, vol: 0.09, type: 'triangle' }); break;
        case 'glass': for (let i = 0; i < 7; i++) T(2200 + Math.random() * 2600, 0.16, { vol: 0.07, type: 'triangle', delay: i * 0.03 }); H(0.2, { f: 5200, vol: 0.24 }); break;
        case 'hiss': H(1.6, { f: 3600, to: 1600, q: 0.6, vol: 0.18, a: 0.1 }); break;
        case 'dhol': for (const [i, l] of [[0, 1], [2, 0], [3, 0], [4, 1], [6, 0], [7, 1], [8, 1], [10, 0], [11, 0], [12, 1], [14, 0]]) this.drum(this.ctx.currentTime + i * 0.115, !!l, 1.4); break;
        case 'alarm': for (let i = 0; i < 14; i++) T(i % 2 ? 880 : 660, 0.16, { type: 'square', vol: 0.07, delay: i * 0.17 }); break;
        case 'whistle': T(2300, 0.5, { vol: 0.12, type: 'square' }); T(2380, 0.5, { vol: 0.1 }); break;
        case 'eat': for (let i = 0; i < 4; i++) H(0.07, { f: 900 + (i % 2) * 500, q: 1.6, vol: 0.16, delay: i * 0.13 }); T(330, 0.12, { type: 'triangle', to: 440, vol: 0.1, delay: 0.56 }); break;
        case 'static': H(0.22, { f: 2600, q: 0.4, vol: 0.12 }); T(900, 0.12, { to: 1700, vol: 0.03, delay: 0.05 }); break;
        case 'cuffs': for (let i = 0; i < 6; i++) T(1500 + i * 60, 0.03, { vol: 0.1, type: 'square', delay: i * 0.035 }); H(0.05, { f: 2800, vol: 0.3, delay: 0.24 }); break;
        case 'busted': seq(['C3', 'G2', 'C2'], 0.26, 0.9, { type: 'sawtooth', vol: 0.12 }); T(65, 1.4, { to: 40, vol: 0.4 }); break;
        case 'wasted': T(220, 1.8, { to: 55, vol: 0.3, type: 'triangle' }); T(223, 1.8, { to: 52, vol: 0.18, type: 'sawtooth' }); H(1.2, { f: 300, to: 90, vol: 0.2 }); break;
        case 'siren': T(620, 1.05, { to: 1180, bend: 0.5, vol: 0.075, type: 'sawtooth', a: 0.05, hold: 0.8 }); T(624, 1.05, { to: 1186, bend: 0.5, vol: 0.05, type: 'triangle', a: 0.05, hold: 0.8 }); break;
        case 'jet': T(74, 0.17, { to: 96, type: 'sawtooth', vol: 0.05, a: 0.04 }); T(148, 0.17, { to: 190, type: 'triangle', vol: 0.07, a: 0.04 }); break;
        case 'rotor': H(0.13, { f: 150, to: 70, q: 0.8, vol: 0.5, a: 0.02 }); break;
        case 'star': T(988, 0.1, { type: 'square', vol: 0.08 }); T(1319, 0.2, { type: 'square', vol: 0.08, delay: 0.09 }); break;
        case 'till': T(1568, 0.08, { type: 'square', vol: 0.07 }); T(2093, 0.3, { type: 'triangle', vol: 0.15, delay: 0.07 }); H(0.12, { f: 3200, vol: 0.12, delay: 0.05 }); break;
        case 'pour': H(0.5, { f: 1800, to: 2600, q: 5, vol: 0.1, a: 0.08 }); break;
      }
    }
    /** one bow stroke, a little shaky, like the player */
    fiddle(f, len, v) { if (!this.ctx) return; const t = this.ctx.currentTime; this.tone(f * 0.99, len * 1.1, { at: t, to: f, bend: 0.08, type: 'sawtooth', vol: v * 0.34, a: 0.05, hold: 0.6, bus: this.mus }); this.tone(f * 1.004, len, { at: t, type: 'triangle', vol: v, a: 0.06, hold: 0.6, bus: this.mus }); }
    /** a small dhol: low side or high side */
    drum(t, low, v) { if (low) { this.tone(112, 0.2, { at: t, to: 52, vol: 0.4 * v, bus: this.mus }); this.hiss(0.03, { at: t, f: 900, vol: 0.12 * v, bus: this.mus }); } else { this.tone(330, 0.06, { at: t, to: 260, vol: 0.12 * v, type: 'triangle', bus: this.mus }); this.hiss(0.05, { at: t, f: 2600, vol: 0.13 * v, bus: this.mus }); } }
    tick() {
      const c = this.ctx; if (!c || c.state !== 'running' || document.hidden) { if (c) this.next = c.currentTime + 0.1; return; } if (this.radio && this.radio.on) { this.next = c.currentTime + 0.1; this.radio.play(this); return; } const S = TUNE, M = this.mood, st = M === 'rush' ? 0.158 : M === 'drive' ? 0.176 : 0.225; if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
      while (this.next < c.currentTime + 0.14) {
        const n = this.step++, i = n % 8, b = Math.floor(n / 8) % S.ch.length, pass = Math.floor(n / 8 / S.ch.length) % 4, t = this.next + (i % 2 ? st * 0.1 : 0), ch = S.ch[b], B = this.mus; this.next += st; if (M === 'off') continue; const slow = M === 'walk' || M === 'title' || M === 'room';
        if (i === 0) { if (slow) for (const f of ch) this.tone(f, st * 9, { at: t, type: 'triangle', vol: 0.05, a: 0.35, hold: 0.6, bus: B }); this.tone(S.root[b], slow ? 1 : 0.4, { at: t, type: 'triangle', vol: slow ? 0.22 : 0.32, bus: B }); } if (!slow && (i === 3 || i === 6)) this.tone(S.root[b] * (i === 6 ? 1.5 : 1), 0.24, { at: t, type: 'triangle', vol: 0.26, bus: B });
        // plucked strings, tumbi style
        const p = slow ? (i % 2 === 0 ? ch[(i / 2 + b) % 3] : 0) : [ch[2], 0, ch[2] * 2, ch[1] * 2, 0, ch[2] * 2, ch[1] * 2, 0][i]; if (p) { this.tone(p, slow ? 0.9 : 0.18, { at: t, type: 'triangle', vol: slow ? 0.09 : 0.075, bus: B }); this.tone(p * 2.004, slow ? 0.3 : 0.1, { at: t, type: slow ? 'sine' : 'sawtooth', vol: slow ? 0.03 : 0.022, bus: B }); }
        const l = S.lead[b][i]; if (l && pass % 2 === 0) { const L = st * (slow ? 2.7 : 1.9); this.tone(l * 0.985, L, { at: t, to: l, bend: 0.12, type: 'sine', vol: slow ? 0.13 : 0.12, a: 0.03, hold: 0.5, bus: B }); this.tone(l * 1.003, L * 0.9, { at: t, type: 'triangle', vol: 0.04, a: 0.04, bus: B }); }
        if (!slow) { const k = [1, 0, 2, 2, 0, 2, 1, 2][i]; if (k) this.drum(t, k === 1, M === 'rush' ? 1 : 0.8); } else if (M === 'walk' && pass > 0 && (i === 0 || i === 5)) this.drum(t, i === 0, 0.35);
      }
    }
  }
  ST.sound = new Sound(); ST.hz = hz;
})();

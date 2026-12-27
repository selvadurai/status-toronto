/* The car radio. Four stations, twelve songs, all played in code from the patterns in data/radio.json. The hosts, the ads and the news are
   words on the screen; only the music makes a sound. */
(function () {
  'use strict';
  const ST = window.ST, { pick } = ST, $ = (id) => document.getElementById(id), hz = (m) => 440 * Math.pow(2, (m - 69) / 12), num = (c) => (c === '.' || c === '-' || c === undefined ? -1 : parseInt(c, 36));

  class Radio {
    constructor(G) { this.G = G; this.R = G.data.radio; this.at = -1; this.n = 0; this.next = 0; this.song = null; this.list = {}; this.talkT = 8; this.chipT = 0; this.heard = []; G.sound.radio = this; }
    get station() { return this.stage || this.R.stations[this.at] || null; }
    get on() { if (this.stage) return this.G.playing; return this.at >= 0 && !!this.G.player.car && !this.G.player.car.bike && !this.G.player.car.spec.ski && this.G.playing && !this.G.scene_; }
    /** Bars FM only starts once somebody is brave enough to broadcast it */
    ok(i) { const s = this.R.stations[i]; return !!s && (!s.since || this.G.save.missions.includes(s.since)); }
    any() { const L = this.R.stations.map((s, i) => i).filter((i) => this.ok(i)); return pick(L); }
    /** every car remembers where it was left */
    enter(v) { if (v.bike || v.spec.ski) { this.at = -1; return; } if (v.station === undefined) v.station = v.mine === 'car' ? (this.G.save.station === undefined ? 0 : this.G.save.station) : v.id.startsWith('police') ? -1 : v.id === 'rockycar' ? this.R.stations.findIndex((s) => s.id === 'bars') : this.any(); if (v.station >= 0 && !this.ok(v.station) && v.id !== 'rockycar') v.station = 0; this.tune(v.station, true); }
    leave() { this.at = -1; $('radio').hidden = true; }
    /** T: the next station, and after the last one, silence */
    turn() { const v = this.G.player.car; if (!v || v.bike || v.spec.ski) return; let n = this.at + 1; while (n < this.R.stations.length && !this.ok(n)) n++; if (n >= this.R.stations.length) n = -1; v.station = n; if (v.mine === 'car') this.G.save.station = n; this.tune(n); this.G.sound.play('static'); this.G.event('radio'); }
    tune(n) { this.at = n; if (n < 0) { this.song = null; this.chip('Radio off', 'Just you and the heater.'); return; } this.cue(); this.talkT = 11 + Math.random() * 8; }
    /** put on the next record */
    cue() { const s = this.stage ? { ...this.stage, songs: typeof this.stage.songs === 'string' ? this.R.stations.find((q) => q.id === this.stage.songs).songs : this.stage.songs } : this.station, k = (this.list[s.id] = (this.list[s.id] === undefined ? (Math.random() * s.songs.length) | 0 : this.list[s.id] + 1) % s.songs.length); this.song = s.songs[k]; this.n = 0; this.next = 0; this.hold = null; this.chip(s.name, this.song.name); }
    chip(a, b) { const e = $('radio'); e.hidden = false; e.className = ''; void e.offsetWidth; e.className = 'in'; e.children[0].textContent = a; e.children[1].textContent = b; e.style.setProperty('--c', this.station ? this.station.color : '#8d9299'); this.chipT = 5; }
    /** what is being said, in writing */
    update(dt) {
      const G = this.G; if (this.chipT > 0 && (this.chipT -= dt) <= 0) $('radio').className = 'out'; if (this.stage) return; if (!this.on) { if (!G.player.car && !$('radio').hidden) $('radio').hidden = true; return; } if (G.dlg || G.phone.on || G.busy) return; this.talkT -= dt; if (this.talkT > 0) return; this.talkT = this.R.gap + Math.random() * 20;
      const s = this.station, S = G.save, last = [...S.missions].reverse().find((m) => this.R.news[m]), extra = ['robbed', 'wasted', 'busted'].filter((k) => S.stats[k]), r = Math.random(); let who = s.dj, t; if (r < 0.34 && (last || extra.length)) { who = 'News'; t = this.R.news[extra.length && Math.random() < 0.4 ? pick(extra) : last || extra[0]]; } else if (r < 0.62) { who = 'Ad'; t = pick(Math.random() < 0.3 ? G.data.bet.radio : this.R.ads); } else t = pick((s.season && s.season[S.season] && Math.random() < 0.5 ? s.season[S.season] : s.lines).filter((l) => S.season === 'winter' || !/minus|snow|coat|cold/i.test(l))); if (this.heard.includes(t)) { this.talkT = 5; if (this.heard.length > 9) this.heard.shift(); return; } this.heard.push(t); if (this.heard.length > 12) this.heard.shift(); this.chip(who === 'Ad' ? `${s.name} · Ad` : who, t); this.chipT = 3 + t.length * 0.06;
    }

    // ---------------------------------------------------------------- the band
    /** each station goes through its own volume, so none is louder than the rest */
    level(A) { if (!this.node || this.node.into !== A.mus) { this.node = A.mus.context.createGain(); this.node.into = A.mus; this.node.connect(A.mus); } this.node.gain.value = (this.station && this.station.gain) || 1; }
    /** called by the sound clock: plays everything up to a moment from now */
    play(A) {
      const c = A.ctx, s = this.song; if (!s) return; this.level(A); if (this.next < c.currentTime) this.next = c.currentTime + 0.05; const st = 60 / s.bpm / (s.bpm > 120 ? 4 : 4);
      while (this.next < c.currentTime + 0.16) {
        const i = this.n % 16, bar = Math.floor(this.n / 16), full = bar >= 4 && !(bar % 16 === 15), fill = bar % 8 === 7, late = s.loose ? (Math.random() - 0.3) * 0.05 * s.loose : 0, t = this.next + (i % 2 ? st * (s.swing || 0) : 0) + Math.max(0, late); this.next += st; this.n++; if (bar >= s.bars) { this.cue(); return; }
        const hit = (p) => p && p[i % p.length] === 'x', note = (d, o = 0) => { const L = s.scale.length; return hz(s.root + s.scale[d % L] + 12 * (Math.floor(d / L) + o)); }; const K = s.kit; if (bar >= 2) { if (hit(s.low)) this.drum(A, K, 'low', t, i); if (hit(s.high)) this.drum(A, K, 'high', t, i); } if (bar >= 1 && hit(s.hat)) this.drum(A, K, 'hat', t, i); if (fill && i >= 12) this.drum(A, K, 'high', t, i, 0.7);
        if (s.roll && bar >= 4 && i === s.roll * 2 && bar % 2) for (let q = 1; q < 4; q++) this.drum(A, K, 'hat', t + (q * st) / 4, i, 0.6);
        if (full || bar < 2) { const B = s.bass[bar % s.bass.length], b = num(B[i]); if (b >= 0) { let len = 1; while (B[i + len] === '-') len++; this.bass(A, s, note(b, s.root > 44 ? -1 : 0), len * st, t); } }
        const M = s.lead[bar % s.lead.length], m = num(M[i]); if (m >= 0 && !(bar >= 16 && bar < 18)) { let len = 1; while (M[i + len] === '-') len++; this.lead(A, s, note(m, s.root < 44 ? 1 : 0) * (s.loose ? 1 + (Math.random() - 0.5) * 0.035 * s.loose : 1), len * st, t, i); }
        // a soft chord under everything, once a bar
        if (i === 0 && s.voice !== 'tumbi' && bar >= 2) { const r = Math.max(0, num(s.bass[bar % s.bass.length][0])); for (const q of [0, 2, 4]) A.tone(note(r + q, s.root < 44 ? 1 : 0), st * 15, { at: t, type: 'triangle', vol: 0.022, a: 0.12, hold: 0.7, bus: this.node }); }
      }
    }
    drum(A, kit, k, t, i, v = 1) {
      const B = { bus: this.node }, H = (d, o) => A.hiss(d, { at: t, ...B, ...o, vol: o.vol * v }), N = (f, d, o) => A.tone(f, d, { at: t, ...B, ...o, vol: o.vol * v }); if (k === 'hat') { if (kit === 'bachata' || kit === 'salsa') H(0.035, { f: 5200, q: 0.8, vol: i % 4 ? 0.05 : 0.08 }); else H(0.03, { f: 8200, vol: i % 4 ? 0.045 : 0.07 }); return; }
      if (kit === 'house') { if (k === 'low') { N(150, 0.24, { to: 46, vol: 0.55, bend: 0.35 }); H(0.01, { f: 3000, vol: 0.07 }); } else { H(0.12, { f: 1700, q: 0.6, vol: 0.24 }); H(0.02, { f: 2600, vol: 0.12 }); } return; }
      if (kit === 'dhol') { if (k === 'low') { N(118, 0.22, { to: 62, vol: 0.5, bend: 0.6 }); H(0.03, { f: 420, vol: 0.12 }); } else { N(330, 0.06, { to: 260, type: 'triangle', vol: 0.15 }); H(0.045, { f: 2600, q: 1.4, vol: 0.16 }); } return; }
      if (kit === 'bachata' || kit === 'salsa') { if (k === 'low') { N(210, 0.12, { to: 180, vol: 0.18 }); H(0.02, { f: 1200, vol: 0.06 }); } else if (kit === 'salsa') N(1700, 0.07, { type: 'triangle', vol: 0.1 }); else { N(430, 0.1, { to: 390, vol: 0.13 }); } return; }
      if (k === 'low') { N(kit === 'trap' ? 120 : 140, 0.2, { to: 44, vol: 0.5, bend: 0.4 }); H(0.012, { f: 2200, vol: 0.08 }); } else { H(kit === 'dembow' ? 0.09 : 0.15, { f: kit === 'box' ? 1500 : 2100, q: 0.7, vol: 0.22 }); N(kit === 'dembow' ? 260 : 190, 0.07, { type: 'triangle', vol: 0.12 }); }
    }
    bass(A, s, f, d, t) { const bus = this.node; if (s.slide) { const from = this.hold || f; A.tone(from, Math.max(0.3, d * 1.15), { at: t, to: f, bend: 0.25, vol: 0.24, hold: 0.7, a: 0.01, bus }); A.tone(from * 2, Math.max(0.2, d), { at: t, to: f * 2, bend: 0.25, type: 'triangle', vol: 0.07, bus }); this.hold = f; return; } A.tone(f, Math.max(0.2, d * 1.4), { at: t, type: 'triangle', vol: 0.3, hold: 0.4, bus }); }
    lead(A, s, f, d, t, i) {
      const bus = this.node, N = (q, l, o) => A.tone(q, l, { at: t, bus, ...o }); switch (s.voice) {
        case 'tumbi': N(f * 2, 0.16, { type: 'sawtooth', vol: 0.05 }); N(f * 2.006, 0.22, { type: 'triangle', vol: 0.09 }); break;
        case 'saw': for (const q of [0.994, 1, 1.007]) N(f * q, Math.max(0.16, d * 0.9), { type: 'sawtooth', vol: 0.03, a: 0.006, hold: 0.4 }); N(f * 2, 0.12, { type: 'square', vol: 0.012 }); break;
        case 'flute': N(f * 2 * 0.985, d * 1.05, { to: f * 2, bend: 0.1, vol: 0.12, a: 0.05, hold: 0.7 }); A.hiss(Math.min(0.3, d), { at: t, f: f * 4, q: 4, vol: 0.015, bus }); break;
        case 'bell': N(f * 2, 0.8, { vol: 0.08 }); N(f * 5.4, 0.25, { vol: 0.018 }); break;
        case 'keys': N(f * 2, 0.5, { type: 'triangle', vol: 0.08, hold: 0.2 }); N(f * 2.01, 0.4, { type: 'sine', vol: 0.05 }); break;
        case 'guitar': N(f, 0.34, { type: 'triangle', vol: 0.1 }); N(f * 2, 0.12, { type: 'sawtooth', vol: 0.018 }); break;
        case 'piano': N(f, 0.26, { type: 'triangle', vol: 0.085 }); N(f * 2, 0.2, { type: 'triangle', vol: 0.06 }); N(f * 4, 0.06, { type: 'square', vol: 0.01 }); break;
        default: N(f, 0.5, { type: 'triangle', vol: 0.11 }); N(f * 1.5 * (1 + (Math.random() - 0.5) * 0.03), 0.3, { type: 'square', vol: 0.014 });
      }
    }
  }
  ST.Radio = Radio;
})();

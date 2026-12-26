/* Voices. Every line has an id. If data/clips.json lists a recording for it, that plays. If not, the line is babbled: real vowels
   and pauses taken from the words, in that person's own pitch and speed. */
(function () {
  'use strict';
  const ST = window.ST, { clamp } = ST, VOWEL = { a: [760, 1180], e: [530, 1840], i: [320, 2250], o: [520, 860], u: [340, 900], y: [300, 2100] }, HISS = /^(s|sh|ch|z|x|f|th|c)/, POP = /^(t|k|p|b|d|g|q|j)/;
  /** split a line into syllables with rests: [{ v, hiss, pop, rest, end }] */
  const syllables = (text) => {
    const out = []; for (const w of text.replace(/\$?\d+/g, (n) => 'a'.repeat(Math.min(3, n.length)).split('').join('n')).split(/\s+/)) {
      const s = w.toLowerCase().replace(/[^a-z]/g, ''), parts = s.replace(/e$/, (m) => (s.length > 3 ? '' : m)).match(/[^aeiouy]*[aeiouy]+[^aeiouy]*$|[^aeiouy]*[aeiouy]+/g) || (s ? [s] : []);
      for (const p of parts) { const m = /[aeiouy]/.exec(p); out.push({ v: m ? m[0] : 'u', long: /[aeiou]{2}/.test(p), hiss: HISS.test(p), pop: POP.test(p), rest: 0 }); }
      const last = out[out.length - 1]; if (!last) continue; last.word = 1; if (/[,;:]$/.test(w)) last.rest = 0.16; else if (/\.\.\.$/.test(w)) last.rest = 0.45; else if (/[.!?]"?$/.test(w)) { last.rest = 0.26; last.end = /\?/.test(w) ? '?' : /!/.test(w) ? '!' : '.'; }
    } return out;
  };
  const MOODS = { yell: [1.22, 1.12, 1.25], happy: [1.08, 1.05, 1], laugh: [1.12, 1.1, 1.05], sad: [0.93, 0.82, 0.8], worry: [1.07, 1.06, 0.9], cold: [1.04, 0.95, 0.9], tired: [0.94, 0.84, 0.85], smug: [0.96, 0.88, 0.95], mean: [1.1, 1.12, 1.15], shock: [1.2, 1.15, 1.1], calm: [1, 1, 1] };

  class Voice {
    constructor(G, clips) { this.G = G; this.clips = new Set(clips.clips); this.src = (id) => `${clips.folder}/${id}.${clips.type}`; this.now = 0; this.live = null; }
    /** how long a line takes to say, in seconds */
    length(who, text, mood) { const V = ST.voices[who] || ST.voices.man, m = MOODS[mood] || MOODS.calm; return syllables(text).reduce((t, s) => t + (1 + (s.long ? 0.35 : 0)) / (V.rate * m[1]) + s.rest, 0.12); }
    babble(who, text, mood, vol, pan) {
      const S = this.G.sound, c = S.ctx, V = ST.voices[who] || ST.voices.man, M = MOODS[mood] || MOODS.calm, L = syllables(text), dur = this.length(who, text, mood); if (!c || c.state !== 'running' || !L.length) return { dur, stop() {} };
      const t0 = c.currentTime + 0.03, beep = V.tone === 'beep', o = c.createOscillator(), env = c.createGain(), out = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g2 = c.createGain(), dry = c.createBiquadFilter(), gd = c.createGain(), size = clamp(Math.pow(V.pitch / 130, 0.28), 0.85, 1.3);
      o.type = beep ? 'square' : V.tone === 'soft' ? 'triangle' : 'sawtooth'; env.gain.value = 0; out.gain.value = vol * (beep ? 0.05 : V.tone === 'soft' ? 1.15 : V.tone === 'loud' ? 0.62 : 0.55) * M[2]; f1.type = f2.type = 'bandpass'; f1.Q.value = V.tone === 'nasal' ? 7 : 4.5; f2.Q.value = 8; g2.gain.value = V.tone === 'nasal' ? 0.75 : 0.5; dry.type = 'lowpass'; dry.frequency.value = V.tone === 'nasal' ? 500 : 900; gd.gain.value = beep ? 1 : 0.3;
      o.connect(env); if (!beep) { env.connect(f1).connect(out); env.connect(f2).connect(g2).connect(out); } env.connect(dry).connect(gd).connect(out); const bus = S.out(S.say, pan); out.connect(bus);
      let t = t0; const base = V.pitch * M[0], n = L.length; L.forEach((s, i) => {
        const d = (1 + (s.long ? 0.35 : 0)) / (V.rate * M[1]), left = L.slice(i).findIndex((q) => q.end), q = left >= 0 ? L[i + left].end : '.', lift = q === '?' && left < 2 ? 1.28 : q === '!' ? 1.12 : 1.06 - 0.16 * (left < 0 ? i / n : 1 - Math.min(1, left / 6)), w = 0.94 + Math.random() * 0.14, p = base * lift * w, F = VOWEL[s.v];
        o.frequency.setTargetAtTime(p, t, 0.018); if (!beep) { f1.frequency.setTargetAtTime(F[0] * size, t, 0.02); f2.frequency.setTargetAtTime(F[1] * size, t, 0.02); } else o.frequency.setTargetAtTime(p * (0.8 + Math.random() * 0.5), t + d * 0.5, 0.01);
        env.gain.setTargetAtTime(s.pop || s.hiss ? 0.02 : 0.3, t, 0.01); env.gain.setTargetAtTime(1, t + d * 0.2, 0.018); env.gain.setTargetAtTime(s.word ? 0.12 : 0.4, t + d * 0.72, 0.03);
        if (!beep) { if (s.hiss) S.hiss(d * 0.42, { at: t, f: 5200, q: 1.2, vol: 0.05 * vol, bus: S.say }); else if (s.pop) S.hiss(0.025, { at: t, f: 1900, q: 0.8, vol: 0.06 * vol, bus: S.say }); } t += d; if (s.rest) { env.gain.setTargetAtTime(0, t - 0.02, 0.025); t += s.rest; }
      }); env.gain.setTargetAtTime(0, t, 0.03); o.start(t0); o.stop(t + 0.3); return { dur, stop() { try { env.gain.cancelScheduledValues(0); env.gain.setTargetAtTime(0, c.currentTime, 0.02); o.stop(c.currentTime + 0.12); } catch (e) {} } };
    }
    /** a story line. Returns { dur, stop }. */
    line(id, L, vol = 0.8) {
      this.hush(); let v; if (this.clips.has(id)) { const a = new Audio(this.src(id)); a.volume = clamp(this.G.sound.vol.voices, 0, 1); a.play().catch(() => {}); v = { dur: this.length(L.who, L.text, L.mood), stop: () => a.pause(), clip: a }; } else v = this.babble(L.who, L.text, L.mood, vol, 0); this.live = v; return v;
    }
    hush() { if (this.live) this.live.stop(); this.live = null; }
    /** someone on the street. Three at a time, quieter with distance. Returns seconds, or 0 if there was no room to speak. */
    bark(p, kind, n, line, mood, d) {
      if (this.now >= 3 || (this.G.dlg && d > 10)) return 0; this.now++; const a = this.G.sound.at(p.pos.x, p.pos.z), id = `street_${kind}_${String(n + 1).padStart(2, '0')}`; let dur;
      if (this.clips.has(id)) { const c = new Audio(this.src(id)); c.volume = clamp(this.G.sound.vol.voices * a.v, 0, 1); c.play().catch(() => {}); dur = this.length(p.voice, line, mood); } else dur = this.babble(p.voice, line, mood, 0.55 * a.v * (p.car ? 0.7 : 1), a.pan).dur;
      setTimeout(() => this.now--, dur * 1000); this.G.ui.bubble(p, line, Math.max(1.5, dur + 0.7)); return dur;
    }
  }
  ST.Voice = Voice; ST.syllables = syllables;
})();

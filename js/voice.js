/* Who is talking, and for how long. Lines are silent: subtitles, speech bubbles and moving mouths carry them. If data/clips.json lists a
   recording for a line's id, that plays. */
(function () {
  'use strict';
  const ST = window.ST, { clamp } = ST;
  /** a line as syllables and the rests between words, in seconds: [{ long, rest }] */
  const syllables = (text) => {
    const out = []; for (const w of text.replace(/\$?\d+/g, (n) => 'a'.repeat(Math.min(3, n.length)).split('').join('n')).split(/\s+/)) {
      const s = w.toLowerCase().replace(/[^a-z]/g, ''), parts = s.replace(/e$/, (m) => (s.length > 3 ? '' : m)).match(/[^aeiouy]*[aeiouy]+[^aeiouy]*$|[^aeiouy]*[aeiouy]+/g) || (s ? [s] : []);
      for (const p of parts) out.push({ long: /[aeiou]{2}/.test(p), rest: 0 });
      const last = out[out.length - 1]; if (last) last.rest = /[,;:]$/.test(w) ? 0.16 : /\.\.\.$/.test(w) ? 0.45 : /[.!?]"?$/.test(w) ? 0.26 : last.rest;
    } return out;
  };
  /** how fast each mood talks */
  const PACE = { yell: 1.12, happy: 1.05, laugh: 1.1, sad: 0.82, worry: 1.06, cold: 0.95, tired: 0.84, smug: 0.88, mean: 1.12, shock: 1.15, calm: 1 };

  class Voice {
    constructor(G, clips) { this.G = G; this.clips = new Set(clips.clips); this.src = (id) => `${clips.folder}/${id}.${clips.type}`; this.now = 0; this.live = null; }
    /** how long a line takes to say, in seconds */
    length(who, text, mood) { const V = ST.voices[who] || ST.voices.man, pace = PACE[mood] || 1; return syllables(text).reduce((t, s) => t + (1 + (s.long ? 0.35 : 0)) / (V.rate * pace) + s.rest, 0.12); }
    /** play the recording of a line, if there is one */
    clip(id, v) { if (!this.clips.has(id)) return null; const a = new Audio(this.src(id)); a.volume = clamp(this.G.sound.vol.voices * v, 0, 1); a.play().catch(() => {}); return a; }
    /** a story line. Returns { dur, clip, stop }. */
    line(id, L) {
      this.hush(); const dur = this.length(L.who, L.text, L.mood), a = this.clip(id, 1); this.live = { dur, clip: a, stop() { if (a) a.pause(); } }; return this.live;
    }
    hush() { if (this.live) this.live.stop(); this.live = null; }
    /** someone on the street. Three at a time, quieter with distance. Returns seconds, or 0 if there was no room to speak. */
    bark(p, kind, n, line, mood, d) {
      if (this.now >= 3 || (this.G.dlg && d > 10)) return 0; this.now++; const id = `street_${kind}_${String(n + 1).padStart(2, '0')}`, dur = this.length(p.voice, line, mood); this.clip(id, this.G.sound.at(p.pos.x, p.pos.z).v);
      setTimeout(() => this.now--, dur * 1000); this.G.ui.bubble(p, line, Math.max(1.5, dur + 0.7)); return dur;
    }
  }
  ST.Voice = Voice;
})();

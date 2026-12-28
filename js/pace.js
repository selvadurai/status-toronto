/* Keeps the game smooth on slow machines when Graphics is on Automatic. A ladder: first a slightly softer picture, then a lower preset, one step at a time.
   If two steps in a row do not help, the picture is not the problem (a battery saver, a busy processor), so it goes back up and leaves it alone for a while. */
(function () {
  'use strict';
  const ST = window.ST, PRE = ['high', 'medium', 'low'];
  ST.Pace = class {
    /** R: data/settings.json "pace". top: the preset picked for this machine. at: the step it ended on last time */
    constructor(R, top, touch, at = 0) {
      this.R = R; this.L = []; for (const id of PRE.slice(PRE.indexOf(top))) for (const s of R.sharp) this.L.push([id, s]); this.want = touch ? R.touch : R.desk;
      this.i = Math.max(0, Math.min(this.L.length - 1, at | 0)); this.bad = this.good = this.vain = this.rest = this.clock = 0; this.was = null; this.from = 0; this.no = new Map();
    }
    /** the next step down. When sharpness does not help, go straight to the lower preset: fewer cars, people and shadows */
    down() { const n = this.R.sharp.length, next = (Math.floor(this.i / n) + 1) * n; if (this.vain) return next; return this.i + 1 === next ? next + 1 : this.i + 1; }
    get id() { return this.L[this.i][0]; }
    get sharp() { return this.L[this.i][1]; }
    /** called every few seconds with the frame rate. Says true when the step changed */
    see(fps, sec) {
      const R = this.R, [low, high] = this.want; this.clock += sec; if (this.rest > 0) this.rest -= sec;
      if (this.was !== null) { /* did the last step down help? */
        const better = fps > this.was * R.gain || fps >= low, big = this.i % R.sharp.length === 0; this.was = null; if (better) this.vain = 0; else if (++this.vain > 1 && (big || this.down() >= this.L.length)) { this.i = this.from; this.vain = this.bad = 0; this.rest = this.wait = Math.min(900, (this.wait || R.rest / 2) * 2); return true; }
      }
      this.bad = fps < low ? this.bad + 1 : 0; this.good = fps >= high ? this.good + 1 : 0;
      if (this.bad >= R.slow && this.rest <= 0 && this.down() < this.L.length) { if (!this.vain) this.from = this.i; const o = this.no.get(this.i) || { n: 0 }; o.n++; o.t = this.clock; this.no.set(this.i, o); this.i = this.down(); this.bad = 0; this.was = fps; return true; }
      if (this.good >= R.fast && this.i > 0) { const o = this.no.get(this.i - 1); if (!o || this.clock - o.t > R.again * 2 ** (o.n - 1)) { this.i--; this.good = 0; return true; } }
      return false;
    }
  };
})();

/* The fight between one person and one fish. Only numbers in here: no pictures, no sound. js/fishing.js draws it.
   T is how tight the line is: over 0.92 it starts to snap, under 0.13 the hook starts to fall out. */
(function () {
  'use strict';
  const ST = (window.ST = window.ST || {}), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

  ST.Tussle = class {
    /** fish: {lb, fight: {zip, heart, runs, jumps, shake, dive, last, king}}. gear: {cap, power, spool, net, belt}. far: metres of line already out */
    constructor(fish, gear, far, rnd = Math.random) {
      this.f = fish; this.k = fish.fight; this.g = gear; this.rnd = rnd; this.dist = far; this.stam = 1; this.T = 0.4; this.strain = 0; this.slack = 0; this.side = 0; this.depth = 0.4; this.t = 0; this.x = 0; this.end = null; this.ev = [];
      this.pull = Math.pow(fish.lb, 0.75) * this.k.zip * 1.5; this.load = clamp(this.pull / gear.cap, 0.06, 2.2); this.far = far;
      /* it runs at the start, and again each time it gets this tired */
      this.gates = []; for (let i = 1; i < this.k.runs; i++) this.gates.push(1 - i / this.k.runs - 0.02); this.jumps = Math.floor(this.k.jumps || 0) + (rnd() < (this.k.jumps || 0) % 1 ? 1 : 0); this.dives = this.k.dive || 0; this.lasts = this.k.last ? 1 : 0; this.leaps = 0; this.go('run', 1);
    }
    say(e) { this.ev.push(e); }
    /** what the fish does next */
    go(st, force = 1) {
      const r = this.rnd, z = this.k.zip, king = this.k.king || 0; this.st = st; this.s = 0;
      if (st === 'run' || st === 'last') { this.len = st === 'last' ? this.k.last / (5 + z * 3.4) : (1.1 + r() * 0.8 + Math.min(1.4, this.f.lb / 25) + king * 0.7) * force; this.v = (3 + z * 3.6 + king * 1.2) * (0.62 + this.stam * 0.38) * (st === 'last' ? 1 : force); this.side = r() < 0.5 ? -1 : 1; this.turn = 0.9 + r(); }
      if (st === 'hold') { this.len = 1.6 + r() * 1.8; this.side = r() < 0.2 ? 0 : r() < 0.5 ? -1 : 1; }
      if (st === 'tired') { this.len = 1.6 + r() * 1.7 + (1 - this.stam) * 1.4; this.side = 0; }
      if (st === 'jump') { this.len = 0.95; this.side = 0; this.leaps++; }
      if (st === 'shake') this.len = 1.1 + r() * 0.5; if (st === 'dive') { this.len = 1.8 + r() * 1.4; this.side = 0; } this.say(st);
    }
    next() {
      const r = this.rnd, st = this.st, k = this.k; if (this.gates.length && this.stam < this.gates[0]) { this.gates.shift(); this.go('run'); return; }
      if ((st === 'run' || st === 'hold' || st === 'last') && this.jumps > 0 && this.dist > 7 && r() < 0.6) { this.jumps--; this.go('jump'); return; } if (this.dives > 0 && st !== 'dive' && this.stam < 0.8 && r() < 0.35) { this.dives--; this.go('dive'); return; } if (k.shake && st !== 'shake' && r() < 0.16 * k.shake) { this.go('shake'); return; }
      this.go(st === 'tired' ? (r() < 0.25 + this.stam * 0.5 ? 'hold' : 'tired') : st === 'hold' && r() < 0.3 * this.stam ? 'hold' : 'tired');
    }
    /** in: {reel, give, x: -1..1}. Returns null while it goes on, or 'land', 'snap', 'loose', 'spool', 'thrown' */
    step(dt, { reel, give, x = 0 }) {
      if (this.end) return this.end; const K = this.k, G = this.g, st = this.st, run = st === 'run' || st === 'last'; this.t += dt; this.s += dt; if (give) reel = false; if (run && this.s > this.turn && !this.turned) { this.turned = true; if (this.rnd() < 0.5) this.side *= -1; } if (!run) this.turned = false;
      /* leaning: the right way tires it, the wrong way loads the line */
      const w = this.side ? -this.side * x : 0, good = w > 0.35, bad = w < -0.35; this.lean = good ? 1 : bad ? -1 : 0; const heft = 0.42 + 0.58 * this.stam, mul = { run: 1.3, last: 1.3, hold: 0.72, tired: 0.3, shake: 0.72 + Math.sin(this.t * 21) * 0.42, dive: 0.98, jump: 0.34 }[st];
      let want = 0.1 + this.load * heft * mul * (good ? 0.88 : bad ? 1.24 : 1); if (reel) want += st === 'tired' ? 0.2 + this.load * 0.12 : st === 'jump' ? 0.5 : 0.3 + this.load * 0.34; if (give) want = st === 'jump' ? 0.2 : want * 0.42; else if (!reel && !run && st !== 'dive') want *= st === 'tired' ? 0.42 : 0.86; this.T = damp(this.T, clamp(want, 0, 1.6), run ? 5 : 6.5, dt);
      /* how much line is out */
      let v = 0; if (run) v = this.v * (give ? 1 : reel ? 0.24 : clamp(0.3 + (this.T - 0.6) * 0.5, 0.26, 0.62)) * clamp(1.25 - this.s / this.len, 0.3, 1); else if (st === 'dive') v = give ? 2.6 : reel ? 0.15 : 0.9; else if (give) v = 1.5; else if (reel) v = -(st === 'tired' ? 4.4 : st === 'jump' ? 1 : 2.5) * clamp(1.15 - this.load * heft * 0.62, 0.3, 1) * (G.reel || 1); this.dist = Math.max(1.4, this.dist + v * dt); this.v0 = v; this.far = Math.max(this.far, this.dist); this.depth = damp(this.depth, st === 'jump' ? -0.6 : st === 'dive' ? 1.6 : st === 'tired' ? 0.2 : 0.6, 1.6, dt); this.x = damp(this.x, run ? this.side * 1 : this.side * 0.5, run ? 0.9 : 0.6, dt);
      /* tiring it out: a tight line, a strong rod, and leaning the right way */
      const work = this.T < 0.14 ? 0 : clamp(this.T, 0.2, 0.95) * (run ? (give ? 1.25 : 1) : st === 'jump' ? 2 : st === 'tired' ? 0.7 : 1) * (good ? 1.6 : bad ? 0.55 : 1) * (G.belt && this.f.lb > 14 ? 1.18 : 1); this.stam = Math.max(this.gates.length ? this.gates[0] - 0.01 : 0, this.stam - (work * dt * clamp(0.62 + 0.62 * (G.power / Math.pow(this.f.lb, 0.36)), 0.7, 1.7)) / (3.2 + Math.pow(this.f.lb, 0.62) * 2.05 * K.heart));
      /* the two ways to lose. Nobody lets go of the handle in the first second, so that second is free */
      if (this.T > 0.92 && this.t > 1.7) this.strain += dt * (0.18 + (this.T - 0.92) * 2.3) * (G.ease || 1); else this.strain = Math.max(0, this.strain - dt * 0.4); if (this.T < 0.13 && st !== 'jump') this.slack += dt * 0.5; else this.slack = Math.max(0, this.slack - dt * 0.7); if (this.strain >= 1) return (this.end = 'snap'); if (this.slack >= 1) return (this.end = 'loose'); if (this.dist >= G.spool) return (this.end = 'spool');
      if (st === 'jump' && reel && this.s > 0.25) { this.throw_ = (this.throw_ || 0) + dt; if (this.throw_ > 0.55) return (this.end = 'thrown'); } else if (st !== 'jump') this.throw_ = 0;
      if (this.dist < (G.net ? 3.4 : 2.4)) { if (this.lasts && this.k.last) { this.lasts = 0; this.go('last'); this.jumps += K.king ? 1 : 0; } else if (this.stam > 0.42) { this.go('run', 0.7); } else if (!run && st !== 'jump') return (this.end = 'land'); } else if (this.s >= this.len) this.next();
      return null;
    }
  };
})();

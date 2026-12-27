/* The crowd downtown. King Street after dark: heels, gold chains, and men who know the owner. By day: people filming themselves, and
   young men with a plan for their jaw. Who stands where, and every line, is in data/crowd.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, PI = Math.PI, { pick } = ST, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), stop = (r, h) => (r.from < r.to ? h >= r.from && h < r.to : h >= r.from || h < r.to);
  /** the things they carry to work */
  const legs = (k, h) => { for (const a of [0, 2.1, 4.2]) k.bar([Math.sin(a) * 0.34, 0.02, Math.cos(a) * 0.34], [0, 0.55, 0], 0.014, 0x26232c); k.cyl(0, 0.5, 0, 0.016, 0.016, h - 0.5, 0x26232c); };
  const PROPS = {
    ring(k) { legs(k, 1.34); k.put(ST.g.ring(0.24, 0.036, 8, 30), 0xfff6e4, { p: [0, 1.6, 0], glow: 2.2, ol: 0.6 }); k.box(0, 1.5, 0, 0.1, 0.2, 0.02, 0x17151b, { ol: 0.5 }); k.box(0, 1.515, 0.012, 0.085, 0.17, 0.006, 0x7fd0ff, { glow: 0.9, ol: 0 }); },
    tripod(k) { legs(k, 1.4); k.box(0, 1.4, 0, 0.2, 0.11, 0.02, 0x17151b, { ol: 0.5 }); k.box(0, 1.41, 0.012, 0.18, 0.09, 0.006, 0x7fd0ff, { glow: 0.9, ol: 0 }); k.ball(0.06, 1.6, 0, 0.05, 0x6b6f76, { ol: 0.5 }); },
  };
  ST.Crowd = class {
    constructor(G) { this.G = G; this.R = G.data.crowd; this.out = {}; this.t = 0; this.clip = null; }
    get S() { return this.G.save; }
    /** who walks past here, at this hour? nothing: anybody */
    walker(e, p) {
      const h = this.G.world.hour, K = this.R.king, D = this.R.day; if (e.name === K.road && stop(K, h)) return Math.random() < K.chance ? pick(K.looks) : null;
      if (!stop(D, h) || Math.random() > D.chance) return null; const x = p.x / 5 + 300, z = p.z / 5 + 180, [a, b, w, d] = D.rect; return x > a && x < a + w && z > b && z < b + d ? pick(D.looks) : null;
    }
    drop(i) { const q = this.out[i]; if (!q) return; for (const id of q.ids) this.G.people.dismiss(id); for (const m of q.props) m.removeFromParent(); delete this.out[i]; if (this.clip && q.ids.includes(this.clip.id)) this.stop(); }
    clear() { for (const i in this.out) this.drop(i); this.stop(); }
    stop() { const c = this.clip; if (!c) return; this.clip = null; if (this.G.player.arms === 'dance') this.G.player.arms = null; }
    update(dt) {
      const G = this.G, P = G.player; if (this.clip) this.roll(dt); if ((this.t -= dt) > 0) return; this.t = 0.8; const f = G.focus, h = G.world.hour, most = G.q.people < 8 ? 2 : G.q.people < 12 ? 3 : 4;
      const L = G.indoors || G.missions.now ? [] : this.R.groups.map((g, i) => [i, stop(g, h) ? Math.hypot(g.at[0] - f.x, g.at[1] - f.z) : 1e9]).filter((q) => q[1] < 85).sort((a, b) => a[1] - b[1]).slice(0, most).map((q) => q[0]);
      for (const i in this.out) if (!L.includes(+i)) this.drop(i); for (const i of L) if (!this.out[i]) this.put(i);
    }
    put(i) {
      const G = this.G, g = this.R.groups[i], y = G.world.ground(g.at[0], g.at[1], 0), ids = g.who.map(([look, dx, dz, face, arms, say, more], j) => { const id = `crowd${i}_${j}`, a = G.people.actor(id, look, g.at[0] + dx, g.at[1] + dz, (face * PI) / 180, {}); a.char.pose.arms = arms; a.act = { say, ...(more || {}) }; a.rest = arms; a.home = a.yaw; return id; });
      const props = (g.props || []).map(([kind, dx, dz, face]) => { const k = new ST.Kit(); PROPS[kind](k); const m = k.build(); m.position.set(g.at[0] + dx, y, g.at[1] + dz); m.rotation.y = (face * PI) / 180; G.scene.add(m); return m; }); this.out[i] = { ids, props };
    }
    door(p) {
      if (this.clip) return null; let a = null, id = '', best = 1.8; for (const i in this.out) for (const n of this.out[i].ids) { const b = this.G.people.actors[n]; if (!b || !b.act || b.ko || b.state !== 'idle') continue; const d = hop(b.pos, p); if (d < best) { best = d; a = b; id = n; } } if (!a) return null; const q = a.act, R = this.R[q.do]; if (R && a.n !== undefined && !(q.do === 'film' && this.S.flags['film_' + q.name] === this.S.day)) return { label: R.ask, run: () => this[q.do](a, id) }; return this.G.club.talk(a);
    }
    // ---------------------------------------------------------------- be in the video
    film(a, id) {
      const G = this.G, P = G.player, R = this.R.film; if (this.clip || P.car) return; this.S.flags['film_' + a.act.name] = this.S.day; this.clip = { id, t: R.sec, x: P.pos.x, z: P.pos.z, f: 0.5 }; P.arms = 'dance'; a.char.pose.arms = 'dance'; a.char.pose.bounce = 1; G.sound.play('ui');
    }
    roll(dt) {
      const G = this.G, P = G.player, R = this.R.film, c = this.clip, a = G.people.actors[c.id], end = (text, good) => { if (a) { a.char.pose.arms = a.rest; a.char.pose.bounce = 0; a.n = undefined; } this.stop(); if (good) { this.S.respect += R.respect; G.ui.flash(); G.sound.play('snap'); G.dirty(); } G.ui.toast(text, 7); };
      c.t -= dt; if ((c.f -= dt) <= 0) { c.f = 0.9; G.sound.play('snap'); G.ui.flash(); } if (!a || a.ko || P.car || G.missions.now || Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > 1.4) return end(R.off); if (c.t <= 0) end(`${a.act.name}: “${R.results[((this.S.flags.films = (this.S.flags.films || 0) + 1) - 1) % R.results.length]}”`.replace(/: “(.*)”$/, ' posted it. $1'), true);
    }
    // ---------------------------------------------------------------- the face audit: free, until it is not
    rate(a) {
      const G = this.G, S = this.S, R = this.R.rate, now = S.flags.face || R.start, n = (v) => (v / 10).toFixed(1), done = (t) => { a.n = undefined; G.setPaused(false); if (t) G.ui.toast(t, 6); }; G.setPaused(true);
      if (now >= R.top) { G.ui.choice(R.title, R.max.replace('%s', n(now)), [[R.no, () => done(R.maxed)]]); return; }
      G.ui.choice(R.title, R.text.replace('%s', n(now)).replace('%t', n(now + 1)), [[R.buy, () => { if (S.cash < R.price) { G.sound.play('no'); done(R.broke); return; } G.pay(-R.price); S.flags.face = now + 1; G.sound.play('coin'); G.dirty(); G.store(true); done(R.bought.replace('%s', n(now + 1))); }], [R.no, () => done(R.proud)]]);
    }
  };
})();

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
    buckets(k) { for (const [x, z, r, h, c] of [[-0.42, 0, 0.2, 0.42, 0xf7f2e4], [0, 0.12, 0.22, 0.46, 0xf0792b], [0.42, 0, 0.2, 0.42, 0x2f9bd0], [0.2, 0.5, 0.17, 0.3, 0xf7f2e4]]) { k.cyl(x, 0, z, r, r * 0.84, h, c, { n: 14 }); k.cyl(x, h - 0.04, z, r + 0.02, r + 0.02, 0.05, 0xd9d3c4, { n: 14, ol: 0.4 }); } },
    tips(k) { k.cyl(0, 0, 0, 0.21, 0.21, 0.04, 0x26232c, { n: 14, ol: 0.6 }); k.cyl(0, 0, 0, 0.13, 0.15, 0.15, 0x26232c, { n: 12 }); for (let i = 0; i < 5; i++) k.box(Math.sin(i * 2) * 0.07, 0.13, Math.cos(i * 2) * 0.07, 0.07, 0.05, 0.03, [0x8fc2dc, 0x9ad09a, 0xf5c518][i % 3], { ol: 0.2 }); },
    boombox(k) { k.rbox(0, 0, 0, 0.8, 0.42, 0.22, 0.05, 0x26232c); for (const s of [-0.24, 0.24]) { k.put(ST.g.cyl(0.14, 0.14, 0.03, 14), 0x9aa4ad, { p: [s, 0.2, 0.12], r: [PI / 2, 0, 0], ol: 0.4 }); k.put(ST.g.cyl(0.07, 0.07, 0.04, 12), 0x3a3a40, { p: [s, 0.2, 0.125], r: [PI / 2, 0, 0], ol: 0 }); } k.box(0, 0.24, 0.12, 0.16, 0.1, 0.02, 0x7fd0ff, { glow: 1.2, ol: 0 }); k.bar([-0.3, 0.42, 0], [0.3, 0.55, 0], 0.02, 0x9aa4ad); k.bar([0.3, 0.55, 0], [0.34, 0.42, 0], 0.02, 0x9aa4ad); },
    plinth(k) { k.rbox(0, 0, 0, 1, 0.55, 1, 0.06, 0xb98a4a); k.box(0, 0.47, 0, 1.08, 0.08, 1.08, 0xa87a3a, { ol: 0.6 }); }, crate(k) { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { k.box(0, 0.02 + i * 0.13, s * 0.3, 0.66, 0.1, 0.03, 0xc49466, { ol: 0.5 }); k.box(s * 0.32, 0.02 + i * 0.13, 0, 0.03, 0.1, 0.6, 0xc49466, { ol: 0.5 }); } k.box(0, 0.38, 0, 0.68, 0.04, 0.64, 0xb98a53, { ol: 0.6 }); },
    placard(k, t) { k.box(0, 0, 0, 0.07, 1.9, 0.05, 0xb98a53, { ol: 0.5 }); k.cyl(0, 0, 0, 0.26, 0.3, 0.14, 0x4a4f57, { n: 10 }); k.box(0, 1.3, 0.04, 1.15, 0.95, 0.05, 0xf7f2e4, { ol: 0.7 }); k.sign(t, 0, 1.775, 0.07, 1.1, 0.9, { bg: '#fbf1d8', fg: '#c9302c', edge: '#fbf1d8' }); },
    easel(k) { for (const [x, z] of [[-0.35, 0.1], [0.35, 0.1], [0, -0.45]]) k.bar([x, 0, z], [0, 1.7, 0], 0.025, 0xb98a53, { n: 5 }); k.put(ST.g.box(0.8, 1, 0.04), 0xf7f2e4, { p: [0, 1.15, 0.1], r: [-0.12, 0, 0] }); k.ball(0, 1.25, 0.15, 0.2, 0xc98a52, { ol: 0.6 }); k.ball(0, 1, 0.16, 0.19, 0xc98a52, { ol: 0.6 }); k.box(0, 0.94, 0.34, 0.16, 0.03, 0.03, 0x26232c, { ol: 0 }); },
    goosehat(k) { k.cyl(0, 0, 0, 0.32, 0.36, 0.78, 0x3a1a4a, { n: 14 }); k.cyl(0, 0.78, 0, 0.5, 0.5, 0.04, 0xf5c518, { n: 18, ol: 0.6 }); k.cyl(0, 0.82, 0, 0.3, 0.3, 0.04, 0x17151b, { n: 16 }); k.cyl(0, 0.86, 0, 0.17, 0.2, 0.34, 0x17151b, { n: 16, open: true }); },
  };
  /** things in the hand */
  const HOLD = { box(k) { k.rbox(0.1, -0.12, 0.05, 0.27, 0.085, 0.27, 0.03, 0xfff8e6, { ol: 0.5 }); k.ball(0.06, -0.02, 0.06, 0.06, 0xa8501f, { ol: 0.4 }); k.ball(0.15, -0.02, 0.02, 0.055, 0xa8501f, { ol: 0.4 }); }, tongs(k) { for (const s of [-1, 1]) k.bar([s * 0.012, -0.02, 0], [s * 0.035, -0.02, 0.38], 0.01, 0xc4ccd2, { n: 5, ol: 0.5 }); },
     mega(k) { k.put(ST.g.cyl(0.05, 0.13, 0.32, 12), 0xf7f2e4, { p: [0, 0.02, 0.2], r: [-PI / 2, 0, 0] }); k.box(0, -0.12, 0.08, 0.04, 0.14, 0.05, 0xc9302c, { ol: 0.5 }); } }, made = {};
  const small = (id, fn) => { if (!made[id]) { const k = new ST.Kit(); fn(k); made[id] = k.build(); } return made[id].clone(); };
  /** what a show does while you watch. a: who, o: what the show remembers, near: metres to you */
  const SHOWS = {
    drums(a, o, dt, near, G) { o.b = (o.b || 0) - dt; if (o.b > 0) return; o.b = 0.21; o.n = ((o.n || 0) + 1) % 16; const hit = [2, 0, 1, 0, 2, 0, 1, 1, 0, 2, 0, 2, 1, 0, 1, 1][o.n]; if (hit && near < 26 && G.sound.ctx) G.sound.drum(G.sound.ctx.currentTime, hit === 2, 0.5 * (1 - near / 28)); },
    juggle(a, o, dt) { o.t = (o.t || 0) + dt; if (!o.balls) { o.balls = [0, 1, 2].map((i) => { const m = small('orange' + i, (k) => k.ball(0, 0, 0, 0.075, [0xf0792b, 0xf5c518, 0xc9302c][i], { ol: 0.6 })); a.G.scene.add(m); o.props.push(m); return m; }); } o.balls.forEach((m, i) => { const f = (o.t * 0.95 + i / 3) % 1, s = f < 0.5 ? 1 : -1, u = (f * 2) % 1, x = (u - 0.5) * 0.52 * s, y = 1.12 + Math.sin(u * PI) * 0.95; m.position.set(a.pos.x + Math.cos(a.yaw) * x + Math.sin(a.yaw) * 0.32, a.pos.y + y, a.pos.z - Math.sin(a.yaw) * x + Math.cos(a.yaw) * 0.32); }); },
    dance(a, o, dt) { a.char.pose.bounce = 1; },
    goose(a, o, dt, near, G) { o.t = (o.t || 0) + dt; if (!o.bird) { o.bird = small('hatgoose', (k) => { k.cyl(0, -0.4, 0, 0.055, 0.07, 0.62, 0x1d1a1a, { n: 9 }); k.ball(0, 0.26, 0.02, 0.1, 0x1d1a1a); k.ball(0, 0.22, 0.04, 0.085, 0xf7f2e4, { ol: 0.3 }); k.cone(0, 0.2, 0.17, 0.05, 0.14, 0x3a3a40, { n: 7, r: [PI / 2, 0, 0] }); }); o.bird.position.copy(o.props[0].position); o.bird.rotation.y = a.yaw; G.scene.add(o.bird); o.props.push(o.bird); o.y = o.bird.position.y; } const f = o.t % 6, up = f < 0.4 ? f / 0.4 : f < 3 ? 1 : f < 3.4 ? 1 - (f - 3) / 0.4 : 0; o.bird.position.y = o.y + 0.72 + up * 0.5; o.bird.rotation.y = a.yaw + Math.sin(o.t * 2.4) * 0.7 * up; },
    /** turning the chicken, one drum and then the other */
    grill(a, o, dt) { if (!dt) return; o.t = (o.t || 0) + dt; const u = o.t % 9, on = u < 6.5; a.char.pose.arms = on ? 'rod' : a.rest; a.char.pose.lift = on ? 0.25 + Math.abs(Math.sin(o.t * 3.2)) * 0.5 : 0; a.char.pose.crank = 0; a.char.pose.twist = on ? Math.sin(o.t * 0.7) * 0.6 : 0; },
    still(a) { a.char.nextBlink = 9; }, preach() {},
    play(a, o, dt, near, G) { o.b = (o.b || 0) - dt; if (o.b > 0) return; const L = [0, 3, 7, 5, 3, 2, 0, -2, 0, 3, 5, 7, 8, 7, 5, 3]; o.n = ((o.n || 0) + 1) % L.length; o.b = o.n % 4 === 3 ? 0.8 : 0.4; if (near < 22 && G.sound.fiddle) G.sound.fiddle(440 * Math.pow(2, L[o.n] / 12), o.b, 0.1 * (1 - near / 24)); },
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
      const G = this.G, P = G.player; if (this.clip) this.roll(dt); this.perform(dt); if ((this.t -= dt) > 0) return; this.t = 0.8; const f = G.focus, h = G.world.hour, most = G.q.people < 8 ? 2 : G.q.people < 12 ? 3 : 4, shows = most * 2 + 1;
      const L = G.indoors || G.missions.now ? [] : this.R.groups.map((g, i) => [i, stop(g, h) && !G.shut(g.at[0], g.at[1]) ? Math.hypot(g.at[0] - f.x, g.at[1] - f.z) : 1e9]).filter((q) => q[1] < 85).sort((a, b) => a[1] - b[1]).filter((q, i, A) => (this.R.groups[q[0]].show ? A.slice(0, i).filter((r) => this.R.groups[r[0]].show).length < shows : A.slice(0, i).filter((r) => !this.R.groups[r[0]].show).length < most)).map((q) => q[0]);
      for (const i in this.out) if (!L.includes(+i)) this.drop(i); for (const i of L) if (!this.out[i]) this.put(i);
    }
    put(i) {
      const G = this.G, g = this.R.groups[i], y = G.world.ground(g.at[0], g.at[1], 0), ids = g.who.map(([look, dx, dz, face, arms, say, more], j) => { const id = `crowd${i}_${j}`, a = G.people.actor(id, look, g.at[0] + dx, g.at[1] + dz, (face * PI) / 180, {}); a.char.pose.arms = arms; const m = more || {}; if (m.lift) { a.floor = y + m.lift; a.pos.y = a.floor; } if (m.hold) a.char.hold(small('hold_' + m.hold, HOLD[m.hold]), 'R'); a.act = { say, ...m }; a.street = true; a.rest = arms; a.home = a.yaw; return id; });
      const sheet = ST.atlas, city = g.at[1] > 800 ? (g.at[0] > 450 ? 'atlasU' : 'atlasS') : g.at[0] > 350 ? 'atlasD' : 'atlasE'; ST.atlas = ST[city]; const props = (g.props || []).map(([kind, dx, dz, face, t]) => { const k = new ST.Kit(); PROPS[kind](k, t); const m = k.build(); m.position.set(g.at[0] + dx, y, g.at[1] + dz); m.rotation.y = (face * PI) / 180; G.scene.add(m); return m; }); ST.atlas = sheet; this.out[i] = { ids, props, show: g.show, mem: { props }, x: g.at[0], z: g.at[1] };
    }
    /** drums, oranges, a goose in a hat, and people who have figured it all out */
    perform(dt) {
      const G = this.G, f = G.focus; this.say = (this.say || 3) - dt; const C = []; for (const i in this.out) { const o = this.out[i], near = Math.hypot(o.x - f.x, o.z - f.z); if (o.show) for (const id of o.ids) { const a = G.people.actors[id]; if (a && a.sore && o.mem.balls && id === o.ids[0]) for (const m of o.mem.balls) m.visible = false; if (a && a.state === 'idle' && !a.ko && !a.sore) { SHOWS[o.show](a, o.mem, id === o.ids[0] || o.show === 'dance' ? dt : 0, near, G); } } if (near < 21) for (const id of o.ids) { const a = G.people.actors[id]; if (a && a.act && a.act.call && a.state === 'idle' && a.n === undefined) C.push([near, a]); } }
      if (this.say > 0 || !C.length || G.busy || G.player.car && Math.abs(G.player.car.speed) > 9) return; this.say = 3.6; C.sort((a, b) => a[0] - b[0]); const L = C.filter((q) => q[1] !== this.last).slice(0, 3), a = (L.length ? pick(L) : C[0])[1]; this.last = a; a.calls = (a.calls === undefined ? (Math.random() * 3) | 0 : a.calls) + 1; G.ui.bubble(a, a.act.call[a.calls % a.act.call.length], 3.8);
    }
    door(p) {
      if (this.clip) return null; let a = null, id = '', best = 1.8; for (const i in this.out) for (const n of this.out[i].ids) { const b = this.G.people.actors[n]; if (!b || !b.act || b.ko || b.state !== 'idle') continue; const d = hop(b.pos, p) - (b.act.order ? 1.3 : 0); if (d < best) { best = d; a = b; id = n; } } if (!a) return null; const q = a.act, R = this.R[q.do]; if (q.order) return { label: `Order from ${q.name}`, run: () => { a.face(this.G.player.pos.x, this.G.player.pos.z); this.G.stores.menu(q.order); } }; if (R && a.n !== undefined && !((q.do === 'film' || q.do === 'tip') && this.S.flags[q.do + '_' + q.name] === this.S.day)) return { label: R.ask, buy: q.do === 'tip' ? R.price : 0, word: 'Tip', run: () => this[q.do](a, id) }; return this.G.club.talk(a);
    }
    // ---------------------------------------------------------------- be in the video
    film(a, id) {
      const G = this.G, P = G.player, R = this.R.film; if (this.clip || P.car) return; this.S.flags['film_' + a.act.name] = this.S.day; this.clip = { id, t: R.sec, x: P.pos.x, z: P.pos.z, f: 0.5 }; P.arms = 'dance'; a.char.pose.arms = 'dance'; a.char.pose.bounce = 1; G.sound.play('ui');
    }
    roll(dt) {
      const G = this.G, P = G.player, R = this.R.film, c = this.clip, a = G.people.actors[c.id], end = (text, good) => { if (a) { a.char.pose.arms = a.rest; a.char.pose.bounce = 0; a.n = undefined; } this.stop(); if (good) { this.S.respect += R.respect; G.ui.flash(); G.sound.play('snap'); G.dirty(); } G.ui.toast(text, 7); };
      c.t -= dt; if ((c.f -= dt) <= 0) { c.f = 0.9; G.sound.play('snap'); G.ui.flash(); } if (!a || a.ko || P.car || G.missions.now || Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > 1.4) return end(R.off); if (c.t <= 0) end(`${a.act.name}: “${R.results[((this.S.flags.films = (this.S.flags.films || 0) + 1) - 1) % R.results.length]}”`.replace(/: “(.*)”$/, ' posted it. $1'), true);
    }
    /** five dollars in the hat. Once a day each, or it gets weird */
    tip(a) {
      const G = this.G, S = this.S, R = this.R.tip; if (S.cash < R.price) { G.sound.play('no'); G.ui.toast(R.poor, 5); return; } G.pay(-R.price); S.flags['tip_' + a.act.name] = S.day; S.respect += R.respect; a.n = undefined; G.sound.play('coin'); a.char.pose.arms = a.rest === 'dance' ? 'cheer' : 'wave'; setTimeout(() => { if (a.char) a.char.pose.arms = a.rest; }, 1600); G.ui.toast(pick(R.thanks), 5); G.dirty(); G.store(true);
    }
    // ---------------------------------------------------------------- the face audit: free, until it is not
    rate(a) {
      const G = this.G, S = this.S, R = this.R.rate, now = S.flags.face || R.start, n = (v) => (v / 10).toFixed(1), done = (t) => { a.n = undefined; G.setPaused(false); if (t) G.ui.toast(t, 6); }; G.setPaused(true);
      if (now >= R.top) { G.ui.choice(R.title, R.max.replace('%s', n(now)), [[R.no, () => done(R.maxed)]]); return; }
      G.ui.choice(R.title, R.text.replace('%s', n(now)).replace('%t', n(now + 1)), [[R.buy, () => { if (S.cash < R.price) { G.sound.play('no'); done(R.broke); return; } G.pay(-R.price); S.flags.face = now + 1; G.sound.play('coin'); G.dirty(); G.store(true); done(R.bought.replace('%s', n(now + 1))); }], [R.no, () => done(R.proud)]]);
    }
  };
})();

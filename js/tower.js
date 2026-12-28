/* The 6 Tower: a lift, an open deck 176 metres up, a glass floor and telescopes over the city you have been driving in. The words are in
   data/tower.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: G3 } = ST, PI = Math.PI, HALF = PI / 2, V3 = T.Vector3, rad = (d) => (d * PI) / 180, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---------------------------------------------------------------- standing on something the street does not know about
  const W = ST.World.prototype, wrap = (k, f) => { const old = W[k]; W[k] = function (...a) { return f.call(this, old, ...a); }; };
  /** loft: { x, z, y, r0, r1, a, half, out }: a ring with one ledge sticking out. Only there while you are up it. */
  const aloft = (w, y) => w.loft && y > w.loft.y - 3;
  wrap('ground', function (old, x, z, y = 0) { return aloft(this, y) ? this.loft.y : old.call(this, x, z, y); });
  wrap('floorAt', function (old, x, z, y) { return aloft(this, y) ? this.loft.y : old.call(this, x, z, y); });
  wrap('blocked', function (old, x, y, z, pad = 0.25) { return aloft(this, y) ? Math.hypot(x - this.loft.x, z - this.loft.z) < this.loft.r0 + 0.2 + pad && y < this.loft.y + 4 : old.call(this, x, y, z, pad); });
  wrap('resolve', function (old, p, r, y, tall) {
    if (!aloft(this, y)) return old.call(this, p, r, y, tall); const L = this.loft, dx = p.x - L.x, dz = p.z - L.z, d = Math.hypot(dx, dz) || 1e-3, s = Math.sin(L.a), c = Math.cos(L.a), along = dx * s + dz * c, side = dx * c - dz * s, inn = L.r0 + r, out = L.r1 - r;
    if (d < inn) { p.x = L.x + (dx / d) * inn; p.z = L.z + (dz / d) * inn; return L; } if (d <= out) return null;
    const lim = L.half - r; if (along > 0 && Math.abs(side) < L.half + 0.3 && d > out) { const a = Math.min(along, L.out - r), k = a > Math.sqrt(Math.max(0, out * out - lim * lim)) ? Math.max(-lim, Math.min(lim, side)) : side; const hit = k !== side || a !== along; p.x = L.x + s * a + c * k; p.z = L.z + c * a - s * k; return hit ? L : null; }
    p.x = L.x + (dx / d) * out; p.z = L.z + (dz / d) * out; return L;
  });

  class Tower {
    constructor(G) { this.G = G; this.R = G.data.tower; this.up = false; this.cast = []; }
    get S() { return this.G.save; }
    get place() { return this.G.map.places.tower6; }
    /** where you are, for the save file, when you are really in the sky */
    get foot() { const q = this.place; return { x: q.door.x + Math.sin(q.yaw) * 2.6, z: q.door.z + Math.cos(q.yaw) * 2.6 }; }
    /** a point on the deck: compass degrees and metres from the middle */
    at(deg, r) { const q = this.place, a = rad(deg); return { x: q.x + Math.sin(a) * r, z: q.z + Math.cos(a) * r, yaw: a }; }

    // ---------------------------------------------------------------- the deck, made the first time somebody pays for it
    build() {
      if (this.g) return; const R = this.R, q = this.place, L = R.ledge, a0 = rad(L.a), ry = ST.atlas; ST.atlas = this.signs = new ST.Atlas(1024, 1024); const k = new Kit(), g = (this.g = new T.Group()), H = 1.15, gap = Math.asin(L.half / R.outer);
      // a cabin in the middle, with the lift
      k.cyl(0, 0, 0, R.inner - 0.3, R.inner - 0.3, 3.3, 0xe6e2d6, { n: 30 }); k.cyl(0, 3.3, 0, R.inner + 0.5, R.inner + 0.2, 0.34, 0xc9302c, { n: 30 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; if (Math.abs(ST.wrap(a - HALF)) < 0.5) continue; k.at(Math.sin(a) * (R.inner - 0.32), 0.8, Math.cos(a) * (R.inner - 0.32), a, (o) => o.box(0, 0, 0, 1.3, 1.7, 0.1, 0x6f9fb8, { glow: 0.5, ol: 0.6 })); }
      k.at(R.inner - 0.34, 0, 0, HALF, (o) => { o.box(0, 0, 0, 2.5, 2.7, 0.24, 0x35506e); for (const s of [-1, 1]) o.box(s * 0.55, 0.05, 0.1, 1.04, 2.4, 0.12, 0xb9c0c6); o.sign('LIFT · DOWN IS FREE', 0, 2.98, 0.24, 2.7, 0.42, { bg: '#c9302c', fg: '#fff8e6', border: 0 }); });
      // railing, with a gap for the ledge
      for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; if (Math.abs(ST.wrap(a - a0)) < gap) continue; k.cyl(Math.sin(a) * R.outer, 0, Math.cos(a) * R.outer, 0.04, 0.04, H, 0x35506e, { n: 6, ol: 0.7 }); } for (const [y, r, c] of [[H, 0.055, 0xf3b429], [0.62, 0.025, 0x8d9299], [0.3, 0.025, 0x8d9299]]) { const seg = 60, L0 = a0 + gap, span = PI * 2 - gap * 2; for (let i = 0; i < seg; i++) { const u = L0 + (span * i) / seg, v = L0 + (span * (i + 1)) / seg; k.bar([Math.sin(u) * R.outer, y, Math.cos(u) * R.outer], [Math.sin(v) * R.outer, y, Math.cos(v) * R.outer], r, c, { ol: 0.6 }); } }
      // the ledge: a box of glass over 176 metres of nothing
      const s0 = Math.sqrt(R.outer * R.outer - L.half * L.half), len = L.out - s0; k.at(0, 0, 0, a0, (o) => { for (const s of [-1, 1]) { o.bar([s * L.half, H, s0], [s * L.half, H, L.out], 0.055, 0xf3b429); o.bar([s * L.half, 0, s0 - 0.2], [s * L.half, 0, L.out], 0.09, 0x35506e); o.bar([s * L.half, 0, L.out], [s * L.half, H, L.out], 0.055, 0x35506e); o.bar([s * L.half, -2.6, s0 - 2.4], [s * L.half, -0.05, L.out - 0.4], 0.08, 0x35506e); } o.bar([-L.half, H, L.out], [L.half, H, L.out], 0.055, 0xf3b429); o.bar([-L.half, 0, L.out], [L.half, 0, L.out], 0.09, 0x35506e); o.bar([-L.half, 0, s0 + len / 2], [L.half, 0, s0 + len / 2], 0.05, 0x35506e); o.at(-L.half - 1.2, 0, s0 - 1.4, PI + 0.4, (t) => { t.cyl(0, 0, 0, 0.05, 0.22, 1.1, 0x35506e, { n: 8 }); t.sign('GLASS FLOOR\nHOLDS 35 MOOSE', 0, 1.5, 0, 1.5, 0.76, { bg: '#fff8e6', fg: '#24587c' }); t.box(0, 1.12, -0.05, 1.5, 0.78, 0.05, 0x35506e); }); });
      // telescopes, benches and one flag
      for (const t of R.scopes) { const p = rad(t.a); k.at(Math.sin(p) * (R.outer - 0.7), 0, Math.cos(p) * (R.outer - 0.7), p, (o) => { o.cyl(0, 0, 0, 0.09, 0.26, 1.16, 0x35506e, { n: 10 }); o.box(0, 1.1, 0, 0.3, 0.22, 0.24, 0xc9302c); o.put(G3.cyl(0.15, 0.11, 0.9, 14), 0x8d9299, { p: [0, 1.46, 0.05], r: [HALF - 0.1, 0, 0] }); o.put(G3.cyl(0.125, 0.125, 0.02, 14), 0xbfe4f4, { p: [0, 1.42, 0.52], r: [HALF - 0.1, 0, 0], glow: 0.6, ol: 0 }); }); }
      for (const a of [175, 262, 340]) k.at(Math.sin(rad(a)) * (R.inner + 0.5), 0, Math.cos(rad(a)) * (R.inner + 0.5), rad(a), (o) => { o.rbox(0, 0.36, 0, 2, 0.12, 0.5, 0.05, 0xa86a3c); for (const s of [-1, 1]) o.box(s * 0.75, 0, 0, 0.12, 0.36, 0.4, 0x35506e); }); k.cyl(0, 3.6, 3.4, 0.05, 0.05, 4.2, 0xf0f2f0, { n: 8 }); k.box(0.86, 6.7, 3.4, 1.6, 1, 0.04, 0xfff8e6); for (const s of [0.28, 1.44]) k.box(s, 6.7, 3.4, 0.44, 1, 0.05, 0xc9302c); k.sign('6', 0.86, 7.2, 3.44, 0.7, 0.8, { bg: '#fff8e6', fg: '#c9302c', border: 0 });
      g.add(k.build()); ST.atlas = ry; const M = new T.MeshBasicMaterial({ color: 0xbfe4f0, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide }), pane = (w, h, x, y, z, rx, r = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), M); m.position.set(x, y, z); m.rotation.set(rx, r, 0); return m; }, l = new T.Group(); l.rotation.y = a0; l.add(pane(L.half * 2, len + 0.3, 0, 0.012, s0 + len / 2 - 0.1, -HALF), pane(L.half * 2, H, 0, H / 2, L.out, 0)); for (const s of [-1, 1]) l.add(pane(len, H, s * L.half, H / 2, s0 + len / 2, 0, HALF)); g.add(l); g.position.set(q.x, R.deck, q.z);
    }

    // ---------------------------------------------------------------- up and down
    door(p) { const G = this.G, q = this.place, R = this.R; if (G.player.car || this.up || G.missions.now || hop(q.door, p) > 3.6) return null; const n = this.S.flags.tower ? R.price : 0; return { label: n ? `${R.up} · ${ST.money(n)}` : R.free, buy: this.S.flags.towerban === this.S.day ? 0 : n, word: 'Buy a ticket', run: () => this.ride() }; }
    async ride() {
      const G = this.G, S = this.S, R = this.R, P = G.player, no = (t) => { G.sound.play('no'); G.ui.toast(t, 4); }, n = S.flags.tower ? R.price : 0; if (G.busy) return; if (G.police.stars) return no(R.stars); if (S.flags.towerban === S.day) return no(R.banned); if (S.cash < n) return no(R.poor.replace('%s', ST.money(n))); if (n) { G.pay(-n); G.sound.play('coin'); } const first = !S.flags.tower; S.flags.tower = true; G.busy = true; G.locked = true; if (G.jobs.online && !G.jobs.list.length) G.jobs.clear(); G.sound.play('door');
      const q = this.place, y = R.deck, X = q.x, Z = q.z; this.build(); await G.ui.wipe('', '', () => { P.root.visible = false; this.wide(true); G.ui.hud(false); G.rig.shot({ from: [X + 74, 6, Z + 34], to: [X + 46, y + 14, Z + 30], look: [X, 14, Z], lookTo: [X, y - 2, Z], sec: 6.2, fov: 56 }); }, 150); if (!this.g.parent) G.scene.add(this.g); G.ui.toast(pick(R.lift), 5); G.sound.play('chime'); await G.sleep(6100); if (!G.playing) return this.stopRide();
      await G.ui.wipe('', '', () => { const o = this.at(90, R.outer - 2.2); this.loft(true); this.up = true; P.warp(o.x, o.z, HALF, y); P.root.visible = true; this.people(); G.rig.release(true); G.rig.behind(true); G.rig.yaw = HALF - 0.25; G.ui.hud(true); }, 150); G.locked = false; G.busy = false; G.sound.play('bell'); this.reveal(); if (first) { G.ui.banner(q.name, R.first[0], R.first[1], 'done', 5); G.ticks.push(this.later(20, () => { if (this.S.flags.towermom) return; this.S.flags.towermom = true; G.phone.text(...R.text); })); } if (G.world.weather === 'storm') G.ui.toast(R.storm, 6);
    }
    stopRide() { this.G.player.root.visible = true; this.G.busy = false; this.wide(false); this.G.rig.release(true); }
    later(t, f) { const G = this.G; return (dt) => { if (!G.playing) return true; if (G.busy) return false; t -= dt; if (t > 0) return false; f(); return true; }; }
    /** the view: fog a long way out while you are up here */
    wide(on, far = 1) { const w = this.G.world; if (on) { const Q = this.G.q; this.wq = { ...Q, fogNear: Q.fogNear * 3.2 * far, fogFar: Math.max(1900, Q.fogFar * 1.7) * far }; w.q = this.wq; } else { w.q = this.G.q; this.wq = null; } w.setFog(); }
    loft(on) { const q = this.place, R = this.R, L = R.ledge; this.G.world.loft = on ? { x: q.x, z: q.z, y: R.deck, r0: R.inner, r1: R.outer, a: rad(L.a), half: L.half, out: L.out } : null; }
    people() { const G = this.G, R = this.R, n = G.q.people < 8 ? 4 : R.folk.length; R.folk.slice(0, n).concat(n < R.folk.length ? [R.folk[R.folk.length - 1]] : []).forEach(([look, a, r, arms, line], i) => { const o = this.at(a, r), id = 'tower' + i, p = G.people.actor(id, look, o.x, o.z, r < 7 ? o.yaw : o.yaw + (i % 2 ? 0.3 : -0.2), { y: R.deck, floor: R.deck, arms }); p.line = line; p.onHit = () => this.out(); this.cast.push(id); }); }
    /** everything you can see goes on the map */
    reveal() { const S = this.S, C = 160, q = this.place, has = new Set(S.seen), n = has.size; for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (x * x + z * z <= 26) has.add(Math.round(q.x / C + x) + ',' + Math.round(q.z / C + z)); if (has.size > n + 8) this.G.ticks.push(this.later(6, () => this.G.ui.toast(this.R.map, 5))); S.seen = [...has]; this.G.dirty(); }
    async down(say) { const G = this.G; if (G.busy || !this.up) return; G.busy = true; G.sound.play('chime'); if (say) G.ui.toast(say, 5); await G.ui.wipe('', '', () => { this.clear(); G.rig.behind(true); G.settle(); }, 300); G.sound.play('door'); G.busy = false; G.store(true); }
    clear() { const G = this.G, P = G.player; for (const id of this.cast) G.people.dismiss(id); this.cast = []; if (this.wq) this.wide(false); if (this.g) this.g.removeFromParent(); this.loft(false); P.root.visible = true; if (this.scoping) this.scope(null); if (!this.up) return; this.up = false; const f = this.foot; if (P.pos.y > 20) P.warp(f.x, f.z, this.place.yaw, 0); }
    out() { const G = this.G; if (!this.up || G.busy) return; this.S.flags.towerban = this.S.day; G.sound.play('whistle'); this.down(this.R.out); }

    update(dt) {
      const G = this.G, P = G.player, R = this.R; if (!this.up) return; if (P.pos.y < 100 || P.car) { this.clear(); return; } if (this.wq && G.world.q !== this.wq) this.wide(true); if (G.police.stars && !G.busy) { this.down(R.wanted); return; }
      const q = this.place, d = Math.hypot(P.pos.x - q.x, P.pos.z - q.z), on = d > R.outer + 0.4; if (on && !this.onGlass) { P.look('worry', 4); if (!G.sound.limit('glass', 15000)) { this.n = ((this.n === undefined ? -1 : this.n) + 1) % R.ledgeSays.length; G.ui.toast(R.ledgeSays[this.n], 5); } } this.onGlass = on;
    }
    /** what you can do on the deck */
    act(p) {
      const R = this.R, G = this.G; if (hop(this.at(90, R.inner + 0.9), p) < 1.7) return { label: R.down, run: () => this.down() };
      for (const t of R.scopes) if (hop(this.at(t.a, R.outer - 1.2), p) < 1.5) return { label: `${t.label} · ${ST.money(R.coin)}`, buy: R.coin, run: () => this.look(t) }; for (const id of this.cast) { const a = G.people.actors[id]; if (a && hop(a.pos, p) < 1.9) return { label: 'Talk', run: () => { if (G.sound.limit('deck', 1200)) return; a.face(p.x, p.z); G.ui.toast(`“${a.line}”`, 5); } }; }
      return this.onGlass ? { label: 'Take a photo', run: () => G.photo(true) } : null;
    }
    // ---------------------------------------------------------------- a dollar for a closer look
    scope(html) { let e = document.getElementById('scope'); if (html === null) { this.scoping = false; if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.id = 'scope'; document.body.appendChild(e); } this.scoping = true; }
    async look(t) {
      const G = this.G, R = this.R; if (G.busy) return; if (this.S.cash < R.coin) { G.sound.play('no'); G.ui.toast(R.poor.replace('%s', ST.money(R.coin)), 4); return; } G.pay(-R.coin); G.sound.play('coin'); G.busy = true; G.locked = true; const o = this.at(t.a, R.outer + 0.5), q = Array.isArray(t.to) ? { x: t.to[0], z: t.to[1] } : G.map.places[t.to], y = R.deck + 1.6, d = Math.hypot(q.x - o.x, q.z - o.z), side = new V3(q.z - o.z, 0, o.x - q.x).setLength(d * 0.07);
      await G.sleep(250); G.player.root.visible = false; G.ui.hud(false); this.scope(''); this.wide(true, 2.4); G.rig.shot({ from: [o.x, y, o.z], look: [q.x - side.x, t.up + d * 0.05, q.z - side.z], lookTo: [q.x + side.x * 0.2, t.up, q.z + side.z * 0.2], sec: 3.4, fov: d > 900 ? 12 : 15, exact: true }); G.ui.toast(t.text, 6); await G.sleep(5200); this.scope(null); G.player.root.visible = true; if (this.up) this.wide(true); if (!this.up || !G.playing) { G.busy = false; return; } G.ui.hud(true); G.rig.release(true); G.rig.behind(true); G.rig.yaw = G.player.yaw = rad(t.a); G.locked = false; G.busy = false;
    }
  }
  ST.Tower = Tower;
})();

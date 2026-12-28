/* Two things the army should not have left the keys in: a tank that nothing can hurt, with an artillery gun that follows your eyes, and a jet
   with missiles that find their own way. Both are parked at CFB Northwood. Numbers and words are in data/army.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, pick, g: G3, part } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const OLIVE = 0x5f6b46, DEEP = 0x4a5638, DARK = 0x3b3a3d, K = 0x232126, STEEL = 0x8d959b, GLASS = 0x2c4456, WHITE = 0xf7f2e4, RED = 0xc9302c, _a = new V3(), _b = new V3(), UP = new V3(0, 1, 0), FWD = new V3(0, 0, 1);
  const box = (x, y, z, w, h, d, c, o = {}) => part(G3.box(1, 1, 1), c, { p: [x, y, z], s: [w, h, d], ...o }), soft = (x, y, z, w, h, d, r, c, o = {}) => part(G3.rbox(w, h, d, r), c, { p: [x, y, z], ...o }), pair = (f) => [-1, 1].flatMap(f), loft = (S, c, o, sq = 0.8) => part(ST.loft(S, sq), c, o || {});
  const rod = (x, y, z0, z1, r, c, o = {}) => part(G3.cyl(o.to || r, r, 1, o.n || 14), c, { p: [x, y, (z0 + z1) / 2], r: [HALF, 0, 0], s: [1, z1 - z0, 1], ol: 0.6, ...o }), disc = (x, y, z, r, w, c, o = {}) => part(G3.cyl(r, r, w, o.n || 14), c, { p: [x, y, z], r: [0, 0, HALF], ol: 0.5, ...o });
  /** a flat piece of metal cut to a shape: [x, z] corners, lying down */
  const plate = (P, y, t, c, o = {}) => { const s = new T.Shape(); P.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.rotateX(HALF); g.translate(0, t / 2, 0); return part(g, c, { p: [0, y, 0], ...o }); };
  /** one track, seen from the side: flat where it drives, lifted at both ends */
  const tread = (x, w, c) => { const s = new T.Shape(); s.moveTo(-2.7, 0.02); s.lineTo(2.7, 0.02); s.lineTo(3.5, 0.62); s.quadraticCurveTo(3.78, 0.9, 3.45, 1.12); s.quadraticCurveTo(3.3, 1.24, 3.05, 1.24); s.lineTo(-3.05, 1.24); s.quadraticCurveTo(-3.3, 1.24, -3.45, 1.12); s.quadraticCurveTo(-3.78, 0.9, -3.5, 0.62); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 5 }); g.rotateY(-HALF); return part(g, c, { p: [x + w / 2, 0, 0], ol: 0.7 }); };
  const flip = (P) => P.map(([x, z]) => [-x, z]).reverse();

  // ---------------------------------------------------------------- how they look. Nose is +z, ground is 0.
  ST.BODY.tank = (S, c) => [
    ...pair((s) => [tread(s * 1.42, 0.74, K), ...[-2.55, -1.55, -0.55, 0.45, 1.45, 2.45].map((z) => disc(s * 1.74, 0.5, z, 0.42, 0.16, 0x55594a)), ...[-2.55, -1.55, -0.55, 0.45, 1.45, 2.45].map((z) => disc(s * 1.83, 0.5, z, 0.14, 0.06, DEEP, { ol: 0 })), disc(s * 1.74, 0.78, 3.15, 0.32, 0.18, 0x55594a), disc(s * 1.74, 0.78, -3.15, 0.34, 0.18, 0x55594a), ...Array.from({ length: 13 }, (_, i) => box(s * 1.42, 1.25, -3 + i * 0.5, 0.78, 0.06, 0.14, 0x55515a, { ol: 0, snow: 0 })), ...[-1, 1].flatMap((e) => [0.2, 0.55, 0.9].map((k) => box(s * 1.42, 0.2 + k * 0.62, e * (2.86 + k * 0.76), 0.78, 0.14, 0.08, 0x55515a, { r: [e * -0.88, 0, 0], ol: 0, snow: 0 }))), box(s * 1.79, 1.06, -0.1, 0.07, 0.46, 6.2, c), ...[-2.2, -0.7, 0.8, 2.3].map((z) => box(s * 1.83, 1.06, z, 0.03, 0.44, 0.04, DEEP, { ol: 0 }))]),
    loft([[-3.5, 0.75, 1.5, 0.02], [-3.48, 0.7, 1.62, 1.5], [1.9, 0.6, 1.66, 1.5], [3.2, 0.62, 1.2, 1.44], [3.62, 0.8, 1.02, 1.3], [3.64, 0.86, 0.96, 0.02]], c, {}, 0.3),
    box(0, 1.64, -2.55, 2.5, 0.06, 1.5, DEEP, { ol: 0.4 }), ...[-2.95, -2.65, -2.35, -2.05].map((z) => box(0, 1.69, z, 2.2, 0.04, 0.1, DARK, { ol: 0 })), ...pair((s) => [part(G3.ball(0.13, 12, 9), 0xfff0c0, { p: [s * 1.1, 1.3, 3.18], glow: 1.8, ol: 0.5 }), box(s * 1.1, 1.18, 3.3, 0.42, 0.06, 0.2, DEEP, { ol: 0.4 }), rod(s * 0.9, 1.35, -3.95, -3.5, 0.16, K), box(s * 1.35, 1.36, -3.52, 0.24, 0.14, 0.06, 0xd8361f, { glow: 0.6, ol: 0.4 }), box(s * 1.3, 1.86, -2.9, 0.5, 0.34, 1, DEEP)]), box(0, 1.3, 2.86, 1.1, 0.05, 0.5, DEEP, { r: [0.36, 0, 0], ol: 0.4 }),
  ];
  const turret = () => [
    loft([[-1.9, 0.12, 0.78, 0.02], [-1.88, 0.08, 0.84, 1.16], [-0.4, 0.02, 0.92, 1.36], [0.9, 0.02, 0.86, 1.22], [1.55, 0.12, 0.7, 0.72], [1.6, 0.2, 0.6, 0.02]], OLIVE, {}, 0.36), part(G3.cyl(1.15, 1.2, 0.2, 22), DEEP, { p: [0, 0, 0] }), part(G3.cyl(0.4, 0.44, 0.24, 16), OLIVE, { p: [-0.5, 1, -0.5] }), part(G3.cyl(0.36, 0.36, 0.07, 16), DEEP, { p: [-0.5, 1.15, -0.5] }), part(G3.cyl(0.36, 0.36, 0.08, 16), DEEP, { p: [0.55, 0.96, -0.4] }), ...[-0.4, 0, 0.4].map((a) => box(-0.5 + Math.sin(a) * 0.42, 1.02, -0.5 + Math.cos(a) * 0.42, 0.16, 0.1, 0.05, 0x7fb2cc, { r: [0, a, 0], ol: 0.3 })),
    rod(-0.5, 1.36, -0.5, 0.75, 0.035, K), box(-0.5, 1.33, -0.6, 0.12, 0.16, 0.42, K, { ol: 0.5 }), box(0.72, 1.02, 0.35, 0.34, 0.26, 0.34, DEEP), box(0.72, 1.04, 0.53, 0.24, 0.14, 0.02, 0x7fd0e8, { glow: 0.7, ol: 0 }), soft(0, 0.5, -2.2, 2, 0.56, 0.62, 0.1, DEEP), ...[-0.6, 0, 0.6].map((x) => soft(x, 0.86, -2.2, 0.52, 0.3, 0.5, 0.12, [0x8a7a55, 0x6f7a52, 0x8a7a55][Math.round(x + 1)])), ...pair((s) => [0, 1, 2].map((i) => rod(s * (1.26 + i * 0.02), 0.62 + i * 0.12, 0.75, 1.05, 0.06, K, { r: [HALF - 0.4, s * 0.4, 0] }))),
    box(0.95, 1.55, -1.5, 0.03, 1.4, 0.03, K, { ol: 0.5 }), box(0.95, 2.05, -1.85, 0.03, 0.42, 0.7, WHITE, { ol: 0.6 }), ...[-1.62, -2.08].map((z) => box(0.95, 2.05, z, 0.04, 0.42, 0.2, RED, { ol: 0 })), box(0.95, 2.05, -1.85, 0.045, 0.2, 0.18, RED, { ol: 0, r: [PI / 4, 0, 0] }),
  ];
  const cannon = () => [soft(0, 0, 0.05, 0.86, 0.62, 0.7, 0.2, DEEP), rod(0, 0, 0.3, 4.7, 0.13, OLIVE), rod(0, 0, 2.1, 2.9, 0.19, OLIVE), rod(0, 0, 4.62, 5.12, 0.21, DARK), box(0, 0, 4.86, 0.46, 0.14, 0.2, K, { ol: 0.4 }), rod(0.3, 0.06, 0.3, 0.8, 0.04, K)];

  ST.BODY.fighter = (S, c) => {
    const D = 0x5c6670, L = 0xaab4bb, wing = [[0.8, 1.9], [1.2, 1.3], [4.7, -1.9], [4.7, -3.05], [0.8, -3.4]], tail = [[0.7, -4], [2.75, -5.4], [2.75, -6.15], [0.7, -5.9]], fin = [[0, -2.7], [2.1, -4.7], [2.1, -5.6], [0, -5.3]], tip = [[1.55, -4.18], [2.1, -4.7], [2.1, -5.6], [1.55, -5.52]];
    return [loft([[-5.25, 1.15, 2.05, 0.02], [-5.2, 1.05, 2.16, 1], [-2.4, 0.9, 2.3, 1.2], [1.2, 0.88, 2.28, 1.12], [2.5, 0.92, 2.14, 0.74], [4.4, 1.08, 1.98, 0.5], [6, 1.32, 1.72, 0.21], [6.6, 1.48, 1.56, 0.02]], c), loft([[4.9, 1.14, 1.93, 0.435], [6, 1.31, 1.73, 0.222], [6.62, 1.47, 1.57, 0.03]], D, { ol: 0 }), loft([[0.7, 2.1, 2.3, 0.1], [1.4, 1.95, 2.72, 0.42], [2.7, 1.85, 2.78, 0.47], [4, 1.75, 2.2, 0.22], [4.2, 1.8, 2, 0.02]], GLASS, { ol: 0.4 }), loft([[-3.6, 2.1, 2.36, 0.12], [-1, 2.05, 2.6, 0.34], [0.8, 2, 2.62, 0.4], [1.3, 2, 2.4, 0.3]], c, { ol: 0.4 }),
      ...pair((s) => [soft(s * 1.12, 1.42, 0.6, 0.62, 0.84, 3.4, 0.16, c), box(s * 1.12, 1.42, 2.31, 0.44, 0.62, 0.03, K, { ol: 0.3 }), plate(s > 0 ? wing : flip(wing), 1.74, 0.13, c), plate(s > 0 ? [[4.25, -1.5], [4.7, -1.9], [4.7, -3.05], [4.25, -3.08]] : flip([[4.25, -1.5], [4.7, -1.9], [4.7, -3.05], [4.25, -3.08]]), 1.74, 0.15, D, { ol: 0 }), plate(s > 0 ? [[0.45, 4.1], [1.05, 1.9], [0.8, 0.6], [0.4, 0.6]] : flip([[0.45, 4.1], [1.05, 1.9], [0.8, 0.6], [0.4, 0.6]]), 1.82, 0.09, c, { ol: 0.6 }), plate(s > 0 ? tail : flip(tail), 1.5, 0.1, c), plate(fin, 0, 0.1, c, { p: [s * 0.8, 2.1, 0], r: [0, 0, s > 0 ? 1.26 : PI - 1.26] }), plate(tip, 0, 0.13, RED, { p: [s * 0.8, 2.1, 0], r: [0, 0, s > 0 ? 1.26 : PI - 1.26], ol: 0 }),
        rod(s * 0.52, 1.6, -6.05, -5.15, 0.47, D, { to: 0.47 }), rod(s * 0.52, 1.6, -6.3, -6.0, 0.4, K, { to: 0.48 }), part(G3.cyl(0.62, 0.62, 0.03, 20), WHITE, { p: [s * 2.9, 1.84, -1.5], ol: 0 }), part(G3.cyl(0.36, 0.36, 0.035, 9), RED, { p: [s * 2.9, 1.845, -1.5], ol: 0 }), ...[2.1, 3.4].flatMap((x) => [box(s * x, 1.6, -1.4, 0.1, 0.2, 0.9, D, { ol: 0.4 }), rod(s * x, 1.42, -2.4, 0.1, 0.1, WHITE), rod(s * x, 1.42, 0.1, 0.42, 0.1, RED, { to: 0.02 }), box(s * x, 1.42, -2.15, 0.44, 0.02, 0.34, L, { ol: 0.3 }), box(s * x, 1.42, -2.15, 0.02, 0.44, 0.34, L, { ol: 0.3 })]), rod(s * 4.74, 1.75, -3.2, -1.2, 0.09, WHITE), part(G3.ball(0.09, 10, 8), s > 0 ? 0xff4030 : 0x50e080, { p: [s * 4.74, 1.75, -1.1], glow: 2.4, ol: 0 })]),
      box(0, 2.31, -1.6, 0.5, 0.02, 1.4, D, { ol: 0, snow: 0 }), box(0, 1.52, 6.9, 0.03, 0.03, 0.7, K, { ol: 0.3 })];
  };
  const gear = () => [disc(0, 0.26, 3.6, 0.26, 0.2, K), box(0, 0.7, 3.6, 0.1, 0.9, 0.1, STEEL, { ol: 0.5 }), ...pair((s) => [disc(s * 1.25, 0.36, -1, 0.36, 0.28, K), box(s * 1.1, 0.8, -1, 0.12, 0.9, 0.12, STEEL, { ol: 0.5, r: [0, 0, s * 0.3] }), box(s * 1.0, 0.92, -0.6, 0.05, 0.4, 0.9, WHITE, { ol: 0.4, r: [0, 0, s * 0.2] })])];
  const geo = {}, make = (k, f) => geo[k] || (geo[k] = ST.merge(f())), dressed = (g, ink) => { const h = new T.Group(), m = new T.Mesh(g, ST.mat.car); m.castShadow = true; h.add(m, new T.Mesh(g, ink || ST.mat.inkCar)); return h; };
  const shellGeo = () => make('shell', () => [rod(0, 0, -0.42, 0.2, 0.13, 0xc49a3a), rod(0, 0, 0.2, 0.62, 0.13, K, { to: 0.02 })]), missileGeo = () => make('missile', () => [rod(0, 0, -1.2, 0.9, 0.12, WHITE), rod(0, 0, 0.9, 1.3, 0.12, RED, { to: 0.02 }), box(0, 0, -1, 0.6, 0.03, 0.4, 0xaab4bb, { ol: 0.4 }), box(0, 0, -1, 0.03, 0.6, 0.4, 0xaab4bb, { ol: 0.4 })]);

  /** the turret, and the reason it is indestructible: nothing can write to its health */
  ST.turret = (v) => { const g = dressed(make('turret', turret)), gun = dressed(make('cannon', cannon)); g.position.set(0, 1.66, -0.35); gun.position.set(0, 0.44, 1.42); g.add(gun); v.mesh.add(g); v.tur = { g, gun, yaw: 0, up: 0.05, kick: 0 }; v.counted = true; Object.defineProperty(v, 'hp', { get: () => 100, set() {}, configurable: true }); v.dent = () => {}; };
  /** wheels that fold away, and two flames */
  const frame0 = ST.airframe; ST.airframe = (v) => { frame0(v); if (!v.spec.missiles) return; const w = dressed(make('gear', gear)); v.mesh.add(w); const fire = [0xffc26a, 0x9fd8ff].map((color, i) => { const m = new T.Mesh(new T.ConeGeometry(i ? 0.2 : 0.38, 1, 12, 1, true).rotateX(-HALF).translate(0, 0, -0.5), new T.MeshBasicMaterial({ color, transparent: true, opacity: i ? 0.85 : 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); return m; }), F = pair((s) => fire.map((m) => { const q = m.clone(); q.position.set(s * 0.52, 1.6, -6.28); q.scale.set(1, 1, 0.01); v.mesh.add(q); return q; })); v.kit = { w, F, side: 1 }; v.counted = true; };

  // two overlapping vehicles, one of which does not care
  const clash0 = ST.Vehicle.clash; ST.Vehicle.clash = (a, b) => { const k = clash0(a, b); if (k > 1.6) { if (a.spec.tank && !b.spec.tank) flat(a, b, k); else if (b.spec.tank && !a.spec.tank) flat(b, a, k); } return k; };
  const flat = (t, v, k) => { const G = window.G; if (!G.army || G.player.car !== t || Math.abs(t.speed) < 1.2 || v.flat || v.fixed || v.mine || v.mission || v.vendor || v.spec.rail || v.spec.air || v.spec.boat || v.spec.mass > 7000) return; v.flat = 1; v.chassis.scale.y = v.bike ? 0.4 : 0.46; v.mesh.scale.x = 1.07; G.army.crushed(v, k); };
  // tracks: it can turn on the spot, and poles are a suggestion
  const drive0 = ST.Vehicle.prototype.drive; ST.Vehicle.prototype.drive = function (dt, gas, turn, hand, o) { if (!this.spec.tank) { drive0.call(this, dt, gas, turn, hand, o); return; } const f = this.speed, k = clamp(1 - Math.abs(f) / 7, 0, 1); if (k > 0 && turn) this.yaw = wrap(this.yaw - clamp(turn, -1, 1) * 0.95 * k * dt * (f < -0.5 ? -1 : 1)); drive0.call(this, dt, gas, turn, hand, o); };

  // ---------------------------------------------------------------- driving them
  class Army {
    constructor(G) { this.G = G; this.R = G.data.army; this.shots = []; this.aim = null; this.cool = 0; this.t = 0; this.marksT = []; this.lock = null; this.burn = 0; }
    get S() { return this.G.save; }
    get open() { return this.S.mission > this.R.needs || this.G.north.open; }
    clear() { for (const o of this.shots) this.G.scene.remove(o.m); this.shots = []; this.aim = this.lock = null; for (const q of this.marksT) q.visible = false; }
    update(dt) {
      const G = this.G, v = G.player.car; this.cool -= dt; this.park(dt); if (this.shots.length) this.fly(dt); for (const q of this.marksT) if (q.visible && (q.t -= dt) < 0) q.visible = false; this.aim = null; if (!v || !G.playing || G.indoors) { this.lock = null; return; }
      if (v.tur) this.gunner(v, dt); else if (v.kit) this.pilot(v, dt); else this.lock = null;
    }
    /** a trigger pulled: held down, or tapped a moment ago */
    get trigger() { const G = this.G, F = G.fight; if (!F.free) return false; return !!G.I.fire || F.wantHit > 0; }

    // ---------------------------------------------------------------- parked at the base
    park(dt) {
      this.t -= dt; if (this.t > 0) return; this.t = 0.8; const G = this.G, p = G.map.places.northwood, F = G.focus; if (!p || !p.tank || G.indoors) return; const d = hop(p.tank, F), L = G.fleet.list, t = this.tank;
      if (t && (t.gone || !L.includes(t) || (t.took && hop(t.pos, p.tank) > 40))) this.tank = null; if (this.tank && d > 420 && !this.tank.took) { G.fleet.remove(this.tank); this.tank = null; }
      if (!this.tank && d < 300 && !L.some((o) => hop(o.pos, p.tank) < 6) && !(d < 70 && G.sees(p.tank.x, 1, p.tank.z) && this.was)) { this.tank = G.fleet.spawn('tank', { ...p.tank }); this.tank.keep = this.tank.hold = true; this.tank.stand = 1; } this.was = d < 300;
      // three cars that failed their emissions test, at the far end of the range
      this.wrecks = (this.wrecks || []).filter((v) => !v.gone && L.includes(v)); if (d > 420 && this.wrecks.length) { for (const v of this.wrecks) G.fleet.remove(v); this.wrecks = []; this.dug = 0; } else if (d < 300 && !this.dug && this.open && !G.missions.now) { this.dug = 1; const c = G.city.camp; for (const [type, x, z, yaw] of this.R.range) { const v = G.fleet.spawn(type, { x: c.x0 + x, z: c.gate.z + z, yaw }); v.keep = v.hold = v.vendor = true; this.wrecks.push(v); } }
    }
    door(p) {
      const G = this.G, P = G.player; if (P.car || G.missions.wants('foot')) return null; const v = G.fleet.nearest(p.x, p.z, p.y, 1.8, (q) => !!q.tur && !q.sunk && Math.abs(q.speed) < 6); if (!v) return null; if (v.stand && (!this.open || G.missions.now)) return { label: this.R.tank.label, run: () => { G.sound.play('no'); G.ui.toast(this.R.tank.locked, 6); } }; return { label: this.R.tank.label, car: v, run: () => this.board(v) };
    }
    board(v) { const G = this.G; v.took = true; v.keep = false; v.stand = 0; G.player.enter(v); if (!v.told) { v.told = 1; G.ui.toast(pick(this.R.tank.took), 5); setTimeout(() => G.player.car === v && G.tip('tank', 8), 1200); } }

    // ---------------------------------------------------------------- the tank
    /** candidates for a shot: who, where, and how much they deserve it */
    foes(air) {
      const G = this.G, P = G.player, out = [], H = G.police.heli; if (H && !H.go) out.push({ o: H, p: H.p, w: 0.35, y: 0, v: null, heli: 1 }); for (const v of G.fleet.list) { if (v === P.car || v.mine || v.mission || v.burnt || v.flat || v.gone || v.hp <= 0 || v.stand || (v.spec.boat && v.vendor)) continue; out.push({ o: v, p: v.pos, y: v.spec.size[2] * 0.4, v: v.vel, w: v.id.startsWith('police') ? 0.5 : this.wrecks && this.wrecks.includes(v) ? 0.55 : 1 }); }
      for (const q of G.people.list) if (q.foe && !q.ko && !q.gone) out.push({ o: q, p: q.pos, y: 0.7, v: null, w: air ? 0.8 : 0.45 }); for (const q of G.fight.targets) if (!q.gone && q.at) out.push({ o: q, p: q.at, y: 0, v: null, w: 0.3, tq: 1 }); return out;
    }
    gunner(v, dt) {
      const G = this.G, R = this.R.tank, rig = G.rig, t = v.tur, W = G.world; if (rig.free > 1.5) this.hold = R.hold; if ((this.hold = (this.hold || 0) - dt) > 0) rig.free = Math.max(rig.free, 0.3);
      const from = _a.set(v.pos.x, v.pos.y + 2.35, v.pos.z), yaw = rig.yaw, far = clamp(R.mid * Math.exp((0.25 - rig.pitch) * 3.2), R.near, R.far); let m = null, bs = 1; if (G.opt.autoaim !== false) for (const f of this.foes()) { const dx = f.p.x - from.x, dz = f.p.z - from.z, d = Math.hypot(dx, dz); if (d < 9 || d > R.far) continue; const a = Math.abs(wrap(Math.atan2(dx, dz) - yaw)); if (a * d > 9 + d * 0.06) continue; const s = (a * 4 + Math.abs(Math.log(d / far)) * 0.4) * f.w * (this.lock === f.o ? 0.7 : 1); if (s < bs) { bs = s; m = f; } } this.lock = m ? m.o : null;
      const to = _b; if (m) { const d = hop(m.p, from), T0 = d / R.speed; to.set(m.p.x + (m.v ? m.v.x * T0 : 0), m.p.y + m.y, m.p.z + (m.v ? m.v.z * T0 : 0)); } else { to.set(from.x + Math.sin(yaw) * far, 0, from.z + Math.cos(yaw) * far); to.y = Math.max(-0.5, W.ground(to.x, to.z, from.y)); }
      // turn the turret, lift the gun
      const want = Math.atan2(to.x - from.x, to.z - from.z), rel = wrap(want - v.yaw); t.yaw = wrap(t.yaw + clamp(wrap(rel - t.yaw), -R.turn * dt, R.turn * dt)); const muzzle = this.muzzle(v), dx = to.x - muzzle.x, dz = to.z - muzzle.z, d = Math.max(4, Math.hypot(dx, dz)), T1 = Math.max(0.2, d / R.speed), vy = (to.y - muzzle.y) / T1 + 0.5 * R.drop * T1; t.up = damp(t.up, clamp(Math.atan2(vy, R.speed), -0.12, 0.7), 7, dt); t.kick = damp(t.kick, 0, 5, dt); t.g.rotation.y = t.yaw; t.gun.rotation.x = -t.up; t.gun.position.z = 1.42 - t.kick * 0.7;
      const ready = Math.abs(wrap(rel - t.yaw)) < 0.1, y = v.yaw + t.yaw, vel = new V3(Math.sin(y) * R.speed, vy, Math.cos(y) * R.speed); this.aim = { p: this.land(muzzle, vel, R.drop), m: !!m, wait: this.cool > 0 || !ready }; if (this.trigger && this.cool <= 0) { if (!ready) return; G.fight.wantHit = 0; this.cool = R.reload; this.hold = R.hold; this.shoot(v, muzzle, vel, y); }
    }
    muzzle(v) { const t = v.tur; v.root.updateMatrixWorld(true); return t.gun.localToWorld(new V3(0, 0, 5.2)); }
    /** where a shell on this path would stop */
    land(from, vel, g) { const p = from.clone(), w = vel.clone(), dt = 0.04; for (let i = 0; i < 140; i++) { w.y -= g * dt; p.addScaledVector(w, dt); if (this.wall(p.x, p.y, p.z)) break; } return p; }
    /** the ground, or a building as tall as it really is */
    wall(x, y, z) { const W = this.G.world; if (y <= W.ground(x, z, y) + 0.05) return true; for (const o of W.near(x, z)) if (!o.off && !o.soft && !o.knock && y < ST.high(o) && y > (o.base || 0) && ST.World.inside(o, x, z, 0.05)) return true; return false; }
    shoot(v, at, vel, y) {
      const G = this.G, R = this.R.tank, F = G.fx, s = Math.sin(y), c = Math.cos(y); G.sound.play('cannon'); G.shake = Math.max(G.shake, 0.75); v.tur.kick = 1; const push = R.recoil; v.vel.x -= s * push; v.vel.z -= c * push; v.pitch += Math.cos(v.tur.yaw) * -0.05; v.roll += Math.sin(v.tur.yaw) * 0.05; G.fight.bang(at, null, 8);
      for (let i = 0; i < 16; i++) { const q = 3 + Math.random() * 9; F.puff(at.x, at.y, at.z, s * q + (Math.random() - 0.5) * 4, Math.random() * 1.6, c * q + (Math.random() - 0.5) * 4, 0.3 + Math.random() * 0.3, 0.9 + Math.random() * 0.6, i < 6 ? 0xffb04a : 0xd9d3c4, 2.4, -0.4); } for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; F.puff(v.pos.x + Math.cos(a) * 2.4, v.pos.y + 0.2, v.pos.z + Math.sin(a) * 3.4, Math.cos(a) * 3, 0.5, Math.sin(a) * 3, 0.3, 0.9, G.world.S.snow > 0.5 ? 0xf3f6fb : 0xb9a98c, 2, 0.6); }
      const m = dressed(shellGeo(), ST.mat.inkThin); G.scene.add(m); this.shots.push({ kind: 'shell', p: at.clone(), v: vel.clone(), g: R.drop, t: 7, m, by: v, r: R.blast, dmg: R.damage }); G.stats.shells = (G.stats.shells || 0) + 1; G.event('shell'); this.noise(at);
    }
    /** everybody heard that. On the base, with the word, it counts as practice */
    noise(p) { const G = this.G; if (G.north.calm && G.north.at(p)) return; G.police.noise(p.x, p.z, 90); }
    crushed(v, k) { const G = this.G; G.sound.play('crash', { power: 1 }); G.shake = Math.max(G.shake, 0.35); G.fx.burst(v.pos.x, v.pos.y + 0.8, v.pos.z, 14, { size: 0.12, speed: 5, up: 3, color: 0xb9c0c4 }); G.fx.burst(v.pos.x, v.pos.y + 0.6, v.pos.z, 8, { size: 0.3, speed: 2.4, up: 2, color: 0x55565c }); if (v.ai) { G.people.shout(v, 'dent'); G.traffic.leave(v); G.strays.add(v); } v.hp = 0; G.stats.flat = (G.stats.flat || 0) + 1; if (!this.S.flags.flatter) { this.S.flags.flatter = 1; G.ui.toast(this.R.tank.flat, 5); } G.police.crime(v.id.startsWith('police') ? 'cop' : 'dent', v.pos.x, v.pos.z); if (!v.burnt) G.fight.wreck(v); }

    // ---------------------------------------------------------------- the jet
    pilot(v, dt) {
      const G = this.G, R = this.R.jet, rig = G.rig, K0 = v.kit; if (!v.told) { v.told = 1; G.tip('jetplane', 9); }
      const gas = Math.max(0, G.I.gas - G.I.brake), up = v.aloft && v.height > 5; this.burn = damp(this.burn, v.rpm > 0.55 ? 0.25 + gas * (up ? 1 : 0.8) : 0, 5, dt); K0.F.forEach((m, i) => m.scale.set(1, 1, Math.max(0.01, this.burn * (i % 2 ? 1.5 : 2.6) * (0.85 + Math.random() * 0.3)))); K0.w.visible = !up; if (v.rpm > 0.5 && !G.sound.limit('jetroar', 260)) G.sound.play('roar', { v: 0.35 + this.burn * 0.65 });
      const f = v.speed, nose = v.yaw, free = rig.free > 0, yaw = free ? nose + clamp(wrap(rig.yaw - nose), -1, 1) : nose, el = Math.atan2(v.vy || 0, Math.max(20, f)) * 0.8 - (v.aloft ? 0.1 : 0) - (free ? clamp(rig.pitch - 0.2, -0.5, 0.8) : 0), dir = new V3(Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el)), from = new V3(v.pos.x, v.pos.y + 1.4, v.pos.z);
      let best = null, bs = 1e9; if (G.opt.autoaim !== false) for (const q of this.foes(1)) { const dx = q.p.x - from.x, dy = q.p.y + q.y - from.y, dz = q.p.z - from.z, d = Math.hypot(dx, dy, dz); if (d < 14 || d > R.range) continue; const low = Math.atan2(dy, Math.hypot(dx, dz)) - el, a = Math.hypot(wrap(Math.atan2(dx, dz) - yaw), low < 0 ? low * 0.45 : low); if (a > R.cone) continue; const s = (a * 2.2 + d / R.range) * q.w * (this.lock === q.o ? 0.6 : 1); if (s < bs) { bs = s; best = q; } }
      if (best && best.o !== this.lock && !G.sound.limit('lockon', 500)) G.sound.play('beep', { v: 0.6 }); this.lock = best ? best.o : null; let at = null; if (best) at = new V3(best.p.x, best.p.y + best.y, best.p.z); else { at = from.clone(); for (let i = 0; i < 90; i++) { at.addScaledVector(dir, 5); if (this.wall(at.x, at.y, at.z)) break; } } this.aim = { p: at, m: !!best, wait: false };
      if (this.trigger && this.cool <= 0) { G.fight.wantHit = 0; this.cool = R.reload; this.launch(v, dir, best); }
    }
    launch(v, dir, m) {
      const G = this.G, R = this.R.jet, s = (v.kit.side *= -1), p = v.at(s * (Math.random() < 0.5 ? 2.1 : 3.4), 0.5, new V3()); p.y += 1.3; const k = dressed(missileGeo(), ST.mat.inkThin); G.scene.add(k); G.sound.play('rocket'); G.shake = Math.max(G.shake, 0.16); this.shots.push({ kind: 'missile', p, v: dir.clone().multiplyScalar(Math.max(0, v.speed) + 45), g: 0, t: 6, m: k, by: v, r: R.blast, dmg: R.damage, to: m, top: R.speed }); G.stats.missiles = (G.stats.missiles || 0) + 1; G.event('missile'); this.noise(v.pos);
    }

    // ---------------------------------------------------------------- everything already on its way
    fly(dt) {
      const G = this.G; for (const o of this.shots.slice()) {
        o.t -= dt; if (o.kind === 'missile') { const sp = Math.min(o.top, o.v.length() + 160 * dt), d = o.v.clone().normalize(), q = o.to; if (q && !q.o.gone && !(q.o.hp <= 0) && !q.o.ko && !(q.heli && G.police.heli !== q.o)) { _a.set(q.p.x - o.p.x, q.p.y + q.y - o.p.y, q.p.z - o.p.z); const L = _a.length(); if (q.v) _a.addScaledVector(q.v, Math.min(1.2, L / sp)); _a.normalize(); const a = Math.acos(clamp(d.dot(_a), -1, 1)); if (a > 1e-4) d.lerp(_a, Math.min(1, (this.R.jet.bend * dt) / a)).normalize(); } o.v.copy(d).multiplyScalar(sp); G.fx.puff(o.p.x, o.p.y, o.p.z, 0, 0.2, 0, 0.22, 0.9, 0xe6e2da, 2.6, -0.2); if (Math.random() < 0.6) G.fx.puff(o.p.x - d.x, o.p.y - d.y, o.p.z - d.z, 0, 0, 0, 0.2, 0.12, 0xffa03a, 0.5); } else { o.v.y -= o.g * dt; if (Math.random() < 0.7) G.fx.puff(o.p.x, o.p.y, o.p.z, 0, 0.2, 0, 0.13, 0.5, 0xd9d3c4, 2, -0.2); }
        const L = o.v.length() * dt, n = Math.max(1, Math.ceil(L / 0.9)); let end = o.t <= 0; for (let i = 0; i < n && !end; i++) { o.p.addScaledVector(o.v, dt / n); end = this.meets(o); } o.m.position.copy(o.p); o.m.quaternion.setFromUnitVectors(FWD, _a.copy(o.v).normalize()); if (end) { this.shots.splice(this.shots.indexOf(o), 1); G.scene.remove(o.m); this.boom(o); }
      }
    }
    meets(o) {
      const G = this.G, p = o.p, H = G.police.heli; if (H && H.p.distanceTo(p) < 4) return true; if (this.wall(p.x, p.y, p.z)) return true; for (const v of G.fleet.list) if (v !== o.by && p.y > v.pos.y - 0.1 && p.y < v.pos.y + v.spec.size[2] + 0.2 && Math.abs(v.pos.x - p.x) < 12 && v.gap(p.x, p.z) < 0.25) return true; for (const q of G.people.list) if (!q.gone && !q.ko && Math.abs(q.pos.x - p.x) < 0.7 && Math.abs(q.pos.z - p.z) < 0.7 && p.y > q.pos.y && p.y < q.pos.y + 2) return true; for (const q of G.fight.targets) if (!q.gone && q.at && q.at.distanceTo(p) < q.r + 0.6) return true; return false;
    }
    boom(o) {
      const G = this.G, p = o.p, F = G.fx, big = o.kind === 'shell', gy = G.world.ground(p.x, p.z, p.y), wet = gy < -0.9 && p.y < 0, quiet = G.north.calm && G.north.at(p); G.fight.explode(p.x, Math.max(p.y, gy), p.z, o.r, o.dmg, o.by, quiet); if (hop(p, G.focus) > 420) return;
      const n = big ? 1 : 0.7; if (wet) F.burst(p.x, -0.6, p.z, 34, { speed: 6, size: 0.5, up: 12, color: 0xcfe6f2, life: 1.2 }); else { F.burst(p.x, p.y + 0.6, p.z, 26 * n, { size: 1.1, speed: 9, up: 8, color: 0xffc24a, life: 0.7, grow: 2.6 }); F.burst(p.x, p.y + 0.4, p.z, 18 * n, { size: 0.9, speed: 11, up: 5, color: 0xe0532a, life: 0.8, grow: 2.2 }); for (let i = 0; i < 16 * n; i++) F.puff(p.x + (Math.random() - 0.5) * 3, p.y + 0.6 + Math.random() * 2, p.z + (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, 3 + Math.random() * 4, (Math.random() - 0.5) * 2, 0.9, 2.2 + Math.random() * 1.2, i % 3 ? 0x4b4a4e : 0x7b7770, 2.6, -0.5); if (p.y - gy < 2) { F.burst(p.x, gy + 0.3, p.z, 16 * n, { size: 0.22, speed: 9, up: 9, color: G.world.S.snow > 0.5 ? 0xf3f6fb : 0x6b5a48, life: 1.3, g: 12, grow: 0.2 }); this.scorch(p.x, gy, p.z, o.r * 0.42); } }
      const H = G.police.heli; if (H && H.p.distanceTo(p) < o.r) { F.burst(H.p.x, H.p.y, H.p.z, 30, { size: 0.9, speed: 8, up: 4, color: 0x4b4a4e, life: 1.6, grow: 2 }); H.g.removeFromParent(); G.scene.remove(H.g); G.police.heli = null; G.police.heliT = G.time + this.R.heli; G.ui.toast(this.R.helidown, 4); }
    }
    /** a black mark, for the people who have to repaint the lines */
    scorch(x, y, z, r) { const G = this.G; let q = this.marksT.length < 10 ? null : this.marksT[(this.mi = ((this.mi || 0) + 1) % 10)]; if (!q) { this.mg = this.mg || new T.CircleGeometry(1, 22).rotateX(-HALF); q = new T.Mesh(this.mg, new T.MeshBasicMaterial({ color: 0x17130f, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -30 })); q.renderOrder = 1; G.scene.add(q); this.marksT.push(q); } q.position.set(x, y + 0.05, z); q.scale.set(r, 1, r * (0.8 + Math.random() * 0.3)); q.rotation.y = Math.random() * 6; q.visible = true; q.t = 60; }

    // ---------------------------------------------------------------- delivered by code
    /** a clear piece of ground near the player, big enough to park something that should not be there */
    room(r) { const G = this.G, P = G.player.pos, W = G.world, y0 = P.y; for (const d of [8, 11, 15, 20, 27]) for (let i = 0; i < 12; i++) { const a = G.rig.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.52, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; let ok = true; for (let u = -r; u <= r && ok; u += r / 3) for (let v = -r; v <= r && ok; v += r / 3) if (W.blocked(x + u, y0 + 1, z + v, 0.3) || Math.abs(W.ground(x + u, z + v, y0) - y0) > 0.7) ok = false; if (ok && !G.fleet.list.some((q) => hop(q.pos, { x, z }) < r + q.hl)) return { x, z, yaw: a }; } return null; }
    gift(kind) {
      const G = this.G, P = G.player, no = (t) => { G.sound.play('no'); G.ui.toast(t, 5); return false; }; if (G.indoors || G.busy || G.locked || P.busy || P.ridden || P.swim || G.police.held || (kind === 'jet' && G.missions.now) || (P.car && P.car.auto)) return no(this.R.notnow);
      if (kind === 'tank') { const q = this.room(4.2); if (!q) return no(this.R.noroom); const v = G.fleet.spawn('tank', { x: q.x, z: q.z, yaw: q.yaw }); G.strays.add(v); v.roads = G.roads; G.fx.burst(q.x, 0.6, q.z, 24, { size: 0.5, speed: 6, up: 3, color: 0xd9d3c4 }); G.sound.play('land'); G.shake = 0.5; return true; }
      const y0 = P.car ? P.car.yaw : G.rig.yaw; if (P.car) { const c = P.car; P.leave(true); if (c.spec.air && c.aloft) G.fleet.remove(c); } G.air.land_(); if (G.jet.on) G.cheats.on.jet = false, G.jet.wear(false); const gy = Math.max(0, G.world.ground(P.pos.x, P.pos.z, P.pos.y)), v = G.fleet.spawn('fighter', { x: P.pos.x, z: P.pos.z, yaw: y0, y: gy + this.R.jet.start }); v.on = v.aloft = true; v.rpm = 1; v.lent = v.took = true; v.floor = gy; const f = v.top * 0.6; v.vel.set(Math.sin(y0) * f, 0, Math.cos(y0) * f); v.vy = 0; G.strays.add(v); this.S.flags.flew = 1; P.enter(v, true); G.rig.behind(true); return true;
    }
  }
  ST.Army = Army;
  void lerp; void UP; void STEEL;
})();

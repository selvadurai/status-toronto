/* Three jerk chicken spots: Drum Major Jerk at Jane and Finch, Knee Jerk in York, Total Jerk in Scarborough. A small restaurant with oil
   drum grills smoking out front, something enormous on the roof, and a cook who takes your order at the grill or at the door. Signs are in
   data/shops.json, menus in data/stores.json, the people and their lines in data/jerk.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: Geo, seeded, pick } = ST, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const DARK = 0x26232c, STEEL = 0x9aa1a8, GOLD = 0xf5c518, GREEN = 0x2f7f4f, WOOD = 0x9a6a3e, CREAM = 0xfff8e6, CRUST = 0xa8501f, CHAR = 0x4a2214, BONE = 0xfbf1d8, COAL = 0xff7a2a;

  // ================================================================== chicken, small and very large
  /** a drumstick lying along x, s metres long */
  const leg = (k, x, y, z, s, turn = 0, tilt = 0) => k.at(x, y, z, turn, (q) => {
    const c = Math.cos(tilt), n = Math.sin(tilt), P = (a, b) => [a * c - b * n, a * n + b * c, 0], big = s > 1; q.put(Geo.ball(1, big ? 20 : 9, big ? 14 : 6), CRUST, { p: P(-0.16 * s, 0), s: [0.33 * s, 0.24 * s, 0.24 * s], r: [0, 0, tilt], ol: big ? 1.4 : 0.35 }); q.bar(P(0.02 * s, 0), P(0.46 * s, 0), 0.045 * s, BONE, { n: 10, ol: big ? 1 : 0.25 });
    if (big) { for (const g of [-1, 1]) { const p = P(0.48 * s, g * 0.055 * s); q.ball(p[0], p[1], 0, 0.075 * s, BONE); } for (let i = 0; i < 4; i++) { const a = -0.36 + i * 0.11, w = Math.sqrt(1 - ((a + 0.16) / 0.33) ** 2) * 0.243; q.put(Geo.ring(w * s, 0.013 * s, 6, 30), CHAR, { p: P(a * s, 0), r: [0, HALF, 0], s: [1, 1, 1], ol: 0 }); } }
    else q.put(Geo.box(0.05 * s, 0.02 * s, 0.3 * s), CHAR, { p: P(-0.2 * s, 0.235 * s), ol: 0 });
  });
  const TOPS = {
    /** a drum with a whole chicken on it, the size of a van */
    drum(k) { k.put(Geo.cyl(1.15, 1.15, 3.8, 24), 0x2f6f8f, { p: [0, 1.75, 0], r: [0, 0, HALF], ol: 1.4 }); for (const x of [-1.5, 0, 1.5]) k.put(Geo.ring(1.15, 0.07, 8, 30), 0x24566f, { p: [x, 1.75, 0], r: [0, HALF, 0], ol: 0.6 }); for (const x of [-1.4, 1.4]) for (const z of [-0.8, 0.8]) k.bar([x, 0, z], [x * 0.9, 1.2, z * 0.8], 0.09, DARK); k.box(0, 2.72, 0, 3.4, 0.12, 1.9, STEEL); k.put(Geo.ball(1, 20, 14), CRUST, { p: [-0.1, 3.7, 0], s: [1.35, 0.95, 0.98], ol: 1.4 }); for (const s of [-1, 1]) { k.put(Geo.ball(1, 14, 10), CRUST, { p: [0.95, 3.55, s * 0.72], s: [0.72, 0.44, 0.4], r: [0, 0, 0.35], ol: 1.2 }); k.bar([1.4, 3.75, s * 0.74], [2.15, 4.1, s * 0.76], 0.12, BONE); k.ball(2.2, 4.13, s * 0.76, 0.2, BONE); k.put(Geo.ball(1, 12, 8), CRUST, { p: [-0.5, 3.6, s * 0.92], s: [0.55, 0.34, 0.22], r: [0, 0, 0.5], ol: 1 }); } for (let i = 0; i < 4; i++) k.put(Geo.ring(0.93 - Math.abs(i - 1.5) * 0.09, 0.05, 6, 26, PI), CHAR, { p: [-0.75 + i * 0.42, 3.7, 0], r: [0, HALF, 0], ol: 0 }); },
    leg(k) { k.cyl(0, 0, 0, 0.16, 0.2, 2.2, DARK, { n: 10 }); leg(k, 0.4, 3.35, 0, 5.4, 0, 0.62); },
    /** a hot pepper. It wears sunglasses because it can */
    pepper(k) { const N = 15, P = []; for (let i = 0; i < N; i++) { const t = i / (N - 1); P.push([Math.sin(t * 2.3) * 1.15 - 0.35 + t * t * 0.9, 4.1 - t * 3.7 + t * t * t * 0.9, 0.86 * Math.pow(1 - t, 0.62) + 0.07]); } for (const [x, y, r] of P) k.put(Geo.ball(1, 16, 12), 0xe0332b, { p: [x, y, 0], s: [r, r * 1.05, r], ol: 1.2, top: 0xf0532e }); k.put(Geo.ball(1, 14, 8), 0x3f8a3a, { p: [-0.35, 4.86, 0], s: [0.78, 0.26, 0.78] }); k.bar([-0.35, 4.9, 0], [-0.5, 5.4, 0], 0.13, 0x3f8a3a); k.bar([-0.5, 5.37, 0], [-0.95, 5.66, 0], 0.11, 0x3f8a3a); for (const s of [-1, 1]) { k.rbox(-0.3 + s * 0.5, 3.72, 0.8, 0.82, 0.5, 0.18, 0.07, 0x17151b); k.box(-0.3 + s * 0.5 - 0.16, 4.02, 0.9, 0.26, 0.08, 0.02, 0xffffff, { ol: 0 }); } k.box(-0.3, 4.06, 0.8, 0.4, 0.1, 0.14, 0x17151b); k.put(Geo.ring(0.34, 0.045, 6, 16, PI * 0.8), 0x5a1410, { p: [-0.12, 3.5, 0.74], r: [0.25, 0, PI + 0.35], ol: 0 }); },
  };
  /** half an oil drum: which = 0 the bottom, 1 the lid */
  const half = {}, shell = (which, r, L) => half[which + '_' + r] || (half[which + '_' + r] = new T.CylinderGeometry(r, r, L, 16, 1, false, which ? 0 : PI, PI));
  const grill = (k, x, z, color, n) => {
    const R = 0.44, y = 1.0, L = 1.34, a = -1.85, r = seeded(n); k.put(shell(0, R, L), color, { p: [x, y, z], r: [0, 0, HALF] }); k.put(shell(1, R, L), color, { p: [x, y + 0.03 - Math.sin(a) * R, z - R + Math.cos(a) * R], r: [a, 0, HALF] }); for (const s of [-1, 1]) for (const d of [-1, 1]) k.bar([x + s * 0.52, y - 0.3, z + d * 0.22], [x + s * 0.6, 0, z + d * 0.34], 0.03, DARK); k.box(x, 0.3, z, 1.16, 0.04, 0.6, WOOD, { ol: 0.5 });
    k.box(x, y - 0.06, z, L - 0.08, 0.04, R * 1.8, COAL, { glow: 1.5, ol: 0 }); for (let i = 0; i < 11; i++) k.box(x - 0.6 + i * 0.12, y - 0.005, z, 0.018, 0.018, R * 1.94, STEEL, { ol: 0 }); k.cyl(x + 0.5, y + 0.1, z - 0.62, 0.05, 0.05, 1.15, DARK, { n: 8 });
    for (let i = 0; i < 9; i++) leg(k, x - 0.46 + (i % 5) * 0.23 + (i > 4 ? 0.11 : 0), y + 0.075, z + (i > 4 ? 0.2 : -0.17), 0.27, HALF + (r() - 0.5) * 0.7);
  };
  const boxes = (k, x, y, z, n) => { for (let i = 0; i < n; i++) k.rbox(x + (i % 2) * 0.02, y + i * 0.09, z, 0.27, 0.085, 0.27, 0.03, CREAM, { ol: 0.35 }); };

  // ================================================================== the building
  ST.City.prototype.jerk = function (p, id) {
    const s = this.shops.eateries[id], ry = (s.yaw * PI) / 180, was = this.rnd; this.rnd = seeded(p.x | 0); this.eatery(p, id); this.rnd = was; const body = hex(s.drum);
    this.add(p.x, p.z, ry, (k) => { k.box(0, 5.95, 0.4, 4.2, 0.16, 2.4, DARK); for (const x of [-1.9, 1.9]) for (const z of [-0.6, 1.4]) k.box(x, 4.9, z, 0.16, 1.1, 0.16, DARK); k.at(0, 6.1, 0.4, 0, (q) => TOPS[s.top](q)); }, (k) => {
      const f = 6; for (const x of [-5.05, 5.05]) for (const [i, c] of [GREEN, GOLD, DARK].entries()) k.box(x, 0.08 + i * 0.2, f + 0.03, 6.8, 0.2, 0.1, c, { ol: 0.2 });
      // two drums, and a cook between them
      grill(k, -7.2, 9.3, body, 3); grill(k, -4.2, 9.3, body, 8); for (const x of [-7.2, -4.2]) this.solid(k, x, 9.2, 1.5, 1.1, 1.3); k.cyl(-5.7, 0, 7.6, 0.035, 0.035, 2.75, STEEL, { n: 8 }); this.post(k, -5.7, 7.6, 0.12, 2.7); for (const [y, a, b, c] of [[2.3, 1.25, 1.75, GREEN], [2.5, 0.7, 1.25, GOLD], [2.7, 0.02, 0.7, DARK]]) k.cyl(-5.7, y, 7.6, a, b, 0.2, c, { n: 12, ol: 0.7 });
      k.box(-2.85, 0.78, 7.1, 1.1, 0.07, 0.7, WOOD); for (const a of [-0.45, 0.45]) for (const b of [-0.26, 0.26]) k.box(-2.85 + a, 0, 7.1 + b, 0.06, 0.78, 0.06, WOOD, { ol: 0.4 }); boxes(k, -3.12, 0.85, 7.1, 5); boxes(k, -2.8, 0.85, 7.1, 3); k.cyl(-2.45, 0.85, 7.2, 0.035, 0.045, 0.2, 0xe0332b, { n: 8, ol: 0.4 }); this.solid(k, -2.85, 7.1, 1.1, 0.7, 1.2);
      for (let i = 0; i < 9; i++) k.put(Geo.cyl(0.11, 0.11, 1.1, 8), i % 2 ? 0x7c4f2c : 0x8f6038, { p: [-8.2 + (i % 4) * 0.23 + (i > 3 ? 0.11 : 0) + (i > 7 ? 0.23 : 0), 0.12 + (i > 7 ? 0.38 : i > 3 ? 0.19 : 0), 6.9], r: [HALF, 0, 0], ol: 0.5 }); this.solid(k, -7.8, 6.9, 1.1, 1.1, 0.6);
      // somewhere to eat, and a speaker taller than you
      k.box(5.3, 0.72, 9.3, 2, 0.07, 0.8, body); for (const x of [4.6, 6]) for (const q of [-1, 1]) k.bar([x, 0.72, 9.3 + q * 0.1], [x, 0, 9.3 + q * 0.7], 0.04, DARK); for (const q of [-1, 1]) { k.box(5.3, 0.42, 9.3 + q * 0.75, 2, 0.06, 0.3, body); k.box(5.3, 0.36, 9.3 + q * 0.75, 1.6, 0.06, 0.06, DARK, { ol: 0 }); } this.solid(k, 5.3, 9.3, 2, 1.8, 0.8); boxes(k, 4.9, 0.79, 9.2, 1); boxes(k, 5.7, 0.79, 9.42, 1); k.cyl(5.35, 0.79, 9.3, 0.035, 0.045, 0.2, 0xe0332b, { n: 8, ol: 0.4 });
      for (const y of [0, 1.05]) { k.rbox(8.1, y, 7, 1, 1.02, 0.8, 0.05, DARK); k.put(Geo.cyl(0.34, 0.3, 0.05, 18), 0x4a4f57, { p: [8.1, y + 0.42, 7.41], r: [HALF, 0, 0], ol: 0.5 }); k.put(Geo.cyl(0.12, 0.12, 0.07, 12), GOLD, { p: [8.1, y + 0.42, 7.42], r: [HALF, 0, 0], ol: 0 }); k.put(Geo.cyl(0.09, 0.09, 0.05, 12), 0x4a4f57, { p: [8.1, y + 0.86, 7.41], r: [HALF, 0, 0], ol: 0.3 }); } this.solid(k, 8.1, 7, 1, 0.8, 2.1);
      k.at(2.7, 0, 10.4, -0.2, (q) => { for (const e of [-1, 1]) { q.put(Geo.box(0.95, 1.2, 0.05), DARK, { p: [0, 0.62, e * 0.2], r: [e * -0.24, 0, 0] }); q.sign(s.board, 0, 0.66, e * 0.235, 0.84, 0.94, { bg: '#26232c', fg: '#ffd24a', rx: -0.24 * (e > 0 ? 1 : 1), ry: e > 0 ? 0 : PI, border: 0 }); } this.solid(q, 0, 0, 0.95, 0.7, 1.2, -1, 1); });
      // lights on a string
      const L = [[-8.4, 4.5, 6.1], [-8.6, 3.4, 11.6], [-2.7, 3.4, 11.6], [-2.4, 4.5, 6.1]]; for (const [x, , z] of L.slice(1, 3)) { k.cyl(x, 0, z, 0.05, 0.06, 3.45, WOOD, { n: 7 }); this.post(k, x, z, 0.12, 3.4); } for (let j = 0; j < 3; j++) { let o = L[j]; for (let i = 1; i <= 8; i++) { const t = i / 8, e = L[j + 1], q = [L[j][0] + (e[0] - L[j][0]) * t, L[j][1] + (e[1] - L[j][1]) * t - Math.sin(t * PI) * 0.4, L[j][2] + (e[2] - L[j][2]) * t]; k.bar(o, q, 0.012, DARK, { n: 4, ol: 0 }); if (i < 8) k.ball(q[0], q[1] - 0.07, q[2], 0.07, [0xffd24a, 0xff8a4a, 0x9adf8a][i % 3], { lo: 1, glow: 1.6, ol: 0.3 }); o = q; } }
    });
  };
  const hex = (s) => parseInt(s.slice(1), 16);

  // ================================================================== the people, the smoke, and the sauce
  ST.Jerk = class {
    constructor(G) {
      this.G = G; this.R = G.data.jerk; this.t = 0; this.puffT = 0; this.near = null; const C = G.data.crowd.groups;
      this.spots = Object.entries(this.R.spots).map(([id, s]) => { const p = G.map.places[id], c = Math.cos(p.yaw), n = Math.sin(p.yaw), at = (u, w) => ({ x: p.x + u * c + w * n, z: p.z - u * n + w * c }), o = at(-5.7, 8.35), deg = (p.yaw * 180) / PI;
        // they stand where the crowd system can look after them: it puts people away, and lets them run from trouble
        C.push({ at: [o.x, o.z], from: p.hours[0], to: p.hours[1] % 24, show: 'grill', who: s.who.map(([look, u, w, face, arms, say, more]) => { const q = at(u, w); return [look, q.x - o.x, q.z - o.z, deg + face, arms, say, more && more.order ? { ...more, order: id } : more]; }) });
        return { id, p, o, smoke: [at(-7.2, 9.3), at(-4.2, 9.3), at(-6.7, 8.7)] }; });
    }
    get S() { return this.G.save; }
    clear() { this.t = 0; }
    /** one drop of the sauce. You were told */
    hot() { this.t = 7; const P = this.G.player; P.char.setFace('shock'); P.faceT = 6; this.G.ui.toast(pick(this.R.hot), 6); }
    update(dt) {
      const G = this.G, P = G.player; if (this.t > 0 && !G.paused) { this.t -= dt; this.ear = (this.ear || 0) - dt; if (this.ear <= 0 && !P.car) { this.ear = 0.09; const y = P.pos.y + 1.62, c = Math.cos(P.yaw), s = Math.sin(P.yaw); for (const e of [-1, 1]) G.fx.puff(P.pos.x + c * e * 0.24, y, P.pos.z - s * e * 0.24, c * e * 1.5, 0.7, -s * e * 1.5, 0.07, 0.6, 0xffffff, 1.6, 0); if (Math.random() < 0.6) G.fx.puff(P.pos.x + s * 0.3, y - 0.1, P.pos.z + c * 0.3, s * 1.6 + P.vel.x, 0.3, c * 1.6 + P.vel.z, 0.08, 0.45, pick([0xff7a2a, 0xffc53a, 0xe0332b]), 1.3, -1); } }
      if (G.paused || G.indoors) return; if ((this.puffT -= dt) > 0) return; this.puffT = 0.16; const f = G.focus; for (const s of this.spots) { const d = hop(s.o, f); if (d > 130 || G.shut(s.o.x, s.o.z) || !G.jobs.open(s.p)) continue; const q = s.smoke[(Math.random() * 3) | 0], chim = q === s.smoke[2]; G.fx.puff(q.x + (Math.random() - 0.5) * (chim ? 0.1 : 0.9), chim ? 2.2 : 1.25, q.z + (Math.random() - 0.5) * 0.3, 0.35, 1 + Math.random() * 0.5, 0.12, 0.15 + Math.random() * 0.1, 2.6, pick([0xe9e4da, 0xd3cdc4, 0xf4f0e8]), 2.2, -0.12);
        if (d < 16 && !P.car && !G.missions.now && !this.S.flags.jerk) { this.S.flags.jerk = 1; G.ui.toast(this.R.first, 6); G.dirty(); } }
    }
  };
})();

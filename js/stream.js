/* Coach Chisel's livestream. A glass tower on King Street with a man in it who sells his jaw, the 340 square feet he lives in, and the job: you
   walk next to him at night with the phone, keep him in the picture, and press the button when it goes wrong. It always goes wrong.
   The joke is on him, every time. Everything anybody says is in data/stream.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, SETS, shell, esc, clamp, wrap, damp } = ST, STOP = ST.STOP, PI = Math.PI, HALF = PI / 2, V3 = T.Vector3, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), num = (n) => Math.round(n).toLocaleString('en-CA'), put = (s, o) => s.replace(/%(\w)/g, (_, k) => (o[k] === undefined ? '' : o[k]));
  const DARK = 0x26232c, CREAM = 0xfff8e6, STEEL = 0x9aa1a8, GOLD = 0xf5c518, GLASS = 0x9fc9d8, PINK = 0xff5f9e, _v = new V3(), _w = new V3();

  // ================================================================== the tower
  ST.City.prototype.cheekbone = function (p, id) {
    const R = this.shops.stream.tower, W = 10.4, D = 13.6, f = D / 2; p.yaw = 0; this.take(p.x, p.z, W + 0.8, D + 1.6); this.door(id, p.x, p.z, 0, f + 1.15, 4);
    this.add(p.x, p.z, 0, (k) => {
      k.rbox(0, 0, 0, W, 5.2, D, 0.3, 0x2f3440); k.rbox(0, 5.2, -0.4, W - 0.6, 26, D - 1.4, 0.4, GLASS, { win: [1.5, 2.6, 2.9] });
      // the cheekbones. The city asked him to take them off. He asked the city to take a look at itself
      for (const s of [-1, 1]) k.put(Geo.box(1, 1, 1), 0x7fb2cc, { p: [s * (W / 2 - 1.2), 27.6, f - 1.9], s: [2.6, 7.4, 2.6], r: [0.2, s * 0.6, s * 0.42] }); k.rbox(0, 31.2, -0.4, W - 2.4, 12, D - 3.4, 0.4, 0xb9d9e4, { win: [1.5, 2.6, 2.9] }); k.put(Geo.box(1, 1, 1), 0x7fb2cc, { p: [0, 43.4, 0.9], s: [W - 3.4, 3.6, D - 6], r: [-0.36, 0, 0] }); k.box(0, 5, 0, W + 0.4, 0.36, D + 0.4, GOLD); this.solid(k, 0, 0, W, D, 44);
    }, (k) => {
      k.box(0, 0, f + 0.02, 5, 3.9, 0.2, DARK); for (const s of [-1, 1]) k.box(s * 0.62, 0.08, f + 0.1, 1.16, 2.9, 0.1, 0xfff0d8, { glow: 0.8, ol: 0.6 }); for (const s of [-0.12, 0.12]) k.box(s, 1, f + 0.2, 0.05, 1.1, 0.06, GOLD, { ol: 0.4 }); k.sign(R.name, 0, 3.46, f + 0.16, 4.8, 0.62, { bg: '#26232c', fg: '#f5c518', border: 0, glow: 0.9 }); k.sign(R.sub, 0, 4.4, f + 0.1, 4.4, 0.4, { bg: '#2f3440', fg: '#ffffff', border: 0 });
      k.box(1.95, 1.05, f + 0.14, 0.5, 0.84, 0.1, STEEL); for (let i = 0; i < 6; i++) k.box(1.84 + (i % 2) * 0.22, 1.2 + ((i / 2) | 0) * 0.17, f + 0.2, 0.13, 0.09, 0.03, i === 5 ? 0xff5f4a : CREAM, { ol: 0, glow: i === 5 ? 0.9 : 0 }); k.sign(R.buzz, 1.95, 2.24, f + 0.15, 1.02, 0.52, { bg: '#fff8e6', fg: '#c9302c' });
      k.box(-3.9, 0.7, f + 0.04, 2.1, 3.1, 0.14, CREAM); k.sign(R.course, -3.9, 2.25, f + 0.13, 1.96, 2.9, { bg: '#ff5f9e', fg: '#fff8e6', glow: 0.5 }); k.box(3.9, 0.7, f + 0.04, 2.1, 3.1, 0.14, 0xffe2b0, { glow: 0.7, ol: 0.5 });
      // the billboard: his whole business plan
      k.box(0, 9.4, f - 0.1, 8.8, 5.6, 0.4, DARK); k.sign(R.board, 0, 12.2, f + 0.13, 8.4, 5.1, { bg: '#c9302c', fg: '#ffffff', edge: '#ffd24a', glow: 0.9 }); for (const s of [-1, 1]) k.bar([s * 3, 9.4, f], [s * 3, 8.4, f - 0.8], 0.07, STEEL);
      k.at(-1.95, 0, f + 1.5, 0.2, (q) => { for (const s of [-1, 1]) q.box(0, 0, s * 0.2, 0.95, 1.25, 0.05, DARK, { r: [s * -0.14, 0, 0] }); q.sign(R.lease, 0, 0.7, 0.24, 0.84, 1.05, { bg: '#fff8e6', fg: '#24304a' }); }); this.post(k, -1.95, f + 1.5, 0.5, 1.1);
    });
  };

  // ================================================================== suite 690. The bed is for the back of his head
  const egg = (k, x, y, z) => k.put(Geo.ball(1, 10, 8), 0xfff4e2, { p: [x, y, z], s: [0.05, 0.062, 0.05], ol: 0.4 });
  const ringlight = (k, x, z, ry, h = 1.75) => k.at(x, 0, z, ry, (q) => { for (const a of [0, 2.1, 4.2]) q.bar([Math.sin(a) * 0.36, 0.02, Math.cos(a) * 0.36], [0, 0.55, 0], 0.016, DARK); q.cyl(0, 0.5, 0, 0.018, 0.018, h - 0.8, DARK); q.put(Geo.ring(0.3, 0.042, 8, 30), 0xfff6e4, { p: [0, h, 0], glow: 2.2, ol: 0.6 }); });
  SETS.mogpad = {
    name: 'Suite 690', w: 9.4, d: 8, h: 2.9, light: [1, 0.96, 0.95], spots: { door: [0.6, 1.9, PI], exit: [0.6, 3.6], pj: [0.3, 0.55, PI], chisel: [0.1, -1, 0], dustin: [1.75, -0.5, -0.5] },
    build(k, B) {
      const R = ST.game.data.stream.room; this.name = R.title; shell(k, 9.4, 8, 2.9, 0xf3eef0, 0xb9a894, { ceil: 0xffffff, skirt: 0xffffff }); k.box(0, 0, 3.96, 1.3, 2.2, 0.08, DARK, { ol: 0 }); k.at(0.6, 0, 3.95, 0, (q) => { q.box(0, 0, 0, 1.1, 2.15, 0.08, 0x8a5a34); q.ball(0.4, 1, -0.07, 0.05, GOLD, { lo: 1 }); });
      // eleven mirrors, all of them busy
      for (let i = 0; i < 4; i++) k.at(-4.62, 0, -2.6 + i * 1.12, HALF, (q) => { q.box(0, 0.25, 0, 0.92, 2.2, 0.06, GOLD, { ol: 0.6 }); q.box(0, 0.31, 0.03, 0.8, 2.08, 0.03, 0xcfe6ee, { glow: 0.5, ol: 0 }); q.bar([-0.22, 0.9, 0.06], [0.14, 2.1, 0.06], 0.03, 0xffffff, { ol: 0, glow: 0.8 }); q.bar([-0.02, 0.7, 0.06], [0.24, 1.6, 0.06], 0.014, 0xffffff, { ol: 0, glow: 0.8 }); }); for (let i = 0; i < 5; i++) k.box(-0.9 + i * 0.7, 1.45, -3.95, 0.56, 0.7, 0.06, GOLD, { ol: 0.6 }); for (let i = 0; i < 5; i++) k.box(-0.9 + i * 0.7, 1.5, -3.91, 0.46, 0.6, 0.03, 0xcfe6ee, { ol: 0, glow: 0.5 });
      // the bed, with a gutter so he cannot roll over
      k.at(-3.2, 0, 2.5, 0, (q) => { q.rbox(0, 0, 0, 2.2, 0.36, 1.7, 0.1, 0x2f3440); q.rbox(0, 0.32, 0, 2.1, 0.2, 1.6, 0.1, CREAM); for (const s of [-1, 1]) q.rbox(0, 0.4, s * 0.62, 2.1, 0.34, 0.24, 0.1, PINK); q.rbox(-0.72, 0.5, 0, 0.44, 0.14, 0.62, 0.06, 0xffffff); }); B.box(-3.2, 2.5, 2.2, 1.7, 0, 0.8); k.sign(R.bed, -3.2, 1.75, 3.94, 1.7, 0.9, { bg: '#26232c', fg: '#ff9ac0', ry: PI });
      // the ice bath, the duck, the towel with his name on it
      k.cyl(3.7, 0, 3.1, 0.82, 0.76, 0.86, 0x2f6f8f, { n: 26 }); k.cyl(3.7, 0.72, 3.1, 0.74, 0.74, 0.04, 0xbfe6f2, { n: 26, ol: 0 }); for (let i = 0; i < 11; i++) k.put(Geo.box(0.19, 0.14, 0.17), 0xf2fbff, { p: [3.7 + Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.12), 0.8, 3.1 + Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.12)], r: [i, i * 2, i * 0.7], ol: 0.4 }); B.circ(3.7, 3.1, 0.82, 0.9); k.ball(3.45, 0.86, 2.95, 0.11, GOLD); k.ball(3.4, 0.99, 2.89, 0.075, GOLD); k.cone(3.36, 0.96, 2.82, 0.03, 0.07, 0xf0792b, { r: [-HALF, 0, 0], ol: 0.4 }); k.cyl(3.41, 0.93, 2.9, 0.08, 0.08, 0.03, 0xc9302c, { n: 10, ol: 0.3 });
      // eggs. All of the eggs
      k.box(-2.4, 0, -3.6, 2.2, 0.9, 0.7, 0xe9e2d6); k.box(-2.4, 0.9, -3.6, 2.3, 0.06, 0.8, DARK); B.box(-2.4, -3.6, 2.3, 0.8, 0, 1); for (let l = 0; l < 7; l++) for (let i = 0; i < 7 - l; i++) for (let j = 0; j < (l < 5 ? 2 : 1); j++) egg(k, -3.02 + i * 0.105 + l * 0.053 + (l > 3 ? -0.05 * (l - 3) : 0), 1.02 + l * 0.093, -3.66 + j * 0.1); for (let i = 0; i < 4; i++) k.box(-1.9 + (i % 2) * 0.02, 0.96 + i * 0.13, -3.6, 0.42, 0.12, 0.28, i % 2 ? 0x7fd08a : 0x2f7f4f, { ol: 0.5 }); k.box(-1.48, 0.96, -3.62, 0.22, 0.42, 0.22, STEEL);
      // the trophy
      k.box(4.3, 0, -0.6, 0.55, 1.05, 0.55, 0xe9e2d6); B.box(4.3, -0.6, 0.6, 0.6, 0, 1.1); k.cyl(4.3, 1.05, -0.6, 0.12, 0.16, 0.12, DARK, { n: 12 }); k.cyl(4.3, 1.17, -0.6, 0.2, 0.06, 0.3, GOLD, { n: 14 }); for (const s of [-1, 1]) k.put(Geo.ring(0.08, 0.018, 6, 14), GOLD, { p: [4.3, 1.36, -0.6 + s * 0.22], r: [0, HALF, 0], ol: 0.4 }); k.sign(R.cup, 4.01, 0.78, -0.6, 0.42, 0.3, { bg: '#f5c518', fg: '#26232c', ry: -HALF });
      k.sign(R.rules, 4.66, 1.75, 1.2, 1.4, 1.3, { bg: '#fff8e6', fg: '#c9302c', ry: -HALF }); k.sign(R.poster, 4.66, 1.7, -2.3, 1.7, 1.5, { bg: '#ff5f9e', fg: '#fff8e6', ry: -HALF }); k.sign(R.chart, 3.3, 1.75, -3.94, 1.5, 1.2, { bg: '#fff8e6', fg: '#24304a' });
      ringlight(k, -1.35, -2.5, 0.5); ringlight(k, 1.9, -2.7, -0.5); ringlight(k, 3.2, -1.9, -0.9, 1.45); for (const [x, z] of [[-1.35, -2.5], [1.9, -2.7], [3.2, -1.9]]) B.circ(x, z, 0.25, 1.9); for (const x of [-2, 1.6]) k.box(x, 2.82, 0.4, 1.5, 0.06, 0.3, 0xfffbe2, { glow: 1.1, ol: 0.4 });
      k.at(0.1, 0.004, -1, 0, (q) => { q.cyl(0, 0, 0, 0.62, 0.62, 0.012, 0x26232c, { n: 30, ol: 0 }); q.cyl(0, 0.004, 0, 0.55, 0.55, 0.012, 0xff9ac0, { n: 30, ol: 0 }); }); for (let i = 0; i < 9; i++) k.put(Geo.cyl(0.022, 0.022, 0.05, 6), 0x7fd08a, { p: [2.4 + Math.sin(i * 7) * 0.7, 0.02, 0.4 + Math.cos(i * 5) * 0.8], r: [HALF, i, 0], ol: 0.3 });
    },
  };

  // ================================================================== things people stand next to, and lose to
  const F = 0x8d8f92, FD = 0x35353b, HAIR = 0x1b1310;
  const PROPS = {
    hydrant(k) { k.cyl(0, 0, 0, 0.26, 0.28, 0.08, 0xc9302c, { n: 16 }); k.cyl(0, 0.08, 0, 0.18, 0.19, 0.6, 0xc9302c, { n: 16 }); k.ball(0, 0.7, 0, 0.19, 0xc9302c); k.cyl(0, 0.86, 0, 0.05, 0.06, 0.08, GOLD, { n: 6 }); for (const s of [-1, 1]) k.put(Geo.cyl(0.085, 0.085, 0.14, 12), GOLD, { p: [s * 0.22, 0.48, 0], r: [0, 0, HALF], ol: 0.6 }); k.put(Geo.cyl(0.11, 0.11, 0.12, 12), GOLD, { p: [0, 0.44, 0.22], r: [HALF, 0, 0], ol: 0.6 }); },
    plinth(k) { k.rbox(0, 0, 0, 0.95, 0.42, 0.95, 0.05, 0xc9ccd0); k.cyl(0.85, 0, 0.35, 0.15, 0.17, 0.14, DARK, { n: 12 }); for (let i = 0; i < 4; i++) k.cyl(0.85 + Math.sin(i * 2) * 0.06, 0.13, 0.35 + Math.cos(i * 2) * 0.06, 0.035, 0.035, 0.012, GOLD, { n: 8, ol: 0.2 }); },
    cart(k) { k.box(0, 0.34, 0, 1.7, 0.74, 0.8, 0xc9302c); k.box(0, 1.06, 0, 1.8, 0.07, 0.9, STEEL); for (const s of [-1, 1]) k.put(Geo.cyl(0.26, 0.26, 0.07, 16), DARK, { p: [s * 0.55, 0.26, 0.42], r: [HALF, 0, 0] }); for (const s of [-1, 1]) k.cyl(s * 0.7, 1.1, -0.3, 0.025, 0.025, 1.2, STEEL, { ol: 0.4 }); for (let i = 0; i < 8; i++) k.put(Geo.box(0.26, 0.05, 1.3), i % 2 ? 0xffffff : 0xc9302c, { p: [-0.91 + i * 0.26, 2.32, -0.1], r: [0.16, 0, 0], ol: 0.4 }); k.sign('LOU’S HOT DOGS', 0, 0.76, 0.42, 1.5, 0.42, { bg: '#fff8e6', fg: '#c9302c' }); for (let i = 0; i < 4; i++) k.put(Geo.cyl(0.035, 0.035, 0.24, 8), 0xb5532e, { p: [0.3 + i * 0.1, 1.16, 0.05], r: [HALF, 0, 0], ol: 0.4 }); for (const [x, c] of [[-0.62, GOLD], [-0.48, 0xc9302c]]) { k.cyl(x, 1.12, 0.25, 0.045, 0.045, 0.2, c, { n: 10, ol: 0.5 }); k.cone(x, 1.32, 0.25, 0.04, 0.08, c, { n: 8, ol: 0.3 }); } for (let i = 0; i < 3; i++) k.ball(-0.15 + i * 0.12, 1.17, 0.12, 0.06, 0xf3e6c8, { lo: 1, ol: 0.5 }); },
    ropes(k) { for (const s of [-1, 1]) { k.cyl(0, 0, s * 0.85, 0.2, 0.22, 0.06, GOLD, { n: 16 }); k.cyl(0, 0.06, s * 0.85, 0.035, 0.035, 0.9, GOLD, { n: 10 }); k.ball(0, 0.98, s * 0.85, 0.07, GOLD, { lo: 1 }); } let a = null; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, q = [0, 0.88 - (1 - u * u) * 0.28, u * 0.85]; if (a) k.bar(a, q, 0.035, 0xb9242c, { ol: 0.4 }); a = q; } k.box(0, 0.004, 0, 2.6, 0.012, 1.3, 0xb9242c, { ol: 0 }); },
    cutout(k) { const S = 0xe3a062, z = [0.03, 0.045]; k.box(0, 0, 0, 0.6, 0.06, 0.4, 0xb98a53); k.box(0, 0.04, 0, 0.44, 0.86, z[0], 0xe9e4d8); k.box(0, 0.84, 0, 0.62, 0.66, z[0], 0xf7f2e4); for (const s of [-1, 1]) k.box(s * 0.37, 0.82, 0, 0.13, 0.62, z[0], 0xe9e4d8); k.box(0, 0.86, 0.02, 0.05, 0.62, z[0], GOLD, { ol: 0 }); k.put(Geo.cyl(0.25, 0.2, z[1], 18), S, { p: [0, 1.72, 0], r: [HALF, 0, 0] }); k.box(0, 1.82, 0.005, 0.5, 0.14, z[1], HAIR); for (const s of [-1, 1]) k.box(s * 0.09, 1.7, 0.03, 0.09, 0.03, 0.02, HAIR, { ol: 0 }); k.box(0, 1.56, 0.03, 0.14, 0.025, 0.02, HAIR, { ol: 0 }); k.sign('BUY MY\nCOURSE', 0, 1.15, 0.035, 0.52, 0.34, { bg: '#ff5f9e', fg: '#fff8e6' }); },
    pigeon(k) { const C = 0x8a93a3; k.put(Geo.ball(1, 14, 10), C, { p: [0, 0.13, 0], s: [0.1, 0.1, 0.17] }); k.ball(0, 0.27, 0.12, 0.068, 0x4f7f6a); k.cyl(0, 0.17, 0.09, 0.05, 0.07, 0.09, 0x6a5f9a, { ol: 0.4 }); k.cone(0, 0.24, 0.17, 0.022, 0.07, 0x3a3a40, { n: 6, r: [HALF, 0, 0], ol: 0.4 }); for (const s of [-1, 1]) { k.ball(s * 0.055, 0.29, 0.155, 0.016, 0xf0792b, { lo: 1, ol: 0 }); k.bar([s * 0.04, 0, 0.02], [s * 0.04, 0.07, 0], 0.011, 0xe0587a, { ol: 0.3 }); } k.box(0, 0.12, -0.2, 0.1, 0.03, 0.14, 0x5f6675, { ol: 0.5 }); },
    egg(k) { k.put(Geo.ball(1, 14, 10), 0xfff4e2, { p: [0, 0.08, 0], s: [0.075, 0.095, 0.075] }); },
    splat(k) { k.put(Geo.ball(1, 14, 6), 0xfffdf4, { p: [0, 0, 0.02], s: [0.17, 0.03, 0.17], ol: 0.5 }); k.put(Geo.ball(1, 10, 6), GOLD, { p: [0.02, 0.03, 0.05], s: [0.07, 0.045, 0.07], ol: 0.4 }); for (const [x, z, h] of [[0.12, 0.13, 0.12], [-0.13, 0.1, 0.17], [0, 0.17, 0.09]]) k.put(Geo.ball(1, 8, 6), 0xfffdf4, { p: [x, -h * 0.5, z], s: [0.03, h, 0.03], ol: 0.4 }); },
    raccoon(k) { k.put(Geo.ball(1, 14, 10), F, { p: [0, 0.3, 0], s: [0.2, 0.19, 0.34] }); k.put(Geo.ball(1, 12, 9), F, { p: [0, 0.42, 0.38], s: 0.165 }); k.put(Geo.ball(1, 10, 7), FD, { p: [0, 0.43, 0.46], s: [0.145, 0.055, 0.09], ol: 0.4 }); k.ball(0, 0.38, 0.55, 0.032, FD, { lo: 1, ol: 0.4 }); for (const s of [-1, 1]) { k.ball(s * 0.11, 0.57, 0.34, 0.055, F, { lo: 1 }); k.ball(s * 0.06, 0.45, 0.535, 0.022, 0xfff8e6, { lo: 1, ol: 0 }); k.bar([s * 0.12, 0.2, 0.2], [s * 0.14, 0, 0.26], 0.042, FD); k.bar([s * 0.12, 0.2, -0.2], [s * 0.14, 0, -0.24], 0.042, FD); } for (let i = 0; i < 5; i++) k.put(Geo.cyl(0.075, 0.075, 0.11, 10), i % 2 ? F : FD, { p: [0, 0.34 + i * 0.05, -0.36 - i * 0.09], r: [HALF - 0.45, 0, 0], ol: 0.6 }); },
    wig(k) { k.put(Geo.ball(1, 16, 10), HAIR, { p: [0, 0.06, -0.03], s: [0.2, 0.11, 0.22] }); k.put(Geo.ball(1, 12, 8), 0x3a2a20, { p: [0.03, 0.1, 0.06], s: [0.15, 0.08, 0.14], ol: 0.6 }); for (const s of [-1, 1]) k.put(Geo.ball(1, 8, 6), HAIR, { p: [s * 0.15, 0, -0.02], s: [0.05, 0.1, 0.09], ol: 0.6 }); },
    bill(k) { k.box(0, 0, 0, 0.17, 0.008, 0.08, 0x8fc2dc, { ol: 0.5 }); },
    bun(k) { k.put(Geo.cyl(0.05, 0.05, 0.22, 10), 0xe0a45c, { p: [0, 0, 0], r: [0, 0, HALF], ol: 0.6 }); k.put(Geo.cyl(0.028, 0.028, 0.27, 8), 0xb5532e, { p: [0, 0.035, 0], r: [0, 0, HALF], ol: 0.5 }); k.bar([-0.1, 0.066, 0], [0.1, 0.066, 0], 0.009, GOLD, { ol: 0 }); },
    light(k) { k.cyl(0, -0.3, 0, 0.016, 0.016, 0.85, DARK, { ol: 0.5 }); k.put(Geo.ring(0.2, 0.032, 8, 26), 0xfff6e4, { p: [0, 0.76, 0], glow: 2.2, ol: 0.6 }); },
  };
  const made = {}, prop = (id) => { if (!made[id]) { const k = new Kit(); PROPS[id](k); for (const q of k.parts || []) q.snow = 0; made[id] = k.build(); } return made[id].clone(); }, lamp = () => { const m = prop('light'); m.rotation.x = HALF; return m; };

  ST.streamProp = prop; ST.streamLamp = lamp;
  // ================================================================== what goes wrong. r: the stream, a: this act. Gives back seconds to wait
  const DO = {
    /** the hydrant has had enough */
    spray(r, a) {
      const G = this.G, c = r.c, h = a.props.hydrant.position, dir = Math.sign(c.pos.x - h.x) || -1; G.sound.play('splash'); G.sound.play('hiss', { v: 0.4 }); let t = 0, down = false; this.clipOn(5.2);
      r.fx.push((dt) => { t += dt; for (let i = 0; i < 4; i++) G.fx.puff(h.x + dir * 0.3, h.y + 0.5, h.z, dir * (6 + Math.random() * 2.4), 1.7 + Math.random() * 1.5, (Math.random() - 0.5) * 1.3, 0.1 + Math.random() * 0.1, 0.5, Math.random() < 0.5 ? 0x9fdcf5 : 0xe6f7ff, 0.6, 7); if (t > 0.35 && !down) { down = true; c.char.setFace('shock'); c.fall(dir * 3.4, 0.8, 3); } if (!G.sound.limit('spray', 700)) G.sound.play('splash', { v: 0.5 }); return t > 3; }); return 1.1;
    },
    dollar(r, a) { a.o.char.pose.arms = 'offer'; const m = prop('bill'); a.o.char.hold(m, 'R'); this.G.sound.play('coin'); this.clipOn(5); r.fx.push(this.later(1.7, () => { a.o.char.hold(null, 'R'); r.c.char.hold(prop('bill'), 'R'); a.o.char.pose.arms = 'phone'; r.c.char.pose.arms = 'offer'; r.c.char.setFace('shock'); })); return 0.3; },
    boo(r, a) { const G = this.G, o = a.o, c = r.c; o.char.pose.arms = 'flail'; o.char.setFace('laugh'); o.char.squash = -0.8; G.sound.play('zing'); this.clipOn(5); c.char.setFace('shock'); r.fx.push(this.later(0.35, () => { c.fall(-3.2, 0.6, 2.8); G.sound.play('thud'); G.shake = Math.max(G.shake || 0, 0.3); })); r.fx.push(this.later(2.6, () => { o.char.pose.arms = 'offer'; o.char.setFace('calm'); })); return 0.2; },
    onions(r, a) { const G = this.G, c = r.c; a.o.char.setFace('calm'); c.char.pose.arms = 'facepalm'; c.char.setFace('sad'); this.clipOn(5.4); let t = 0; r.fx.push((dt) => { t += dt; if (Math.random() < dt * 26) { const s = Math.random() < 0.5 ? -1 : 1, y = c.yaw; G.fx.puff(c.pos.x + Math.sin(y) * 0.2 + Math.cos(y) * 0.1 * s, c.pos.y + 1.56, c.pos.z + Math.cos(y) * 0.2 - Math.sin(y) * 0.1 * s, Math.cos(y) * s * 1.4 + Math.sin(y) * 0.6, 1.5, -Math.sin(y) * s * 1.4 + Math.cos(y) * 0.6, 0.05, 0.6, 0x8fd6f5, 0.2, 9); } c.char.setFace('sad'); return t > 6; }); return 0.4; },
    bun(r) { const c = r.c; c.char.hold(prop('bun'), 'R'); c.char.pose.arms = 'cup'; c.char.setFace('sad'); this.G.sound.play('grab'); return 0.5; },
    /** it picks the tallest thing on the street that is not moving */
    pigeon(r, a) {
      const G = this.G, c = r.c, m = (a.bird = prop('pigeon')), from = new V3(c.pos.x + 9, 7.5, c.pos.z - 5); G.scene.add(m); r.junk.push(m); let t = 0; a.top = (y = 0) => _w.set(c.pos.x, c.pos.y + (c.state === 'down' ? 0.5 : 1.83) + y, c.pos.z);
      r.fx.push((dt) => { t += dt; if (a.gone) { m.position.x += dt * 5; m.position.y += dt * 3.4; m.rotation.set(-0.3, HALF, Math.sin(t * 30) * 0.4); return m.position.y > 14; } const k = clamp(t / 1.6, 0, 1), q = a.top(a.egg ? 0.13 : 0); m.position.lerpVectors(from, q, k * k * (3 - 2 * k)); m.rotation.set(0, c.yaw + (k < 1 ? 0 : Math.sin(t * 1.3) * 0.7), k < 1 ? Math.sin(t * 32) * 0.4 : 0); if (k >= 1) m.position.y += Math.abs(Math.sin(t * 6)) * 0.015; if (k < 1 && !G.sound.limit('flap', 160)) G.sound.play('swing', { v: 0.25 }); return false; }); r.fx.push(this.later(1.55, () => { c.char.squash = 0.5; c.char.setFace('smug'); })); return 1.8;
    },
    egg(r, a) { const G = this.G, c = r.c, e = prop('egg'); G.scene.add(e); r.junk.push(e); a.egg = e; G.sound.play('ding'); this.clipOn(5); c.char.setFace('shock'); let t = 0; r.fx.push((dt) => { t += dt; if (e.parent) { const q = a.top(0); e.position.copy(q); e.rotation.z = Math.sin(t * 5) * 0.12; } if (t > 3.2 && e.parent) { e.removeFromParent(); const s = (a.splat = prop('splat')); G.scene.add(s); r.junk.push(s); G.sound.play('splat'); a.egg = null; } if (a.splat && a.splat.parent) { a.splat.position.copy(a.top(0.03)); a.splat.rotation.y = c.yaw; } return !!a.wiped; }); return 0.4; },
    flyoff(r, a) { a.gone = true; this.G.sound.play('swing'); r.fx.push(this.later(2.2, () => { a.wiped = true; if (a.splat) a.splat.removeFromParent(); r.c.char.setFace('mean'); })); return 1.6; },
    /** a small wind. It was waiting for this */
    tip(r, a) { const G = this.G, c = r.c, m = a.props.cutout; G.sound.play('whoosh'); this.clipOn(4.8); let t = 0, hit = false; for (let i = 0; i < 10; i++) G.fx.puff(m.position.x + 2 + Math.random(), m.position.y + 0.4 + Math.random() * 1.4, m.position.z + (Math.random() - 0.5), -5, 0.1, 0, 0.1, 0.8, 0xffffff, 0.4, 0); r.fx.push((dt) => { t += dt; const k = clamp((t - 0.3) / 0.45, 0, 1); m.rotation.set(0, -HALF, 0); m.rotation.order = 'YXZ'; m.rotation.x = k * k * 1.42; if (k > 0.75 && !hit) { hit = true; G.sound.play('slap'); c.char.setFace('shock'); c.fall(-2.4, 0.4, 2.8); } return k >= 1; }); return 0.9; },
    /** she has been on the list since 1974 */
    doreen(r, a) { const G = this.G, x = a.x, z = a.z, d = this.actor('doreen', 'stdoreen', x - 6.4, z - 1.2, HALF); a.o.char.pose.arms = 'salute'; a.o.char.setFace('happy'); const rope = a.props.ropes; let t = 0; d.go(x - 1.9, z - 1.1, { speed: 1.5, near: 0.3, then: () => d.go(x + 0.85, z - 0.1, { speed: 1.4, near: 0.4, then: () => d.go(x + 8, z - 0.6, { speed: 1.4 }) }) }); this.clipOn(6.2); r.fx.push((dt) => { t += dt; rope.position.y = a.ry + clamp((t - 2) * 2, 0, 1) * -0.94; if (t > 7) { rope.position.y = a.ry; a.o.char.pose.arms = 'cross'; return true; } return false; }); return 1.4; },
    /** out of a bin, over his face, and gone */
    steal(r, a) {
      const G = this.G, c = r.c, m = (r.coon = prop('raccoon')), wig = (r.wig = prop('wig')), from = new V3(c.pos.x + 1.2, 0.1, c.pos.z - 4.6), top = new V3(c.pos.x, c.pos.y + 1.75, c.pos.z), to = new V3(c.pos.x + 1.6, c.pos.y, c.pos.z + 2.2); G.scene.add(m); r.junk.push(m, wig); m.position.copy(from); let t = 0, got = false; G.sound.play('whoosh'); this.clipOn(5.4);
      r.fx.push((dt) => { t += dt; if (t < 0.55) { const k = t / 0.55; m.position.lerpVectors(from, top, k); m.position.y += Math.sin(k * PI) * 0.9; } else { if (!got) { got = true; c.char.dress(ST.CAST.chiselbald); c.char.setFace('shock'); c.char.pose.arms = 'hands'; m.add(wig); wig.position.set(0, 0.55, 0.36); G.sound.play('snap'); G.fx.burst(top.x, top.y, top.z, 14, { size: 0.08, speed: 2, color: HAIR, up: 1.6 }); } const k = clamp((t - 0.75) / 0.6, 0, 1); m.position.lerpVectors(top, to, k); m.position.y += Math.sin(k * PI) * 0.6; } m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); m.rotation.x = t < 1.3 ? -0.3 : 0; return t > 1.4; }); return 1.5;
    },
    /** you film it, he runs after it. It stops when you are slow. It likes the camera */
    chase(r, a) {
      const G = this.G, R = this.R, P = G.player.pos, m = r.coon, c = r.c, L = R.run; let i = 0, rest = 0, t = 0, fell = 0, done = 0; r.main = m; r.mainH = 0.5; r.hold = true; const posed = new Set();
      r.fx.push((dt) => {
        t += dt; if (i < L.length) { const q = L[i], dx = q[0] - m.position.x, dz = q[1] - m.position.z, d = Math.hypot(dx, dz), far = Math.hypot(P.x - m.position.x, P.z - m.position.z); if (d < 0.35) { i++; if ((i === 3 || i === 6) && !posed.has(i)) { posed.add(i); rest = 1.5; } } else if (rest > 0 || far > 9.5) { rest -= dt; const to = Math.atan2(P.x - m.position.x, P.z - m.position.z); m.rotation.y = ST.dampAngle(m.rotation.y, to, 9, dt); m.rotation.x = -0.35; m.position.y = damp(m.position.y, G.world.ground(m.position.x, m.position.z, 0) + 0.06 + Math.abs(Math.sin(t * 7)) * 0.05, 14, dt); } else { const v = Math.min(4.5, 2 + t) * dt; m.position.x += (dx / d) * Math.min(v, d); m.position.z += (dz / d) * Math.min(v, d); m.rotation.y = ST.dampAngle(m.rotation.y, Math.atan2(dx, dz), 12, dt); m.rotation.x = Math.sin(t * 17) * 0.14; m.position.y = G.world.ground(m.position.x, m.position.z, 0) + Math.abs(Math.sin(t * 17)) * 0.12; if (!G.sound.limit('paws', 170)) G.sound.play('step', { v: 0.35 }); } }
        else { done += dt; const v = r.tram, X = v.pos.x - v.hl + 0.75, Y = v.pos.y + v.spec.size[2] + 0.02, k = clamp(done / 0.8, 0, 1), q = L[L.length - 1]; m.position.set(q[0] + (X - q[0]) * k, Y * k + Math.sin(k * PI) * 1.4, q[1] + (v.pos.z + 0.5 - q[1]) * k); m.rotation.set(0, -HALF, 0); if (done > 1.5) { r.main = null; r.hold = false; r.fx.push(() => { if (r.wig && r.wig.parent === m) { m.rotation.z = Math.sin(G.time * 2) * 0.08; } return false; }); return true; } }
        // him, further back, holding his head
        const g = hop(c.pos, m.position); if (c.state !== 'down' && c.state !== 'rise') { if (g > 2.6 && i < L.length) { c.char.pose.arms = 'flail'; c.char.setFace('yell'); c.go(m.position.x, m.position.z, { speed: 3.9, near: 2.2 }); if (t > 6.5 && !fell) { fell = 1; c.fall(2.6, 0, 1.6); G.sound.play('thud'); this.clipOn(3.6); } } else if (c.state === 'go' && g < 2.4) c.state = 'idle'; if (c.state === 'idle') c.face(m.position.x, m.position.z); } return false;
      }); return 0.1;
    },
    /** he only took his cap off */
    glow(r, a) { const G = this.G, o = a.o; o.char.dress(ST.CAST.stgary2); o.char.setFace('calm'); o.char.pose.arms = 'hipsy'; G.sound.play('star5'); const h = (a.halo = halo()); G.scene.add(h); r.junk.push(h); let t = 0; this.clipOn(5.4); r.fx.push((dt) => { t += dt; const k = clamp(t / 0.8, 0, 1) * (a.dim ? 0 : 1); h.material.opacity = damp(h.material.opacity, 0.85 * k, 4, dt); h.scale.setScalar(2.2 + k * 2.6 + Math.sin(t * 2) * 0.1); h.position.set(o.pos.x, o.pos.y + 1.45, o.pos.z); _w.copy(G.cam.position).sub(h.position).normalize(); h.position.addScaledVector(_w, -0.55); h.quaternion.copy(G.cam.quaternion); h.rotateZ(t * 0.25); if (k > 0.5 && Math.random() < dt * 9) G.fx.puff(o.pos.x + (Math.random() - 0.5) * 1.5, o.pos.y + 0.5 + Math.random() * 1.6, o.pos.z + (Math.random() - 0.5) * 0.8, 0, 0.6, 0, 0.05, 0.9, 0xffe07a, 0, -0.4); return r.over; }); r.fx.push(this.later(0.7, () => { for (let i = 0; i < 3; i++) G.sound.play('clap', { v: 0.7 }); this.wow(); })); return 1.5; },
    yawn(r, a) { a.o.char.setFace('yell'); a.o.char.pose.arms = 'up'; this.G.sound.play('hiss', { v: 0.15 }); r.fx.push(this.later(1.8, () => { a.o.char.setFace('calm'); a.o.char.pose.arms = 'hipsy'; })); return 0.9; },
    stuck(r) { const c = r.c; this.clipOn(5.4); this.G.sound.play('snap'); r.stuck = true; c.char.setFace('shock'); c.char.pose.arms = 'hands'; r.fx.push((dt) => { if (!r.stuck) return true; c.char.setFace('shock'); return false; }); return 0.5; },
    shut(r, a) { const G = this.G, c = r.c, o = a.o; o.go(c.pos.x + 0.75, c.pos.z, { speed: 1.3, near: 0.3, then: () => { o.face(c.pos.x, c.pos.z); o.char.pose.arms = 'reach'; r.fx.push(this.later(0.7, () => { r.stuck = false; G.sound.play('click'); G.sound.play('ding'); c.char.setFace('stone'); c.char.pose.arms = 'swing'; c.char.squash = 0.6; o.char.pose.arms = 'swing'; })); } }); return 2.4; },
    hair(r, a) { const G = this.G, c = r.c; a.dim = true; if (r.wig) r.wig.removeFromParent(); G.sound.play('grab'); G.fx.burst(c.pos.x, c.pos.y + 1.8, c.pos.z, 12, { size: 0.07, speed: 1.6, color: 0xffe07a, up: 1.4 }); c.char.dress(ST.CAST.chiselhive); c.char.setFace('sad'); a.o.char.pose.arms = 'talk'; return 0.5; },
    bell(r) { const G = this.G; if (r.tram) G.sound.horn(r.tram); r.c.char.pose.arms = 'wave'; return 0.7; },
  };
  let haloT = null; const halo = () => { if (!haloT) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); const gr = x.createRadialGradient(0, 0, 4, 0, 0, 126); gr.addColorStop(0, 'rgba(255,240,180,.95)'); gr.addColorStop(0.5, 'rgba(255,214,100,.45)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = gr; for (let i = 0; i < 16; i++) { x.rotate(PI / 8); x.beginPath(); x.moveTo(-7, 0); x.lineTo(-20 + (i % 2) * 8, -126); x.lineTo(20 - (i % 2) * 8, -126); x.lineTo(7, 0); x.fill(); } haloT = new T.CanvasTexture(c); } return new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: haloT, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); };

  // ================================================================== the act, before he gets there
  const SCENE = {
    hydrant(a) { a.put('hydrant', 0.9, 0); }, phone() {}, statue(a) { a.put('plinth', 0.95, 0); if (a.o) a.o.floor = a.o.pos.y = a.y + 0.42; }, hotdog(a) { a.put('cart', 1.55, -0.1, -HALF + 0.5); if (a.o) { a.o.pos.x = a.x + 2.45; a.o.pos.z = a.z - 0.6; a.o.yaw = a.o.head = -HALF + 0.35; } },
    pigeon() {}, cutout(a) { a.put('cutout', 1, 0, -HALF); if (a.o) { a.o.pos.x = a.x + 0.4; a.o.pos.z = a.z - 1.9; a.o.yaw = a.o.head = 0.3; } }, bouncer(a) { a.put('ropes', 0.75, -0.2); if (a.o) { a.o.pos.x = a.x + 1.75; a.o.pos.z = a.z - 0.1; } }, raccoon() {}, gary() {},
  };

  // ================================================================== the stream
  ST.Stream = class {
    constructor(G) { this.G = G; this.R = G.data.stream; this.run = null; this.cast = []; this.front = []; this.t = 0; this.in = false; this.e = null; this.aim = new V3(); }
    get S() { return this.G.save; }
    get rec() { const S = this.S; return (S.stream = S.stream || { n: 0, best: 0, clips: 0, last: [] }); }
    get open() { return this.S.missions.includes(this.R.since); }
    get night() { const h = this.G.world.hour, [a, b] = this.R.hours; return h >= a || h < b - 24; }
    get door_() { const q = this.G.map.places.cheekbone; return q && q.door; }
    later(sec, f) { return (dt) => { if ((sec -= dt) > 0) return false; f(); return true; }; }
    clear() { if (this.run) this.end(); this.off(); this.in = false; }
    off() { for (const id of this.front) this.G.people.dismiss(id); this.front = []; }
    actor(id, look, x, z, yaw, arms) { const a = this.G.people.actor('st_' + id, look, x, z, yaw, {}); this.cast.push('st_' + id); a.ghost = true; a.char.pose.arms = arms || 'swing'; a.char.mat.emissive && a.char.mat.emissive.setHex(this.in ? 0 : 0x1d1a17); return a; }

    // ---------------------------------------------------------------- go live
    begin(s, now) {
      const G = this.G, P = G.player, R = this.R; if (this.run) this.end(); this.off(); if (P.car) P.leave(true); const list = s.acts || this.draw(s.pick), r = (this.run = { s, t: 0, acts: [], i: -1, mode: 'intro', q: [], wait: 0.7, V: s.acts ? 11 : 60 + Math.min(240, this.rec.best * 0.01), peak: 0, out: 0, fx: [], junk: [], clips: 0, chances: 0, chat: [], chatT: 1, heartT: 0, said: [], walkT: 2.5, over: false, dead: false, job: !s.acts, hard: { easy: 14, normal: 10, hard: 7.5 }[G.save.difficulty] || 10, tries: now && now.soft }); r.peak = r.V;
      G.fight.equip('fists', true); P.stance = 0; P.char.hold(null, 'R'); G.fight.shown = undefined; this.quiet(true); const [x, z] = s.start, y = G.world.ground(x, z, 0); r.c = this.actor('chisel', 'chisel', x, z, 0, 'jaw'); r.d = this.actor('dustin', 'dustin', x + 1.9, z - 0.9, -0.5, 'hold'); r.d.char.hold(lamp(), 'R'); r.lift = 0.02; r.y = y;
      list.forEach((id, i) => { const A = R.acts[id], [ax, az] = id === 'gary' ? [R.tram[0] - 11.4, 400.6] : R.slots[i], ay = G.world.ground(ax, az, 0), a = { id, A, x: ax, z: az, y: ay, props: {} }; if (A.look) a.o = this.actor('o' + i, A.look, ax + 0.95, az, -HALF, A.arms); a.put = (k, dx, dz, ry = 0) => { const m = prop(k); m.position.set(ax + dx, ay, az + dz); m.rotation.y = ry; G.scene.add(m); r.junk.push(m); a.props[k] = m; }; SCENE[id](a); if (a.o) a.o.char.root.position.copy(a.o.pos); a.ry = ay; r.acts.push(a); });
      if (list.includes('gary')) { const v = (r.tram = G.fleet.spawn('streetcar', { x: R.tram[0], z: R.tram[1], yaw: -HALF })); v.keep = v.hold = true; v.roads = G.roads; v.lightsOn = true; }
      G.rig.yaw = Math.atan2(x - P.pos.x, z - P.pos.z); G.rig.pitch = 0.02; G.rig.free = 0; G.rig.own = (p, l, dt) => this.lens(p, l, dt); G.rig.cut = true; this.overlay(true); document.body.classList.add('filming'); this.script(pick(s.acts ? [R.intro[0]] : R.intro)); this.hint(R.ui.start, 6); this.edge(true); return r;
    }
    /** three that you did not film last time */
    draw(n) { const L = this.R.pool.filter((k) => !(this.rec.last || []).includes(k)).sort(() => Math.random() - 0.5).slice(0, n); this.rec.last = L; return L; }
    /** the street belongs to him, he says. The cars go somewhere else */
    quiet() { const G = this.G; G.traffic.off = true; for (const v of G.traffic.cars.slice()) if (v !== G.player.car && hop(v.pos, G.player.pos) < 260) G.traffic.drop(v); let n = 0; for (const v of G.fleet.list) if (!v.ai && !v.mission && v.pos.x > 570 && v.pos.x < 703 && v.pos.z > 394.4 && v.pos.z < 405.6) { v.place(574 + (n++ % 9) * 13, 403.9, HALF); } }
    edge(on) { const G = this.G; if (on) { this.edges = G.map.edges ? G.map.edges.filter((e) => e.name === 'King Street' && !e.shut) : []; for (const e of this.edges) e.shut = true; } else { for (const e of this.edges || []) e.shut = false; this.edges = []; } }
    end() {
      const G = this.G, r = this.run; if (!r) return; r.over = true; this.run = null; for (const m of r.junk) m.removeFromParent(); for (const id of this.cast) G.people.dismiss(id); this.cast = []; if (r.tram && !r.tram.gone) G.fleet.remove(r.tram); G.traffic.off = false; this.edge(false); if (G.rig.own) { G.rig.own = null; G.rig.cut = true; } G.player.root.visible = true; if (G.player.stance) G.player.rise(); this.overlay(false); document.body.classList.remove('filming'); G.rig.pitch = 0.16; G.fight.shown = undefined;
    }

    // ---------------------------------------------------------------- the phone
    lens(p, l, dt) {
      const G = this.G, P = G.player, rig = G.rig, r = this.run, tall = G.cam.aspect < 0.8, v = Math.hypot(P.vel.x, P.vel.z), t = G.time; r.eye = damp(r.eye || 1.52, P.stance === 2 ? 0.5 : P.stance ? 0.84 : 1.52, 9, dt); p.set(P.pos.x, P.pos.y + r.eye + Math.abs(Math.sin(t * 6.4)) * 0.035 * Math.min(1, v / 3) * G.calm, P.pos.z);
      // steady hands: when you are not moving the picture yourself, it finds him
      const q = this.focus(_v), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (rig.free <= 0 && d > 0.4) { const k = (r.main ? 3.4 : 2.7) * (r.tries ? 1.4 : 1); rig.yaw = wrap(rig.yaw + wrap(Math.atan2(dx, dz) - rig.yaw) * (1 - Math.exp(-k * dt))); rig.pitch = damp(rig.pitch, clamp(Math.atan2(p.y - q.y, d), -0.7, 0.8), k, dt); }
      const sy = rig.yaw + Math.sin(t * 0.9) * 0.008 * G.calm, sp = rig.pitch + Math.sin(t * 1.3) * 0.006 * G.calm, c = Math.cos(sp); l.set(p.x + Math.sin(sy) * c * 5, p.y - Math.sin(sp) * 5, p.z + Math.cos(sy) * c * 5); return tall ? 86 : 60;
    }
    /** what the picture is about: him, or him and the one he is losing to */
    focus(o) { const r = this.run, c = r.c, a = r.acts[r.i]; if (r.main) return o.set(r.main.position.x, r.main.position.y + r.mainH, r.main.position.z); o.set(c.pos.x, c.pos.y + (c.state === 'down' ? 0.7 : 1.45), c.pos.z); if (r.mode === 'act' && a) { const b = this.rival(a); if (b) { /* both of them, but never at the price of him */ const e = this.G.cam, mx = (b.x - o.x) / 2, mz = (b.z - o.z) / 2, k = Math.min(1, (Math.hypot(o.x - e.position.x, o.z - e.position.z) * Math.tan((e.fov * PI) / 360) * e.aspect * (e.aspect < 0.8 ? 0.72 : 0.6)) / (Math.hypot(mx, mz) || 1)); o.x += mx * k; o.z += mz * k; o.y = Math.min(o.y, 1.3 + c.pos.y); } } return o; }
    rival(a) { if (a.o) return a.o.pos; const k = Object.keys(a.props)[0]; return k ? a.props[k].position : null; }
    seen(x, y, z, near = 0.6, far = 9) { const G = this.G, c = G.cam, tall = c.aspect < 0.8; _w.set(x, y, z); const d = _w.distanceTo(c.position); if (d < near || d > far) return 0; _w.project(c); if (_w.z > 1 || Math.abs(_w.x) > (tall ? 0.98 : 0.86) || Math.abs(_w.y) > 0.92) return 0; return d; }
    look() {
      const G = this.G, r = this.run, c = r.c; if (r.main) { const m = r.main.position, d = this.seen(m.x, m.y + 0.4, m.z, 0.6, 14); return d ? (G.fight.open(G.cam.position, _v.set(m.x, m.y + 0.5, m.z)) ? 2 : 0) : 0; } const y = c.pos.y + (c.state === 'down' ? 0.5 : 1.45), d = this.seen(c.pos.x, y, c.pos.z, 0.6, 11); r.d_ = Math.hypot(c.pos.x - G.player.pos.x, c.pos.z - G.player.pos.z); if (!d || !G.fight.open(G.cam.position, _v.set(c.pos.x, y, c.pos.z))) return 0; if (d < 1.15 || d > 7.6) return 1; const a = r.acts[r.i], b = r.mode === 'act' && a && this.rival(a); return b && this.seen(b.x, b.y + 0.9, b.z, 0.6, 11) ? 3 : 2;
    }

    // ---------------------------------------------------------------- every frame
    tick(dt) {
      const G = this.G, r = this.run, R = this.R, P = G.player, U = R.ui; if (!r || r.over) return; if (G.busy || G.paused) return; r.t += dt; P.root.visible = false; for (const f of r.fx.slice()) if (f(dt)) { const i = r.fx.indexOf(f); if (i >= 0) r.fx.splice(i, 1); if (this.run !== r) return; }
      const q = (r.q_ = this.look()); r.good = q >= 2 ? (r.good || 0) + dt : 0; const soft = r.t < 10; r.out = q ? Math.max(0, r.out - dt * 2.2) : r.out + dt * (soft ? 0.5 : 1); r.V = q >= 2 ? this.more(r.V, (q > 2 ? 0.034 : 0.021) * dt, (q > 2 ? 9 : 5) * dt) : q === 1 ? r.V : Math.max(soft ? 2 : 0, r.V - (r.V * 0.075 + 3) * dt); r.peak = Math.max(r.peak, r.V); if (r.out > r.hard || r.V < 1) { r.dead = r.over = true; return; }
      if (r.d_ < 1.15 && !G.sound.limit('st_near', 8000)) { this.say('c', pick(R.near), 1.8); this.crowd(R.chat.near, 2); } if (r.d_ > 8 && !r.main && !G.sound.limit('st_far', 9000)) this.crowd(R.chat.far, 2);
      this.direct(dt); this.demand(dt, q); if (r.clipT > 0 && (r.clipT -= dt) <= 0) { r.clipT = 0; this.crowd(R.chat.miss, 2, true); this.hint(U.late, 2.4); } this.paint(dt, q);
      // they look at each other, but they know where the phone is
      { const a = r.acts[r.i], b = r.mode === 'act' && !r.main && a && this.rival(a), turn = (p, to) => { if (p.state !== 'idle') return; const x = to.x - p.pos.x, z = to.z - p.pos.z, n = Math.hypot(x, z) || 1, u = P.pos.x - p.pos.x, v = P.pos.z - p.pos.z, m = Math.hypot(u, v) || 1; p.head = Math.atan2(x / n + (u / m) * 0.75, z / n + (v / m) * 0.75); }; if (b) { turn(r.c, b); if (a.o && a.id !== 'cutout' && a.id !== 'statue') turn(a.o, r.c.pos); } else if (r.mode !== 'walk' && !r.main) r.c.face(P.pos.x, P.pos.z); }
      this.crew(r);
    }
    /** the intern, one step behind, with the light */
    crew(r) {
      const G = this.G, c = r.c, d = r.d; if (d.state !== 'down' && d.state !== 'rise') { const s = r.main ? 3 : 1.9, tx = c.pos.x + (r.mode === 'act' ? -1.5 : -Math.sin(c.yaw) * s + 0.2), tz = c.pos.z - 1.1; if (Math.hypot(tx - d.pos.x, tz - d.pos.z) > 0.7) { if (d.state !== 'go' || !G.sound.limit('st_dust', 400)) d.go(tx, tz, { speed: Math.max(1.8, Math.min(4, Math.hypot(tx - d.pos.x, tz - d.pos.z) * 1.5)), near: 0.35 }); } else if (d.state === 'idle') d.face(c.pos.x + Math.sin(c.yaw) * 0.6, c.pos.z + Math.cos(c.yaw) * 0.6); d.char.pose.arms = 'hold'; }
    }
    /** what happens next */
    direct(dt) {
      const G = this.G, r = this.run, R = this.R, c = r.c, P = G.player.pos, a = r.acts[r.i], up = c.state !== 'down' && c.state !== 'rise', far = hop(c.pos, P); r.wait -= dt;
      if (r.mode === 'walk') {
        const a1 = r.acts[r.i], tx = a1.x - 0.85, tz = a1.id === 'gary' ? a1.z : a1.z; if (!up) return; if (far > 8.5) { if (c.state === 'go') c.state = 'idle'; c.face(P.x, P.z); c.char.pose.arms = 'wave'; if (!G.sound.limit('st_wait', 5200)) this.say('c', pick(R.far)); return; } if (r.speaking > r.t && r.stop) { return; } r.stop = false;
        if (Math.hypot(tx - c.pos.x, tz - c.pos.z) < 0.4) { c.state = 'idle'; r.mode = 'act'; r.wait = 0.4; c.head = a1.o || Object.keys(a1.props).length ? HALF : 0; r.q = a1.A.beats.slice(); r.walkT = 1.6; const b = this.rival(a1); if (b) c.face(b.x, b.z); return; } if (c.state !== 'go') { c.char.pose.arms = 'wide'; c.char.setFace('stone'); c.go(tx, tz, { speed: r.job ? 2.1 : 1.95, near: 0.3 }); }
        if ((r.walkT -= dt) <= 0 && r.i > 0 || (r.i === 0 && r.walkT < -1.5 && r.t > 14 && !r.first)) { r.first = 1; r.walkT = 6.2; const L = R.walk.filter((w) => !r.said.includes(w)), w = pick(L.length ? L : R.walk); r.said.push(w); this.say('c', w[1]); if (w[0] === 'slip') { const go = this.later(2.6, () => { G.sound.play('zing', { v: 0.5 }); c.char.setFace('shock'); c.fall(Math.sin(c.yaw) * 3, Math.cos(c.yaw) * 3, 2.1); G.sound.play('thud'); this.clipOn(3.8); }); r.fx.push(go); } if (w[0] === 'pole') r.fx.push(this.later(2.2, () => { const d = r.d; G.sound.play('ping'); G.sound.play('thud', { v: 0.6 }); d.fall(-1.2, -0.6, 2.4); this.clipOn(3.6); })); } return;
      }
      if (r.hold || r.wait > 0) return; if (r.mode === 'act' && far > 13) { if (!G.sound.limit('st_wait', 5200)) this.say('c', pick(R.far)); return; } const b = r.q.shift();
      if (!b) { if (r.mode === 'end') { r.over = true; r.won = true; return; } r.i++; if (r.i >= r.acts.length) { r.mode = 'end'; this.script(pick(r.job ? R.outro : [R.outro[0]])); c.char.pose.arms = 'cross'; return; } r.mode = 'walk'; r.walkT = 1.4; c.char.hold(null, 'R'); c.char.setFace('stone'); return; }
      r.wait = this.beat(b, a, r) || 0;
    }
    beat(b, a, r) {
      const [k, ...L] = b, c = r.c; if (k === 'c' || k === 'o' || k === 'd') return this.say(k, L[0]); if (k === 'x') return this.say(L[0], L[2], 0, L[1]); if (k === 'wait') return L[0]; if (k === 'chat') { this.crowd(L, L.length, true); return 0.15; } if (k === 'pose') { if (c.state !== 'down') { c.char.pose.arms = L[0]; } if (L[1]) c.char.setFace(L[1]); return 0.35; } if (k === 'poll') { this.poll(L); return 1.6; } if (k === 'ask') { this.want(L[0]); return 0.2; } if (k === 'do') return DO[L[0]].call(this, r, a); if (k === 'clip') { this.clipOn(L[0]); return 0; } return 0;
    }
    script(L) { this.run.q = L.slice(); }
    /** no voices, only captions. The stream makes them by itself, and it is not a fan either */
    say(k, text, extra, name) {
      const r = this.run, a = r.acts[r.i], p = k === 'c' ? r.c : k === 'd' ? r.d : k === 'o' ? a && a.o : this.G.people.actors['st_' + k.replace(/^st/, '')], sec = 1.05 + text.length * 0.047 + (extra || 0), who = name || (k === 'c' ? 'Chisel' : k === 'd' ? 'Dustin' : a && a.o ? (ST.voices[a.A.look] || {}).name || '' : ''); text = put(text, { n: num(r.peak) }); this.e.cap.innerHTML = `<b class="${k === 'c' ? 'c' : k === 'd' ? 'd' : 'o'}">${esc(who)}</b> ${esc(text)}`; this.e.cap.hidden = false; r.capT = sec + 0.5; if (p && !r.stuck) p.char.speak(sec - 0.3, null); r.speaking = r.t + sec; return sec;
    }

    // ---------------------------------------------------------------- he has notes
    want(k) { const r = this.run, U = this.R.ui, P = r.c.pos, me = this.G.player.pos; if (k === 'low' && this.G.player.stance) return; r.ask = { k, t: 9, ok: 0, side: Math.sign(me.z - P.z) || 1 }; const key = this.G.touch ? U.duckpad : this.G.controls.name('duck'); this.e.ask.textContent = put(U.ask[k], { k: key }); this.e.ask.hidden = false; this.G.sound.play('beep'); }
    demand(dt, q) {
      const r = this.run, A = r.ask, G = this.G, R = this.R; if (!A) return; A.t -= dt; const P = G.player, c = r.c.pos, d = hop(P.pos, c), ok = q >= 2 && (A.k === 'low' ? P.stance >= 1 : A.k === 'close' ? d < 2.5 : A.k === 'back' ? d > 4.3 : (Math.sign(P.pos.z - c.z) || 1) !== A.side && Math.abs(P.pos.z - c.z) > 0.7); A.ok = ok ? A.ok + dt : Math.max(0, A.ok - dt); this.e.ask.classList.toggle('ok', ok);
      if (A.ok > 0.9) { r.V = this.more(r.V, 0.16, 25); r.asks = (r.asks || 0) + 1; r.q.unshift(['c', pick(R.praise)]); this.crowd(A.k === 'low' ? R.chat.low : R.chat.clip, 1, true); this.G.sound.play('ding'); this.hearts(5); } else if (A.t <= 0) { r.V *= 0.92; r.q.unshift(['c', pick(R.whine)]); } else return; r.ask = null; this.e.ask.hidden = true; if (A.k === 'low') r.fx.push(this.later(1.6, () => P.stance && P.rise()));
    }
    // ---------------------------------------------------------------- the button
    clipOn(sec) { const r = this.run; r.clipT = sec; r.chances++; }
    act() { const r = this.run; return r && r.clipT > 0 && !r.over ? { label: this.R.ui.clip, run: () => this.clip() } : null; }
    clip() {
      const G = this.G, r = this.run, R = this.R; if (!r || !(r.clipT > 0)) return; r.clipT = 0; if (!r.q_) { r.V = r.V * 1.03; G.sound.play('no'); this.hint(R.ui.wrong, 3); this.crowd(R.chat.off, 2, true); return; } r.clips++; r.V = this.more(r.V, r.job ? 0.42 : 0.5, 90); G.snap && G.snap(true); this.flash(); this.crowd(R.chat.clip, 3, true); this.hearts(12); this.hint(R.ui.clipped, 1.6); G.sound.play('clap'); this.rec.clips++;
    }
    phone() { if (!this.G.sound.limit('st_phone', 1500)) { this.G.sound.play('no'); this.hint(this.R.ui.phone, 2.6); } }
    wow() { const G = this.G, L = G.people.list.filter((p) => !p.actor && hop(p.pos, G.player.pos) < 14).slice(0, 3); for (const p of L) { p.char.pose.arms = 'cheer'; p.char.setFace('happy'); } }

    // ---------------------------------------------------------------- the screen
    overlay(on) {
      if (!this.e) { const d = document.createElement('div'); d.id = 'live'; d.hidden = true; const U = this.R.ui; d.innerHTML = `<div class="bez"></div><div class="top"><b class="dot">${esc(U.live)}</b><span class="n"><b></b> ${esc(U.watch)}</span><span class="at">${esc(U.handle)}</span><span class="bat">${esc(U.battery)}</span></div><div class="ask" hidden></div><div class="fr"><i></i><i></i><i></i><i></i></div><div class="arr" hidden><i></i><span>${esc(U.aim)}</span></div><div class="poll" hidden></div><div class="chat"></div><div class="hearts"></div><div class="hint" hidden></div><div class="cap" hidden></div><div class="fl"></div>`; document.body.append(d); const q = (s) => d.querySelector(s); this.e = { d, n: q('.n b'), ask: q('.ask'), fr: q('.fr'), arr: q('.arr'), poll: q('.poll'), chat: q('.chat'), hearts: q('.hearts'), hint: q('.hint'), cap: q('.cap'), fl: q('.fl'), dot: q('.dot') }; }
      const e = this.e; e.d.hidden = !on; e.d.querySelector('.at').textContent = this.R.ui.handle; e.chat.textContent = ''; e.hearts.textContent = ''; for (const k of ['ask', 'arr', 'poll', 'hint', 'cap']) e[k].hidden = true;
    }
    hint(t, sec) { this.e.hint.textContent = t; this.e.hint.hidden = false; if (this.run) this.run.hintT = sec; }
    flash() { const f = this.e.fl; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    crowd(L, n = 1, first) { const r = this.run, K = L.slice().sort(() => (L.length > n ? Math.random() - 0.5 : 0)).slice(0, n); if (first) r.chat.unshift(...K); else r.chat.push(...K); if (r.chat.length > 9) r.chat.length = 9; r.chatT = Math.min(r.chatT, 0.15); }
    line() {
      const r = this.run, R = this.R, C = R.chat; let t = r.chat.shift(), who = ''; if (!t) { r.mom = (r.mom || 4) - 1; if (r.mom <= 0 && Math.random() < 0.3) { r.mom = 8; t = 'mom:' + pick(C.mom); } else t = pick(!r.q_ ? C.off : C.idle); } const m = /^([\w]+):(.*)$/.exec(t); if (m) { who = m[1] === 'mom' ? R.mom : m[1]; t = m[2]; } else who = pick(R.names); if (t === r.lastLine) return; r.lastLine = t; const p = document.createElement('p'), h = (who.length * 47 + who.charCodeAt(0) * 13) % 360; p.innerHTML = `<b style="color:hsl(${who === R.mom ? 340 : h},85%,${who === R.mom ? 78 : 72}%)">${esc(who)}</b> ${esc(t)}`; if (who === R.mom) p.className = 'mom'; this.e.chat.append(p); while (this.e.chat.children.length > 7) this.e.chat.firstChild.remove();
    }
    hearts(n) { for (let i = 0; i < n; i++) { if (this.e.hearts.children.length > 16) return; const s = document.createElement('i'); s.style.left = Math.random() * 84 + '%'; s.style.animationDelay = i * 0.07 + 's'; s.className = 'h' + ((Math.random() * 3) | 0); s.onanimationend = () => s.remove(); this.e.hearts.append(s); } }
    poll(L) { const r = this.run; this.e.poll.innerHTML = L.map(([n, p]) => `<div><span>${esc(n)}</span><b>${p}%</b><i><u style="width:${p}%"></u></i></div>`).join(''); this.e.poll.hidden = false; r.pollT = 5.5; this.G.sound.play('chime', { v: 0.5 }); }
    paint(dt, q) {
      const G = this.G, r = this.run, e = this.e, R = this.R; r.show = r.show === undefined ? r.V : r.show + (r.V - r.show) * (1 - Math.exp(-3 * dt)); const t = num(r.show); if (e.n.textContent !== t) e.n.textContent = t; const st = q >= 3 ? 'hot' : q === 2 ? 'ok' : q === 1 ? 'eh' : 'bad'; if (r.st !== st) { r.st = st; e.fr.className = 'fr ' + st; } if ((r.chatT -= dt) <= 0) { r.chatT = r.chat.length ? 0.34 : clamp(1.7 - Math.log10(10 + r.V) * 0.3, 0.4, 1.4); this.line(); }
      if (q >= 2 && (r.heartT -= dt) <= 0) { r.heartT = q > 2 ? 0.45 : 1.1; this.hearts(1); } for (const [k, f] of [['pollT', e.poll], ['hintT', e.hint], ['capT', e.cap]]) if (r[k] > 0 && (r[k] -= dt) <= 0) f.hidden = true;
      const lost = r.out > 0.7 && !q; if (e.arr.hidden === lost) e.arr.hidden = !lost; if (lost) { const o = this.focus(_v), yaw = G.rig.yaw, to = wrap(Math.atan2(o.x - G.cam.position.x, o.z - G.cam.position.z) - yaw); e.arr.className = 'arr ' + (Math.abs(to) > 2.6 ? 'back' : to > 0 ? 'l' : 'r'); if (r.out > r.hard * 0.45) { e.hint.textContent = R.ui.lost; e.hint.hidden = false; r.hintT = 0.3; if (!G.sound.limit('st_lost', 1200)) G.sound.play('beep', { v: 0.7 }); } if (!G.sound.limit('st_off', 2400)) this.crowd(R.chat.off, 2, true); }
    }

    // ---------------------------------------------------------------- the door, when nobody is filming
    /** the crowd grows by itself, but there are only so many people awake */
    more(V, k, n) { return V + (V * k + n) * Math.max(0, 1 - V / this.R.pay.most); }
    get pay() { const r = this.last, R = this.R.pay; return r ? Math.round(clamp(R.low + r.peak * R.per, R.low, R.high) / 5) * 5 : R.low; }
    passed(run) { const G = this.G, R = this.R, r = this.last, q = this.rec; if (!r) return; q.best = Math.max(q.best, Math.round(r.peak)); q.n++; setTimeout(() => G.playing && G.ui.toast(put(R.ui.peak, { n: num(r.peak) }), 6), 1500); if (run && run.def.id === R.since && !run.replay) R.after.forEach(([w, t], i) => setTimeout(() => G.playing && !G.missions.now && G.phone.text(w, t, i > 1), 6000 + i * 9000)); G.dirty(); }
    door(p) {
      const G = this.G, R = this.R, D = R.door; if (G.player.car || G.missions.now || this.run) return null; const q = this.door_; if (!q) return null; const f = G.people.actors.st_front; if (f && f.state === 'idle' && !f.sore && !f.ko && hop(f.pos, p) < 1.7) return { label: D.label, run: () => this.offer() }; if (hop(q, p) > 2.3) return null; if (!this.open || !this.night) return { label: D.early, run: () => { if (G.sound.limit('st_buzz', 900)) return; G.sound.play('buzz'); this.n = (this.n || 0) + 1; const L = this.open ? D.day : D.nobody; G.ui.toast(L[this.n % L.length], 6); } }; return { label: D.label, run: () => this.offer() };
    }
    offer() {
      const G = this.G, D = this.R.door, P = this.R.pay; if (G.police.stars) { G.sound.play('no'); G.ui.toast(D.wanted, 5); return; } G.setPaused(true); G.sound.play('buzz', { v: 0.5 }); G.ui.choice(D.title, put(this.rec.best ? D.lead : D.first, { a: ST.money(P.low), b: ST.money(P.high), n: num(this.rec.best) }), [[D.go, () => this.work()], [D.room, () => this.enter()], [D.no, () => {}]]);
    }
    work() { const G = this.G; this.off(); if (G.indoors) { this.in = false; for (const id of this.cast) G.people.dismiss(id); this.cast = []; G.rooms.leave(); } G.missions.start(this.R.jobs[0].id); }
    async enter() { const G = this.G; if (G.busy) return; G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { this.off(); G.rooms.enter('mogpad', 'door'); this.in = true; const p = G.rooms.spot('chisel'), d = G.rooms.spot('dustin'); this.actor('chisel', 'chisel', p.x, p.z, p.yaw, 'jaw').act = { look: 'chisel', say: this.R.room.talk }; this.actor('dustin', 'dustin', d.x, d.z, d.yaw, 'phone').act = { look: 'dustin', say: this.R.dustin }; }, 180); G.busy = false; }
    async out() { const G = this.G, q = this.door_; if (G.busy) return; G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { for (const id of this.cast) G.people.dismiss(id); this.cast = []; this.in = false; G.rooms.leave(); G.player.warp(q.x, q.z, 0); G.rig.behind(true); G.settle(); }, 180); G.busy = false; G.store(true); }
    inside(p) {
      const G = this.G, R = this.R.room; if (!this.in || G.missions.now) return null; const e = G.rooms.spot('exit'), o = G.rooms.spot('chisel'), X = o.x - 0.1, Z = o.z + 1; if (hop(e, p) < 1.3) return { label: R.out, run: () => this.out() }; const c = G.people.actors.st_chisel, d = G.people.actors.st_dustin; if (c && hop(c.pos, p) < 1.7) return this.night ? { label: this.R.door.label, run: () => this.offer() } : G.quarters.chat(c); if (d && hop(d.pos, p) < 1.5) return G.quarters.chat(d);
      for (const q of R.look) if (Math.hypot(X + q.at[0] - p.x, Z + q.at[1] - p.z) < q.r) return { label: q.label, run: () => { if (G.sound.limit('st_look', 700)) return; G.sound.play('ui'); q.n = ((q.n === undefined ? -1 : q.n) + 1) % q.say.length; G.ui.toast(q.say[q.n], 6); } }; return null;
    }
    update(dt) {
      const G = this.G; if (this.run) return; if (!G.playing || (this.t -= dt) > 0) return; this.t = 0.6; const q = this.door_, f = G.focus, d = q && !G.indoors ? hop(q, f) : 1e9; if (d < 60 && !this.S.flags.chiselknow) { this.S.flags.chiselknow = 1; G.maps.know(['cheekbone']); } const want = this.open && this.night && d < 80 && !G.missions.now && !G.busy, on = G.people.actors.st_front;
      if (on && !want) this.off(); else if (!on && want) { const a = G.people.actor('st_front', 'dustin', q.x + 1.7, q.z + 0.1, 0.1, {}); a.char.hold(lamp(), 'R'); a.char.pose.arms = 'hold'; a.act = { look: 'dustin', say: this.R.dustin }; this.front = ['st_front']; }
    }
  };

  // ================================================================== the mission engine learns to hold a camera
  M.do_stream = async function (s) {
    const G = this.G, X = s.show ? G.jester : G.jester.night_, run = this.now; if (G.indoors) G.rooms.leave(); const r = X.begin(s, run), end = this.later(() => X.end()); G.setGoal(null); G.ui.goal(); try { await this.until((dt) => { X.tick(dt); return r.over; }); } finally { end(); } X.last = { peak: r.peak, clips: r.clips, chances: r.chances }; if (r.dead) { this.fail(pick(X.R.ui.fail)); throw STOP; } if (run.def.stream) run.cut = 1 - X.pay / run.def.reward; if (this.now) this.now.cut = run.cut; run.filmed = X; if (this.now) this.now.filmed = X;
  };
  const doneS = M.done; M.done = function () { const n = this.now; doneS.call(this); if (n && n.filmed) n.filmed.passed(n); };
  const hitS = ST.Fight.prototype.press; ST.Fight.prototype.press = function () { if (this.G.stream && this.G.stream.run) { this.G.stream.clip(); return; } return hitS.call(this); };
})();

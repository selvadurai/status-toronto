/* Paper for sale. Four diploma mills on Queen Street in Brampton, and the classroom of the Institute of Excellence, where there is no class
   today. The jokes are about schools that sell paper, never about who buys it. Names, prices, questions, diplomas: data/campus.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, SETS, shell, esc } = ST, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), hex = (c) => new T.Color(c).getHex(), IDS = ['millS', 'millU', 'millR', 'millX'];
  const DARK = 0x26232c, CREAM = 0xfff8e6, WOOD = 0x8a5a34, GOLD = 0xd9a83a, STEEL = 0x9aa1a8, put = (s, o) => s.replace(/%(\w)/g, (_, k) => (o[k] === undefined ? '' : o[k]));

  // ================================================================== the four buildings
  const cap = (k, x, y, z, s, c) => k.at(x, y, z, 0.5, (q) => { q.cyl(0, 0, 0, 0.62 * s, 0.7 * s, 0.5 * s, c, { n: 18 }); q.box(0, 0.5 * s, 0, 2.2 * s, 0.12 * s, 2.2 * s, c); q.ball(0, 0.68 * s, 0, 0.12 * s, GOLD, { lo: 1 }); q.bar([0, 0.66 * s, 0], [1.05 * s, 0.66 * s, 1.05 * s], 0.035 * s, GOLD, { ol: 0.5 }); q.bar([1.05 * s, 0.66 * s, 1.05 * s], [1.05 * s, -0.1 * s, 1.05 * s], 0.035 * s, GOLD, { ol: 0.5 }); q.cyl(1.05 * s, -0.42 * s, 1.05 * s, 0.05 * s, 0.13 * s, 0.36 * s, GOLD, { n: 8, ol: 0.6 }); });
  const glass = (k, x, f, w, y, h, trim) => { k.box(x, y, f + 0.04, w, h, 0.18, trim); k.box(x, y + 0.14, f + 0.12, w - 0.3, h - 0.28, 0.1, 0xffe2b0, { glow: 0.7, ol: 0.3 }); };
  const way = (k, x, f, R) => { const t = hex(R.trim); k.box(x, 0, f + 0.05, 2.5, 3.2, 0.24, t); for (const s of [-0.5, 0.5]) k.box(x + s, 0.06, f + 0.16, 0.94, 2.4, 0.1, 0xfff0d8, { glow: 0.6, ol: 0.6 }); for (const s of [-0.1, 0.1]) k.box(x + s, 0.95, f + 0.24, 0.06, 0.6, 0.06, GOLD, { ol: 0.4 }); k.sign(R.door, x, 2.84, f + 0.2, 2.3, 0.56, { bg: R.bg, fg: '#ffffff', border: 0 }); };
  const table = (city, k, x, z, c) => { k.box(x, 0.78, z, 1.7, 0.07, 0.7, CREAM); for (const a of [-1, 1]) k.box(x + a * 0.7, 0, z, 0.06, 0.78, 0.6, STEEL, { ol: 0.5 }); k.box(x, 0.3, z + 0.34, 1.7, 0.5, 0.03, c, { ol: 0.6 }); for (let i = 0; i < 4; i++) k.at(x - 0.5 + i * 0.16, 0.85 + i * 0.035, z, i * 0.3, (q) => q.box(0, 0, 0, 0.42, 0.03, 0.3, i % 2 ? 0xfff1cf : 0xffffff, { ol: 0.4 })); for (let i = 0; i < 3; i++) k.put(Geo.cyl(0.045, 0.045, 0.4, 8), CREAM, { p: [x + 0.45, 0.9 + (i === 2 ? 0.08 : 0), z - 0.08 + (i % 2) * 0.1 + (i === 2 ? 0.05 : 0)], r: [0, 0, HALF], ol: 0.5 }); city.solid(k, x, z, 1.7, 0.7, 0.9, -1, 1); };
  const LOOK = {
    /** a fryer with a dean */
    samosa: { D: 9, z: -1.2, base(k, R, W, f, city) {
      const H = 5.6, wall = hex(R.wall), t = hex(R.trim); k.rbox(0, 0, -1.2, W, H, 9, 0.4, wall); k.rbox(0, H - 0.2, -1.2, W + 0.6, 0.5, 9.6, 0.4, t); city.solid(k, 0, -1.2, W, 9, H);
      // the science building
      k.at(-2.6, H + 0.3, 0.2, 0.35, (q) => { q.cyl(0, 0, 0, 2.2, 2.4, 0.3, 0xf3f1ea, { n: 26 }); q.put(Geo.cone(1, 1, 3), 0xd98a2c, { p: [0, 1.95, 0], s: [2.35, 3.3, 1.75], r: [0, 0.2, 0] }); for (let i = 0; i < 9; i++) { const a = i * 0.7; q.ball(Math.cos(a) * 1.5, 0.36, Math.sin(a) * 1.25, 0.34 + (i % 3) * 0.05, 0xc9761f, { lo: 1, ol: 0.6 }); } for (const [a, b] of [[-0.36, 1], [0.3, 1.7], [0.1, 0.8]]) q.put(Geo.ball(1, 8, 6), 0xb8651a, { p: [a, b, 1.02 - b * 0.28], s: [0.16, 0.1, 0.06], ol: 0 }); q.ball(2.05, 0.62, 0.9, 0.5, 0x5a9a3a, { lo: 1 }); }); cap(k, -2.6, H + 3.5, 0.2, 0.95, 0x2a2440);
      for (const [x, h] of [[4.6, 1.5], [5.6, 1.1]]) { k.cyl(x, H + 0.2, -2.6, 0.3, 0.34, h, STEEL); k.cyl(x, H + 0.2 + h, -2.6, 0.5, 0.4, 0.18, DARK); }
    }, detail(k, R, W, f, city) {
      const t = hex(R.trim); k.rbox(0, 3.6, f + 0.22, 13, 1.75, 0.44, 0.2, t); k.sign(R.sign, 0, 4.72, f + 0.46, 12.4, 0.95, { bg: R.bg, fg: R.fg, glow: 1, border: 0 }); k.sign(R.sub, 0, 3.92, f + 0.46, 11.6, 0.42, { bg: R.bg, fg: '#ffffff', border: 0, glow: 0.5 }); for (let i = 0; i < 13; i++) k.box(-6 + i, 3.18, f + 0.55, 0.98, 0.5, 0.9, i % 2 ? 0xf3f1ea : 0xc9302c, { ol: 0.4, r: [0.35, 0, 0] });
      way(k, 0, f, R); for (const s of [-1, 1]) { glass(k, s * 4.4, f, 4.2, 0.7, 2.3, t); k.sign(R.posters[s < 0 ? 0 : 1], s * 4.4, 1.85, f + 0.25, 1.8, 1.7, { bg: '#fff8e6', fg: R.bg }); } table(city, k, 3.4, f + 1.9, 0xc9302c); k.cyl(4, 0.85, f + 1.9, 0.09, 0.09, 0.28, 0x5a9a3a, { n: 10, ol: 0.5 }); k.cyl(-2.1, 0, f + 0.8, 0.34, 0.3, 0.9, STEEL); city.post(k, -2.1, f + 0.8, 0.36, 1);
    } },
    /** the whole campus, with a padlock */
    unit: { D: 9, z: -1.2, base(k, R, W, f, city) {
      const H = 3.9, wall = hex(R.wall), t = hex(R.trim); k.box(0, 0, -1.2, W, H, 9, wall); for (let i = 0; i < 14; i++) k.box(-W / 2 + 0.4 + i * ((W - 0.8) / 13), 0, f + 0.02, 0.08, H, 0.05, t, { ol: 0 }); k.box(0, H - 0.05, -1.2, W + 0.4, 0.3, 9.4, t); city.solid(k, 0, -1.2, W, 9, H);
      // the clock tower. It is cardboard, it is always ten past ten
      k.at(-2.9, H + 0.2, 1.4, 0, (q) => { q.box(0, 0, 0, 1.8, 3.6, 1.8, 0xc79a62); q.box(0, 1.1, 0.92, 1.9, 0.14, 0.04, 0xe0d4b4, { ol: 0 }); q.box(0.5, 0, 0.92, 0.14, 3.6, 0.04, 0xe0d4b4, { ol: 0 }); q.cone(0, 3.6, 0, 1.5, 1.6, 0xa87a48, { n: 4 }); q.put(Geo.cyl(0.66, 0.66, 0.08, 22), 0xf7f2e4, { p: [0, 2.5, 0.94], r: [HALF, 0, 0] }); q.box(-0.13, 2.5, 1, 0.07, 0.34, 0.03, DARK, { ol: 0, r: [0, 0, 0.85] }); q.box(0.2, 2.48, 1, 0.06, 0.5, 0.03, DARK, { ol: 0, r: [0, 0, -1.05] }); });
      // unit 6 and unit 8, who have asked for quiet
      for (const s of [-1, 1]) k.box(s * (W / 2 + 1.9), 0, -1.6, 3.6, 3.4, 8.2, 0xa7adb2); for (const s of [-1, 1]) city.solid(k, s * (W / 2 + 1.9), -1.6, 3.6, 8.2, 3.4);
    }, detail(k, R, W, f, city) {
      const t = hex(R.trim); for (const s of [-1, 1]) { k.box(s * (W / 2 + 1.9), 0.1, 2.52, 2.8, 2.6, 0.08, 0x6b7a86); for (let i = 0; i < 8; i++) k.box(s * (W / 2 + 1.9), 0.2 + i * 0.32, 2.58, 2.8, 0.04, 0.05, 0x55626c, { ol: 0 }); k.sign(s < 0 ? 'UNIT 6' : 'UNIT 8', s * (W / 2 + 1.9), 3.02, 2.56, 1.5, 0.4, { bg: '#f3f1ea', fg: '#26232c' }); }
      // the great hall: the door is halfway up. It has been halfway up since 2019
      k.box(0.6, 0, f + 0.04, 4.4, 3, 0.16, t); k.box(0.6, 0, f + 0.1, 4, 2.7, 0.08, 0x3a2f28, { ol: 0.3 }); k.box(0.6, 0.02, f + 0.13, 3.6, 1.4, 0.04, 0xffd99a, { glow: 0.9, ol: 0 }); for (let i = 0; i < 5; i++) k.box(0.6, 1.5 + i * 0.26, f + 0.2, 4, 0.25, 0.1, i % 2 ? 0xf0792b : 0xe06a1c, { ol: 0.4 }); k.sign(R.door, 0.6, 2.1, f + 0.27, 1.7, 0.5, { bg: '#f3f1ea', fg: R.bg }); for (const s of [-0.55, 0.05]) k.box(0.9 + s * 1.4, 0.02, f + 0.2, 0.5, 0.42, 0.4, 0xc79a62, { ol: 0.6 }); k.ball(2.4, 0.6, f + 0.25, 0.1, GOLD, { lo: 1 });
      k.box(0, 3.5, f + 0.28, 9.6, 1.5, 0.16, t); k.sign(R.sign, 0, 4.46, f + 0.38, 9.2, 0.86, { bg: R.bg, fg: R.fg, border: 0, glow: 0.8 }); k.sign(R.sub, 0, 3.76, f + 0.38, 8.4, 0.4, { bg: R.bg, fg: '#cfe0ee', border: 0 }); k.sign(R.posters[0], -3.6, 1.7, f + 0.12, 1.7, 1.8, { bg: '#fff8e6', fg: R.bg }); k.sign(R.posters[1], 4.1, 1.7, f + 0.12, 1.5, 1.5, { bg: '#fff8e6', fg: R.bg }); table(city, k, 3.3, f + 1.9, hex(R.bg));
      // two pillars and no roof for them
      for (const s of [-1, 1]) { k.cyl(0.6 + s * 2.7, 0, f + 0.55, 0.22, 0.26, 2.9, 0xf3f1ea, { n: 14 }); k.box(0.6 + s * 2.7, 2.9, f + 0.55, 0.66, 0.2, 0.66, 0xf3f1ea); city.post(k, 0.6 + s * 2.7, f + 0.55, 0.28, 3); }
    } },
    /** a palace. Please do not walk around it */
    royal: { D: 5, z: -2.6, base(k, R, W, f, city) {
      const t = hex(R.trim), wall = hex(R.wall); k.box(0, 0, -2.6, 9.4, 3.3, 5, 0x8d8478); k.box(0, 3.3, -2.6, 9.7, 0.2, 5.3, 0x5b544a); city.solid(k, 0, -2.6, 9.4, 5, 3.4); // what is really there
      k.box(0, 0, 2.9, W, 6.6, 0.28, wall); city.solid(k, 0, 2.9, W, 0.4, 6.6); k.put(Geo.gable(), wall, { p: [0, 6.6, 2.9], s: [W + 0.4, 2.2, 0.3] }); k.box(0, 6.45, 2.95, W + 0.5, 0.3, 0.5, t); for (const s of [-1, 1]) { k.box(s * 6.4, 6.6, 2.9, 1.4, 2.6, 0.26, wall); k.cone(s * 6.4, 9.2, 2.9, 1, 1.7, t, { n: 4 }); k.ball(s * 6.4, 11, 2.9, 0.16, GOLD, { lo: 1 }); }
      for (const x of [-5.6, -2, 2, 5.6]) { k.bar([x, 5.4, 2.7], [x, 0.05, 0.2 - (Math.abs(x) > 5 ? 0.6 : 0)], 0.1, 0xc99a5a, { sq: 1 }); k.bar([x, 2.6, 2.7], [x, 0.05, 1.1], 0.07, 0xc99a5a, { sq: 1 }); } // the tradition is held up from behind
      k.rbox(0, 7.05, 3.12, 1.9, 1.2, 0.12, 0.3, t, { ol: 0.7 }); k.ball(0, 8.32, 3.1, 0.3, 0xc9302c, { lo: 1 });
    }, detail(k, R, W, f, city) {
      const t = hex(R.trim); f = 3.06; for (const x of [-6.1, -3.1, 3.1, 6.1]) { k.cyl(x, 0.3, f + 0.45, 0.3, 0.34, 4.5, 0xfbf6ea, { n: 16 }); k.box(x, 0, f + 0.45, 0.9, 0.3, 0.9, 0xfbf6ea); k.box(x, 4.8, f + 0.45, 0.9, 0.24, 0.9, 0xfbf6ea); city.post(k, x, f + 0.45, 0.42, 5); } k.box(0, 5.04, f + 0.45, 13.6, 0.24, 1, 0xfbf6ea);
      k.sign(R.sign, 0, 5.86, f + 0.02, 13, 0.92, { bg: R.bg, fg: R.fg, border: 0, glow: 0.7 }); k.sign(R.sub, 0, 7.62, f + 0.14, 1.5, 0.44, { bg: R.fg, fg: R.bg }); way(k, 0, f - 0.05, R); for (const s of [-1, 1]) { for (const x of [4.55]) { k.box(s * x, 1.2, f + 0.02, 1.7, 2.6, 0.06, 0x7fa8bf, { ol: 0.6 }); k.box(s * x, 2.45, f + 0.05, 1.7, 0.08, 0.05, 0xfbf6ea, { ol: 0 }); k.box(s * x, 1.2, f + 0.05, 0.08, 2.6, 0.05, 0xfbf6ea, { ol: 0 }); } k.rbox(s * 1.9, 0, f + 1.2, 0.8, 0.7, 0.8, 0.1, t); k.ball(s * 1.9, 1.05, f + 1.2, 0.5, 0x4f8a3a, { lo: 1 }); k.ball(s * 1.9, 1.62, f + 1.2, 0.34, 0x5a9a3f, { lo: 1 }); city.post(k, s * 1.9, f + 1.2, 0.46, 1.4); }
      k.sign(R.posters[0], -4.6, 0.72, f + 0.12, 1.5, 0.7, { bg: '#fff8e6', fg: R.bg }); k.sign(R.posters[1], 4.6, 0.72, f + 0.12, 1.5, 0.7, { bg: '#fff8e6', fg: R.bg }); k.rbox(0, 0.012, f + 2, 2.2, 0.03, 3.4, 0.05, 0xb9242c, { ol: 0.3 }); table(city, k, 3.7, f + 2, t);
      // the barber pole, which is the honest part
      k.cyl(-1.9 + 6.9, 0, f + 1.4, 0.3, 0.34, 0.5, STEEL, { n: 14 }); for (let i = 0; i < 7; i++) k.cyl(5, 0.5 + i * 0.2, f + 1.4, 0.2, 0.2, 0.2, [0xc9302c, 0xffffff, 0x2f6fb0, 0xffffff][i % 4], { n: 14, ol: 0.3 }); k.ball(5, 2, f + 1.4, 0.26, STEEL, { lo: 1 }); city.post(k, 5, f + 1.4, 0.36, 2.2);
    } },
    /** a doctorate at the window */
    express: { D: 6, z: -2.6, base(k, R, W, f, city) {
      const H = 4.8, wall = hex(R.wall), t = hex(R.trim); k.rbox(0, 0, -2.6, W, H, 6, 0.6, wall); k.box(0, 1, 0.42, W - 0.8, 0.5, 0.06, t, { ol: 0.3 }); k.rbox(0, H - 0.2, -2.6, W + 0.5, 0.5, 6.5, 0.5, t); city.solid(k, 0, -2.6, W, 6, H);
      // the roof over the lane
      k.box(0, 4.3, 3, 9.4, 0.3, 5.6, t); k.box(0, 4.24, 5.84, 9.5, 0.5, 0.12, wall); for (const s of [-1, 1]) { k.cyl(s * 4.3, 0, 5.5, 0.16, 0.16, 4.3, STEEL); city.post(k, s * 4.3, 5.5, 0.2, 4.4); }
      k.cyl(0, H + 0.3, -1.4, 0.26, 0.3, 2.2, STEEL); k.box(0, H + 2.3, -1.4, 6.4, 1.9, 0.4, t); cap(k, 2.7, H + 4.2, -1.4, 0.9, 0x2a2440); for (let i = 0; i < 8; i++) k.box(-3 + i * 0.16 + (i > 3 ? 0.1 : 0), H + 4.2, -1.4 + ((i % 3) - 1) * 0.12, 0.12, 1 + ((i * 5) % 4) * 0.16, 0.12, 0xffd46a, { ol: 0.5 }); k.box(-2.4, H + 4.14, -1.4, 1.5, 0.7, 0.6, 0xc9302c);
    }, detail(k, R, W, f, city) {
      const t = hex(R.trim), z = 0.42; k.sign(R.sign, 0, 8.05, -1.18, 6, 1.6, { bg: R.bg, fg: R.fg, border: 0, glow: 1.1 }); k.sign(R.sub, 0, 4.5, 5.92, 9.1, 0.42, { bg: R.bg, fg: '#ffffff', border: 0, glow: 0.6 });
      // window two. There is no window one
      k.box(1.4, 1, z + 0.04, 3, 1.9, 0.2, DARK); k.box(1.4, 1.1, z + 0.12, 2.8, 1.7, 0.1, 0xfff0c8, { glow: 0.9, ol: 0.3 }); k.box(1.4, 0.95, z + 0.3, 3.1, 0.1, 0.5, STEEL); k.box(1.4, 2.9, z + 0.5, 3.4, 0.14, 1, wall2(R), { r: [0.25, 0, 0] }); k.sign('WINDOW 2', 1.4, 3.2, z + 0.12, 1.8, 0.42, { bg: R.bg, fg: '#ffffff', border: 0 }); way(k, -4.6, z - 0.03, R);
      // the menu, and the clown-free speaker: a tiny professor made of plastic
      k.at(5.9, 0, 2.6, -0.5, (q) => { for (const s of [-1, 1]) q.cyl(s * 0.8, 0, 0, 0.06, 0.06, 1.2, STEEL); q.box(0, 1, 0, 2, 1.9, 0.16, DARK); q.sign('TODAY\nPhD, small  $199\nPhD, large  $499\nFamily Doctor  $1,499\nAdd fries', 0, 1.95, 0.1, 1.86, 1.7, { bg: '#fff6cf', fg: '#b8281f' }); }); city.post(k, 5.9, 2.6, 0.7, 3); for (const s of [-1, 1]) k.sign(R.posters[s < 0 ? 0 : 1], s < 0 ? -1.9 : 4.7, 1.9, z + 0.1, 1.5, 1.6, { bg: '#fff8e6', fg: R.bg });
      for (let i = 0; i < 5; i++) k.box(-3.6 + i * 1.8, 0.016, 5, 1, 0.02, 0.14, 0xffe14d, { ol: 0 }); for (const x of [-2.6, 2.8]) { k.box(x, 0.016, 3.2, 1.3, 0.02, 0.2, 0xffffff, { ol: 0 }); k.at(x + 0.7, 0.016, 3.2, 0, (q) => { for (const s of [-1, 1]) q.box(-0.18, 0, s * 0.2, 0.7, 0.02, 0.2, 0xffffff, { ol: 0, r: [0, s * 0.7, 0] }); }); }
    } },
  };
  const wall2 = (R) => hex(R.wall);
  ST.City.prototype.diplomas = function (p, id) {
    const R = this.shops.campus.mills[id], L = LOOK[R.kind], ry = (p.yaw = ((p.yaw || 0) * PI) / 180), W = R.w, s = Math.sin(ry), c = Math.cos(ry), f = L.z + L.D / 2, F = R.kind === 'royal' ? 3.06 : f; this.take(p.x, p.z, R.kind === 'unit' ? 18 : W + 0.8, 12, ry); this.door(id, p.x + s * F + c * (R.kind === 'express' ? 1.4 : R.kind === 'unit' ? 0.6 : 0), p.z + c * F - s * (R.kind === 'express' ? 1.4 : R.kind === 'unit' ? 0.6 : 0), ry, 1.3, 4); p.front = F;
    this.padAt(p.x + s * 5.3, p.z + c * 5.3, ry, R.kind === 'unit' ? 18 : W + 0.6, 8.6, 0x8a8d92); this.add(p.x, p.z, ry, (k) => L.base(k, R, W, f, this), (k) => L.detail(k, R, W, f, this));
  };

  // ================================================================== the classroom. The class is not in it
  SETS.institute = {
    name: 'Institute of Excellence', w: 15, d: 13, h: 3.3, light: [0.98, 0.97, 0.86], spots: { door: [-2.4, 2.7, PI], exit: [-2.4, 6], teacher: [-2.2, -3.4, 0], exam: [-6.6, 4.2, -HALF], nap: [3.3, 1.75, PI] },
    build(k, B) {
      const R = ST.game.data.campus.room, GREEN = 0x2f5a48, SEAT = 0x2f6f8f; this.name = R.title; shell(k, 15, 13, 3.3, 0xe6dcb8, 0xb9ad92, { ceil: 0xe9e4d2, skirt: 0x6b5a44 }); for (let x = -7; x < 7.6; x += 1) k.box(x, 0.002, 0, 0.025, 0.004, 13, 0x9a8f76, { ol: 0 }); for (let z = -6; z < 6.6; z += 1) k.box(0, 0.002, z, 15, 0.004, 0.025, 0x9a8f76, { ol: 0 });
      // lights, one of which has given up. A brown spot. A bucket for the brown spot
      for (const [x, z] of [[-4.4, -2.6], [0.4, -2.6], [5.2, -2.6], [-4.4, 2], [0.4, 2]]) k.box(x, 3.2, z, 1.8, 0.08, 0.5, 0xfffbe2, { glow: 1.1, ol: 0.4 }); k.at(5.2, 2.92, 2, 0, (q) => q.box(0, 0, 0, 1.8, 0.08, 0.5, 0xb9b39a, { r: [0, 0, 0.32] })); k.cyl(5.9, 3.27, 3.6, 0.7, 0.7, 0.02, 0xa8875a, { ol: 0, n: 16 }); k.cyl(5.9, 0, 3.6, 0.26, 0.2, 0.42, 0xc9302c, { n: 14 }); k.cyl(5.9, 0.36, 3.6, 0.23, 0.23, 0.02, 0x7fb2cc, { ol: 0, n: 14 }); B.circ(5.9, 3.6, 0.28, 0.6);
      // the board. It is all in there, really
      k.box(-2.2, 0.9, -6.42, 6.4, 1.8, 0.1, 0x8a5a34); k.box(-2.2, 0.98, -6.38, 6.2, 1.64, 0.08, GREEN, { ol: 0.4 }); k.sign(R.board, -2.2, 1.8, -6.32, 5.4, 1.3, { bg: '#2f5a48', fg: '#f3f1ea', border: 0 }); k.box(-2.2, 0.86, -6.3, 6.4, 0.06, 0.2, 0x8a5a34, { ol: 0.6 }); for (let i = 0; i < 4; i++) k.box(-4.4 + i * 0.24, 0.92, -6.28, 0.12, 0.03, 0.03, [0xffffff, 0xffe28a, 0xf2a0b0, 0xffffff][i], { ol: 0.3 }); k.sign('GRADUATED: 4,000   ATTENDED: 0', -2.2, 2.98, -6.42, 5, 0.32, { bg: '#24304a', fg: '#ffd24a' });
      // his desk: dinner, a bell, four thousand diplomas
      k.box(-2.2, 0.72, -2.75, 2.6, 0.07, 0.9, WOOD); k.box(-2.2, 0.06, -2.4, 2.5, 0.66, 0.05, 0xa06a3c); for (const s of [-1, 1]) k.box(-2.2 + s * 1.2, 0, -2.75, 0.08, 0.72, 0.8, 0x6b4426, { ol: 0.6 }); B.box(-2.2, -2.75, 2.6, 0.9, 0, 1); for (let i = 0; i < 7; i++) k.at(-3.1, 0.79 + i * 0.045, -2.8, i * 0.22, (q) => q.box(0, 0, 0, 0.44, 0.04, 0.32, i % 2 ? 0xfff1cf : 0xffffff, { ol: 0.4 })); k.cyl(-1.35, 0.79, -2.7, 0.13, 0.13, 0.34, STEEL, { n: 14 }); k.ball(-1.75, 0.84, -2.55, 0.07, GOLD, { lo: 1 }); k.sign('Prof. (PhD) (Uber 4.9)', -2.2, 0.42, -2.36, 1.7, 0.3, { bg: '#fff8e6', fg: '#8f2c3a' });
      // twenty chairs for four hundred students
      const chair = (x, z, bad) => k.at(x, 0, z, PI + (bad ? 0.5 : ((x * 7 + z * 3) % 3) * 0.07), (q) => { if (bad) { q.put(Geo.box(0.46, 0.06, 0.46), SEAT, { p: [0, 0.24, 0], r: [1.35, 0, 0.2] }); for (const s of [-1, 1]) q.bar([s * 0.2, 0.05, -0.3], [s * 0.2, 0.42, 0.3], 0.02, STEEL, { ol: 0.4 }); return; } q.rbox(0, 0.43, 0, 0.48, 0.05, 0.46, 0.06, SEAT); q.rbox(0, 0.6, -0.22, 0.46, 0.36, 0.05, 0.05, SEAT); for (const a of [-1, 1]) for (const b of [-1, 1]) q.bar([a * 0.2, 0, b * 0.2], [a * 0.17, 0.44, b * 0.17], 0.017, STEEL, { ol: 0.4 }); q.bar([0.24, 0.43, -0.05], [0.26, 0.68, 0.22], 0.017, STEEL, { ol: 0.4 }); q.box(0.05, 0.68, 0.3, 0.52, 0.035, 0.32, 0xc9a676, { ol: 0.7 }); });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 1.4 + c * 1.9, z = -1.2 + r * 1.5; if (r === 2 && c === 1) continue; chair(x, z, r === 1 && c === 2); B.box(x, z - 0.1, 0.56, 0.74, 0, 0.8); } for (let r = 0; r < 3; r++) { const x = -5.7, z = -1.2 + r * 1.5; chair(x, z); B.box(x, z - 0.1, 0.56, 0.74, 0, 0.8); } chair(3.3, 1.8); B.box(3.3, 1.7, 0.56, 0.74, 0, 0.8);
      // the main campus, which fixes screens
      k.box(7, 0, -4.4, 0.9, 1.05, 3.2, 0x24587c); k.box(7, 1.05, -4.4, 1, 0.07, 3.4, CREAM); B.box(7, -4.4, 1, 3.4, 0, 1.2); for (let i = 0; i < 6; i++) k.at(6.95, 1.12, -5.7 + i * 0.5, 0.3 * i, (q) => { q.box(0, 0, 0, 0.16, 0.03, 0.3, DARK, { ol: 0.5 }); q.box(0, 0.03, 0, 0.13, 0.006, 0.25, i % 2 ? 0x7fd0dc : 0x3a4450, { ol: 0 }); }); k.sign(R.signs[2], 7.44, 2.3, -4.4, 2.6, 0.9, { bg: '#c9302c', fg: '#ffffff', ry: -HALF, glow: 0.6 });
      k.sign(R.signs[0], 4.2, 2.1, -6.42, 2, 0.9, { bg: '#fff8e6', fg: '#8f2c3a' }); k.sign(R.signs[1], -7.44, 1.9, -3.6, 1.9, 1.5, { bg: '#f3b429', fg: '#26232c', ry: HALF }); k.sign(R.signs[3], 7.44, 2, 1.2, 2.9, 0.9, { bg: '#24304a', fg: '#ffd24a', ry: -HALF });
      // a skeleton of a bookshelf, a globe with one country, a clock that is also on a break
      k.box(-7.2, 0, 1.4, 0.5, 2, 2.2, 0x7a5232); for (let i = 0; i < 4; i++) k.box(-6.98, 0.12 + i * 0.48, 1.4, 0.12, 0.38, 2, 0x4a3020, { ol: 0 }); for (let i = 0; i < 5; i++) k.box(-6.98, 0.6, 0.62 + i * 0.09, 0.22, 0.32, 0.07, [0xc9302c, 0x2f7f4f, 0x24587c, 0xf0792b, 0x7a4ac0][i], { ol: 0.5 }); k.ball(-7.1, 2.32, 1.9, 0.26, 0x6fb0d0); k.ball(-7.02, 2.4, 1.98, 0.17, 0xc9302c, { lo: 1, ol: 0.3 }); B.box(-7.2, 1.4, 0.6, 2.3, 0, 2.2); k.put(Geo.cyl(0.36, 0.36, 0.06, 20), CREAM, { p: [3.2, 2.7, 6.44], r: [HALF, 0, 0] }); k.sign('ON BREAK', 3.2, 2.66, 6.38, 0.46, 0.16, { bg: '#fff8e6', fg: '#8f2c3a', border: 0, ry: PI });
      // the exam room. People have gone in
      k.box(-7.42, 0, 4.2, 0.12, 2.35, 1.5, 0x6b4426, { ol: 0.6 }); k.box(-7.38, 0.03, 4.2, 0.12, 2.2, 1.2, 0x8f2c3a); k.ball(-7.28, 1.05, 4.65, 0.06, GOLD, { lo: 1 }); k.box(-7.31, 1.4, 4.2, 0.03, 0.42, 0.5, 0x9fc7d8, { ol: 0.4 }); k.sign(R.signs[4], -7.42, 2.7, 4.2, 1.9, 0.5, { bg: '#24304a', fg: '#ffd24a', ry: HALF });
      // the way out, which is where the money is
      for (const s of [-0.5, 0.5]) k.box(-2.4 + s, 0, 6.44, 0.95, 2.3, 0.08, 0xdfe8ec, { glow: 0.4, ol: 0.6 }); k.sign('EXIT TO WORK', -2.4, 2.66, 6.4, 1.9, 0.46, { bg: '#2f7f4f', fg: '#ffffff', ry: PI }); k.rbox(-2.4, 0.006, 5, 1.8, 0.02, 1.2, 0.1, 0x6b5a44, { ol: 0.4 });
    },
  };

  // ================================================================== who sells it, who bought it, and what it says
  ST.Campus = class {
    constructor(G) { this.G = G; this.R = G.data.campus; this.cast = []; this.at = null; this.in = false; this.t = 0; }
    get S() { return this.G.save; }
    get got() { const S = this.S; return (S.diplomas = S.diplomas || []); }
    get total() { return IDS.reduce((n, id) => n + this.R.mills[id].courses.length, 0); }
    empty() { for (const id of this.cast) this.G.people.dismiss(id); this.cast = []; this.at = null; }
    clear() { this.empty(); this.in = false; this.wall(true); }
    // ---------------------------------------------------------------- the people out front
    fill(id) {
      const G = this.G, q = G.map.places[id], M = this.R.mills[id], y = q.yaw || 0, s = Math.sin(y), c = Math.cos(y), spot = (u, v) => [q.x + u * c + v * s, q.z - u * s + v * c], F = q.front; this.empty(); this.at = id; const put_ = (key, look, u, v, turn, act, street) => { const [x, z] = spot(u, v), a = G.people.actor('cp_' + key, look, x, z, y + turn, {}); this.cast.push('cp_' + key); a.act = act; a.street = street; return a; };
      const h = put_('head', M.head.look, M.kind === 'express' ? 3.4 : 1.9, F + (M.kind === 'royal' ? 1.9 : 1.3), 0, null); h.char.pose.arms = 'offer'; for (const [i, f] of M.folk.entries()) { const a = put_('folk' + i, f.look, f.at[0], F + f.at[1], f.at[2], { look: f.look, say: f.say }, true); a.char.pose.arms = i % 2 ? 'phone' : 'cup'; }
    }
    // ---------------------------------------------------------------- the classroom
    async enter() {
      const G = this.G; if (G.busy) return; if (G.police.stars) { G.sound.play('no'); G.ui.toast(this.R.wanted, 4); return; } G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { this.empty(); G.rooms.enter('institute', 'door'); this.in = true; const p = G.rooms.spot('teacher'), n = G.rooms.spot('nap'), T0 = this.R.room; const a = G.people.actor('cp_teacher', T0.teacher, p.x, p.z, p.yaw, {}); a.act = { look: T0.teacher, say: T0.talk }; a.char.pose.arms = 'hipsy'; const w = G.people.actor('cp_nap', T0.sleeper.look, n.x, n.z, n.yaw, {}); w.act = T0.sleeper; const r = w.char.root; w.step = (dt) => { const P = w.char.pose; P.sit = 1; P.speed = 0; P.arms = 'lap'; w.pos.y = 0; r.position.set(w.pos.x, 0, w.pos.z); r.rotation.y = w.yaw; w.t -= dt; }; w.face = () => {}; this.cast.push('cp_teacher', 'cp_nap'); }, 180); G.busy = false;
      this.greet = 0.55;
    }
    /** every time, to everybody, for eleven years */
    hello() { const G = this.G, a = G.people.actors.cp_teacher; if (!a || !this.in) return; a.n = 0; a.face(G.player.pos.x, G.player.pos.z); a.char.speak && a.char.speak(2.4, 'tired'); G.sound.play('ding', { v: 0.35 }); G.ui.bubble(a, this.R.room.greet, 6.5); }
    async out(then) { const G = this.G, q = G.map.places.institute; if (G.busy) return; G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { this.clear(); G.rooms.leave(); G.player.warp(q.door.x, q.door.z, q.yaw || 0); G.rig.behind(true); G.settle(); }, 180); G.busy = false; G.store(true); if (then) then(); }
    // ---------------------------------------------------------------- prompts
    door(p) {
      const G = this.G; if (G.player.car || G.missions.now) return null; const q = G.map.places.institute; if (q && q.door && hop(q.door, p) < 2.6) return { label: this.R.room.label, run: () => this.enter() };
      if (this.at) { for (const id of this.cast) { const a = G.people.actors[id]; if (a && a.act && a.state === 'idle' && !a.sore && !a.ko && hop(a.pos, p) < 1.9) return G.quarters.chat(a); } const m = G.map.places[this.at], h = G.people.actors.cp_head; if (hop(m.door, p) < this.R.reach || (h && hop(h.pos, p) < 2.2)) return { label: put(this.R.ui.label, { n: m.name }), run: () => this.menu(this.at) }; } return null;
    }
    /** you do not have to get out. That is the whole point of the doctorate */
    drive(p) { const G = this.G, v = G.player.car, id = this.at; if (!v || !id || !this.R.mills[id].car || G.missions.now || v.spec.air || v.spec.boat || Math.abs(v.speed) > 3) return null; const m = G.map.places[id]; if (hop(m.door, p) > 5.2) return null; return { label: put(this.R.ui.drive, { n: m.name }), run: () => this.menu(id) }; }
    inside(p) {
      const G = this.G; if (!this.in || G.missions.now) return null; const at = (n) => G.rooms.spot(n), near = (n, r) => hop(at(n), p) < r; if (near('exit', 1.5)) return { label: this.R.room.out, run: () => this.out() };
      if (near('exam', 1.35)) return G.papers.desk(); for (const id of this.cast) { const a = G.people.actors[id]; if (a && a.act && hop(a.pos, p) < (id === 'cp_teacher' ? 2.6 : 1.7)) return G.quarters.chat(a); } return null;
    }
    // ---------------------------------------------------------------- the price list
    menu(id) {
      const G = this.G, R = this.R, U = R.ui, M = R.mills[id], S = this.S, F = S.flags, L = this.got; if (G.police.stars) { G.sound.play('no'); G.ui.toast(R.wanted, 4); return; } const hi = (F.mills = F.mills || {})[id] ? pick(M.back) : M.hello; F.mills[id] = 1; G.sound.play('ding', { v: 0.6 }); G.setPaused(true); const name = G.map.places[id].name;
      const p = G.ui.panel(name, `<p class="lead">“${esc(hi)}” <b>${esc(M.head.name)}</b></p><div class="stack">${M.courses.map((c, i) => { const own = L.includes(c.id); return `<div class="item"><div><b>${esc(c.name)}${own ? ' ✓' : ''}</b><span>${own ? `<strong>${esc(U.have)}.</strong> ` : ''}${esc(c.about)}</span></div>${own ? `<button class="small" data-l="${i}">${esc(U.again)}</button>` : `<button class="small" data-m="${i}" ${S.cash < c.price ? 'disabled' : ''}>${esc(U.buy)}<br>${money(c.price)}</button>`}</div>`; }).join('')}</div><p class="purse">You have ${money(S.cash)}<br>${esc(put(U.count, { n: this.mine, t: this.total }))}</p>`, { thin: true, id: 'mill', onClose: () => G.setPaused(false) });
      p.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { const c = M.courses[+b.dataset.m]; if (S.cash < c.price || L.includes(c.id)) return; G.pay(-c.price); G.sound.play('till'); L.push(c.id); if (c.health) G.player.health = Math.min(100, G.player.health + c.health); G.store(true); this.exam(id, c); })); p.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => this.paper(id, M.courses[+b.dataset.l], () => this.menu(id))));
    }
    get mine() { return this.got.filter((d) => IDS.some((id) => this.R.mills[id].courses.some((c) => c.id === d))).length; }
    /** three questions. You have paid, so you are right */
    exam(id, c) {
      const G = this.G, R = this.R, U = R.ui, M = R.mills[id], Q = M.quiz.slice().sort(() => Math.random() - 0.5).slice(0, 3); let i = 0; G.setPaused(true);
      const p = G.ui.panel(c.name, '<div class="exam mill"><b class="ask"></b><div class="answers"></div><p class="qsay" aria-live="polite"></p><div class="acts"><button class="big" data-n hidden></button></div></div>', { thin: true, id: 'mill', noClose: true }), $ = (s) => p.querySelector(s), go = $('[data-n]');
      const show = () => { const q = Q[i]; $('.ask').textContent = q.q; $('.qsay').textContent = put(U.exam, { n: i + 1, t: Q.length }); go.hidden = true; const O = q.a.slice().sort(() => Math.random() - 0.5); $('.answers').innerHTML = O.map((o, j) => `<button data-a="${j}"><kbd>${j + 1}</kbd>${esc(o[0])}</button>`).join(''); const B = [...$('.answers').children]; B.forEach((b, j) => (b.onclick = () => { if (!go.hidden) return; b.classList.add('ok'); G.sound.play('goal'); $('.qsay').textContent = `“${O[j][1] || pick(R.right)}”`; go.textContent = i < Q.length - 1 ? U.next : U.last; go.hidden = false; go.focus({ preventScroll: true }); })); B[0].focus({ preventScroll: true }); };
      go.onclick = () => { if (++i < Q.length) { G.sound.play('ui'); show(); } else { G.sound.play('passed'); this.paper(id, c, () => { G.ui.shut(); G.setPaused(false); this.won(id, c); }); } }; show();
    }
    /** suitable for framing, unsuitable for anything else */
    paper(id, c, then, own) {
      const G = this.G, C = own || this.R.mills[id].cert, who = own ? C.college : G.map.places[id].name; G.setPaused(true);
      const p = G.ui.panel(own ? who : c.name, `<div class="diploma" style="--bg:${C.bg};--fg:${C.fg}"><i class="corner a"></i><i class="corner b"></i><h3>${esc(who)}</h3><em>${esc(C.motto)}</em><p>${esc(C.line || 'This is to certify that')}</p><b class="who">${esc(C.name || 'PANKAJ DAHIYA')}</b><p>${esc(C.did)}</p><b class="deg">${esc(own ? C.title : c.title)}</b><div class="foot"><span><u>${esc(C.sign)}</u>${esc(C.role)}</span><i class="seal">${esc(C.seal)}</i></div><small>${esc(C.small)}</small></div><div class="acts"><button class="big" data-ok>${esc(own ? G.data.bobs.desk.take : this.R.ui.take)}</button></div>`, { thin: true, id: 'mill', noClose: true }); const b = p.querySelector('[data-ok]'); b.onclick = () => { G.sound.play('grab'); then(); }; b.focus({ preventScroll: true });
    }
    won(id, c) {
      const G = this.G, R = this.R, S = this.S, n = this.mine, F = S.flags; G.player.char.setFace('happy'); G.player.faceT = 5; if (!G.player.car) { G.player.arms = 'cheer'; setTimeout(() => G.player.arms === 'cheer' && (G.player.arms = null), 2400); } S.respect += 1; G.ui.toast(`${c.title}. ${put(R.ui.count, { n, t: this.total })}.`, 6); G.dirty();
      if (n === 1 && !F.mill1) { F.mill1 = 1; setTimeout(() => G.playing && G.phone.text(...R.first), 3500); }
      if (n >= this.total && !F.doctor) { F.doctor = 1; S.respect += 15; if (!S.wardrobe.includes(R.all.outfit)) S.wardrobe.push(R.all.outfit); setTimeout(() => { if (!G.playing) return; G.ui.banner(...R.all.banner, 'done', 6); G.sound.play('star5'); setTimeout(() => { if (!G.playing) return; G.ui.toast(R.all.toast, 7); G.phone.text(...R.all.text); }, 5200); }, 1500); } G.store(true);
    }
    // ---------------------------------------------------------------- the wall at home fills up
    wall(off) {
      const G = this.G, R = G.rooms.now, here = !off && R && G.rooms.made.basement === R, N = this.got.length + (this.S && this.S.flags.trucker ? 1 : 0); if (this.hung && (!here || this.hung.n !== N)) { this.hung.g.removeFromParent(); this.hung = null; } if (!here || this.hung || !N) return;
      const all = IDS.flatMap((id) => this.R.mills[id].courses.map((c) => [c.id, this.R.mills[id].cert])), L = all.filter(([c]) => this.got.includes(c)).map((q) => q[1]); if (this.S.flags.trucker) L.push(G.bobs.cert); const k = new Kit(); L.forEach((C, i) => k.at(-5.46, 1.78 - Math.floor(i / 5) * 0.36, 1.62 - (i % 5) * 0.5, HALF, (q) => { q.box(0, 0, 0, 0.42, 0.31, 0.03, hex(C.fg)); q.box(0, 0.025, 0.018, 0.36, 0.26, 0.01, hex(C.bg), { ol: 0 }); for (let j = 0; j < 3; j++) q.box(0, 0.21 - j * 0.045, 0.025, 0.24 - j * 0.05, 0.014, 0.004, hex(C.fg), { ol: 0 }); q.put(Geo.cyl(0.03, 0.03, 0.01, 10), GOLD, { p: [0.11, 0.075, 0.026], r: [HALF, 0, 0], ol: 0 }); })); const g = k.build({ ink: ST.mat.inkThin }); g.position.x = R.ox; G.scene.add(g); this.hung = { g, n: N };
    }
    update(dt) {
      const G = this.G; if (this.greet > 0 && dt && (this.greet -= dt) <= 0) this.hello(); if (!G.playing) return; this.t -= dt; if (this.t > 0) return; this.t = 0.4; this.wall(); if (this.in) { if (!G.rooms.now) { this.in = false; this.empty(); } return; }
      const F = G.focus; let id = null, d = 68; if (!G.indoors && !G.missions.now) for (const k of IDS) { const q = G.map.places[k], z = q ? Math.hypot(q.x - F.x, q.z - F.z) : 1e9; if (z < d) { d = z; id = k; } } if (id !== this.at) { if (id) this.fill(id); else this.empty(); } if (id && d < 62 && !this.S.flags.millknow) { this.S.flags.millknow = 1; G.maps.know(IDS); }
    }
  };
})();

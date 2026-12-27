/* Act 2 indoors, later on: a house with tenants under it, a condo with a view of a condo, Ree's couch, a release party, and the Ministry
   of Status, where it is always 4:45 on a Friday. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: G, Kit, shell, SETS } = ST, PI = Math.PI, HALF = PI / 2;
  const bed = (k, W, x, z, ry, sheet, w = 1.6) => { k.at(x, 0, z, ry, (q) => { q.rbox(0, 0.1, 0, w + 0.1, 0.24, 2.1, 0.06, 0x7a4a26); q.rbox(0, 0.32, 0, w, 0.24, 2, 0.12, 0xf3ede0); q.rbox(0, 0.42, 0.3, w + 0.06, 0.2, 1.4, 0.14, sheet); for (const s of w > 1.3 ? [-0.4, 0.4] : [0]) q.rbox(s, 0.52, -0.74, 0.56, 0.18, 0.36, 0.1, 0xfffaf0); q.rbox(0, 0.1, -1.06, w + 0.2, 1, 0.12, 0.06, 0x8a5a3c); }); W.box(x, z, w + 0.1, 2.1, ry, 0.6); };
  const sofa = (k, W, x, z, ry, c, w = 2.2, plastic) => { k.at(x, 0, z, ry, (q) => { q.rbox(0, 0.08, 0, w, 0.38, 0.95, 0.16, c); q.rbox(0, 0.36, -0.36, w, 0.56, 0.28, 0.14, c); for (const s of [-1, 1]) q.rbox(s * (w / 2), 0.1, 0, 0.26, 0.56, 0.95, 0.12, c); if (plastic) q.rbox(0, 0.44, 0.06, w - 0.2, 0.04, 0.7, 0.05, 0xdfeaf2, { ol: 0.5 }); }); W.box(x, z, w + 0.2, 1, ry, 0.9); };
  const door = (k, x, z, ry, c, sign, o = {}) => k.at(x, 0, z, ry, (q) => { q.box(0, 0, 0, 1.2, 2.15, 0.1, 0xf7f2e4, { ol: 0.5 }); q.box(0, 0.03, 0.05, 1, 2.05, 0.08, c); q.ball(-0.4, 1, 0.14, 0.05, 0xf5c518, { lo: 1 }); if (sign) q.sign(sign, 0, 1.5, 0.1, 0.86, 0.36, { bg: '#fbf1d8', fg: '#2a170c', ...o }); });
  const chest = (k, W, x, z) => { k.rbox(x, 0, z, 1.05, 0.42, 0.6, 0.06, 0x7a4a26); k.rbox(x, 0.4, z, 1.1, 0.16, 0.66, 0.08, 0x8f5a30); k.box(x, 0.3, z + 0.32, 0.14, 0.18, 0.04, 0xf5c518, { ol: 0.5 }); k.sign('STILL NOT YOURS', x, 0.14, z + 0.32, 0.7, 0.13, { bg: '#fbf1d8', fg: '#b9242c' }); W.box(x, z, 1.1, 0.66, 0, 0.56); };
  const closet = (k, W, x, z, w = 1.6) => { k.box(x, 0, z, w, 2.1, 0.6, 0x8a5a3c); for (const s of [-1, 1]) { k.box(x + s * w * 0.245, 0.06, z + 0.31, w * 0.46, 1.98, 0.04, 0x9c6a48, { ol: 0.6 }); k.ball(x + s * 0.08, 1, z + 0.35, 0.035, 0xf5c518, { lo: 1 }); } W.box(x, z, w, 0.6, 0, 2.1); };

  SETS.house = {
    name: 'Mortgage Drive', w: 13, d: 9.6, h: 2.8, light: [1, 0.9, 0.76],
    spots: { door: [3.6, 2.7, PI], exit: [3.6, 3.9], bed: [-3.7, -2.4, HALF], closet: [-1.7, -3.4], chest: [0.5, -3.3], mail: [5.3, 0.9], tenants: [5.3, -2.8] },
    build(k, W) {
      shell(k, 13, 9.6, 2.8, 0xe9dcc0, 0xb98a5a, { ceil: 0xf3ead6, skirt: 0xf7f2e4 }); for (let x = -6; x < 6.4; x += 0.8) k.box(x, 0.003, 0, 0.03, 0.01, 9.5, 0xa47848, { ol: 0 }); k.rbox(-1.2, 0.01, 1.9, 4.4, 0.03, 2.8, 0.4, 0x8f2c3a, { ol: 0.4 }); k.rbox(-1.2, 0.02, 1.9, 3.8, 0.03, 2.2, 0.3, 0xc49a3a, { ol: 0 });
      door(k, 3.6, 4.76, PI, 0x2f5a3f); bed(k, W, -5, -3, 0, 0x2f7f8f); closet(k, W, -1.7, -4.4); chest(k, W, 0.5, -4.4); sofa(k, W, -1.2, 3.6, PI, 0xb9566a, 2.6, true); k.sign('PLASTIC STAYS ON', -1.2, 1.06, 4.7, 1.4, 0.3, { bg: '#fbf1d8', fg: '#8f2c3a', ry: PI });
      // the television is the size of the mortgage
      k.rbox(-1.2, 0, 0.1, 2.4, 0.5, 0.44, 0.05, 0x5a3a26); k.box(-1.2, 0.56, 0.02, 2.2, 1.2, 0.07, 0x17151b); k.box(-1.2, 0.62, 0.06, 2.06, 1.08, 0.02, 0x3f6fa8, { glow: 0.7, ol: 0 }); k.sign('HOUSE FLIPPERS OF PEEL\n(a documentary)', -1.2, 0.98, 0.09, 1.8, 0.5, { bg: '#1f3a5f', fg: '#ffd24a', border: 0 }); W.box(-1.2, 0.1, 2.4, 0.5, 0, 1.7);
      // kitchen, one for upstairs, one for "guests"
      for (let i = 0; i < 4; i++) { k.box(2.4 + i * 0.95, 0, -4.4, 0.92, 0.9, 0.66, 0xf3ede0); k.box(2.4 + i * 0.95, 0.1, -4.05, 0.8, 0.7, 0.03, 0xe4dcc8, { ol: 0.4 }); if (i) k.box(2.4 + i * 0.95, 1.6, -4.55, 0.92, 0.8, 0.4, 0xf3ede0); } k.box(3.82, 0.9, -4.38, 3.8, 0.06, 0.74, 0x4a4338, { ol: 0.6 }); W.box(3.82, -4.4, 3.8, 0.7, 0, 1); for (const [x, c] of [[2.4, 0xb9242c], [2.9, 0x8d959b]]) { k.cyl(x, 0.96, -4.35, 0.17, 0.17, 0.22, c); k.cyl(x, 1.18, -4.35, 0.18, 0.18, 0.03, 0x35353b); }
      // the door to the investment
      door(k, 6.42, -2.8, -HALF, 0x7a4a26, 'BASEMENT\nPlease knock.\nThey live here.'); k.at(6.3, 0, 0.9, -HALF, (q) => { q.box(0, 0.9, 0, 0.9, 0.7, 0.2, 0x8d959b); for (let i = 0; i < 8; i++) q.box(-0.33 + (i % 4) * 0.22, 0.98 + Math.floor(i / 4) * 0.32, 0.11, 0.19, 0.27, 0.02, 0xb9c0c4, { ol: 0.4 }); q.sign('RENT', 0, 1.72, 0.06, 0.8, 0.2, { bg: '#2f7f4f', fg: '#ffffff' }); }); k.sign('FURNACE: 21°\n(do not let it be 9)', 6.42, 2.2, -0.9, 1.1, 0.4, { bg: '#fbf1d8', fg: '#b9242c', ry: -HALF });
      for (const [x, w] of [[-3.4, 1.8], [1.2, 1.8]]) { k.box(x, 0.95, 4.74, w, 1.3, 0.06, 0xf7f2e4, { ol: 0.5 }); k.box(x, 1.02, 4.7, w - 0.16, 1.16, 0.05, 0xbfe0ea, { glow: 0.5, ol: 0.3 }); } k.at(-6.42, 1.35, 1.4, HALF, (q) => { q.box(0, 0, 0, 1.3, 0.9, 0.05, 0xc49a3a); q.sign('PROUD OWNER\n(name: your cousin)', 0, 0.45, 0.04, 1.12, 0.7, { bg: '#fffaf0', fg: '#2a170c' }); }); k.at(5.4, 0, 4.2, 0.2, (q) => { for (let i = 0; i < 5; i++) q.put(G.ball(1, 10, 7), [0xf3f1ea, 0xb9242c, 0x2b2b30][i % 3], { p: [-0.4 + (i % 3) * 0.3, 0.04, (i > 2 ? 0.3 : 0)], s: [0.06, 0.06, 0.14], ol: 0.6 }); }); for (const x of [-3, 2.6]) k.ball(x, 2.62, 0.4, 0.15, 0xffe2a0, { glow: 2.2, ol: 0.5 });
    },
  };

  SETS.condo = {
    name: 'Unit 3304: 450 square feet', w: 8.6, d: 5.6, h: 2.6, light: [0.94, 0.95, 1],
    spots: { door: [3.2, 1.2, PI + 0.6], exit: [3.4, 2.1], bed: [-2.6, 0.6, HALF], closet: [0.9, 1.9], chest: [-1.4, 1.8], mail: [-0.6, -1.7] },
    build(k, W, g) {
      shell(k, 8.6, 5.6, 2.6, 0xf0ece2, 0xbfb09a, { ceil: 0xfbf6ea, skirt: 0xffffff }); door(k, 3.4, 2.76, PI, 0x2a2a30); bed(k, W, -3.4, 1.4, PI, 0x5a6f8c, 1.2); k.at(0.9, 0, 2.5, PI, (q) => { q.box(0, 0, 0, 1.2, 2.1, 0.5, 0xfbf6ea); q.box(0, 0.06, 0.26, 1.1, 1.98, 0.04, 0xe9e4d6, { ol: 0.5 }); q.sign('CLOSET / DEN\n/ SECOND BEDROOM', 0, 1.6, 0.3, 0.9, 0.36, { bg: '#fbf1d8', fg: '#2a170c' }); }); W.box(0.9, 2.5, 1.2, 0.6, 0, 2.1); k.at(-1.4, 0, 2.4, PI, (q) => { q.rbox(0, 0, 0, 1.05, 0.42, 0.6, 0.06, 0x7a4a26); q.rbox(0, 0.4, 0, 1.1, 0.16, 0.66, 0.08, 0x8f5a30); q.box(0, 0.3, 0.32, 0.14, 0.18, 0.04, 0xf5c518, { ol: 0.5 }); }); W.box(-1.4, 2.4, 1.1, 0.66, 0, 0.56);
      // a wall of glass, and what it looks at
      k.box(0, 0, -2.74, 8.4, 2.6, 0.03, 0xa9c4d2, { ol: 0 }); k.box(0, 0.05, -2.71, 8.2, 2.5, 0.02, 0x8b98a8, { win: [2, 0.8, 0.9], ol: 0 }); for (let i = 0; i < 5; i++) k.box(-4.1 + i * 2.05, 0, -2.66, 0.08, 2.6, 0.08, 0x35353b, { ol: 0.4 }); k.box(0, 0, -2.66, 8.4, 0.08, 0.1, 0x35353b, { ol: 0.4 }); k.sign('YOUR LAKE VIEW\n(phase two, behind this tower)', 2.6, 1.7, -2.62, 1.9, 0.5, { bg: '#1f3a5f', fg: '#ffffff' });
      k.at(1.65, 0.75, -2.64, 0, (q) => { q.ball(0, 0.62, 0, 0.14, 0xc98a52); q.rbox(0, 0, 0, 0.36, 0.5, 0.04, 0.02, 0x8f2c3a); q.bar([0.16, 0.42, 0.02], [0.36, 0.72, 0.02], 0.045, 0xc98a52); });
      sofa(k, W, -0.6, -0.9, 0, 0x8b98a8, 1.8); k.rbox(-0.6, 0, 0.5, 0.9, 0.34, 0.5, 0.06, 0xe9e4d6); W.box(-0.6, 0.5, 0.9, 0.5, 0, 0.36); k.box(3.95, 0, -1.2, 0.6, 0.9, 2.2, 0x2a2a30); k.box(3.95, 0.9, -1.2, 0.66, 0.05, 2.3, 0xf3f1ea, { ol: 0.6 }); W.box(3.95, -1.2, 0.66, 2.3, 0, 1); k.box(4, 0.95, -0.6, 0.4, 0.3, 0.44, 0x8d959b); k.sign('OVEN\nDo not use. It is storage.', 3.63, 0.5, -1.4, 0.8, 0.3, { bg: '#fbf1d8', fg: '#b9242c', ry: -HALF });
      k.sign('CONDO FEES: $1,140\nIncludes: the lobby smell', 4.24, 1.9, 1.2, 1.3, 0.44, { bg: '#fbf1d8', fg: '#2a170c', ry: -HALF }); k.at(-4.2, 1.5, -1.2, HALF, (q) => { q.box(0, 0, 0, 1, 0.7, 0.04, 0x35353b); q.box(0, 0.05, 0.02, 0.9, 0.6, 0.02, 0x2f6fb0, { ol: 0 }); q.sign('BREATHE.\nQUIETLY.', 0, 0.35, 0.04, 0.8, 0.4, { bg: '#2f6fb0', fg: '#ffffff', border: 0 }); }); k.ball(0, 2.42, 0.4, 0.15, 0xffffff, { glow: 2.2, ol: 0.5 }); k.at(-2.2, 0, -2.2, 0, (q) => { q.cyl(0, 0, 0, 0.2, 0.15, 0.36, 0x4a4338); for (let i = 0; i < 6; i++) q.bar([0, 0.36, 0], [Math.cos(i) * 0.3, 0.9 + (i % 2) * 0.2, Math.sin(i) * 0.3], 0.03, 0x3f7a4c); });
    },
  };

  SETS.motel = {
    name: 'Room 9', w: 9.6, d: 6.8, h: 2.7, light: [1, 0.86, 0.88],
    spots: { door: [3.4, 1.7, PI + 0.5], exit: [3.6, 2.7], bed: [-2.2, 0.4, HALF], closet: [1.2, 2.5], chest: [-0.6, 2.4], mail: [3.9, -0.4], tenants: [0.4, -2.5] },
    build(k, W, g) {
      shell(k, 9.6, 6.8, 2.7, 0xf0b8c4, 0xa8326e, { ceil: 0xfbe6ea, skirt: 0xc9302c }); for (let i = 0; i < 22; i++) k.at(-4.4 + (i % 11) * 0.88, 0.6 + ((i / 11) | 0) * 1.1, -3.38, 0, (q) => { q.ball(-0.06, 0, 0, 0.08, 0xd8577a, { ol: 0 }); q.ball(0.06, 0, 0, 0.08, 0xd8577a, { ol: 0 }); }); door(k, 3.6, 3.36, PI, 0x8f2c3a);
      // the bed. It takes quarters
      k.at(-3.2, 0, 0.4, HALF, (q) => { q.cyl(0, 0, 0, 1.25, 1.3, 0.42, 0x8f2c3a, { n: 26 }); q.cyl(0, 0.4, 0, 1.2, 1.24, 0.24, 0xd8577a, { n: 26 }); q.rbox(0, 0.6, -0.7, 1.4, 0.2, 0.5, 0.09, 0xfffaf0); q.box(0, 0.3, -1.3, 2.6, 1.3, 0.16, 0xc9302c); q.ball(-0.5, 1.6, -1.3, 0.5, 0xc9302c); q.ball(0.5, 1.6, -1.3, 0.5, 0xc9302c); q.rbox(1.5, 0, -0.9, 0.5, 0.6, 0.5, 0.05, 0x7a4a26); q.box(1.5, 0.6, -0.9, 0.24, 0.3, 0.2, 0xb9c0c4); q.sign('25¢\nSHAKES', 1.5, 0.76, -0.78, 0.22, 0.2, { bg: '#c9302c', fg: '#ffffff' }); }); W.box(-3.4, 0.4, 2.6, 2.6, 0, 0.7);
      // the tub. It is a heart. The heart is cracked
      k.at(-0.9, 0, -2.1, 0, (q) => { for (const s of [-1, 1]) q.cyl(s * 0.52, 0, -0.2, 0.74, 0.7, 0.62, 0xd8577a, { n: 20 }); q.cyl(0, 0, 0.45, 0.66, 0.6, 0.62, 0xd8577a, { n: 20 }); for (const s of [-1, 1]) q.cyl(s * 0.52, 0.6, -0.2, 0.6, 0.6, 0.04, 0x9fdce8, { n: 20, ol: 0.3 }); q.cyl(0, 0.6, 0.45, 0.52, 0.52, 0.04, 0x9fdce8, { n: 20, ol: 0.3 }); for (let i = 0; i < 9; i++) q.ball(Math.cos(i * 2.3) * 0.7, 0.66, Math.sin(i * 1.7) * 0.45, 0.09 + (i % 3) * 0.04, 0xffffff, { ol: 0.3 }); q.bar([0.9, 0.62, 0.5], [1.05, 0, 0.72], 0.03, 0x4a2a2a); }); W.box(-0.9, -2, 2.6, 1.9, 0, 0.7); k.sign('NO LIFEGUARD\nNO LIFE', -0.9, 1.9, -3.36, 1.5, 0.5, { bg: '#fbf1d8', fg: '#8f2c3a' });
      closet(k, W, 1.2, 3.1, 1.3); chest(k, W, -0.6, 3.05); k.at(4.5, 0, -0.4, -HALF, (q) => { q.rbox(0, 0, 0, 1.8, 0.95, 0.6, 0.05, 0x7a4a26); q.box(0, 0.95, 0, 1.9, 0.06, 0.7, 0xf5c518, { ol: 0.6 }); q.box(-0.4, 1, 0, 0.5, 0.2, 0.36, 0x35353b); q.ball(0.5, 1.02, 0.1, 0.1, 0xf5c518); for (let i = 0; i < 9; i++) q.box(-0.6 + (i % 3) * 0.3, 1.5 + ((i / 3) | 0) * 0.26, -0.24, 0.08, 0.14, 0.04, 0xf5c518, { ol: 0.4 }); q.sign('FRONT DESK\nBack in 5 (days)', 0, 2.36, -0.24, 1.6, 0.4, { bg: '#24587c', fg: '#ffffff' }); }); W.box(4.45, -0.4, 0.8, 2, 0, 1.1);
      k.at(0.9, 0, -3.36, 0, (q) => { q.box(0, 0, 0, 0.95, 2.1, 0.08, 0x8f2c3a); q.sign('ROOM 8', 0, 1.6, 0.06, 0.5, 0.2, { bg: '#f5c518', fg: '#2a170c' }); q.ball(0.34, 1, 0.08, 0.05, 0xf5c518); }); k.at(2.6, 1.05, -3.36, 0, (q) => { q.box(0, 0, 0, 1.5, 1.05, 0.05, 0x35353b); q.sign('THE FALLS\n(photo, 1987)', 0, 0.52, 0.04, 1.36, 0.92, { bg: '#2f8fae', fg: '#ffffff', border: 0 }); }); k.ball(1.4, 2.5, 0.2, 0.18, 0xffd0d8, { glow: 2.2, ol: 0.5 });
    },
  };

  SETS.safehouse = {
    name: 'The safehouse', w: 11, d: 8.4, h: 2.5, light: [1, 0.88, 0.7],
    spots: { door: [3, 2, PI], exit: [3, 3.2], bed: [-3.7, -1.9, HALF], closet: [-1.4, -2.8], chest: [1.2, -2.8], mail: [4.4, -1.4], ree: [-0.4, 1.4, HALF], grey: [-3.9, 2.4, HALF] },
    build(k, W) {
      shell(k, 11, 8.4, 2.5, 0xb9a98a, 0x8a7766, { ceil: 0xcfc4b0, skirt: 0x6b5a50 }); for (let x = -5; x < 5.4; x += 0.7) k.box(x, 0, -4.18, 0.03, 2.5, 0.03, 0x9a8a6a, { ol: 0 }); k.rbox(-1.6, 0.008, 1.2, 4, 0.03, 2.8, 0.4, 0x3f5a6a, { ol: 0.4 }); door(k, 3, 4.16, PI, 0x2f7f8f); bed(k, W, -4.6, -2.6, 0, 0x5a3f9c, 1.1); closet(k, W, -1.4, -3.8, 1.4); chest(k, W, 1.2, -3.8); sofa(k, W, -1.8, 2.9, PI, 0xd9853b, 2.3); sofa(k, W, -4.6, 1.4, HALF, 0x6b5a48, 1.7);
      k.at(4.7, 0, -1.4, -HALF, (q) => { q.rbox(0, 0.72, 0, 2.6, 0.08, 0.9, 0.04, 0x8a5a3c); for (const a of [-1.1, 1.1]) q.box(a, 0, 0, 0.1, 0.72, 0.7, 0x5a3a26); q.box(0, 0.8, 0, 1.7, 0.01, 0.7, 0xf3e6cf, { ol: 0.3 }); for (let i = 0; i < 5; i++) q.box(-0.6 + i * 0.3, 0.815, Math.sin(i * 2) * 0.2, 0.24, 0.01, 0.03, 0xb9242c, { ol: 0, r: [0, i, 0] }); q.cyl(0.9, 0.8, 0.2, 0.07, 0.05, 0.16, 0xf3f1ea); }); W.box(4.7, -1.4, 0.9, 2.6, 0, 0.85); k.sign('PLAN A: DO NOT GET SHOT\nPLAN B: SEE PLAN A', 5.42, 1.5, -1.4, 2, 0.6, { bg: '#fbf1d8', fg: '#2a170c', ry: -HALF });
      k.rbox(-1.8, 0, -0.5, 1.5, 0.42, 0.44, 0.05, 0x4a4338); k.box(-1.8, 0.46, -0.52, 1.1, 0.72, 0.34, 0x35353b); k.box(-1.8, 0.52, -0.34, 0.94, 0.58, 0.02, 0x3f6f5a, { glow: 0.7, ol: 0 }); k.sign('NEXT BUS: 41 MIN\n(it said that yesterday)', -1.8, 0.82, -0.32, 0.86, 0.34, { bg: '#26232c', fg: '#ffb43a', border: 0 }); W.box(-1.8, -0.5, 1.5, 0.5, 0, 1.2);
      for (const [x, z, s] of [[4.6, 2.8, 1], [4, 3.4, 0.8], [4.8, 2, 0.7], [-5, 3.7, 0.9]]) k.box(x, 0, z, 0.7 * s, 0.6 * s, 0.6 * s, 0xc99a63, { ol: 0.7 }); W.box(4.5, 2.9, 1.3, 1.4, 0, 0.7); k.box(-1, 0.8, 4.14, 2.6, 1.2, 0.06, 0xf7f2e4, { ol: 0.5 }); for (let i = 0; i < 3; i++) k.box(-1, 0.86 + i * 0.38, 4.09, 2.6, 0.3, 0.05, 0x9c6a3c, { ol: 0.6, r: [0, 0, (i - 1) * 0.05] }); k.ball(-1.2, 2.34, 0.6, 0.14, 0xffe2a0, { glow: 2.2, ol: 0.5 });
    },
  };
  /** the same hall, eleven guests, one song */
  SETS.party = {
    ...SETS.sangeet, name: 'Carrots and Chains: the party', title: 'ROCKY BARS: LIVE\nCARROTS AND CHAINS', cover: true, light: [0.92, 0.78, 0.86],
    spots: { ...SETS.sangeet.spots, mic: [0, -3.4, 0], dad: [-10.2, 1.2, HALF], wash: [13.6, 1.8, HALF], washout: [12, 1.8, -HALF], in2: [-12.4, 7.4, HALF], in3: [-12.6, 3.6, HALF], in4: [-10.8, 6.2, HALF] },
    build(k, W, g) {
      SETS.sangeet.build.call(this, k, W, g); k.box(14.94, 0, 1.8, 0.12, 2.6, 1.6, 0xf7f2e4); k.box(14.88, 0.04, 1.8, 0.1, 2.4, 1.3, 0x6b9fd8); k.ball(14.8, 1.1, 1.3, 0.06, 0xf5c518, { lo: 1 }); k.sign('WASHROOM\nOccupied. Emotionally.', 14.86, 3, 1.8, 2.2, 0.66, { bg: '#fbf1d8', fg: '#24587c', ry: -HALF }); k.at(0, 0, -4.3, 0, (q) => { q.cyl(0, 0, 0, 0.24, 0.28, 0.05, 0x26232c); q.bar([0, 0.04, 0], [0, 1.42, 0], 0.02, 0x4a4f57); q.ball(0, 1.5, 0, 0.07, 0x26232c); });
      k.sign('800 INVITED\n11 CAME\n1 IS TRUCKDAD', 9.4, 3.4, -9.84, 3.4, 1.3, { bg: '#26232c', fg: '#ffd24a' }); for (const [x, z, r] of [[-6.4, 9, 0.2], [4.4, 9.2, -0.3]]) k.at(x, 0, z, PI + r, (q) => { q.box(0, 0, 0, 1.2, 2.2, 0.06, 0xc49a3a); q.sign('CARROTS\nAND\nCHAINS', 0, 1.5, 0.04, 1.06, 1, { bg: '#26232c', fg: '#f0792b' }); q.ball(0, 0.62, 0.04, 0.24, 0xc4732f, { ol: 0.6 }); });
    },
  };
  ST.homeParts = { bed, sofa, door, closet };
})();

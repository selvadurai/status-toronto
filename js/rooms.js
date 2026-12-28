/* Indoors. Each room is a small set, built the first time you walk in, far away from the city. While you are inside, the city is
   switched off. Room coordinates: x across, z towards the door you came in by. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: G, Kit, part, lerp, clamp } = ST, PI = Math.PI, HALF = PI / 2, OX = 4200;
  const col = { floor: 0x9a8a78, wall: 0xd8cbb0 };
  /** four walls with the inside faces towards you */
  const shell = (k, w, d, h, wall, floor, o = {}) => {
    k.box(0, -0.2, 0, w, 0.2, d, floor, { ol: 0 }); k.box(0, h, 0, w, 0.2, d, o.ceil || 0xcfc4b0, { ol: 0 }); const t = 0.3; for (const s of [-1, 1]) { if (!(o.open && o.open.includes(s < 0 ? 'w' : 'e'))) k.box(s * (w / 2 + t / 2), 0, 0, t, h, d + t * 2, wall, { ol: 0.4 }); if (!(o.open && o.open.includes(s < 0 ? 'n' : 's'))) k.box(0, 0, s * (d / 2 + t / 2), w, h, t, wall, { ol: 0.4 }); }
    const b = o.skirt || 0xf3ede0; for (const s of [-1, 1]) { k.box(s * (w / 2 - 0.02), 0, 0, 0.05, 0.14, d, b, { ol: 0.3 }); k.box(0, 0, s * (d / 2 - 0.02), w, 0.14, 0.05, b, { ol: 0.3 }); }
  };
  ST.shell = shell;
  const mattress = (k, x, z, ry, sheet, o = {}) => k.at(x, 0, z, ry, (q) => { q.rbox(0, 0.02, 0, 0.95, 0.22, 1.95, 0.12, 0xe9e2d0); q.rbox(0, 0.2, 0.25, 0.99, 0.1, 1.45, 0.14, sheet, { ol: 0.7 }); q.put(G.ball(1, 14, 8), 0xfbf6ea, { p: [0, 0.3, -0.72], s: [0.36, 0.1, 0.2], ol: 0.7 }); if (o.lump) q.put(G.ball(1, 16, 10), sheet, { p: [0.05, 0.32, 0.2], s: [0.36, 0.24, 0.72] }); });
  const shoe = (k, x, y, z, ry, c) => k.at(x, y, z, ry, (q) => { q.put(G.ball(1, 10, 7), c, { p: [0, 0.03, 0], s: [0.06, 0.06, 0.14], ol: 0.6 }); q.put(G.ball(1, 10, 6), 0xfffaf0, { p: [0, -0.012, 0.004], s: [0.064, 0.025, 0.15], ol: 0.6 }); });

  const SETS = {
    basement: {
      name: 'The basement', w: 11, d: 9.4, h: 2.35, light: [1.0, 0.86, 0.66],
      spots: { door: [3.6, 2.5, PI], cousin: [2.2, 2.9, -2.7], bunty: [-1.9, 1.2, 0.9], gurnoor: [0.5, 0.6, 0.3], harpreet: [-4.3, 2.2, 1.7], chest: [1.35, -3.3, PI], bed: [3.2, -3.3, -HALF], exit: [3.6, 3.7], closet: [4.15, -0.55, HALF] },
      build(k, W) {
        shell(k, 11, 9.4, 2.35, 0xcdbb98, 0x8a7766, { ceil: 0xb9ab92, skirt: 0x8a6a4a }); // panelling, like every basement since 1974
        for (let x = -5.2; x < 5.4; x += 0.62) k.box(x, 0, -4.69, 0.03, 2.35, 0.03, 0xa9916a, { ol: 0 }); k.rbox(-1, 0.005, 1.3, 4.6, 0.025, 3.2, 0.5, 0x7a3a3f, { ol: 0.4 }); k.rbox(-1, 0.012, 1.3, 4, 0.025, 2.6, 0.4, 0xb9785a, { ol: 0 });
        // the door, and the overflow from the pile outside
        k.box(3.6, 0, 4.66, 1.2, 2.1, 0.1, 0xf7f2e4, { ol: 0.5 }); k.box(3.6, 0.03, 4.62, 1, 2, 0.1, 0x8f2c3a); k.ball(3.2, 1, 4.54, 0.05, 0xf5c518, { lo: 1 }); k.rbox(3.6, 0.005, 3.9, 1.3, 0.03, 0.7, 0.1, 0x3b5a48); const C = [0xf3f1ea, 0xb9242c, 0x2b2b30, 0x3f6fa8, 0xf0792b, 0x2f7f4f]; for (let i = 0; i < 9; i++) shoe(k, 4.55 + (i % 3) * 0.24, 0.05, 4.4 - Math.floor(i / 3) * 0.34, PI + (i % 2) * 0.3, C[i % 6]);
        // seven mattresses. Yours is the one behind the duct.
        mattress(k, -4.7, -3.4, 0, 0x3f6fa8, { lump: 1 }); mattress(k, -3.3, -3.4, 0, 0x2f7f4f); mattress(k, -1.9, -3.4, 0, 0xb9242c, { lump: 1 }); mattress(k, -0.5, -3.4, 0, 0x6b4a86); mattress(k, 4.6, -3.5, 0, 0xf3b429); mattress(k, 3.2, -3.5, 0, 0x8fc2dc); mattress(k, -4.9, 0.4, 0, 0x5b6a78); for (const x of [-4.7, -3.3, -1.9, -0.5, 3.2, 4.6]) W.box(x, -3.5, 0.9, 1.7, 0, 0.3); W.box(-4.9, 0.4, 0.9, 1.8, 0, 0.3);
        k.rbox(1.35, 0, -4.2, 1.05, 0.42, 0.6, 0.06, 0x7a4a26); k.rbox(1.35, 0.4, -4.2, 1.1, 0.16, 0.66, 0.08, 0x8f5a30); k.box(1.35, 0.3, -3.88, 0.14, 0.18, 0.04, 0xf5c518, { ol: 0.5 }); k.sign('NOT YOURS', 1.35, 0.14, -3.88, 0.5, 0.13, { bg: '#fbf1d8', fg: '#b9242c' }); W.box(1.35, -4.2, 1.1, 0.66, 0, 0.56);
        // the duct everybody meets once
        k.box(0, 1.33, -1.75, 11, 0.42, 0.62, 0xb9c0c4); for (let x = -5; x < 5.5; x += 1.4) k.box(x, 1.31, -1.75, 0.08, 0.46, 0.66, 0x8d959b, { ol: 0.4 }); for (let i = 0; i < 7; i++) k.box(0.6 + i * 0.26, 1.36, -1.435, 0.13, 0.36, 0.012, i % 2 ? 0x26232c : 0xf3b429, { ol: 0 }); k.sign('MIND YOUR HEAD', 2.7, 1.54, -1.43, 1.3, 0.3, { bg: '#f3b429', fg: '#2a170c' }); W.box(0, -1.75, 11, 0.62, 0, 99, 1.33);
        // laundry, always damp
        k.bar([-5.4, 2.1, -0.9], [2.2, 2.1, -0.9], 0.012, 0xf3f1ea, { ol: 0.4 }); [[-4.3, 0x3f6fa8], [-3.5, 0xf3f1ea], [-2.7, 0xb9242c], [-1.8, 0x8d9299], [-0.9, 0xf0792b]].forEach(([x, c], i) => { k.box(x, 1.45, -0.9, 0.5, 0.65, 0.04, c, { ol: 0.7 }); if (i % 2 === 0) for (const s of [-1, 1]) k.box(x + s * 0.32, 1.8, -0.9, 0.2, 0.26, 0.04, c, { ol: 0.6 }); });
        // kitchen, such as it is
        k.box(-3.2, 0, 4.25, 0.78, 1.72, 0.72, 0xf3f1ea); k.box(-3.2, 1.12, 3.87, 0.74, 0.02, 0.03, 0x8d959b, { ol: 0 }); k.box(-2.92, 1.25, 3.86, 0.04, 0.3, 0.05, 0x8d959b, { ol: 0.4 }); k.sign('SHOWER\n4:40 NEW GUY\n5:00 BUNTY\n5:20 WHO?', -3.28, 1.42, 3.88, 0.46, 0.5, { bg: '#ffffff', fg: '#1f3a5f', ry: PI }); k.sign('RENT IS DUE', -3.24, 0.86, 3.88, 0.5, 0.18, { bg: '#f3b429', fg: '#b9242c', ry: PI }); W.box(-3.2, 4.25, 0.8, 0.75, 0, 1.72);
        k.box(-0.7, 0, 4.35, 3.6, 0.88, 0.62, 0xa9764a); k.box(-0.7, 0.88, 4.34, 3.7, 0.06, 0.68, 0xe9e2d0); k.box(-1.6, 0.94, 4.4, 0.6, 0.12, 0.45, 0x35353b, { ol: 0.6 }); k.cyl(-1.62, 1.05, 4.38, 0.17, 0.15, 0.2, 0xc9d2d6); k.box(0.1, 0.95, 4.5, 0.5, 0.36, 0.34, 0x4a4f57); for (let i = 0; i < 6; i++) k.cyl(-0.85 + i * 0.19, 0.94, 4.4, 0.07, 0.07, 0.2, [0xd98a2a, 0x8f9a3a, 0xb9242c][i % 3], { ol: 0.6 }); W.box(-0.7, 4.35, 3.6, 0.62, 0, 0.94);
        // sofa, television, and Harpreet's office
        k.at(-4.7, 0, 2.4, HALF, (q) => { q.rbox(0, 0.08, 0, 2, 0.36, 0.85, 0.2, 0x8a6a3a); q.rbox(0, 0.4, -0.34, 2, 0.5, 0.26, 0.12, 0x9a7a46); for (const s of [-1, 1]) q.rbox(s * 0.95, 0.1, 0, 0.26, 0.56, 0.86, 0.12, 0x9a7a46); }); W.box(-4.75, 2.4, 0.95, 2.1, 0, 0.44); W.box(-5.1, 2.4, 0.3, 2.1, 0, 0.92);
        k.box(5.2, 0, 1.1, 0.5, 0.5, 1.6, 0x5a3f2c); k.box(5.25, 0.5, 1.1, 0.14, 0.72, 1.2, 0x26232c); k.box(5.17, 0.56, 1.1, 0.02, 0.6, 1.08, 0x5fa8d0, { glow: 0.8, ol: 0 }); W.box(5.2, 1.1, 0.55, 1.6, 0, 1.2); k.cyl(-1.3, 0, 1.5, 0.42, 0.36, 0.38, 0xa9764a); k.cyl(-1.45, 0.38, 1.5, 0.09, 0.08, 0.12, 0xf3f1ea, { ol: 0.6 }); k.box(-1.1, 0.38, 1.4, 0.3, 0.03, 0.22, 0x8d959b, { ol: 0.5 }); W.circ(-1.3, 1.5, 0.42, 0.38);
        // one closet for five people
        ST.closet(k, W, 5.17, -0.56, 1.46, -HALF, { h: 1.95, cloth: 0x2f7f4f, sign: 'YOUR SIDE:\n40 CENTIMETRES' });
        // one window, one lightbulb
        k.box(1.6, 1.62, -4.66, 1.1, 0.5, 0.08, 0xf7f2e4, { ol: 0.6 }); k.box(1.6, 1.67, -4.62, 1, 0.4, 0.05, 0x9fc4da, { glow: 0.35, ol: 0 }); k.box(1.6, 1.67, -4.6, 1, 0.24, 0.05, 0xf7fafc, { ol: 0 }); k.sign('PUNJAB 2019\nCALENDAR', -4, 1.5, -4.64, 0.6, 0.66, { bg: '#f0792b', fg: '#fff' }); k.sign('NO SMOKING\nNO COOKING\nNO BREATHING LOUDLY\n- LANDLORD', 5.48, 1.55, 3, 0.9, 0.7, { bg: '#fbf1d8', fg: '#b9242c', ry: -HALF });
        for (const [x, z] of [[-0.6, 1.5], [2.7, -3]]) { k.bar([x, 2.35, z], [x, 2.05, z], 0.012, 0x26232c, { ol: 0.3 }); k.ball(x, 1.99, z, 0.075, 0xffe2a0, { glow: 2.6, ol: 0.5 }); }
      },
    },
    lobby: {
      name: 'Harbourview lobby', w: 16, d: 13, h: 4.6, light: [1, 0.96, 0.88], spots: { door: [0, 5.6, PI], desk: [-4.7, -1.2, 0.9], sign: [-3.3, 0.3], lift: [5.4, -5.3, PI], gold: [1.6, -5.2, PI], a: [-1.4, 1.6, 0], b: [2.2, 0.8, 0], c: [4.4, 3, -0.5], d: [0.4, -2.6, 0], exit: [0, 5.8] },
      build(k, W) {
        shell(k, 16, 13, 4.6, 0xe9e2d2, 0xd9d3c8, { ceil: 0xf7f2e4, skirt: 0xc49a3a }); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2) k.box(i * 2.2, 0.002, j * 2.5, 2.2, 0.01, 2.5, 0xc9c0b2, { ol: 0 }); k.rbox(0, 0.012, 2.4, 3, 0.02, 6.6, 0.3, 0x24304a, { ol: 0.4 });
        for (const x of [-5.4, 5.4]) k.box(x, 0.3, 6.46, 4.6, 3.8, 0.1, 0x9fc4da, { glow: 0.35 }); k.box(0, 0, 6.44, 3.4, 3.4, 0.12, 0xc49a3a); for (const s of [-1, 1]) k.box(s * 0.8, 0.06, 6.38, 1.5, 3.2, 0.1, 0x9fc4da, { glow: 0.4 });
        // the desk
        k.at(-4.3, 0, -0.4, 0.9, (q) => { q.rbox(0, 0, 0, 3.2, 1.05, 0.8, 0.3, 0x5a3a26); q.rbox(0, 1.05, 0, 3.4, 0.08, 1, 0.34, 0xf3ede0); q.sign('HARBOURVIEW', 0, 0.62, 0.41, 2, 0.4, { bg: '#5a3a26', fg: '#f3c14a' }); q.cyl(-1.1, 1.13, 0.1, 0.05, 0.09, 0.09, 0xf5c518, { ol: 0.6 }); q.box(0.6, 1.13, 0.05, 0.42, 0.03, 0.3, 0xfffaf0, { ol: 0.5 }); q.sign('SIGN HERE\nAND HERE', 0.6, 1.17, 0.05, 0.36, 0.26, { bg: '#fffaf0', fg: '#1f3a5f', rx: -HALF }); }); W.box(-4.3, -0.4, 3.2, 0.9, 0.9, 1.1);
        k.sign('DELIVERIES: SERVICE ENTRANCE', -7.94, 2.5, -0.5, 3.2, 0.5, { bg: '#24304a', fg: '#f3c14a', ry: HALF }); k.at(-6.6, 0, -4.9, 0.6, (q) => { q.rbox(0, 0, 0, 1.6, 0.4, 0.8, 0.2, 0xd9853b); }); W.box(-6.6, -4.9, 1.6, 0.8, 0.6, 0.4);
        // two elevators: theirs and yours
        const lift = (x, c, name, bg, fg) => { k.box(x, 0, -6.44, 2.2, 3, 0.14, c); for (const s of [-1, 1]) k.box(x + s * 0.46, 0.05, -6.36, 0.88, 2.6, 0.08, s > 0 ? 0xd9dfe2 : 0xcdd4d8, { ol: 0.6 }); k.box(x + 1.35, 1.1, -6.42, 0.18, 0.36, 0.06, 0x35353b, { ol: 0.5 }); k.ball(x + 1.35, 1.28, -6.37, 0.045, 0xffb43a, { glow: 2, lo: 1, ol: 0.3 }); k.sign(name, x, 3.3, -6.4, 2, 0.4, { bg, fg }); }; lift(1.6, 0xc49a3a, 'RESIDENTS', '#24304a', '#f3c14a'); lift(5.4, 0x8d959b, 'DELIVERIES + PETS', '#8f2c3a', '#ffffff'); k.sign('38', 1.6, 2.83, -6.34, 0.4, 0.26, { bg: '#26232c', fg: '#ffb43a' }); k.sign('38', 5.4, 2.83, -6.34, 0.4, 0.26, { bg: '#26232c', fg: '#ffb43a' });
        for (const [x, z] of [[-7.2, 5.4], [7.2, 5.4], [3.5, -5.9], [-1.2, -5.9]]) { k.cyl(x, 0, z, 0.34, 0.26, 0.6, 0xf3ede0); for (let i = 0; i < 6; i++) k.bar([x, 0.6, z], [x + Math.cos(i * 1.05) * 0.5, 1.5 + (i % 2) * 0.3, z + Math.sin(i * 1.05) * 0.5], 0.05, 0x3f7a4c); W.circ(x, z, 0.36, 1.6); }
        k.put(G.ball(1, 22, 14), 0xf3b429, { p: [6.6, 1.7, 0.4], s: [0.5, 0.75, 0.5] }); k.cyl(6.6, 0, 0.4, 0.5, 0.56, 1, 0xf7f2e4); W.circ(6.6, 0.4, 0.6, 2.4); k.sign('"MONEY, RESTING"\nBronze-ish. $90,000', 6.6, 0.55, 0.97, 0.7, 0.3, { bg: '#fbf1d8', fg: '#2a170c' }); for (const [x, z] of [[-3.5, 2], [3.5, 2], [-3.5, -3], [3.5, -3]]) k.ball(x, 4.5, z, 0.3, 0xfff2cc, { glow: 2, ol: 0.4 });
      },
    },
    hall: {
      name: 'Harbourview, floor 31', w: 2.8, d: 13, h: 2.9, light: [1, 0.93, 0.8], spots: { lift: [0, 5.4, PI], unit: [-0.75, -3.4, -HALF], bro: [-2.9, -3.2, HALF], hidden: [-3.4, -3.2, HALF], a: [0.3, 1.4, 0], b: [-0.3, 0, 0], c: [0.2, -5.4, 0], exit: [0, 5.8] },
      build(k, W, g) {
        shell(k, 2.8, 13, 2.9, 0xd9cdb8, 0x5a4a5c, { open: 'w', ceil: 0xf3ede0, skirt: 0x5a3a26 }); k.box(0, 0.004, 0, 1.7, 0.012, 13, 0x7a5a7c, { ol: 0 }); // the wall with the door that opens
        const wall = (z0, z1, y0 = 0, h = 2.9) => k.box(-1.55, y0, (z0 + z1) / 2, 0.3, h, Math.abs(z1 - z0), 0xd9cdb8, { ol: 0.4 }); wall(-6.5, -3.95); wall(-2.65, 6.5); wall(-3.95, -2.65, 2.25, 0.65);
        const door = (s, z, n) => { k.box(s * 1.38, 0, z, 0.06, 2.2, 1.15, 0x5a3a26, { ol: 0.6 }); k.box(s * 1.35, 0.02, z, 0.06, 2.12, 1, 0x3b4a5c); k.ball(s * 1.29, 1.02, z + 0.38, 0.045, 0xf5c518, { lo: 1 }); k.sign(n, s * 1.31, 1.62, z, 0.36, 0.17, { bg: '#fbf1d8', fg: '#2a170c', ry: -s * HALF }); }; door(1, 3, '3101'); door(-1, 1.2, '3102'); door(1, -1.4, '3103'); door(1, -4.9, '3105'); k.sign('3104', -1.38, 1.62, -2.32, 0.36, 0.17, { bg: '#fbf1d8', fg: '#2a170c', ry: HALF });
        k.box(0, 0, 6.44, 1.9, 2.5, 0.1, 0x8d959b); for (const s of [-1, 1]) k.box(s * 0.42, 0.04, 6.38, 0.8, 2.3, 0.08, 0xd9dfe2, { ol: 0.6 }); for (const z of [4.5, 1, -2.5, -5.6]) { k.box(1.36, 1.9, z + 1, 0.06, 0.3, 0.16, 0xf5c518, { ol: 0.4 }); k.ball(1.25, 2.06, z + 1, 0.1, 0xffe2a0, { glow: 2.2, ol: 0.4 }); } for (const [x, z, w] of [[-1.05, 3.4, 0.4], [-1.05, -0.6, 0.4]]) { k.cyl(x, 0, z, 0.2, 0.16, 0.5, 0x24304a); k.ball(x, 0.85, z, 0.32, 0x5c8a5a); W.circ(x, z, 0.26, 1.2); } k.sign('ART\n(leased)', 1.37, 1.6, 0.85, 0.8, 0.9, { bg: '#f0792b', fg: '#24304a', ry: -HALF });
        W.box(-1.55, 0, 0.3, 13); // you may look in, not walk in
        // unit 3104: heated floors, one guy, the whole city
        k.box(-6.2, -0.05, -3.2, 9, 0.06, 9, 0xc99a63, { ol: 0 }); k.box(-6.2, 3.4, -3.2, 9, 0.2, 9, 0xf7f2e4, { ol: 0 }); k.box(-6.2, 0, -7.8, 9, 3.4, 0.2, 0xeee8da, { ol: 0.4 }); k.box(-6.2, 0, 1.4, 9, 3.4, 0.2, 0xeee8da, { ol: 0.4 }); for (let i = 0; i <= 4; i++) k.box(-10.6, 0, -7.6 + i * 2.2, 0.12, 3.4, 0.14, 0x35353b, { ol: 0.5 }); k.box(-10.6, 0, -3.2, 0.14, 0.16, 9, 0x35353b); k.box(-10.6, 3.2, -3.2, 0.14, 0.2, 9, 0x35353b);
        k.at(-8.3, 0, -3.6, HALF, (q) => { q.rbox(0, 0.1, 0, 3.4, 0.42, 1.1, 0.25, 0xe9e4d6); q.rbox(0, 0.5, -0.42, 3.4, 0.42, 0.3, 0.14, 0xf7f2e4); }); k.rbox(-6.2, 0.005, -3.6, 3.6, 0.03, 3, 0.3, 0x9fb0a4, { ol: 0.4 }); k.rbox(-6.3, 0.3, -3.6, 1, 0.07, 1.6, 0.2, 0x35353b); k.cyl(-6.3, 0, -3.6, 0.1, 0.3, 0.3, 0x35353b); k.at(-7.6, 0, -6.6, 0.4, (q) => { q.cyl(0, 0, 0, 0.05, 0.05, 1.3, 0x35353b); q.bar([0, 1.3, 0], [0.5, 1.75, 0], 0.03, 0x35353b); q.ball(0.6, 1.7, 0, 0.18, 0xffe2a0, { glow: 2 }); }); k.cyl(-3.4, 0, -6.6, 0.32, 0.26, 0.5, 0xf3ede0); for (let i = 0; i < 7; i++) k.bar([-3.4, 0.5, -6.6], [-3.4 + Math.cos(i) * 0.6, 1.6 + (i % 3) * 0.25, -6.6 + Math.sin(i) * 0.6], 0.05, 0x3f7a4c); k.at(-4.6, 0, 0.4, PI, (q) => { q.box(0, 0, 0, 0.6, 1.1, 0.4, 0x26232c); q.cyl(0, 1.1, 0, 0.2, 0.2, 0.34, 0xd9dfe2); q.sign('PEDAL BIKE\n(for clothes)', 0, 0.7, -0.22, 0.5, 0.3, { bg: '#fbf1d8', fg: '#2a170c', ry: PI }); });
        // the view he gets to have
        const tex = ST.canvas(1536, 640, view); tex.colorSpace = T.SRGBColorSpace; const v = new T.Mesh(new T.CylinderGeometry(20, 20, 17, 32, 1, true, PI + 0.5, PI - 1), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false })); v.position.set(-3, 2.4, -3.2); g.add(v);
        const d = (this.door = new T.Group()), dk = new Kit(); dk.box(0, 0.02, 0.5, 0.07, 2.2, 1.2, 0x3b4a5c); dk.ball(0.08, 1.02, 0.98, 0.05, 0xf5c518, { lo: 1 }); dk.ball(-0.08, 1.02, 0.98, 0.05, 0xf5c518, { lo: 1 }); d.add(dk.build({ ink: ST.mat.ink })); d.position.set(-1.46, 0, -3.92); g.add(d); this.open = 0;
      },
      tick(dt) { const d = this.def.door; d.rotation.y = ST.damp(d.rotation.y, this.def.open ? -1.9 : 0, 6, dt); },
    },
  };
  /** the skyline at dusk from the thirty-first floor */
  function view(g, w, h) {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#26315e'); s.addColorStop(0.42, '#7a5a8c'); s.addColorStop(0.62, '#f0926a'); s.addColorStop(0.72, '#ffd08a'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#4f7fa4'; g.fillRect(0, h * 0.74, w, h * 0.26); g.fillStyle = 'rgba(255,208,138,.35)'; for (let i = 0; i < 40; i++) g.fillRect(ST.hash2(i, 1) * w, h * (0.75 + ST.hash2(i, 2) * 0.2), 30 + ST.hash2(i, 3) * 90, 3);
    for (const [n, c, base, tall] of [[34, '#6a5a86', 0.76, 0.32], [26, '#453f6c', 0.8, 0.46], [18, '#2b2a4c', 0.9, 0.52]]) for (let i = 0; i < n; i++) { const r = (q) => ST.hash2(i * 7 + q, n), W = 26 + r(1) * 46, H = h * tall * (0.3 + r(2) * 0.7), x = (i / n) * w + r(3) * 30 - 10, y = h * base - H; g.fillStyle = c; g.strokeStyle = '#1d1530'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, W, H + h, 5); g.fill(); g.stroke(); for (let a = 0; a < W - 12; a += 8) for (let b = 8; b < H; b += 11) if (ST.hash2(a + i * 31, b + n) > 0.52) { g.fillStyle = ST.hash2(b, a + i) > 0.25 ? '#ffd98a' : '#cfe3ee'; g.fillRect(x + 6 + a, y + b, 4, 6); } }
    const x = w * 0.47, y = h * 0.86; g.fillStyle = '#d9d3e4'; g.strokeStyle = '#1d1530'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x - 5, y - 160, x - 6, y - 330); g.lineTo(x + 6, y - 330); g.quadraticCurveTo(x + 5, y - 160, x + 20, y); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y - 336, 34, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff5a4a'; g.fillRect(x - 32, y - 337, 64, 5); g.fillStyle = '#d9d3e4'; g.fillRect(x - 4, y - 392, 8, 46); g.beginPath(); g.moveTo(x, y - 480); g.lineTo(x, y - 390); g.lineWidth = 5; g.stroke();
  }

  class Rooms {
    constructor(G) { this.G = G; this.made = {}; this.now = null; }
    /** put us in a room. The city goes away until we leave. */
    enter(id, at = 'door') {
      const G = this.G, W = G.world, def = SETS[id] || (SETS[id] = G.stores.room(id)); if (!this.made[id]) { const i = Object.keys(this.made).length, ox = OX + i * 260, k = new Kit(), g = new T.Group(), R = { box: (x, z, w, d, yaw = 0, top, base) => W.box(ox + x, z, w, d, yaw, top, base), circ: (x, z, r, top) => W.circ(ox + x, z, r, top) }; /* rooms have their own sheet of signs, so the city's never runs out */ const street = ST.atlas; if (!this.signs || this.signs.y > 1560) { this.signs = new ST.Atlas(2048, 2048); this.signs.mat.emissiveIntensity = 0.3; } ST.atlas = this.signs; try { def.build(k, R, g); g.add(k.build()); } finally { ST.atlas = street; } g.position.x = ox; g.userData.keep = true; G.scene.add(g); for (const s of [-1, 1]) { R.box(s * (def.w / 2 + 0.5), 0, 1, def.d + 2); R.box(0, s * (def.d / 2 + 0.5), def.w + 2, 1); } this.made[id] = { id, def, g, ox, name: def.name, x0: ox - def.w / 2, x1: ox + def.w / 2, z0: -def.d / 2, z1: def.d / 2, y: 0, h: def.h }; }
      if (!this.now) { G.outAt = { x: G.focus.x, z: G.focus.z }; this.hidden = G.scene.children.filter((c) => c.visible && !c.userData.keep && !c.isLight); for (const c of this.hidden) c.visible = false; G.people.clear(); G.traffic.clear(); } for (const r in this.made) this.made[r].g.visible = r === id; const R = (this.now = this.made[id]); G.indoors = R; ST.snow.value = 0; W.inside = def.light; W.setHour(W.hour); G.scene.background = new T.Color(0x1a1512); if (at) { const p = this.spot(at); G.player.warp(p.x, p.z, p.yaw, 0); G.rig.behind(true); G.rig.pitch = 0.2; } G.maps.tv = null; return R;
    }
    spot(n) { const s = Array.isArray(n) ? n : this.now.def.spots[n], R = this.now; return { x: R.ox + s[0], z: s[1], y: 0, yaw: s[2] || 0 }; }
    leave() { if (!this.now) return; const G = this.G; for (const r in this.made) this.made[r].g.visible = false; for (const c of this.hidden) if (c.parent) c.visible = true; this.hidden = []; this.now = null; G.indoors = null; ST.snow.value = G.world.S.snow; G.world.inside = null; G.world.setHour(G.world.hour); G.scene.background = null; }
    update(dt) { if (this.now && this.now.def.tick) this.now.def.tick.call(this.now, dt); }
  }
  ST.Rooms = Rooms; ST.SETS = SETS; ST.skyview = view;
})();

/* Trains and subways: the WENT line between Brampton and Union, the subway, the transit map, fares, and what happens to people who skip
   them. Words, prices and the map itself are in data/transit.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, pick, Kit, g: G3, SETS, shell } = ST, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), esc = ST.esc, fare = (n) => (n % 1 ? '$' + n.toFixed(2) : ST.money(n)), Train = ST.Train;
  const LINE = { x: -885, z: -162, far: 333.5, hold: 45 }, PLAT = [-912, -848, -173.6, -164.75], TOP = 0.4, C = ST.C;

  // ---------------------------------------------------------------- what stands outside
  /** clear the ground for the Brampton station and its track, and make it solid */
  ST.City.prototype.wentstop = function (p, id) {
    const W = this.w, x = LINE.x, z = LINE.z; this.take(x, -173, 92, 30); this.take(-725, z, 420, 9); this.take(-544, z, 62, 14); this.door(id, x, -180.4, PI, 1.4, 6);
    this.w.pad([[x - 22, -188.6], [x + 22, -188.6], [x + 22, -173], [x - 22, -173]], 0x8b8a90, 0.7); this.w.pad([[-934, -188.6], [-908.6, -188.6], [-908.6, -175.4], [-934, -175.4]], 0x6b6970, 0.72); this.w.pad([[-934, -165.2], [-516, -165.2], [-516, -158.8], [-934, -158.8]], 0x7d756c, 0.8); for (const i of [0, 1, 3]) this.parking.push({ x: -930 + i * 5.6, z: -181, yaw: 0 });
    W.box((PLAT[0] + PLAT[1]) / 2, (PLAT[2] + PLAT[3]) / 2, PLAT[1] - PLAT[0], PLAT[3] - PLAT[2], 0, TOP); for (const s of [-1, 1]) W.box(x + s * 4.9, -177.8, 6.2, 5, 0, 99); for (let i = -3; i <= 3; i++) W.circ(x + i * 9 + (i ? 0 : 4.5), -172.4, 0.16, 5).thin = true; W.box(x + 9.6, -173, 0.8, 0.7, 0, 1.9); W.box(x - 12, -172.6, 2.4, 0.7, 0, 0.95); W.box(x + 19, -172.6, 2.4, 0.7, 0, 0.95); W.box(-934.6, z, 1, 5, 0, 1.6); W.box(-544, z - 3.9, 58, 0.8, 0, 9); W.box(-544, z + 3.9, 58, 0.8, 0, 9); W.box(-515.5, z, 0.8, 8, 0, 9);
  };
  ST.City.prototype.ttsstop = function (p, id) { const ry = ((p.yaw || 0) * PI) / 180; this.take(p.x, p.z, 9, 9); this.door(id, p.x, p.z, ry, 4.2, 6); this.padAt(p.x, p.z, ry, 9, 10, 0x8b8a90, 0.7); this.w.box(p.x, p.z, 4.4, 5.6, ry, 99); };

  const signs = () => (signs.a = signs.a || new ST.Atlas(1024, 1024)), inkless = (f) => { const a = ST.atlas; ST.atlas = signs(); const k = new Kit(); try { f(k); return k.build(); } finally { ST.atlas = a; } };
  const TEAL = Train.TEAL, CREAM = Train.CREAM, S1 = { bg: '#1d8f7a', fg: '#fff8e6', edge: '#fff8e6' }, S2 = { bg: '#fbf1d8', fg: '#14594d' };
  const bench = (k, x, z, ry, y = 0) => k.at(x, y, z, ry, (q) => { q.box(0, 0.42, 0, 2.2, 0.08, 0.52, 0xa9764a); q.box(0, 0.62, -0.24, 2.2, 0.36, 0.07, 0xa9764a); for (const s of [-0.95, 0.95]) q.box(s, 0, 0, 0.09, 0.44, 0.46, 0x3b3a3d); });
  const machine = (k, x, z, ry, y = 0, c = TEAL) => k.at(x, y, z, ry, (q) => { q.rbox(0, 0, 0, 0.8, 1.8, 0.55, 0.08, c); q.box(0, 1.02, 0.28, 0.56, 0.42, 0.04, 0x17151b, { ol: 0.6 }); q.box(0, 1.06, 0.305, 0.48, 0.34, 0.01, 0x8fd8c4, { glow: 1, ol: 0 }); q.box(-0.12, 0.78, 0.28, 0.28, 0.06, 0.05, 0x17151b, { ol: 0.4 }); q.box(0.2, 0.7, 0.28, 0.12, 0.16, 0.05, 0xf3b429, { ol: 0.4 }); q.sign('TICKETS', 0, 1.62, 0.29, 0.66, 0.2, { bg: '#fff8e6', fg: '#14594d' }); });
  const station = (k) => {
    const x = LINE.x, z = LINE.z, brick = 0xa8543c, stone = 0xe9dcc0;
    for (const s of [-1, 1]) { k.rbox(x + s * 4.9, 0, -177.8, 6.2, 4.6, 5, 0.3, brick); k.box(x + s * 4.9, 0, -177.8, 6.4, 0.5, 5.2, stone, { ol: 0.6 }); for (const f of [-1, 1]) { k.box(x + s * 5.1, 1.2, -177.8 + f * 2.5, 3.4, 2, 0.14, stone, { ol: 0.6 }); k.box(x + s * 5.1, 1.35, -177.8 + f * 2.56, 3, 1.7, 0.1, 0x9fc4da, { win: [5, 1, 1.7], glow: 0.7, ol: 0.4 }); } }
    k.box(x, 3.4, -177.8, 3.9, 1.2, 4.9, brick); k.box(x, 3.25, -177.8, 3.9, 0.16, 5.1, stone, { ol: 0.6 }); k.roof(x, 4.6, -177.8, 17, 2.1, 6.4, TEAL); k.rbox(x, 4.6, -177.8, 3.4, 7, 3.4, 0.2, brick); k.box(x, 11.4, -177.8, 3.9, 0.4, 3.9, stone); k.put(G3.cone(1, 1, 4), TEAL, { p: [x, 12.9, -177.8], s: [2.9, 2.3, 2.9], r: [0, PI / 4, 0] }); k.ball(x, 14.4, -177.8, 0.22, C.gold);
    for (const [a, b, ry] of [[0, -1.76, PI], [0, 1.76, 0], [-1.76, 0, -HALF], [1.76, 0, HALF]]) k.at(x + a, 9.6, -177.8 + b, ry, (q) => { q.put(G3.cyl(1.1, 1.1, 0.1, 24), 0xfff8e6, { r: [HALF, 0, 0] }); q.box(0, -0.06, 0.07, 0.1, 0.8, 0.05, 0x2a170c, { ol: 0 }); q.box(0.22, -0.05, 0.07, 0.5, 0.1, 0.05, 0x2a170c, { ol: 0 }); });
    k.sign('BRAMPTON STATION', x, 4.1, -180.32, 7.6, 0.9, { ...S1, ry: PI }); k.sign('WENT', x, 7, -179.52, 2.8, 0.9, { ...S2, ry: PI }); k.sign('TRAINS TO UNION\nand, one day, back', x + 5.1, 0.9, -180.36, 3, 0.62, { ...S2, ry: PI }); k.sign('WAITING ROOM\nCLOSED WHILE WAITING', x - 5.1, 0.9, -180.36, 3, 0.62, { ...S2, ry: PI });
    // the platform, its yellow line, and a roof that covers most of it
    const w = PLAT[1] - PLAT[0], cx = (PLAT[0] + PLAT[1]) / 2, d = PLAT[3] - PLAT[2], cz = (PLAT[2] + PLAT[3]) / 2; k.box(cx, 0, cz, w, TOP, d, 0xb9b6ae); k.box(cx, TOP, PLAT[3] - 0.5, w, 0.02, 0.36, 0xf3b429, { ol: 0, snow: 0 }); k.box(cx, 3.9, -169.9, w - 4, 0.24, 6, TEAL); k.box(cx, 4.14, -169.9, w - 4.4, 0.12, 5.6, CREAM, { ol: 0 });
    for (let i = -3; i <= 3; i++) { const u = x + i * 9 + (i ? 0 : 4.5); k.cyl(u, TOP, -172.4, 0.11, 0.13, 3.5, 0x14594d, { n: 8 }); k.bar([u, 3.2, -172.4], [u, 3.9, -170.6], 0.05, 0x14594d); k.box(u, 3.78, -169.9, 1.6, 0.1, 0.24, 0xffffff, { glow: 1.6, ol: 0.3 }); }
    for (const u of [-13, 13]) for (const f of [0, 1]) k.sign('BRAMPTON', x + u, 3.1, -168.6 + (f ? -0.05 : 0.05), 3.6, 0.6, { ...S1, ry: f ? PI : 0 }); for (const u of [-13, 13]) k.box(x + u, 2.76, -168.6, 3.7, 0.68, 0.07, 0x14594d, { ol: 0.6 });
    machine(k, x + 9.6, -173, 0, TOP); bench(k, x - 12, -172.6, 0, TOP); bench(k, x + 19, -172.6, 0, TOP); k.box(x + 5.6, 2, -172.5, 2.6, 1.3, 0.12, 0x17151b, { ol: 0.7 }); for (const u of [-1.1, 1.1]) k.cyl(x + 5.6 + u, TOP, -172.5, 0.05, 0.05, 1.7, 0x14594d, { n: 7 }); k.sign('UNION   4:47\nNOW 5:12\nNOW 5:31', x + 5.6, 2.65, -172.42, 2.44, 1.14, { bg: '#17151b', fg: '#ffb43a', border: 0 }); k.sign('PLEASE STAND BEHIND\nTHE YELLOW LINE\nWHICH IS UNDER THE SNOW', x - 5.6, 1.9, -172.32, 2.6, 0.9, S2);
    // track, a buffer at one end and a very short tunnel at the other
    for (let u = -932; u < -516; u += 1.9) k.box(u, 0, z, 0.32, 0.09, 3, 0x6b4a34, { ol: 0, snow: 0 }); for (const s of [-1, 1]) k.box(-725, 0.08, z + s * 0.85, 416, 0.1, 0.12, 0x9aa4ad, { ol: 0.3, snow: 0 }); k.box(-934.6, 0, z, 0.9, 1.5, 3.6, 0xb9242c); k.sign('THE END\n(of the line)', -934.12, 0.85, z, 3, 1, { bg: '#fbf1d8', fg: '#b9242c', ry: HALF });
    for (const s of [-1, 1]) k.box(-544, 0, z + s * 3.9, 58, 6.4, 0.8, 0xa9a598); k.box(-544, 6.2, z, 58, 0.8, 9, 0x8f9a72); k.box(-515.4, 0, z, 0.8, 6.4, 8.6, 0xa9a598); k.box(-572.6, 5.7, z, 1, 1.7, 9.6, 0xcfc9ba); for (const s of [-1, 1]) k.box(-572.6, 0, z + s * 4, 1, 5.8, 1.6, 0xcfc9ba); k.box(-560, 0, z, 0.2, 6.2, 7, 0x1d1b20, { ol: 0 }); k.sign('TUNNEL\n58 METRES. 9 YEARS.', -573.14, 6.5, z, 6.4, 1.3, { ...S2, ry: -HALF });
  };
  /** a hole in the ground with a roof on it */
  const entrance = (name) => (k) => {
    k.box(0, 0, -2.6, 4.4, 1.1, 0.3, 0xb9b6ae); for (const s of [-1, 1]) { k.box(s * 2.05, 0, 0, 0.3, 1.1, 5.5, 0xb9b6ae); k.box(s * 2.05, 1.1, 0, 0.08, 1.5, 5.3, 0x9fc4da, { glow: 0.4, ol: 0.5 }); for (const z of [-2.6, 2.6]) k.box(s * 2.05, 0, z, 0.2, 2.7, 0.2, 0x5a2f86); } k.box(0, 1.1, -2.6, 4, 1.5, 0.08, 0x9fc4da, { glow: 0.4, ol: 0.5 }); k.box(0, 2.6, 0.2, 5, 0.22, 6.4, 0x5a2f86); k.box(0, 2.82, 0.2, 4.6, 0.1, 6, 0xf3b429, { ol: 0.4 });
    k.box(0, 0.01, 0.1, 3.8, 0.02, 5, 0x17151b, { ol: 0, snow: 0 }); for (let i = 0; i < 6; i++) k.box(0, 0.02, 2.3 - i * 0.62, 3.7, 0.03, 0.42, [0x8d8f92, 0x74767a, 0x5b5d62, 0x45464b, 0x313237, 0x232428][i], { ol: 0, snow: 0 }); k.sign(name, 0, 2.24, 2.86, 3.7, 0.62, { bg: '#5a2f86', fg: '#fff8e6', edge: '#f3b429' });
    k.cyl(2.9, 0, 2.9, 0.08, 0.1, 3.4, 0x3b3a3d, { n: 8 }); k.put(G3.cyl(0.62, 0.62, 0.16, 24), 0xf3b429, { p: [2.9, 3.7, 2.9], r: [HALF, 0, 0] }); for (const f of [0, 1]) k.sign('TTS', 2.9, 3.7, 2.9 + (f ? -0.1 : 0.1), 0.92, 0.4, { bg: '#5a2f86', fg: '#fff8e6', border: 0, ry: f ? PI : 0 });
  };

  // ---------------------------------------------------------------- Union, inside
  SETS.unionhall = {
    name: 'Union Station', w: 30, d: 20, h: 8.4, light: [1, 0.95, 0.84], spots: { door: [0, 7.6, PI], exit: [0, 9.2], tick: [4.6, -0.6], off: [-0.6, -3, 0], sub: [-11.6, -0.2], up: [-10.4, 1.6, HALF] },
    build(k, W, g) {
      const R = ST.game.data.transit.hall; shell(k, 30, 20, 8.4, 0xe4d8bd, 0xcfc4b0, { ceil: 0xe9e0cb, skirt: 0x8a6a4a }); for (let x = -14; x <= 14; x += 2) for (let z = -3; z <= 9; z += 2) if (((x + z + 40) / 2) % 2 < 1) k.box(x, 0.002, z, 2, 0.01, 2, 0xb9a98c, { ol: 0 });
      // the way out, under a window that has seen several plans
      for (const x of [-1.5, 0, 1.5]) { k.box(x, 0, 9.92, 1.4, 2.7, 0.14, 0x7c4522); k.box(x, 0.3, 9.84, 1, 2.1, 0.06, 0x9fc4da, { glow: 0.6, ol: 0.5 }); } k.sign('FRONT STREET', 0, 3.1, 9.82, 4.4, 0.55, { bg: '#24304a', fg: '#fff8e6', ry: PI }); for (const x of [-9.5, 0, 9.5]) { k.box(x, 3.7, 9.94, 5.4, 3.6, 0.1, 0xfff8e6, { ol: 0.6 }); for (const u of [-1.75, 0, 1.75]) k.box(x + u, 3.85, 9.88, 1.6, 3.3, 0.06, 0xa9d4e4, { glow: 0.9, ol: 0.5 }); }
      for (const x of [-7, 7]) for (const z of [-2.2, 4.4]) { k.cyl(x, 0, z, 0.5, 0.58, 8.4, 0xd9cbb0, { n: 14 }); k.box(x, 0, z, 1.4, 0.4, 1.4, 0xb9a98c); W.box(x, z, 1.3, 1.3, 0, 99); k.box(x, 7.8, z, 1.5, 0.5, 1.5, 0xb9a98c); } for (const x of [-10.5, -3.5, 3.5, 10.5]) k.ball(x, 7.2, 2.4, 0.42, 0xfff0c4, { glow: 2.2, ol: 0.4 });
      // information, machines, benches
      k.rbox(9.4, 0, 1.2, 3.4, 1.1, 1.5, 0.6, 0x24304a); k.rbox(9.4, 1.1, 1.2, 3.6, 0.08, 1.7, 0.7, 0xf3ede0); k.sign(R.desk, 9.4, 1.5, 1.2, 2.6, 0.56, { bg: '#fbf1d8', fg: '#b9242c' }); k.sign(R.desk, 9.4, 1.5, 1.18, 2.6, 0.56, { bg: '#fbf1d8', fg: '#b9242c', ry: PI }); W.box(9.4, 1.2, 3.5, 1.6, 0, 1.2);
      for (const x of [4.1, 5.1]) { machine(k, x, -1.5, 0); W.box(x, -1.5, 0.85, 0.6, 0, 1.85); } for (const [x, z, ry] of [[-3.6, 3.6, 0], [3.6, 5.4, PI], [12.6, 6.6, -HALF]]) { bench(k, x, z, ry); W.box(x, z, 2.2, 0.6, ry, 0.5); }
      // the board, which is a work of fiction
      k.box(-1.2, 3.2, -3.7, 8.4, 3, 0.26, 0x17151b); k.sign(R.board, -1.2, 4.7, -3.55, 8.1, 2.75, { bg: '#17151b', fg: '#ffb43a', border: 0, px: 60 }); for (const x of [-5, 2.6]) k.bar([x, 6.2, -3.7], [x, 8.4, -3.7], 0.05, 0x3b3a3d); k.sign('PLATFORM 26 OF 1', 9.6, 3.9, -4.1, 4, 0.6, S1); k.box(9.6, 3.55, -4.2, 4.1, 0.7, 0.1, 0x14594d, { ol: 0.6 }); for (const x of [7.9, 11.3]) k.bar([x, 4.2, -4.2], [x, 8.4, -4.2], 0.04, 0x3b3a3d);
      // the track, and the train standing at it
      k.box(0, 0.003, -7.2, 30, 0.01, 5.2, 0x4a474a, { ol: 0 }); k.box(0, 0.006, -4.3, 30, 0.012, 0.34, 0xf3b429, { ol: 0 }); for (let i = 0; i < 6; i++) k.sign(['NEXT STOP: BRAMPTON', 'HOMES FROM $1.4M\nWALK TO TRAIN (90 MIN)', 'RYDR EATS\nBE YOUR OWN BOSS'][i % 3], -12.5 + i * 5, 5.8, -9.95, 4, 1.4, [{ bg: '#1d8f7a', fg: '#fff8e6' }, { bg: '#fbf1d8', fg: '#8f2c3a' }, { bg: '#d9661a', fg: '#fff8e6' }][i % 3]);
      const t = new T.Group(); [[8.85, 0], [-8.85, 1]].forEach(([z, cab]) => { const c = new T.Group(), q = new Kit(); Train.coach(q, cab); c.add(q.build({ ink: ST.mat.ink }), Train.glass()); for (const d of [-1, 1]) { const o = Train.leaf(1, d), s = Train.leaf(-1, d); o.m.position.z = d * 0.97; c.add(o.m, s.m); } c.position.z = z; t.add(c); }); t.rotation.y = -HALF; t.position.set(4, 0.03, -7.2); g.add(t); W.box(0, -7.2, 30, 4.7, 0, 99);
      // down to the subway
      k.at(-12.6, 0, -0.2, HALF, (q) => { q.box(0, 0.004, 0, 3.6, 0.01, 4.2, 0x17151b, { ol: 0 }); for (let i = 0; i < 6; i++) q.box(0, 0.012, 1.8 - i * 0.6, 3.5, 0.02, 0.42, [0x8d8f92, 0x74767a, 0x5b5d62, 0x45464b, 0x313237, 0x232428][i], { ol: 0 }); for (const s of [-1, 1]) { q.box(s * 1.95, 0, 0, 0.22, 1.1, 4.4, 0xb9b6ae); q.bar([s * 1.95, 1.2, 2.2], [s * 1.95, 1.2, -2.1], 0.05, 0xf3b429); } q.box(0, 2.6, 1.6, 4.2, 0.8, 0.2, 0x5a2f86); q.sign('SUBWAY · LINE 1', 0, 3, 1.72, 3.9, 0.6, { bg: '#5a2f86', fg: '#fff8e6', border: 0 }); for (const s of [-1, 1]) q.box(s * 1.95, 0, 1.6, 0.2, 2.6, 0.2, 0x5a2f86); }); W.box(-13, -0.2, 3.2, 4.3, 0, 99);
      k.sign('PLEASE DO NOT FEED\nTHE CONSULTANTS', 14.94, 2.4, 3, 2.6, 0.8, { bg: '#f3b429', fg: '#2a170c', ry: -HALF }); k.sign('LOST AND FOUND\n(mostly lost)', -14.94, 2.4, 5.4, 2.6, 0.8, { bg: '#24304a', fg: '#fff8e6', ry: HALF });
    },
  };

  // ---------------------------------------------------------------- the ride: the coach stays put and the province goes by
  const TILE = 46, SLOTS = 5, scenery = {
    homes: (k, r) => { for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const z = -17 + i * 11.4, c = [0xb0563c, 0xc9a06a, 0x9a8a78, 0xa8745c][(r() * 4) | 0]; k.box(s * 21, -1, z, 9, 5.2, 7.6, c, { win: [2, 2.2, 2.6] }); k.roof(s * 21, 4.2, z, 8.4, 2.6, 9.6, 0x5b4a44, {}); } k.box(s * 12, -1, 0, 0.12, 1.6, TILE, 0xa9764a, { ol: 0.4 }); k.cyl(s * 9, -1, -8, 0.12, 0.16, 9, 0x6b4a34, { n: 6 }); k.box(s * 9, 7.2, -8, 2.4, 0.16, 0.16, 0x6b4a34); } },
    works: (k, r) => { for (const s of [-1, 1]) { k.box(s * 26, -1, -9, 20, 7, 20, [0x9fb4bc, 0xc4c0b4, 0xb7a78c][(r() * 3) | 0], { win: [3, 5, 4] }); k.sign(['SELF STORAGE\nSTORE YOURSELF', 'DRYWALL WORLD', 'MATTRESS SITUATION', 'TILES TILES TILES'][(r() * 4) | 0], s * 15.9, 3.6, -9, 12, 2.4, { bg: s > 0 ? '#24304a' : '#8f2c3a', fg: '#fff8e6', ry: -s * HALF }); for (let i = 0; i < 3; i++) k.rbox(s * 16, -1, 7 + i * 5.4, 2.2, 1.5, 4.4, 0.4, [0xb9242c, 0x3f6fa8, 0xf3f1ea][i]); k.cyl(s * 10, -1, 14, 0.12, 0.16, 9, 0x4a4f57, { n: 6 }); } },
    towers: (k, r) => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const h = 22 + r() * 34; k.rbox(s * (22 + r() * 9), -1, -15 + i * 15, 11, h, 10.6, 1.4, [0x9fb4bc, 0x8fa9b4, 0xb7a78c, 0xc4c0b4][(r() * 4) | 0], { win: [1, 2.4, 3] }); } k.box(s * 10, -1, 0, 0.3, 2.2, TILE, 0x8d8f92, { ol: 0.4 }); if (s > 0) { k.cyl(16, -1, 6, 0.5, 0.6, 34, 0xf3b429, { n: 6 }); k.box(16, 32, 0, 1, 1, 26, 0xf3b429); } } },
    trees: (k, r) => { for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const x = s * (9 + r() * 20), z = -21 + i * 5 + r() * 2, h = 4 + r() * 4; k.cyl(x, -1, z, 0.12, 0.2, 1.4, 0x6b4a34, { n: 6 }); k.cone(x, 0, z, 1.5, h, 0x35614a, { n: 8, top: 0x6f9a86 }); } } },
  };
  SETS.coach = {
    name: 'WENT train', w: 4.3, d: 17, h: 2.84, light: [1, 0.97, 0.88], spots: { door: [0, 4.6, PI], insp: [0, 7.6, PI] },
    build(k, W, g) {
      Train.coach(k, false); g.add(Train.glass()); for (const s of [-1, 1]) for (const d of [-1, 1]) g.add(Train.leaf(s, d).m); for (const q of Train.SEATS) W.box(q.x, q.z - q.d * 0.05, 1.2, 0.76, 0, 1.4); ['PLEASE GIVE UP YOUR SEAT\nTO SOMEONE LUCKIER', 'NEXT STOP:\nAPPROXIMATELY'].forEach((t, i) => k.sign(t, (i ? 1 : -1) * 2.02, 2.5, i ? -2 : 2, 2.6, 0.42, { bg: '#14594d', fg: '#fff8e6', ry: i ? -HALF : HALF })); for (const e of [-1, 1]) k.box(0, 0, e * 8.36, 1.2, 2.2, 0.06, 0x14594d);
      const r = ST.seeded(31), P = {}; for (const n in scenery) { const q = new Kit(); scenery[n](q, r); P[n] = q.build(); } this.out = []; for (let i = 0; i < SLOTS; i++) { const o = new T.Group(), kinds = {}; for (const n in P) { kinds[n] = P[n].clone(); o.add(kinds[n]); } g.add(o); this.out.push({ o, kinds, z: (i - 2) * TILE, n: '' }); } const b = new Kit(); for (const s of [-1, 1]) for (const x of [4.6, 5.5]) b.box(s * x, -1.05, 0, 0.12, 0.1, TILE * SLOTS, 0x9aa4ad, { ol: 0 }); g.add(b.build()); this.land = [0xe6ecea, 0x8fae6a].map((c) => { const q = new Kit(); for (const s of [-1, 1]) q.box(s * 31, -1.3, 0, 56, 0.2, TILE * SLOTS, c, { ol: 0 }); const m = q.build(); g.add(m); return m; });
    },
    tick(dt) { const t = ST.game.transit.trip; ST.game.transit.scroll(this.def.out, t ? t.v : 0, dt); },
  };

  class Transit {
    constructor(G) { this.G = G; ST.game = G; this.R = G.data.transit; this.cast = []; this.stops = {}; const P = G.map.places; for (const id in this.R.map.stations) if (P[id] && P[id].build === 'tts') this.stops[id] = { p: P[id] }; }
    get S() { return this.G.save; }
    get pass() { return !!this.S.flags.pass; }
    clear() { const G = this.G; this.trip = null; this.ticket = null; for (const id of this.cast) G.people.dismiss(id); this.cast = []; if (this.waiting) { this.waiting = false; } }
    actor(id, look, x, z, yaw, o) { const a = this.G.people.actor(id, look, x, z, yaw, o); this.cast.push(id); return a; }
    crowd(ids) { for (const id of this.cast.slice()) { this.G.people.dismiss(id); } this.cast = []; if (ids) ids(); }
    busy() { const G = this.G, R = this.R.went; if (G.police.stars) { G.sound.play('no'); G.ui.toast(R.stars); return true; } if (G.missions.now) { G.sound.play('no'); G.ui.toast(R.busy); return true; } return false; }

    // ---------------------------------------------------------------- every frame
    update(dt) {
      const G = this.G, f = G.focus, B = G.map.places.wentB; if (this.trip) this.riding(dt); if (this.now === 'hall' && G.indoors) this.strolls(); this.look = (this.look || 0) - dt; if (this.train) { const near = !G.indoors && Math.hypot(LINE.x - f.x, LINE.z - f.z) < 620; if (near || this.train.mode !== 'away') this.train.update(dt, G); } if (this.look > 0) return; this.look = 0.4; signs().mat.emissiveIntensity = ST.atlas.mat.emissiveIntensity;
      if (G.indoors) return; const d = Math.hypot(B.x - f.x, B.z - f.z); if (!this.brampton && d < 420) { this.brampton = inkless(station); G.scene.add(this.brampton); const t = ST.atlas; ST.atlas = signs(); this.train = new Train({ ...LINE, hold: this.R.went.hold, w: G.world }); ST.atlas = t; G.scene.add(this.train.g); this.train.onGone = () => { if (this.ticket === 'wentB' && !this.trip) G.ui.toast(this.R.went.left, 5); }; } if (this.brampton) this.brampton.visible = d < 520;
      for (const id in this.stops) { const o = this.stops[id], q = Math.hypot(o.p.x - f.x, o.p.z - f.z); if (!o.g && q < 200) { o.g = inkless(entrance(o.p.short || o.p.name.toUpperCase())); o.g.position.set(o.p.x, 0, o.p.z); o.g.rotation.y = o.p.yaw; G.scene.add(o.g); } if (o.g) o.g.visible = q < 380; }
      const want = d < 75 && !G.missions.now && G.playing && !this.trip; if (want && !this.waiting) { this.waiting = true; this.R.wait.forEach(([look, x, z, yaw, arms], i) => { const a = this.actor('wait' + i, look, x, z, yaw, { floor: TOP }); if (arms) a.char.pose.arms = arms; }); } else if (!want && this.waiting) { this.waiting = false; this.crowd(); }
    }

    // ---------------------------------------------------------------- what is here
    door(p) {
      const G = this.G, P = G.map.places, car = G.player.car; if (car || G.missions.now) return null; const W = this.R.went, t = this.train;
      if (p.x > PLAT[0] && p.x < PLAT[1] && p.z > PLAT[2] - 1.6 && p.z < PLAT[3] + 0.6) { if (t && t.here && p.z > -169.6 && Math.abs(p.x - LINE.x) < 17.5) return { label: W.board.replace('%s', W.stops.union), run: () => (this.ticket === 'wentB' ? this.ride('wentB', 'union') : this.buy('wentB', 'union')) }; if (Math.hypot(p.x - LINE.x - 9.6, p.z + 172.4) < 2) return { label: 'Tickets', run: () => this.buy('wentB', 'union') }; }
      if (hop(P.union.door, p) < 3) return { label: 'Go in: Union Station', run: () => this.hall('door') }; for (const id in this.stops) if (hop(this.stops[id].p.door, p) < 2.4 && !G.shut(this.stops[id].p.x, this.stops[id].p.z)) return { label: this.R.tts.enter.replace('%s', this.R.map.stations[id].name), run: () => !this.busy() && this.map(id, true) }; return null;
    }
    inside(p) {
      const G = this.G, id = G.rooms.now && G.rooms.now.id, W = this.R.went; if (id === 'coach') return this.trip && !this.trip.stop ? { label: W.sleep.replace('%s', W.stops[this.trip.to]), run: () => this.arrive() } : null; if (id !== 'unionhall') return null; const at = (n, r) => hop(G.rooms.spot(n), p) < r, x = p.x - G.rooms.now.ox;
      if (at('exit', 1.7)) return { label: this.R.hall.exit, run: () => this.street() }; if (at('tick', 1.7)) return { label: 'Tickets', run: () => this.buy('union', 'wentB') }; if (at('sub', 1.9)) return { label: this.R.hall.subway, run: () => !this.busy() && this.map('union', true) }; if (p.z < -2.9 && x > -9) return { label: W.board.replace('%s', W.stops.wentB), run: () => (this.ticket === 'union' ? this.ride('union', 'wentB') : this.buy('union', 'wentB')) }; return null;
    }

    // ---------------------------------------------------------------- Union
    hall(spot) { const G = this.G; G.busy = true; G.sound.play('door'); return G.ui.wipe('', '', () => this.toHall(spot), 150).then(() => { G.busy = false; }); }
    toHall(spot) {
      const G = this.G, H = this.R.hall, u = G.map.places.union; this.waiting = false; this.crowd(); if (this.brampton) this.brampton.visible = false; G.rooms.enter('unionhall', spot); G.outAt = { x: u.door.x, z: u.door.z }; this.now = 'hall'; const ox = G.rooms.now.ox; H.crowd.forEach(([look, x, z, yaw, arms], i) => { const a = this.actor('hall' + i, look, ox + x, z, yaw); if (arms) a.char.pose.arms = arms; }); H.walkers.forEach(([look, pts], i) => { const a = this.actor('hallw' + i, look, ox + pts[0][0], pts[0][1], 0); a.path = pts; a.leg = 0; });
    }
    strolls() { const ox = this.G.rooms.now.ox; for (const id of this.cast) { const a = this.G.people.actors[id]; if (a && a.path && a.state === 'idle') { a.leg = (a.leg + 1) % a.path.length; a.go(ox + a.path[a.leg][0], a.path[a.leg][1], { speed: 1.3 }); } } }
    async street() { const G = this.G, u = G.map.places.union; G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { this.crowd(); this.now = null; G.rooms.leave(); G.player.warp(u.door.x, u.door.z + 1.6, 0); G.rig.behind(true); G.settle(); }, 150); G.busy = false; G.store(true); }

    // ---------------------------------------------------------------- tickets
    /** pay, or do not */
    buy(from, to) {
      const G = this.G, W = this.R.went, X = G.stores, free = this.pass, name = W.stops[to]; if (this.busy()) return; if (this.ticket === from) { G.ui.toast(from === 'union' ? W.here.replace('%s', name) : W.coming.replace('%s', name), 4); if (this.train && from === 'wentB') this.train.call(); return; } const near = from === 'union' || (this.train && this.train.here);
      const p = G.ui.panel(W.name, `<p class="lead">“${esc(pick(W.says))}”</p><div class="stack">${free ? X.row(W.pass, W.passabout, 0, 'pass') : X.row(`${W.buy}: ${name}`, W.buyabout, W.price, 'buy') + X.row(W.jump, W.jumpabout, 0, 'jump')}</div><p class="purse" style="margin-top:12px;font-weight:700">You have ${ST.money(this.S.cash)}</p><div class="acts"><button class="big alt" data-map>Transit map</button></div>`, { thin: true, id: 'tickets' });
      p.querySelector('[data-map]').onclick = () => { G.sound.play('ui'); this.map(from); }; p.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => { const how = b.dataset.buy; if (how === 'buy') { if (this.S.cash < W.price) return; G.pay(-W.price); G.sound.play('coin'); } else G.sound.play(how === 'pass' ? 'ding' : 'jump'); this.ticket = from; this.dodge = how === 'jump'; G.ui.shut(); G.setPaused(false); if (near && this.asked) { this.asked = false; } if (from === 'wentB') { if (this.train) this.train.call(); G.ui.toast((near ? W.here : W.coming).replace('%s', name), 5); } else G.ui.toast(W.here.replace('%s', name), 5); }));
    }

    // ---------------------------------------------------------------- the ride
    async ride(from, to) {
      const G = this.G, W = this.R.went; if (this.busy()) return; const dodge = this.dodge; G.busy = true; G.sound.play('chime'); await G.ui.wipe('', '', () => { this.ticket = null; this.waiting = false; this.crowd(); if (this.brampton) this.brampton.visible = false; if (this.train) this.train.g.visible = false; const at = G.map.places[from].door; G.rooms.enter('coach', 'door'); G.outAt = { x: at.x, z: at.z }; this.now = 'coach'; const D = SETS.coach, ox = G.rooms.now.ox;
        const T0 = (this.trip = { from, to, t: 0, T: W.ride, v: 0, said: 0, dodge, caught: dodge && Math.random() < W.caught, slow: Math.random() < 0.45, dir: to === 'union' ? 1 : -1 }); D.out.forEach((o, i) => { o.z = (i - (SLOTS - 1) / 2) * TILE; this.dress(o, T0); }); G.scene.background = G.world.fogC.clone(); D.land[0].visible = G.world.S.snow > 0.4; D.land[1].visible = !D.land[0].visible; const night = G.world.hour < 6.5 || G.world.hour > 20; if (night) G.scene.background.multiplyScalar(0.5);
        const seats = Train.SEATS; this.R.riders.forEach(([look, i, arms], n) => { if (Math.random() < 0.2) return; const s = seats[i], a = this.actor('ride' + n, look, ox + s.x + (s.x > 0 ? 0.24 : -0.24), s.z + s.d * 0.02, s.d > 0 ? 0 : PI, { floor: 0.4, y: 0.4, ghost: true }), q = a.char.pose; q.sit = 1; a.char.sit = 1; if (arms) q.arms = arms; });
      }, 250); G.busy = false; G.stats.trains = (G.stats.trains || 0) + 1;
    }
    /** which scenery goes on this tile: suburbs at one end, towers at the other */
    dress(o, t) { const k = clamp(t.t / t.T, 0, 1), p = t.dir > 0 ? k : 1 - k, r = Math.random(), n = p < 0.3 ? (r < 0.75 ? 'homes' : 'trees') : p < 0.62 ? (r < 0.6 ? 'works' : r < 0.8 ? 'trees' : 'homes') : r < 0.82 ? 'towers' : 'works'; o.n = n; for (const q in o.kinds) o.kinds[q].visible = q === n; o.o.position.z = o.z; o.o.rotation.y = r < 0.5 ? 0 : PI; }
    scroll(L, v, dt) { const t = this.trip; for (const o of L) { o.z -= v * dt; if (o.z < -TILE * (SLOTS / 2)) { o.z += TILE * SLOTS; if (t) this.dress(o, t); } o.o.position.z = o.z; } }
    riding(dt) {
      const G = this.G, t = this.trip, W = this.R.went, name = W.stops[t.to]; if (!G.indoors || G.rooms.now.id !== 'coach') { this.trip = null; return; } if (G.busy || t.stop) return; t.t += dt; const k = t.t / t.T, halt = t.slow && k > 0.4 && k < 0.53; t.v = ST.damp(t.v, halt ? 0 : k > 0.92 ? 9 : 30, halt ? 1.6 : 0.9, dt); if (t.v > 5 && !G.sound.limit('clack', 30000 / t.v / 1.1)) G.sound.play('clack', { v: 0.16 }); const rig = G.rig; rig.roll = Math.sin(G.time * 2.1) * 0.004 * (t.v / 30) * G.calm;
      const L = W.talk; if (t.said < L.length && k > L[t.said][0]) { const s = L[t.said++]; if (s[0] !== 0.42 || t.slow) { G.sound.play('chime', { v: 0.5 }); G.ui.toast(s[1].replace('%s', name), 5); } } if (t.caught && k > 0.3 && !t.met) { t.met = true; this.inspector(); } if (k >= 1) this.arrive();
    }
    async inspector() {
      const G = this.G, I = this.R.went.inspector, W = this.R.went, s = G.rooms.spot('insp'), a = this.actor('insp', I.who, s.x, G.player.pos.z > 0 ? -7.6 : 7.6, 0, { ghost: true, floor: 0 }); let tries = 0; while (this.trip && tries++ < 60) { const P = G.player.pos, d = hop(a.pos, P); if (d < 1.6) break; a.go(clamp(P.x, s.x - 0.3, s.x + 0.3), P.z, { speed: 2, near: 1.2 }); await G.sleep(150); } if (!this.trip || !G.playing) return; const P = G.player.pos; a.state = 'idle'; a.face(P.x, P.z); G.player.lookAt = a.pos; a.char.pose.arms = 'point';
      const fine = (say = I.no) => { const n = Math.min(this.S.cash, W.fine); G.pay(-n); G.sound.play('till'); G.ui.toast(say.replace('%s', ST.money(n)), 6); }, done = () => { G.player.lookAt = null; a.char.pose.arms = 'swing'; a.go(s.x, P.z > 0 ? 7.8 : -7.8, { speed: 1.4 }); }; G.ui.choice(I.title, I.says, I.acts.map(([l, k]) => [l, () => { if (k === 'pay') fine(I.paid); else if (Math.random() < (k === 'new' ? 0.45 : 0.55)) G.ui.toast(k === 'new' ? I.okay : I.ok, 6); else fine(); done(); }]));
    }
    async arrive() {
      const G = this.G, t = this.trip, W = this.R.went, name = W.stops[t.to]; if (!t || t.stop) return; t.stop = true; G.busy = true; G.sound.play('chime'); await G.ui.wipe(name, pick(W.arrived), () => { const h = G.world.hour + W.minutes / 60; if (h >= 24) this.S.day++; G.world.setHour(h % 24); this.trip = null; this.crowd(); G.rig.roll = 0; G.player.lookAt = null; this.dodge = false; if (t.to === 'union') { G.rooms.leave(); this.toHall('off'); return; } this.now = null; G.rooms.leave(); const q = this.train; if (!this.brampton) { G.focusAt = new T.Vector3(LINE.x, 0, LINE.z); this.look = 0; this.update(0); G.focusAt = null; } this.brampton.visible = true; if (this.train) { const m = this.train; m.mode = 'dwell'; m.s = 0; m.v = 0; m.t = 12; m.doors = 1; m.held = false; m.g.visible = true; m.place(); } G.player.warp(LINE.x + 4.2, -167.4, PI, TOP); G.rig.behind(true); G.settle(); G.maps.know(['wentB']); }, 700); G.busy = false; G.store(true); G.event('train', t.to);
    }

    // ---------------------------------------------------------------- the map
    /** here: the station you are standing in, if any. ride: open it ready to travel */
    map(here, ride) {
      const G = this.G, M = this.R.map, N = M.stations, X = (id) => G.map.places[id], lock = (id) => N[id].soon || (id !== 'union' && X(id) && G.shut(X(id).x, X(id).z) && (G.maps.lockAt(X(id).x, X(id).z) || {}).opens) || ''; let sel = null;
      const dot = (id) => { const s = N[id], off = lock(id), r = s.big ? 13 : 10, a = s.mid ? 'middle' : s.end ? 'end' : 'start'; return `<g class="st ${off ? 'off' : ''} ${sel === id ? 'sel' : ''} ${here === id ? 'me' : ''}" data-st="${id}" role="button" tabindex="0" aria-label="${esc(s.name)}${here === id ? ', you are here' : ''}${off ? ', closed' : ''}"><circle class="tap" cx="${s.x}" cy="${s.y}" r="34"/><circle class="dot" cx="${s.x}" cy="${s.y}" r="${r}"/><text x="${s.tx}" y="${s.ty}" text-anchor="${a}">${esc(s.name)}</text></g>`; };
      const draw = () => {
        const svg = `<svg class="tmap" viewBox="0 0 480 530" aria-label="${esc(M.title)}"><rect class="lake" x="0" y="462" width="480" height="68"/><text class="lk" x="466" y="512" text-anchor="end">Lake Ontario</text>${M.lines.map((l) => `<path d="${l.d}" stroke="${l.color}" stroke-width="${l.w}" ${l.dash ? `stroke-dasharray="${l.dash}"` : ''}/>`).join('')}${Object.keys(N).map(dot).join('')}</svg>`, key = `<div class="tkey">${M.lines.map((l) => `<span><i style="background:${l.color}${l.dash ? ';opacity:.55' : ''}"></i>${esc(l.name)}</span>`).join('')}</div>`; let info = `<p class="lead">${here ? `${M.you}: ${esc(N[here].name)}. ` : ''}${M.lead}</p>`;
        if (sel) { const s = N[sel], off = lock(sel), net = here && N[here].net.find((n) => s.net.includes(n)), price = this.pass ? 0 : net ? this.R[net].price : 0, say = here === sel ? this.R.tts.same : off ? M.shut.replace('%s', off) : s.say, go = here && here !== sel && !off && net; info = `<h3>${esc(s.name)}</h3><p>${esc(say)}</p>${here && here !== sel && !off && !net ? `<p>${esc(M.wrong)}</p>` : ''}<div class="acts">${go ? (net === 'went' ? `<button class="big" data-went>${esc(this.R.went.name)}: tickets</button>` : `<button class="big" data-go ${this.S.cash < price ? 'disabled' : ''}>${M.ride} · ${price ? fare(price) : 'free'}</button>${price ? `<button class="big alt" data-jump>${this.R.tts.jump}</button>` : ''}`) : ''}${here !== sel && X(sel) ? `<button class="${go ? 'small' : 'big alt'}" data-pin>${M.pin}</button>` : ''}</div>`; }
        const p = G.ui.panel(M.title, `<div class="tgrid"><div>${svg}</div><div class="tinfo">${info}${key}</div></div>`, { id: 'transit' }); p.querySelectorAll('[data-st]').forEach((e) => { const f = () => { sel = e.dataset.st; G.sound.play('ui'); draw(); }; e.onclick = f; e.onkeydown = (q) => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); f(); } }; });
        const on = (s, f) => { const b = p.querySelector(s); if (b) b.onclick = f; }; on('[data-pin]', () => { const q = X(sel).door || X(sel); G.maps.way = { x: q.x, z: q.z }; G.maps.replan(true); G.sound.play('goal'); G.ui.shut(); G.setPaused(false); G.ui.toast(`Pin set: ${N[sel].name}.`); }); on('[data-went]', () => { G.ui.shut(); G.setPaused(false); if (here === 'union') this.buy('union', 'wentB'); else this.buy('wentB', 'union'); }); on('[data-go]', () => { if (this.S.cash < this.R.tts.price && !this.pass) return; this.tunnel(here, sel); }); on('[data-jump]', () => this.tunnel(here, sel, true));
      }; draw();
    }
    /** the subway: somewhere else, a little later */
    async tunnel(from, to, jump) {
      const G = this.G, R = this.R.tts, N = this.R.map.stations; G.ui.shut(); G.setPaused(false); if (this.busy()) return; let fine = 0; if (jump) { G.sound.play('jump'); if (Math.random() < R.caught) { fine = Math.min(this.S.cash, R.fine); } } else { if (!this.pass) G.pay(-R.price); G.sound.play('ding'); } G.busy = true; G.sound.play('chime', { v: 0.7 });
      await G.ui.wipe(N[to].name, fine ? R.caughtsay.replace('%s', ST.money(fine)) : pick(R.wipes), () => { if (fine) G.pay(-fine); const h = G.world.hour + R.minutes / 60; if (h >= 24) this.S.day++; G.world.setHour(h % 24); this.crowd(); G.rooms.leave(); this.now = null; if (to === 'union') { this.toHall('up'); return; } const q = X(G, to); G.player.warp(q.door.x + Math.sin(q.yaw) * 0.6, q.door.z + Math.cos(q.yaw) * 0.6, q.yaw); this.look = 0; this.update(0); G.rig.behind(true); G.settle(); G.maps.know([to]); }, fine ? 2400 : 1500); G.busy = false; G.stats.subways = (G.stats.subways || 0) + 1; G.store(true);
    }
    /** somewhere to stand for the codes that bring you here */
    arriveAt(id) { if (id === 'union') { this.toHall('door'); return true; } if (id === 'wentB') { this.look = 0; } return false; }
  }
  const X = (G, id) => G.map.places[id];
  ST.Transit = Transit;
})();

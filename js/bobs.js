/* Uncle Bob's Trucking School on Steeles Avenue in Brampton: a yard, a loading dock, a truck in the wall and five lessons. The lessons are odd
   missions with three steps of their own: slalom, dock and cruise. Prices, lessons, jokes: data/bobs.json. He is not Uncle Bobby. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, esc, clamp, wrap, damp, lerp } = ST, PI = Math.PI, HALF = PI / 2, V3 = T.Vector3, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), put = (s, o) => s.replace(/%(\w)/g, (_, k) => (o[k] === undefined ? '' : o[k]));
  const DARK = 0x26232c, CREAM = 0xfff8e6, ORANGE = 0xf0792b, BLUE = 0x24587c, RED = 0xb9242c, GOLD = 0xf3b429, STEEL = 0x9aa1a8, SKIN = 0xb06a38;
  /** the yard, in metres. The dock is at its east end; bay 1 is the one near the street */
  const YARD = { x0: -755, x1: -621, z0: -186.8, z1: -167.6 }, FACE = -628, BAYS = [-182.2, -177.8, -173.4], HALFL = 6.25;

  // ================================================================== the school truck, painted by somebody's nephew
  const band = (k, y, side) => { for (let i = 0; i < 21; i++) k.box(side * 1.262, y, -5.95 + i * 0.42, 0.02, 0.17, 0.3, [GOLD, RED, 0x2f7f4f, 0x2f6fb0][i % 4], { ol: 0 }); };
  const paint = (k, R) => {
    for (const s of [-1, 1]) { k.sign(R.paint[0], s * 1.275, 2.62, -1.75, 7.6, 0.86, { bg: '#fff3d6', fg: '#b9242c', ry: s * HALF, border: 0 }); k.sign(R.paint[1], s * 1.275, 1.5, -1.75, 5.4, 0.5, { bg: '#fff3d6', fg: '#24587c', ry: s * HALF, border: 0 }); band(k, 3.3, s); band(k, 1.02, s); }
    k.sign(R.paint[2], 0, 3.02, -6.225, 2.2, 0.62, { bg: '#f3b429', fg: '#b9242c', ry: PI }); k.sign(R.paint[3], 0, 2.1, -6.225, 2.1, 0.86, { bg: '#fff3d6', fg: '#24587c', ry: PI }); k.sign('L', 0.82, 1.3, -6.235, 0.5, 0.5, { bg: '#ffffff', fg: '#d8323a', ry: PI }); k.sign('L', 0.8, 1.32, 6.32, 0.46, 0.46, { bg: '#ffffff', fg: '#d8323a' });
    for (let i = 0; i < 9; i++) k.ball(-0.96 + i * 0.24, 2.98 - Math.sin((i / 8) * PI) * 0.2, 5.0 + Math.sin((i / 8) * PI) * 0.12, 0.1, i % 2 ? GOLD : ORANGE, { lo: 1, ol: 0.5 }); k.sign(R.paint[4], 0, 3.38, 4.35, 2, 0.34, { bg: '#24587c', fg: '#ffd24a' }); k.box(0, 3.18, 4.3, 2.06, 0.4, 0.08, BLUE, { ol: 0.6 });
  };
  const spawned = ST.Fleet.prototype.spawn; ST.Fleet.prototype.spawn = function (id, o) { const v = spawned.call(this, id, o); if (id === 'bobtruck' && v && ST.game && ST.game.data.bobs) { const k = new Kit(); paint(k, ST.game.data.bobs); v.chassis.add(k.build({ ink: ST.mat.inkThin })); } return v; };

  // ================================================================== the yard
  /** a head, and what holds it together */
  const uncle = (k, x, y, z, s) => k.at(x, y, z, 0, (q) => {
    q.ball(0, 1.5 * s, 0, 1.5 * s, SKIN); q.put(Geo.ball(1, 12, 9), SKIN, { p: [0, 1.3 * s, 1.5 * s], s: [0.32 * s, 0.36 * s, 0.4 * s] }); for (const a of [-1, 1]) { q.put(Geo.ball(1, 10, 8), SKIN, { p: [a * 1.46 * s, 1.4 * s, 0], s: [0.2 * s, 0.36 * s, 0.28 * s] }); q.put(Geo.cyl(0.46 * s, 0.46 * s, 0.1 * s, 20), 0xfffaf0, { p: [a * 0.6 * s, 1.72 * s, 1.36 * s], r: [HALF, 0, a * 0.3] }); q.ball(a * 0.6 * s, 1.7 * s, 1.44 * s, 0.17 * s, DARK, { lo: 1, ol: 0 }); q.put(Geo.ball(1, 14, 9), 0xa5a7aa, { p: [a * 0.56 * s, 0.92 * s, 1.44 * s], s: [0.72 * s, 0.26 * s, 0.3 * s], r: [0, a * 0.25, a * -0.24] }); q.put(Geo.box(0.62 * s, 0.13 * s, 0.14 * s), 0x8d8f92, { p: [a * 0.6 * s, 2.3 * s, 1.3 * s], r: [0, 0, a * 0.16] }); }
    q.put(Geo.box(0.9 * s, 0.2 * s, 0.06 * s), 0xffffff, { p: [0, 0.56 * s, 1.33 * s] }); q.dome(0, 1.95 * s, -0.05 * s, 1.56 * s, BLUE); q.put(Geo.cyl(1.1 * s, 1.1 * s, 0.1 * s, 22), BLUE, { p: [0, 2.12 * s, 1.35 * s], r: [0.12, 0, 0] }); q.ball(0, 3.5 * s, -0.05 * s, 0.14 * s, GOLD, { lo: 1 });
  });
  ST.City.prototype.bobs = function (p, id) {
    const R = this.shops.bobs, S = R.signs, ry = (p.yaw = ((p.yaw || 0) * PI) / 180), Y = YARD, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2, W = 16, D = 10.8, H = 4.7, f = D / 2; this.take(cx, cz, Y.x1 - Y.x0 + 1, Y.z1 - Y.z0 + 0.6); this.door(id, p.x, p.z - f, ry, 1.3, 4.6); this.w.pad([[Y.x0, Y.z0], [Y.x1, Y.z0], [Y.x1, Y.z1], [Y.x0, Y.z1]], 0x777b82);
    { const k = new Kit(true); paint(k, R); } // his nephew's lettering goes on the sheet now, not while you drive
    this.add(p.x, p.z, ry, (k) => {
      k.rbox(0, 0, 0, W, H, D, 0.3, 0xffdf9a); k.box(0, H - 0.1, 0, W + 0.5, 0.4, D + 0.5, RED); k.box(0, 0, f + 0.02, W, 0.7, 0.1, BLUE, { ol: 0.4 }); this.solid(k, 0, 0, W, D, H); uncle(k, -4.7, H + 0.3, 1.4, 1.02); k.box(2.2, H + 0.4, f - 0.9, 9.6, 2.5, 0.3, BLUE); for (const x of [-1.4, 5.8]) k.bar([x, H + 0.4, f - 2.6], [x, H + 2.3, f - 1], 0.09, DARK);
      // the truck in the wall. It is load-bearing now
      if (!k.dry) k.at(4.7, 0, f + 3.3 - HALFL, 0, (q) => { for (const b of ST.BODY.truck({ size: [12.5, 2.5, 3.7], cab: '#2f7f86' })) q.parts.push({ ...b, m: q.m.clone() }); for (const s of [-1, 1]) q.put(Geo.cyl(0.5, 0.5, 0.36, 18), 0x232126, { p: [s * 1.05, 0.5, 5.3], r: [0, 0, HALF] }); }); this.solid(k, 4.7, f + 1.65, 2.6, 3.4, 3.2);
      for (let i = 0; i < 11; i++) { const a = (i / 10) * PI, x = 4.7 + Math.cos(a) * 1.75, y = 0.5 + Math.sin(a) * 3.05; k.put(Geo.box(0.62, 0.4, 0.3), i % 2 ? 0xc9763f : 0xb5612e, { p: [x, y, f + 0.1], r: [0, 0, a * 1.7 + i] }); } for (const [x, z, a] of [[3, 0.9, 0.4], [6.5, 1.3, 1.2], [6.3, 0.6, 2], [2.9, 2, 0.8]]) k.box(x, 0, f + z, 0.42, 0.2, 0.24, 0xb5612e, { r: [0, a, 0], ol: 0.6 });
    }, (k) => {
      k.sign(S[0], 2.2, H + 1.98, f - 0.73, 9.2, 1.15, { bg: '#24587c', fg: '#ffd24a', glow: 1, border: 0 }); k.sign(S[1], 2.2, H + 0.95, f - 0.73, 8.6, 0.62, { bg: '#24587c', fg: '#ffffff', border: 0, glow: 0.5 });
      k.box(0, 0, f + 0.05, 2.3, 2.9, 0.24, RED); for (const s of [-0.48, 0.48]) k.box(s, 0.06, f + 0.16, 0.9, 2.3, 0.1, 0xfff0d8, { glow: 0.6, ol: 0.6 }); k.sign('OFFICE', 0, 2.62, f + 0.2, 1.7, 0.4, { bg: '#b9242c', fg: '#ffffff', border: 0 }); k.box(-4.8, 0.95, f + 0.05, 4.2, 2, 0.2, RED); k.box(-4.8, 1.08, f + 0.14, 3.9, 1.74, 0.1, 0xffe2b0, { glow: 0.7, ol: 0.3 }); k.sign(S[2], -5.85, 1.95, f + 0.24, 1.7, 1.5, { bg: '#fff8e6', fg: '#b9242c' }); k.sign(S[3], -3.85, 1.95, f + 0.24, 1.8, 1.5, { bg: '#f3b429', fg: '#26232c' }); k.sign(S[4], 0, 3.6, f + 0.1, 5.4, 0.74, { bg: '#fff8e6', fg: '#24587c' });
      // flowers in a tyre, because this is a serious institution. A sign for the truck
      for (const x of [-2, 1.9]) { k.put(Geo.ring(0.5, 0.2, 8, 18), 0x232126, { p: [x, 0.2, f + 1], r: [HALF, 0, 0] }); for (let i = 0; i < 6; i++) k.ball(x + Math.cos(i) * 0.24, 0.46 + (i % 2) * 0.1, f + 1 + Math.sin(i) * 0.24, 0.13, [RED, GOLD, 0xffffff][i % 3], { lo: 1, ol: 0.6 }); this.post(k, x, f + 1, 0.6, 0.5); } k.sign(S[5], 4.7, 1.72, f + 3.45, 1.9, 0.44, { bg: '#ffffff', fg: '#b9242c' });
    });
    // ---- the yard itself: fence, one hole in it, chai, a tower of tyres, a sign you can read from the train
    const mid = (Y.x0 + 9 + FACE) / 2; this.add(-700, Y.z1, 0, (k) => { for (let i = 0; i < 26; i++) { const x = -31.5 + i * 4; if (i === 17) continue; k.box(x, 0, 0, 0.1, 2.1, 0.1, STEEL, { ol: 0.5 }); if (i < 25 && i !== 16) { k.box(x + 2, 2, 0, 4, 0.07, 0.07, STEEL, { ol: 0.4 }); k.box(x + 2, 1.05, 0, 4, 0.05, 0.05, STEEL, { ol: 0.3 }); k.box(x + 2, 0.1, 0, 4, 0.05, 0.05, STEEL, { ol: 0.3 }); } } this.solid(k, 0.5, 0, 64, 0.2, 2.1); this.solid(k, 54, 0, 32, 0.2, 2.1); }, (k) => { k.sign(S[6], 34.5, 1.5, -0.1, 3.6, 0.8, { bg: '#f3b429', fg: '#26232c', ry: PI }); k.sign(S[7], 4.5, 1.2, -0.1, 6.6, 1.1, { bg: '#fff8e6', fg: '#b9242c', ry: PI }); });
    this.add(-728.4, -172, 0, (k) => { k.box(0, 0.74, 0, 2.2, 0.09, 0.9, 0xb9824a); for (const s of [-1, 1]) { k.box(0, 0.42, s * 0.8, 2.2, 0.07, 0.32, 0xb9824a); k.box(s * 0.8, 0, 0, 0.1, 0.74, 1.5, 0x8a5a34, { ol: 0.6 }); } this.solid(k, 0, 0, 2.2, 1.9, 0.8); k.cyl(0.3, 0.83, 0, 0.24, 0.2, 0.36, STEEL, { n: 16 }); k.cyl(0.3, 1.19, 0, 0.25, 0.25, 0.04, DARK, { n: 16, ol: 0.5 }); for (let i = 0; i < 3; i++) k.cyl(-0.3 - i * 0.2, 0.83, 0.1 * (i - 1), 0.05, 0.04, 0.12, CREAM, { n: 9, ol: 0.5 }); }, (k) => { k.at(-1.7, 0, -1, 0.3, (q) => { q.box(0, 0, 0, 0.08, 1.7, 0.08, DARK); q.sign(S[8], 0, 1.5, 0.06, 1.5, 0.7, { bg: '#fff8e6', fg: '#2f7f4f' }); q.sign(S[8], 0, 1.5, -0.06, 1.5, 0.7, { bg: '#fff8e6', fg: '#2f7f4f', ry: PI }); }); });
    this.add(-637, -169.4, 0, null, (k) => { for (const [x, n] of [[0, 5], [1.3, 3], [-1.2, 2]]) { for (let i = 0; i < n; i++) k.put(Geo.ring(0.42, 0.18, 7, 16), 0x232126, { p: [x + (i % 2) * 0.06, 0.18 + i * 0.35, 0], r: [HALF, 0, 0] }); this.post(k, x, 0, 0.62, n * 0.35); } });
    this.add(-700, Y.z0 + 0.5, PI, (k) => { for (const s of [-1, 1]) { k.cyl(s * 3.4, 0, 0, 0.13, 0.13, 6.2, DARK); this.post(k, s * 3.4, 0, 0.2, 6); } k.box(0, 3.6, 0, 8, 2.6, 0.26, BLUE); for (let i = 0; i < 12; i++) k.ball(-3.7 + i * 0.673, 6.3, 0, 0.12, i % 2 ? GOLD : 0xffffff, { lo: 1, glow: 1.4, ol: 0.4 }); }, (k) => { for (const s of [1, -1]) { k.sign(S[9], 0, 5.4, s * 0.16, 7.5, 1, { bg: '#24587c', fg: '#ffd24a', border: 0, glow: 0.9, ry: s > 0 ? 0 : PI }); k.sign(S[10], 0, 4.3, s * 0.16, 7.2, 0.8, { bg: '#24587c', fg: '#ffffff', border: 0, glow: 0.6, ry: s > 0 ? 0 : PI }); } });
    // ---- the loading dock: three doors, and a history
    const dz = Y.z1 - Y.z0 - 1.4, dc = (Y.z0 + Y.z1) / 2; this.add(FACE + 3.5, dc, -HALF, (k) => { k.box(0, 0, 0, dz, 5.6, 7, 0xc9ccd0); k.box(0, 5.5, 0, dz + 0.4, 0.4, 7.3, ORANGE); k.box(0, 0, 3.52, dz, 1.15, 0.12, 0x8f949b, { ol: 0.5 }); this.solid(k, 0, 0, dz, 7, 5.6); }, (k) => {
      k.sign(S[11], 0, 4.9, 3.56, 12.6, 0.72, { bg: '#f0792b', fg: '#ffffff', border: 0, glow: 0.6 }); BAYS.forEach((z, i) => { const x = z - dc; k.box(x, 1.15, 3.52, 3.2, 2.9, 0.14, DARK); k.box(x, 1.2, 3.58, 2.7, 2.6, 0.08, i === 2 ? 0x8a8f96 : 0xe9e6da, { ol: 0.4 }); for (let j = 0; j < 5; j++) k.box(x, 1.3 + j * 0.5, 3.63, 2.7, 0.04, 0.03, 0x9aa1a8, { ol: 0 }); for (const s of [-1, 1]) k.rbox(x + s * 1.25, 0.72, 3.68, 0.34, 0.42, 0.34, 0.08, DARK); k.sign(String(i + 1), x, 4.28, 3.6, 0.6, 0.44, { bg: '#f3b429', fg: '#26232c' }); }); k.sign(S[12], BAYS[2] - dc, 2.7, 3.7, 2.1, 0.7, { bg: '#fff8e6', fg: '#b9242c' }); k.box(BAYS[2] - dc - 0.6, 1.3, 3.66, 0.9, 0.7, 0.03, 0x6b7078, { ol: 0, r: [0, 0, 0.3] }); });
    this.add(FACE, dc, 0, null, (k) => { for (const z of BAYS) { for (const s of [-1, 1]) k.box(-7.5, 0.012, z - dc + s * 1.75, 14, 0.016, 0.16, 0xffd24a, { ol: 0 }); k.box(-14.4, 0.012, z - dc, 0.16, 0.016, 3.6, 0xffd24a, { ol: 0 }); } });
    p.park = { x: R.park[0], z: R.park[1], yaw: R.park[2] };
  };

  // ================================================================== three new things to do in a mission
  const coneKit = () => { const k = new Kit(); k.box(0, 0, 0, 0.56, 0.06, 0.56, 0xd85a14); k.cone(0, 0.05, 0, 0.23, 0.86, 0xff7a1f, { n: 14 }); k.cyl(0, 0.36, 0, 0.125, 0.165, 0.15, 0xffffff, { n: 14, ol: 0 }); return k.build({ ink: ST.mat.inkThin }); };
  Object.assign(M, {
    /** drive between pairs of cones. Every cone you touch remembers you. */
    async do_slalom(s) {
      const G = this.G, R = G.data.bobs.say, run = this.now, v = this.cars[s.car], L = s.gates, cones = [], g = new T.Group(); let hits = 0, i = 0; G.scene.add(g); const add = (x, z) => { const m = coneKit(); m.position.set(x, G.world.ground(x, z, 0), z); g.add(m); cones.push({ m, x, z }); };
      L.forEach(([x, z], n) => { for (const a of [-1, 1]) add(x, z + (a * s.w) / 2); if (n < L.length - 1) { const q = L[n + 1]; add((x + q[0]) / 2, (z + q[1]) / 2 + (z < q[1] ? 1 : -1) * 5.1); } });
      const end = this.later(() => g.removeFromParent()), count = (n, why) => { hits += n; if (!G.sound.limit('cone', 1600)) G.ui.toast(why, 3); };
      try {
        await this.until((dt) => {
          for (const c of cones) if (c.v) { if (c.t < 2.4) { c.t += dt; c.v.y -= 14 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * c.r; c.m.rotation.z += dt * 5; const y = G.world.ground(c.m.position.x, c.m.position.z, 0) + 0.2; if (c.m.position.y < y) { c.m.position.y = y; c.v.y *= -0.4; c.v.x *= 0.6; c.v.z *= 0.6; } } } else if (v.gap(c.x, c.z) < 0.14) { const a = Math.atan2(c.x - v.pos.x, c.z - v.pos.z); c.v = new V3(Math.sin(a) * 2 + v.vel.x * 0.9, 4.4 + Math.random() * 2, Math.cos(a) * 3 + v.vel.z * 0.9); c.t = 0; c.r = 4 + Math.random() * 7; G.sound.play('squash', { v: 0.7 }); G.sound.play('no', { v: 0.3 }); count(1, pick(R.cone)); }
          this.meter(R.coneName, `${hits} of ${s.max}`, clamp(1 - hits / s.max, 0, 1), hits > s.max / 2); if (hits >= s.max) { this.fail(R.coneFail); return false; } if (!this.seat_(v)) return false; const q = L[i]; G.setGoal({ x: q[0], z: q[1], y: 0, r: 1.9, text: `${s.text} (${i + 1} of ${L.length})`, flat: true, car: null });
          if (v.pos.x > q[0] + 0.5) { const out = Math.abs(v.pos.z - q[1]) > s.w / 2; i++; if (out) { G.sound.play('no'); count(2, R.coneMiss); } else G.sound.play('goal'); } return i >= L.length;
        });
      } finally { setTimeout(end, 2500); this.meter(); G.setGoal(null); } (run.marks = run.marks || []).push(hits <= 1 ? 3 : hits <= 3 ? 2 : 1);
    },
    /** back into a bay. The camera climbs on the roof, so up is always forward and the dock is at the bottom. */
    async do_dock(s) {
      const G = this.G, P = G.player, R = G.data.bobs.say, run = this.now, v = this.cars[s.car], tz = BAYS[s.bay - 1], tx = FACE - 0.55 - HALFL, k = new Kit(), g = new T.Group(); let hits = 0, ok = 0, beep = 0, lx = null, lz = 0, up = 22;
      for (const a of [-1, 1]) { k.box(0, 0, a * 1.62, 12.9, 0.05, 0.16, GOLD, { glow: 1.6, ol: 0 }); k.box(a * 6.4, 0, 0, 0.16, 0.05, 3.3, GOLD, { glow: 1.6, ol: 0 }); } for (let i = 0; i < 3; i++) for (const a of [-1, 1]) k.box(-3 + i * 3, 0, a * 0.42, 1.2, 0.05, 0.2, GOLD, { glow: 1.6, ol: 0, r: [0, a * 0.75, 0] }); g.add(k.build()); g.position.set(tx, G.world.ground(tx, tz, 0) + 0.05, tz); G.scene.add(g); const old = v.onBump; v.onBump = (n, ...z) => { if (old) old.call(v, n, ...z); if (n < 1.1) return; hits++; if (!G.sound.limit('docktouch', 1500)) G.ui.toast(pick(R.touch), 3.5); };
      const own = (p, l, dt) => { const far = Math.abs(v.pos.x - tx), tall = G.cam.aspect < 0.8, cx = (v.pos.x * 0.5 + (tx + 3) * 0.5), cz = (v.pos.z * 0.6 + tz * 0.4); if (lx === null) { lx = cx; lz = cz; up = 30; } lx = damp(lx, cx, 4, dt); lz = damp(lz, cz, 4, dt); up = damp(up, (tall ? 33 : 24) + Math.min(15, far * 0.5), 2, dt); l.set(lx, 0.8, lz); p.set(lx + up * 0.42, up, lz); return tall ? 58 : 50; }; const end = this.later(() => { g.removeFromParent(); this.meter(); v.onBump = old; if (G.rig.own === own) { G.rig.own = null; G.rig.behind(true); } });
      try {
        await this.until((dt) => {
          this.meter(R.dockName, `${Math.max(0, v.pos.x < tx ? tx - v.pos.x : 0).toFixed(1)} m`, clamp(1 - Math.abs(v.pos.x - tx) / 40, 0, 1), hits > s.max / 2); if (hits >= s.max) { this.fail(R.touchFail); return false; } if (!this.seat_(v)) { if (G.rig.own === own) { G.rig.own = null; } return false; } if (G.rig.own !== own) { G.rig.own = own; lx = null; }
          const dx = tx - v.pos.x, dz = tz - v.pos.z, tilt = Math.abs(wrap(v.yaw + HALF)), nose = tilt > 1.75, inside = Math.abs(dx) < 0.85 && Math.abs(dz) < 0.72 && tilt < 0.13; if (v.speed < -0.4 && (beep -= dt) <= 0) { beep = 0.9; G.sound.play('beep', { v: 0.35 }); }
          G.setGoal({ x: tx, z: tz, y: 0, r: 0.6, text: inside ? R.dockOk : nose ? R.dockNose : dx > 7 ? put(R.dockFar, { n: s.bay }) : tilt >= 0.13 ? R.dockTilt : Math.abs(dz) >= 0.72 ? R.dockSide : R.dockDeep, flat: true, car: null }); ok = inside && Math.abs(v.speed) < 0.35 ? ok + dt : 0; return ok > 0.6;
        });
      } finally { end(); G.setGoal(null); } G.sound.play('ding'); G.fx.burst(FACE - 0.4, 1.4, tz, 16, { size: 0.2, speed: 4, up: 2, color: 0xffd24a }); (run.marks = run.marks || []).push(hits < 1 ? 3 : hits < 3 ? 2 : 1);
    },
    /** one speed, for a while, among people who have several */
    async do_cruise(s) {
      const G = this.G, R = G.data.bobs.say, run = this.now, v = this.cars[s.car]; let t = 0, hits = 0, off = 0, ever = false; const old = v.onBump; v.onBump = (n, ...z) => { if (old) old.call(v, n, ...z); if (n < 1.6) return; hits++; if (!G.sound.limit('cruisehit', 1500)) G.ui.toast(pick(R.hit), 3.5); }; const end = this.later(() => { this.meter(); v.onBump = old; }), goal = put(R.cruise, { a: s.lo, b: s.hi });
      try {
        await this.until((dt) => {
          if (hits >= s.max) { this.fail(R.cruiseFail); return false; } if (v.pos.x > s.far) { this.fail(R.cruiseEnd); return false; } const inn = v.kmh >= s.lo && v.kmh <= s.hi, seat = this.seat_(v); if (seat) { G.setGoal(null); G.ui.goal(this.title, goal); if (inn) { t += dt; ever = true; off = 0; } else if (ever) { t = Math.max(0, t - dt * 0.35); off += dt; if (off > 2.5 && !G.sound.limit('cruisesay', 9000)) G.ui.toast(pick(v.kmh < s.lo ? R.slow : R.fast), 4); } } this.meter(R.cruiseName, `${Math.max(0, Math.ceil(s.sec - t))} s · ${Math.round(v.kmh)} km/h`, t / s.sec, ever && !inn); return t >= s.sec;
        });
      } finally { end(); G.setGoal(null); } G.sound.play('goal'); (run.marks = run.marks || []).push(hits < 1 ? 3 : hits < 3 ? 2 : 1);
    },
  });
  const doneB = M.done; M.done = function () { const n = this.now, d = n && n.def; doneB.call(this); if (d && d.truck) this.G.bobs.passed(d, n); };

  // ================================================================== the uncle
  ST.Bobs = class {
    constructor(G) { this.G = G; this.R = G.data.bobs; this.cast = []; this.on = ''; this.t = 0; this.truck = null; }
    get S() { return this.G.save; }
    get rec() { const S = this.S; return (S.bobs = S.bobs || { n: 0, best: [] }); }
    get licensed() { return !!this.S.flags.trucker; }
    /** passed the lot, with his own hands on the wheel */
    get earned() { return this.rec.n >= this.R.jobs.length; }
    get cert() { return this.earned ? this.R.cert : this.R.certPaid; }
    empty() { for (const id of this.cast) this.G.people.dismiss(id); this.cast = []; this.on = ''; }
    clear() { this.empty(); }
    fill(kind) {
      const G = this.G, R = this.R, q = G.map.places.bobs; this.empty(); this.on = kind; const add = (key, look, x, z, yaw, act, street) => { const a = G.people.actor('bo_' + key, look, x, z, yaw, {}); this.cast.push('bo_' + key); a.act = act; a.street = street; return a; };
      if (kind === 'open') { const b = add('bob', 'bob', q.door.x + 1.05, q.door.z - 0.2, q.yaw + 0.15, null); b.char.pose.arms = 'hipsy'; } R.folk.forEach((f, i) => { const a = add('s' + i, f.look, f.at[0], f.at[1], f.at[2], { look: f.look, say: f.say }, true); a.char.pose.arms = i ? 'phone' : 'cup'; });
    }
    // ---------------------------------------------------------------- talk
    door(p) {
      const G = this.G, R = this.R; if (G.player.car || G.missions.now) return null; const q = G.map.places.bobs; if (!q || !q.door) return null; const t = this.truck; if (t && !t.gone && t.vendor && t.gap(p.x, p.z) < 1.7 && Math.abs(p.y - t.pos.y) < 2) return { label: G.data.vehicles.types.bobtruck.call, run: () => { G.sound.play('no'); G.ui.toast(R.locked, 5); } };
      if (this.on !== 'open') return null; const b = G.people.actors.bo_bob; if (hop(q.door, p) < 2.5 || (b && hop(b.pos, p) < 2.4)) return { label: R.desk.label, run: () => this.desk() }; for (const id of this.cast) { const a = G.people.actors[id]; if (a && a.act && a.state === 'idle' && !a.sore && !a.ko && hop(a.pos, p) < 1.9) return G.quarters.chat(a); } return null;
    }
    desk() {
      const G = this.G, R = this.R, D = R.desk, S = this.S, r = this.rec, n = r.n, L = R.jobs; if (G.police.stars) { G.sound.play('no'); G.ui.toast(D.wanted, 5); return; } const hi = !r.met ? D.hello : this.earned ? pick(D.done) : pick([...D.back, ...R.chat]); r.met = 1; G.sound.play('ding', { v: 0.6 }); G.setPaused(true); const cost = (i) => (i < n ? 0 : R.lesson);
      const cap = (g) => (g ? `<i class="hub g${g}"></i>` : ''), row = (j, i) => `<div class="item"><div><b>${cap(r.best[i])}${i + 1}. ${esc(j.title)}${i < n ? ' ✓' : ''}</b><span>${i > n ? esc(D.later) : esc(j.about) + (r.best[i] ? ` <strong>${esc(put(D.best, { g: R.grades[r.best[i]] }))}.</strong>` : '')}</span></div>${i > n ? '' : `<button class="small" data-l="${i}" ${S.cash < cost(i) ? 'disabled' : ''}>${i < n ? `${esc(D.free)}<br>Free` : `Buy<br>${money(R.lesson)}`}</button>`}</div>`;
      const p = G.ui.panel(D.title, `<p class="lead">“${esc(hi)}”</p><div class="stack">${this.earned ? '' : `<div class="item quick"><div><b>${esc(D.quick)}${this.licensed ? ' ✓' : ''}</b><span>${esc(this.licensed ? `${D.quickHave} ${D.earn}` : D.quickAbout)}</span></div>${this.licensed ? '' : `<button class="small" data-q ${S.cash < R.bribe ? 'disabled' : ''}>Buy<br>${money(R.bribe)}</button>`}</div>`}${L.map(row).join('')}<div class="item"><div><b>${esc(D.truck)}</b><span>${esc(this.licensed ? D.truckOk : D.truckWait)}</span></div></div></div>${this.licensed ? `<div class="acts"><button class="big alt" data-d>${esc(D.diploma)}</button></div>` : ''}<p class="purse">You have ${money(S.cash)}</p>`, { thin: true, id: 'bobs', onClose: () => G.setPaused(false) });
      p.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { const i = +b.dataset.l, c = cost(i); if (S.cash < c) return; if (c) { G.pay(-c); G.sound.play('till'); } G.ui.shut(); G.setPaused(false); this.empty(); this.away(); G.missions.start(L[i].id); })); const d = p.querySelector('[data-d]'); if (d) d.onclick = () => G.campus.paper(null, null, () => this.desk(), this.cert); const b1 = p.querySelector('[data-q]'); if (b1) b1.onclick = () => this.bribe();
    }
    /** one hundred dollars, folded small */
    bribe() {
      const G = this.G, R = this.R, S = this.S; if (this.licensed || S.cash < R.bribe) return; G.pay(-R.bribe); G.sound.play('till'); this.licence(); G.store(true); G.campus.paper(null, null, () => { G.ui.shut(); G.setPaused(false); G.ui.banner(...R.bought, 'done', 5.5); G.sound.play('star5'); G.ui.toast(R.desk.quickSay, 7); G.player.char.setFace('happy'); G.player.faceT = 5; setTimeout(() => G.playing && G.phone.text(...R.boughtText), 7000); }, R.certPaid);
    }
    // ---------------------------------------------------------------- hubcaps, and the last lesson
    passed(def, run) {
      const G = this.G, R = this.R, S = this.S, r = this.rec, i = R.jobs.findIndex((j) => j.id === def.id), m = (run.marks || []).slice(); if (run.cargo !== undefined) m.push(run.cargo > 85 ? 3 : run.cargo > 50 ? 2 : 1); const g = clamp(Math.round(m.reduce((a, b) => a + b, 0) / Math.max(1, m.length)), 1, 3), first = i >= r.n; r.best[i] = Math.max(r.best[i] || 0, g); r.n = Math.max(r.n, i + 1); if (first) S.respect += 2; setTimeout(() => G.playing && G.ui.toast(R.gradeSay[g], 6), 1600);
      if (i === R.jobs.length - 1 && !S.flags.truckgrad) { S.flags.truckgrad = 1; this.licence(); if (!S.wardrobe.includes('trucker')) S.wardrobe.push('trucker'); S.respect += 10; setTimeout(() => { if (!G.playing) return; G.ui.banner(...R.won, 'done', 6); G.sound.play('star5'); if (!G.player.car) { G.player.arms = 'cheer'; setTimeout(() => G.player.arms === 'cheer' && (G.player.arms = null), 3000); } G.phone.text(...R.wonTexts[0]); setTimeout(() => G.playing && G.phone.text(...R.wonTexts[1]), 9000); }, 4600); setTimeout(() => { if (G.playing && !G.busy && !G.missions.now && !G.ui.panelOn && !G.phone.on) G.campus.paper(null, null, () => { G.ui.shut(); G.setPaused(false); }, R.cert); }, 11200); } G.dirty(); G.store(true);
    }
    licence() { const S = this.S; S.flags.trucker = 1; if (this.truck) this.truck.vendor = false; this.G.dirty(); }
    gift() { const r = this.rec; r.n = this.R.jobs.length; r.met = 1; for (let i = 0; i < r.n; i++) r.best[i] = r.best[i] || 1; this.S.usedCheats = true; this.S.flags.truckgrad = 1; if (!this.S.wardrobe.includes('trucker')) this.S.wardrobe.push('trucker'); this.licence(); }
    // ---------------------------------------------------------------- the truck in the yard
    away() { const t = this.truck; if (t && !t.gone && t !== this.G.player.car) this.G.fleet.remove(t); this.truck = null; }
    park(d, busy) {
      const G = this.G, L = G.fleet.list, q = G.map.places.bobs, t = this.truck; if (t && (t.gone || !L.includes(t))) this.truck = null; else if (t && (t === G.player.car || hop(t.pos, q.park) > 45)) { t.keep = t.hold = false; G.strays.add(t); this.truck = null; } if (this.truck && (busy || d > 300)) this.away(); if (this.truck || busy || d > 220 || G.player.car && G.player.car.id === 'bobtruck' && d < 60) return;
      if (L.some((o) => !o.gone && hop(o.pos, q.park) < 8) || (d < 60 && this.seen && G.sees(q.park.x, 1.5, q.park.z))) { this.seen = d < 220; return; } const v = (this.truck = G.fleet.spawn('bobtruck', { ...q.park })); v.keep = v.hold = true; v.roads = G.roads; v.vendor = !this.licensed;
    }
    update(dt) {
      const G = this.G, P = G.player, R = this.R; if (!G.playing || !dt) return; const c = P.car; if (c && !c.bobbed && this.licensed && (c.id === 'truck' || c.id === 'bobtruck')) { c.bobbed = 1; c.kick = Math.max(c.kick || 1, R.perk.kick); c.tough = (c.tough || 1) * R.perk.tough; if (!this.S.flags.truckfeel) { this.S.flags.truckfeel = 1; G.ui.toast(R.perk.say, 6); } } if ((this.t -= dt) > 0) return; this.t = 0.5;
      const q = G.map.places.bobs; if (!q || !q.park) return; const now = G.missions.now, F = G.focus, d = G.indoors ? 1e9 : Math.hypot(q.park.x - F.x, q.park.z - F.z), kind = d > 105 ? '' : now ? (now.def.truck ? 'lesson' : '') : 'open'; if (kind !== this.on) { if (kind) this.fill(kind); else this.empty(); } this.park(d, !!now && !!now.def.truck);
      const S = this.S, X = S.flags; if (!X.bobnews && S.missions.includes(R.since) && !now && !G.busy && !G.phone.on && !G.indoors && !G.police.stars && !(G.dlg && G.dlg.lock) && P.down <= 0) { X.bobnews = 1; G.maps.know(['bobs']); if (!this.rec.met) { G.phone.text(R.flyer[0], R.flyer[1]); G.phone.text(R.flyer[0], R.flyer[2], true); setTimeout(() => G.playing && G.phone.text(R.flyer[0], R.flyer[3]), 2600); G.ui.toast(R.flyerToast, 7); } G.store(true); } else if (d < 90 && !X.bobknow) { X.bobknow = 1; G.maps.know(['bobs']); }
    }
  };
})();

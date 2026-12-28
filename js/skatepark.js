/* Two skate parks. Every ramp is a few numbers in data/skate.json, and the same numbers make the picture, the surface you ride, and the ground you walk on.
   Local axes: a runs the length of the park, b runs across it (b = +10.5 is the front). */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, Kit, g: Geo, part } = ST, PI = Math.PI, HALF = PI / 2, TAU = PI * 2, hex = (s) => parseInt(s.slice(1), 16), STEEL = 0xc4ccd2, DARK = 0x33343c, WOOD = 0x7c4522, Y0 = 0.05;

  // ================================================================== the surface
  ST.Yard = class {
    constructor(id, D, x, z, yaw) {
      this.id = id; this.D = D; this.x = x; this.z = z; this.yaw = yaw; this.c = Math.cos(yaw); this.s = Math.sin(yaw); this.L = D.L / 2; this.W = D.W / 2; this.P = D.pieces.map((q) => ({ ...q })); this.lips = [];
      for (const q of this.P) if (q.t === 'quarter' || q.t === 'spine') { q.run = Math.sqrt(q.r * q.r - (q.r - q.h) * (q.r - q.h)); q.base = q.base || 0; if (q.t === 'quarter') this.lips.push({ q, foot: q.foot, dir: q.dir, at: q.foot + q.dir * q.run, thin: false, h: q.base + q.h }); else for (const s of [-1, 1]) this.lips.push({ q, foot: q.at - s * (q.top / 2 + q.run), dir: s, at: q.at - (s * q.top) / 2, thin: true, h: q.h }); }
      this.rails = D.rails.map((r) => ({ ...r, w: r.w || (r.k === 'ledge' ? 0.7 : 0.1) })); for (const l of this.lips) this.rails.push({ k: 'lip', lip: l, p: [l.at, l.q.b[0] + 0.2, l.h], q: [l.at, l.q.b[1] - 0.2, l.h], w: 0.1 }); for (const r of this.rails) { r.da = r.q[0] - r.p[0]; r.db = r.q[1] - r.p[1]; r.dy = r.q[2] - r.p[2]; r.len = Math.hypot(r.da, r.db); r.ua = r.da / r.len; r.ub = r.db / r.len; }
    }
    /** world to park, park to world */
    to(x, z, o = {}) { const dx = x - this.x, dz = z - this.z; o.a = dx * this.c - dz * this.s; o.b = dx * this.s + dz * this.c; return o; }
    out(a, b, o = {}) { o.x = this.x + a * this.c + b * this.s; o.z = this.z - a * this.s + b * this.c; return o; }
    in(a, b, m = 0) { return Math.abs(a) < this.L + m && Math.abs(b) < this.W + m; }
    arc(q, d) { return q.r - Math.sqrt(Math.max(0, q.r * q.r - d * d)); }
    piece(q, a, b) {
      switch (q.t) {
        case 'quarter': { if (b < q.b[0] || b > q.b[1]) return 0; const d = (a - q.foot) * q.dir; return d <= 0 || a * q.dir > q.end ? 0 : q.base + (d < q.run ? this.arc(q, d) : q.h); }
        case 'spine': { if (b < q.b[0] || b > q.b[1]) return 0; const d = Math.abs(a - q.at) - q.top / 2; return d <= 0 ? q.h : d < q.run ? this.arc(q, q.run - d) : 0; }
        case 'box': { const A = q.a, B = q.b, k = Math.min((a - A[0]) / (A[1] - A[0]), (A[3] - a) / (A[3] - A[2]), (b - B[0]) / q.bank, (B[1] - b) / q.bank, 1); return k > 0 ? k * q.h : 0; }
        case 'plat': return a > q.a[0] && a < q.a[1] && b > q.b[0] && b < q.b[1] ? q.h : 0;
        case 'cone': { const k = clamp((q.r[0] - Math.hypot(a - q.at[0], b - q.at[1])) / (q.r[0] - q.r[1]), 0, 1); return k * q.h; }
        default: { if (a < q.a[0] || a > q.a[1] || b < q.b[0] || b > q.b[1]) return 0; const u = (a - q.a[0]) / (q.a[1] - q.a[0]), k = q.dir > 0 ? u : 1 - u; return q.h * (q.t === 'kick' ? Math.pow(k, 1.5) : k); }
      }
    }
    h(a, b) { let h = 0; for (const q of this.P) { const y = this.piece(q, a, b); if (y > h) h = y; } return h + Y0; }
    rough(a, b) { for (const q of this.P) if (q.t === 'stairs' && a > q.a[0] + 0.15 && a < q.a[1] - 0.1 && b > q.b[0] && b < q.b[1]) return true; return false; }
    height(x, z) { const dx = x - this.x, dz = z - this.z, a = dx * this.c - dz * this.s, b = dx * this.s + dz * this.c; return Math.abs(a) < this.L && Math.abs(b) < this.W ? this.h(a, b) : null; }
  };

  // ================================================================== what it is made of
  /** a ramp from its outline: pts go left to right as [a, height] */
  const prism = (k, pts, b0, b1, base, top, side, o = {}) => {
    const n = pts.length - 1, at = (u) => { const i = Math.min(n - 1, Math.floor(u * n + 1e-6)), f = u * n - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }, y = base + Y0, s = { snow: 0, ol: 0.7 };
    k.put(ST.surface((u, v) => { const p = at(u); return [p[0], y + p[1], b0 + v * (b1 - b0)]; }, n, 1), top, { ...s, ...o }); k.put(ST.surface((u, v) => { const p = at(u); return [p[0], y + p[1] * (1 - v), b1]; }, n, 1), side, s); k.put(ST.surface((u, v) => { const p = at(u); return [p[0], y + p[1] * v, b0]; }, n, 1), side, s);
    if (pts[n][1] > 0.05) k.put(ST.surface((u, v) => [pts[n][0], y + pts[n][1] * v, b0 + u * (b1 - b0)], 1, 1), side, s); if (pts[0][1] > 0.05) k.put(ST.surface((u, v) => [pts[0][0], y + pts[0][1] * (1 - v), b0 + u * (b1 - b0)], 1, 1), side, s);
  };
  const N = 9, arcs = (Y, q, foot, dir) => { const L = []; for (let i = 0; i <= N; i++) { const d = Math.sin((i / N) * Math.asin(q.run / q.r)) * q.r; L.push([foot + dir * d, Y.arc(q, d)]); } return dir > 0 ? L : L.reverse(); };

  ST.City.prototype.skatepark = function (p, id) {
    const D = this.shops.skate.parks[id], W_ = this.shops.skate.say, yaw = (p.yaw || 0) * (Math.abs(p.yaw) > 7 ? PI / 180 : 1), Y = new ST.Yard(id, D, p.x, p.z, yaw), L = D.L, W = D.W, ramp = hex(D.ramp), side = hex(D.side), trim = hex(D.trim), paint = hex(D.paint), floor = hex(D.floor), S = { snow: 0 }; (this.map.yards = this.map.yards || []).push(Y); p.yard = Y; this.take(p.x, p.z, L + 3, W + 4); this.door(id, p.x, p.z, yaw, W / 2 + 1.6, 6);
    /* the land is one enormous sheet, and up close its depth is a little wrong. This floor settles the argument: drawn after it, whatever the depth says */
    const sheet = new T.Mesh(new T.PlaneGeometry(L + 0.8, W + 0.8).rotateX(-HALF), ST.groundMat({ color: floor, bare: 2, depthFunc: T.AlwaysDepth })); sheet.position.set(p.x, Y0, p.z); sheet.rotation.y = yaw; sheet.renderOrder = -3; sheet.receiveShadow = true; this.w.scene.add(sheet);
    this.add(p.x, p.z, yaw, (k) => {
      k.box(0, -0.2, 0, L + 0.8, 0.185 + Y0, W + 0.8, floor, { snow: 0, ol: 0.6 });
      for (const q of Y.P) {
        if (q.t === 'quarter') { const A = arcs(Y, q, q.foot, q.dir), e = q.end * q.dir, pts = q.dir > 0 ? [...A, [e, q.h]] : [[e, q.h], ...A], m = (q.foot + q.dir * q.run + e) / 2, w = Math.abs(e - q.foot - q.dir * q.run); prism(k, pts, q.b[0], q.b[1], q.base, ramp, side); this.solid(k, m, 0, w, q.b[1] - q.b[0], q.base + q.h + Y0); k.bar([q.foot + q.dir * q.run, q.base + q.h + Y0, q.b[0]], [q.foot + q.dir * q.run, q.base + q.h + Y0, q.b[1]], 0.05, STEEL, { ol: 0.5, snow: 0 }); for (const y of [0.5, 1]) k.bar([e - q.dir * 0.1, q.base + q.h + Y0 + y, q.b[0]], [e - q.dir * 0.1, q.base + q.h + Y0 + y, q.b[1]], 0.035, trim, { ol: 0.5, snow: 0 }); for (let i = 0; i <= 6; i++) { const b = q.b[0] + ((q.b[1] - q.b[0]) * i) / 6; k.bar([e - q.dir * 0.1, q.base + q.h + Y0, b], [e - q.dir * 0.1, q.base + q.h + Y0 + 1, b], 0.035, trim, { ol: 0.5, snow: 0 }); } }
        else if (q.t === 'spine') { const l = arcs(Y, q, q.at - q.top / 2 - q.run, 1), r = arcs(Y, q, q.at + q.top / 2 + q.run, -1); prism(k, [...l, ...r], q.b[0], q.b[1], 0, ramp, side); for (const s of [-1, 1]) k.bar([q.at + (s * q.top) / 2, q.h + Y0, q.b[0]], [q.at + (s * q.top) / 2, q.h + Y0, q.b[1]], 0.045, STEEL, { ol: 0.5, snow: 0 }); }
        else if (q.t === 'box') { const A = q.a, B = [q.b[0], q.b[0] + q.bank, q.b[1] - q.bank, q.b[1]], y = q.h + Y0, f = (a0, b0, a1, b1, a2, b2, a3, b3, h) => k.put(ST.surface((u, v) => { const l = [a0 + (a3 - a0) * v, h[0] + (h[3] - h[0]) * v, b0 + (b3 - b0) * v], r = [a1 + (a2 - a1) * v, h[1] + (h[2] - h[1]) * v, b1 + (b2 - b1) * v]; return [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u, l[2] + (r[2] - l[2]) * u]; }, 4, 4), h[4] || ramp, { snow: 0, ol: 0.6 }); const T1 = [A[1], B[1]], T2 = [A[2], B[1]], T3 = [A[2], B[2]], T4 = [A[1], B[2]], c = [A[0], B[0]], d = [A[3], B[0]], e = [A[3], B[3]], g = [A[0], B[3]]; f(...T1, ...T2, ...T3, ...T4, [y, y, y, y, paint]); f(...c, ...d, ...T2, ...T1, [Y0, Y0, y, y, side]); f(...T4, ...T3, ...e, ...g, [y, y, Y0, Y0, side]); f(...c, ...T1, ...T4, ...g, [Y0, y, y, Y0]); f(...T2, ...d, ...e, ...T3, [y, Y0, Y0, y]); }
        else if (q.t === 'cone') k.put(ST.surface((u, v) => { const r = v * q.r[0], a = u * TAU; return [q.at[0] + Math.sin(a) * r, Y0 + q.h * clamp((q.r[0] - r) / (q.r[0] - q.r[1]), 0, 1), q.at[1] + Math.cos(a) * r]; }, 28, 9), ramp, { snow: 0, ol: 0.7 });
        else if (q.t === 'plat') prism(k, [[q.a[0], q.h], [q.a[1], q.h]], q.b[0], q.b[1], 0, ramp, side);
        else if (q.t === 'stairs') { const n = q.n, w = (q.a[1] - q.a[0]) / n; for (let i = 0; i < n; i++) k.box(q.a[0] + w * (i + 0.5) + (n - i - 1) * w * 0.5, Y0, (q.b[0] + q.b[1]) / 2, w * (n - i), (q.h * (i + 1)) / n, q.b[1] - q.b[0], i % 2 ? 0xd9d5c8 : 0xc8c4b8, { snow: 0, ol: 0.6 }); }
        else { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, f = q.dir > 0 ? u : 1 - u; pts.push([q.a[0] + (q.a[1] - q.a[0]) * u, q.h * (q.t === 'kick' ? Math.pow(f, 1.5) : f)]); } prism(k, pts, q.b[0], q.b[1], 0, q.t === 'kick' ? paint : ramp, side); }
      }
      /* the sides of a ramp are walls for anybody on foot */
      for (const q of Y.P) { if (q.t === 'plat') { this.solid(k, (q.a[0] + q.a[1]) / 2, 0, q.a[1] - q.a[0], q.b[1] - q.b[0], q.h + Y0); continue; } if (!['quarter', 'spine', 'bank', 'kick'].includes(q.t)) continue; const base = q.base || 0, [a0, a1] = q.t === 'quarter' ? [q.foot, q.foot + q.dir * q.run].sort((u, v) => u - v) : q.t === 'spine' ? [q.at - q.top / 2 - q.run, q.at + q.top / 2 + q.run] : q.a, m = (q.b[0] + q.b[1]) / 2; let lo = null, hi = null; for (let a = a0 + 0.05; a < a1; a += 0.1) if (Y.piece(q, a, m) - base > 0.45) { if (lo === null) lo = a; hi = a; } if (lo !== null) for (const b of [q.b[0] + 0.05, q.b[1] - 0.05]) this.solid(k, (lo + hi) / 2, b, hi - lo + 0.1, 0.1, base + q.h + Y0, -1, true); }
      for (const r of D.rails) { const [a, b, y] = r.p, [c, d, e] = r.q; if (r.k === 'rail') { k.bar([a, y, b], [c, e, d], 0.045, trim, { ol: 0.6, snow: 0 }); for (const u of [0.06, 0.5, 0.94]) { const x = a + (c - a) * u, h = y + (e - y) * u; k.cyl(x, Y.h(x, b) - 0.02, b, 0.035, 0.035, h - Y.h(x, b), STEEL, { n: 7, ol: 0.5, snow: 0 }); } } else { const w = r.w || 0.7; k.put(ST.surface((u, v) => [a + (c - a) * u, y + (e - y) * u, b - w / 2 + v * w], 1, 1), 0xe4ddcc, { snow: 0, ol: 0.7 }); for (const s of [1, -1]) k.put(ST.surface((u, v) => [a + (c - a) * u, (y + (e - y) * u) * (s > 0 ? 1 - v : v), b + (s * w) / 2], 1, 1), paint, { snow: 0, ol: 0.7 }); k.box(a, 0, b, 0.03, y, w, paint, S); k.box(c, 0, d, 0.03, e, w, paint, S); for (const s of [-1, 1]) k.bar([a, y, b + (s * w) / 2], [c, e, d + (s * w) / 2], 0.022, STEEL, { ol: 0.3, snow: 0 }); if (y === e) this.solid(k, (a + c) / 2, b, Math.abs(c - a), w, y); } }
      /* a low wall at the back, posts at the front, so that nobody drives in */
      for (const s of [-1, 1]) { k.box(s * (L / 4 + 1.6), 0, -W / 2 - 0.1, L / 2 - 3.2, 0.62, 0.3, 0xd9d5c8, { ol: 0.6 }); this.solid(k, s * (L / 4 + 1.6), -W / 2 - 0.1, L / 2 - 3.2, 0.3, 0.62); } for (let i = -9; i <= 9; i++) { const x = i * 2.45; k.cyl(x, 0, W / 2 + 0.2, 0.09, 0.11, 0.85, i % 2 ? trim : DARK, { n: 8, ol: 0.6 }); this.post(k, x, W / 2 + 0.2, 0.14, 0.85); }
      for (const s of [-1, 1]) { const x = s * (L / 2 + 0.7); k.cyl(x, 0, -W / 2 + 1.2, 0.09, 0.14, 7.4, DARK, { n: 8 }); k.box(x - s * 0.7, 7.2, -W / 2 + 1.6, 1.8, 0.16, 0.6, DARK); this.post(k, x, -W / 2 + 1.2, 0.18); }
    }, (k) => {
      const f = (t, x, z, w, h, o) => k.sign(t, x, Y0 + 0.012, z, w, h, { rx: -HALF, ...o }); f(D.name.toUpperCase(), -12.6, 8.2, 8, 1.7, { bg: D.floor, fg: D.paint, ry: 0 }); f('S T A T U S', 14.6, id === 'skateT' ? -0.2 : 200, 5.6, 1.3, { bg: D.floor, fg: D.side });
      const e = -L / 2 + 0.4, sy = Y.lips[0].h; k.sign(D.name.toUpperCase(), e - 0.06, 1.35, 0, 9, 1.5, { ry: -HALF, bg: D.paint, fg: '#fff8e6' }); k.sign(W_.sign[2], L / 2 - 0.34, 1.1, 0, 4.2, 1.2, { ry: HALF, bg: D.trim, fg: '#2a170c' }); void sy;
      k.box(-2.2, 0, W / 2 + 1, 0.12, 3.1, 0.12, WOOD); k.box(2.2, 0, W / 2 + 1, 0.12, 3.1, 0.12, WOOD); for (const s of [1, -1]) { k.sign(D.name.toUpperCase(), 0, 2.62, W / 2 + 1 + s * 0.09, 5, 0.95, { bg: D.paint, fg: '#fff8e6', ry: s > 0 ? 0 : PI }); k.sign(D.sub, 0, 1.98, W / 2 + 1 + s * 0.09, 5, 0.32, { bg: '#fff8e6', fg: '#2a170c', ry: s > 0 ? 0 : PI }); }
      for (const [x, i] of [[-9, 0], [9.5, 1]]) { k.box(x, 0, W / 2 + 0.9, 0.09, 1.7, 0.09, WOOD); k.sign(W_.sign[i], x, 1.6, W / 2 + 0.96, 1.7, 0.8, { bg: '#fff8e6', fg: '#b9242c' }); }
      for (const x of [-15, 5.5, 15]) { k.box(x, 0.4, -W / 2 + 0.95, 2.6, 0.09, 0.5, 0xa9764a); for (const s of [-1, 1]) k.box(x + s * 1, 0, -W / 2 + 0.95, 0.12, 0.4, 0.44, DARK, { ol: 0.6 }); } k.cyl(-18.6, 0, W / 2 + 1, 0.34, 0.3, 0.9, 0x3f5a48, { n: 12 }); k.sign(W_.sign[3], 17, 1.2, -W / 2 - 0.28, 3, 0.7, { bg: D.trim, fg: '#2a170c', ry: PI });
      for (const s of [-1, 1]) k.box(s * (L / 2 + 0.7) - s * 0.7, 7.12, -W / 2 + 1.6, 1.5, 0.06, 0.4, 0xfff2cc, { glow: 1.4, ol: 0 });
    });
  };

  // ================================================================== things with wheels
  const wheel = (k, x, y, z, r, w, c) => k.put(Geo.cyl(r, r, w, 12), c, { p: [x, y, z], r: [0, 0, HALF], ol: 0.5, snow: 0 });
  ST.Deck = {
    /** nose is +z. Origin: the ground under the middle */
    board(c) {
      const g = new T.Group(), k = new Kit(), y = 0.105; k.put(Geo.rbox(0.23, 0.028, 0.56, 0.012), c, { p: [0, y, 0], ol: 0.7, snow: 0 }); k.box(0, y + 0.012, 0, 0.21, 0.008, 0.55, 0x2b2a30, { ol: 0, snow: 0 }); for (const s of [-1, 1]) { k.put(Geo.rbox(0.226, 0.028, 0.15, 0.012), c, { p: [0, y + 0.022, s * 0.34], r: [-s * 0.38, 0, 0], ol: 0.7, snow: 0 }); k.put(Geo.cyl(0.112, 0.112, 0.028, 14), c, { p: [0, y + 0.05, s * 0.405], r: [-s * 0.38, 0, 0], ol: 0.7, snow: 0 }); k.put(Geo.box(0.2, 0.006, 0.17), 0x2b2a30, { p: [0, y + 0.042, s * 0.35], r: [-s * 0.38, 0, 0], ol: 0, snow: 0 }); k.box(0, 0.05, s * 0.2, 0.16, 0.035, 0.05, STEEL, { ol: 0.5, snow: 0 }); for (const q of [-1, 1]) wheel(k, q * 0.095, 0.034, s * 0.2, 0.034, 0.04, 0xfff2cc); } k.box(0, y - 0.02, 0, 0.12, 0.004, 0.3, 0xfff2cc, { ol: 0, snow: 0 }); g.add(k.build({ ink: ST.mat.inkThin })); return g;
    },
    /** a deck that can whip round the stem, and bars that can spin */
    scooter(c) {
      const g = new T.Group(), bars = new T.Group(), deck = new T.Group(), z = 0.36; const k = new Kit(); k.bar([0, 0.1, 0], [0, 0.98, -0.1], 0.02, c, { ol: 0.6, snow: 0 }); k.bar([-0.24, 0.98, -0.1], [0.24, 0.98, -0.1], 0.016, STEEL, { ol: 0.6, snow: 0 }); for (const s of [-1, 1]) { k.bar([s * 0.15, 0.98, -0.1], [s * 0.26, 0.98, -0.1], 0.024, 0x26232c, { ol: 0.6, snow: 0 }); k.bar([s * 0.03, 0.06, 0.02], [s * 0.03, 0.2, 0], 0.012, STEEL, { ol: 0.4, snow: 0 }); } wheel(k, 0, 0.056, 0.02, 0.056, 0.03, c); bars.add(k.build({ ink: ST.mat.inkThin })); bars.position.set(0, 0, z);
      const d = new Kit(); d.put(Geo.rbox(0.13, 0.03, 0.56, 0.012), c, { p: [0, 0.075, -0.42], ol: 0.7, snow: 0 }); d.box(0, 0.09, -0.42, 0.115, 0.006, 0.52, 0x2b2a30, { ol: 0, snow: 0 }); d.bar([0, 0.09, -0.14], [0, 0.2, 0], 0.02, c, { ol: 0.6, snow: 0 }); wheel(d, 0, 0.056, -0.76, 0.056, 0.03, c); d.put(Geo.box(0.05, 0.01, 0.16), STEEL, { p: [0, 0.125, -0.74], r: [0.2, 0, 0], ol: 0.4, snow: 0 }); deck.add(d.build({ ink: ST.mat.inkThin })); deck.position.set(0, 0, z); g.add(bars, deck); g.userData = { bars, deck }; return g;
    },
    /** a ring on the ground: this one is free to take */
    ring() { const m = new T.Mesh(new T.RingGeometry(0.52, 0.64, 26).rotateX(-HALF), new T.MeshBasicMaterial({ color: 0xffd84f, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20 })); m.renderOrder = 2; return m; },
    letter(ch) { const k = new Kit(); k.put(Geo.cyl(0.42, 0.42, 0.1, 18), 0xf3b429, { r: [HALF, 0, 0], glow: 0.35, ol: 0.8, snow: 0 }); const g = k.build({ ink: ST.mat.inkThin }); const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#f3b429'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#2a170c'; x.font = '900 50px "Lilita One", "Baloo 2", Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 35); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.MeshBasicMaterial({ map: t }); for (const s of [1, -1]) { const q = new T.Mesh(new T.CircleGeometry(0.33, 18), m); q.position.z = s * 0.056; q.rotation.y = s > 0 ? 0 : PI; g.add(q); } return g; },
  };
})();

/* The WENT train: an engine and two coaches you can walk around in, and the short lines it runs on. The shapes come from my
   earlier game. The colours, the name and the delays are new. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, g: G, part, merge, inked, Kit, C } = ST, PI = Math.PI, HALF = PI / 2;
  const LEN = 17, HW = 2.12, DOOR = 4.6, FLOOR = 0.82, TEAL = 0x1d8f7a, DARK = 0x14594d, CREAM = 0xf7f1df, OFF = [8.85, -8.85], LOCO = 25.6;
  const SEATS = []; for (const s of [-1, 1]) for (const [z, d] of [[-7.85, 1], [-6.3, -1], [-2.85, 1], [-1.02, -1], [1.02, 1], [2.85, -1], [6.3, 1], [7.85, -1]]) SEATS.push({ x: s * 1.4, z, d });

  /** one coach, drawn into a kit. x across, +z towards the engine */
  const coach = (k, cab) => {
    const segs = [[-8.4, -5.6], [-3.6, 3.6], [5.6, 8.4]];
    k.box(0, -0.62, 0, 3.4, 0.5, LEN - 1.4, 0x4a4a50); k.box(0, -0.12, 0, 4.2, 0.12, LEN - 0.2, 0x8f9aa0); k.box(0, 0, 0, 1.4, 0.012, LEN - 0.6, 0x74828a, { ol: 0 });
    for (const z of [-5.9, 5.9]) { k.box(0, -0.72, z, 2.6, 0.3, 3.2, 0x3b3a3d); for (const dz of [-1.05, 1.05]) for (const x of [-0.85, 0.85]) k.put(G.cyl(0.36, 0.36, 0.22, 14), 0x55565c, { p: [x, -0.41, z + dz], r: [0, 0, HALF] }); }
    for (const s of [-1, 1]) {
      const X = s * HW; for (const [a, b] of segs) {
        const L = b - a, m = (a + b) / 2; k.box(X, -0.5, m, 0.14, 0.88, L, TEAL); k.box(X, 0.38, m, 0.14, 0.57, L, CREAM); k.box(X - s * 0.09, 0, m, 0.04, 0.93, L - 0.02, 0xe4dfd0, { ol: 0 }); k.box(X - s * 0.02, 0.93, m, 0.2, 0.06, L, 0xd9d3c2, { ol: 0.4 });
        const n = Math.round(L / 1.8); for (let i = 0; i <= n; i++) k.box(X, 0.95, a + (i * L) / n + (i === 0 ? 0.07 : i === n ? -0.07 : 0), 0.14, 1.3, 0.15, CREAM, { ol: 0.6 });
      }
      k.box(X, 2.22, 0, 0.14, 0.8, LEN - 0.2, CREAM); k.box(X + s * 0.03, 2.52, 0, 0.12, 0.34, LEN - 0.2, C.gold, { ol: 0.4 }); k.box(s * 2.16, 3.34, 0, 0.06, 0.72, LEN - 2.2, 0x23455c, { win: [3, 1.9, 0.72], ol: 0.3 });
      for (let i = 0; i <= 8; i++) k.box(s * 2.17, 3.3, (i / 8 - 0.5) * (LEN - 2.2), 0.08, 0.8, 0.14, CREAM, { ol: 0 }); k.sign('WENT', s * (HW + 0.085), 0.67, 0, 3, 0.5, { bg: '#f7f1df', fg: '#14594d', border: 0, size: 1.1, ry: s * HALF });
    }
    const top = new T.Shape(); [[-2.16, 3], [-2.16, 4.16], [-1.4, 4.96], [1.4, 4.96], [2.16, 4.16], [2.16, 3]].forEach((p, i) => (i ? top.lineTo(p[0], p[1]) : top.moveTo(p[0], p[1]))); k.put(new T.ExtrudeGeometry(top, { depth: LEN - 0.2, bevelEnabled: false }).translate(0, 0, -(LEN - 0.2) / 2), CREAM);
    k.box(0, 4.96, 0, 1.6, 0.16, LEN - 3, 0xb9bfc4); k.box(0, 2.86, 0, 4.1, 0.12, LEN - 0.3, 0xefe9da, { ol: 0 }); for (const x of [-0.75, 0.75]) k.box(x, 2.82, 0, 0.26, 0.04, LEN - 1.4, 0xfff6dc, { glow: 0.55, ol: 0 });
    for (const e of [-1, 1]) {
      const Z = e * (LEN / 2 - 0.12); if (cab && e < 0) { k.box(0, -0.5, Z, 4.2, 1.5, 0.2, TEAL); k.box(0, 1, Z, 4.2, 1.3, 0.14, CREAM); k.box(0, 1.15, Z - 0.09, 3.4, 1, 0.06, 0x23455c); k.box(0, 2.3, Z, 4.2, 0.75, 0.2, CREAM); k.box(0, 3.35, Z - 0.02, 3, 0.75, 0.12, 0x23455c); for (const x of [-1.4, 1.4]) k.ball(x, 0.3, Z - 0.12, 0.2, 0xffe9b0, { glow: 1.6, lo: 1 }); k.box(0, 1, Z + 0.1, 3.9, 1.8, 0.06, 0xe4dfd0, { ol: 0 }); k.box(0, -0.8, Z - 0.3, 2.6, 0.5, 0.5, 0x3b3a3d); continue; }
      for (const x of [-1, 1]) k.box(x * 1.36, 0, Z, 1.6, 2.3, 0.14, CREAM); k.box(0, 2.2, Z, 4.2, 0.8, 0.14, CREAM); for (const x of [-0.62, 0.62]) k.box(x, -0.1, Z + e * 0.28, 0.1, 2.4, 0.5, 0x3b3a3d); k.box(0, 2.2, Z + e * 0.28, 1.3, 0.12, 0.5, 0x3b3a3d); k.box(0, -0.12, Z + e * 0.28, 1.3, 0.12, 0.5, 0x6d7780);
    }
    for (const q of SEATS) { k.box(q.x, 0.12, q.z, 1.12, 0.34, 0.5, 0x55606a, { ol: 0.5 }); k.box(q.x, 0.42, q.z + q.d * 0.03, 1.16, 0.12, 0.62, TEAL, { ol: 0.6 }); k.put(G.box(1, 1, 1), TEAL, { p: [q.x, 0.95, q.z - q.d * 0.3], s: [1.16, 0.98, 0.13], r: [-q.d * 0.08, 0, 0], ol: 0.6 }); k.box(q.x, 1.36, q.z - q.d * 0.3, 1, 0.16, 0.17, DARK, { ol: 0.4 }); }
    for (const z of [-3.62, 3.62, -5.58, 5.58]) for (const x of [-0.86, 0.86]) k.cyl(x, 0, z, 0.035, 0.035, 2.84, C.gold, { n: 7, ol: 0.6 }); return k;
  };
  const GLASS = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false });
  const glass = () => { const P = []; for (const s of [-1, 1]) for (const [a, b] of [[-8.4, -5.6], [-3.6, 3.6], [5.6, 8.4]]) P.push(part(G.box(1, 1, 1), 0xbfe4f0, { p: [s * HW, 1.6, (a + b) / 2], s: [0.03, 1.3, b - a] })); const m = new T.Mesh(merge(P), GLASS); m.renderOrder = 3; return m; };
  /** the two sliding leaves of a doorway, on side s. dir: which way they slide */
  const leaf = (s, dir) => {
    const P = [], N = [], X = s * (HW + 0.12); for (const z of [-DOOR, DOOR]) { const c = z + dir * 0.5; P.push(part(G.box(1, 1, 1), TEAL, { p: [X, 0.42, c], s: [0.1, 1.06, 0.98] }), part(G.box(1, 1, 1), TEAL, { p: [X, 2.06, c], s: [0.1, 0.26, 0.98] }), part(G.box(1, 1, 1), TEAL, { p: [X, 1.44, c + 0.42], s: [0.1, 1, 0.14], ol: 0.4 }), part(G.box(1, 1, 1), TEAL, { p: [X, 1.44, c - 0.42], s: [0.1, 1, 0.14], ol: 0.4 })); N.push(part(G.box(1, 1, 1), 0xbfe4f0, { p: [X, 1.44, c], s: [0.03, 1, 0.72] })); }
    const m = inked(P, { ink: ST.mat.ink }), w = new T.Mesh(merge(N), GLASS); w.renderOrder = 3; m.add(w); return { m, s, d: dir };
  };
  const engine = () => {
    const k = new Kit(), prof = (pts, d, c, o = {}) => { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); k.put(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, { r: [0, -HALF, 0], ...o }); };
    prof([[-7.4, -0.3], [6.9, -0.3], [7.5, 0.5], [7.35, 1.7], [6.3, 2.35], [4.9, 4.05], [4.1, 4.5], [-7.4, 4.5]], 4.1, CREAM); prof([[-7.45, -0.36], [6.95, -0.36], [7.58, 0.5], [7.45, 1.55], [5.4, 1.5], [2.6, 0.62], [-7.45, 0.62]], 4.2, TEAL, { ol: 0.5 }); prof([[4, 2], [6.62, 2], [6.35, 2.42], [4.95, 4.12], [4.1, 4.56], [1.6, 4.56]], 4.16, TEAL, { ol: 0.5 });
    for (const s of [-1, 1]) { k.put(G.box(1, 1, 1), 0x1d3444, { p: [s * 0.98, 3.24, 5.71], s: [1.75, 1.72, 0.08], r: [-0.69, 0, 0] }); k.box(s * 2.1, 2.55, 4.35, 0.06, 1, 1.1, 0x1d3444, { ol: 0.6 }); for (let i = 0; i < 5; i++) k.box(s * 2.07, 1.4, -6.4 + i * 1.7, 0.08, 2, 1.2, 0xdcd2b8, { ol: 0.4 }); k.ball(s * 1.35, 1.12, 7.5, 0.24, 0xfff0c0, { glow: 1.8, lo: 1 }); k.ball(s * 1.7, 0.72, 7.5, 0.13, C.red, { glow: 0.8, lo: 1 }); }
    k.ball(0, 4.3, 4.75, 0.24, 0xfff0c0, { glow: 1.8, lo: 1 }); k.box(0, -0.75, 7.1, 3.2, 0.7, 0.6, 0x3b3a3d); k.box(0, -0.7, 0, 3.2, 0.5, 13.4, 0x4a4a50); k.cyl(0, -0.75, 0, 0.62, 0.62, 0.6, 0x3b3a3d, { n: 12 }); for (const z of [-4.8, 4.6]) for (const dz of [-1.1, 1.1]) for (const x of [-0.85, 0.85]) k.put(G.cyl(0.44, 0.44, 0.24, 14), 0x55565c, { p: [x, -0.33, z + dz], r: [0, 0, HALF] });
    for (const z of [-5, -2.4]) k.cyl(0, 4.5, z, 1, 1, 0.26, 0x8f9aa0, { n: 16 }); k.box(0, 4.5, 1.4, 1.2, 0.35, 1.4, 0x8f9aa0); for (const x of [-0.24, 0, 0.24]) k.put(G.cone(0.12, 0.5, 8), C.gold, { p: [x, 4.72, 3.3], r: [-HALF, 0, 0] });
    for (const s of [-1, 1]) { k.sign('WENT', s * 2.13, 2.8, 0.2, 3.6, 1.3, { bg: '#f7f1df', fg: '#14594d', border: 0, ry: s * HALF, size: 1 }); k.sign('YOU JUST MISSED IT', s * 2.13, 0.12, -4.6, 4, 0.5, { bg: '#1d8f7a', fg: '#fff', border: 0, ry: s * HALF }); } return k.build();
  };

  /** the whole train on a straight track. at 0 the coaches are at the platform */
  class Train {
    constructor(H) {
      this.H = H; this.g = new T.Group(); this.doors = 0; this.leaves = []; this.s = H.far; this.v = 0; this.mode = 'away'; this.t = 20; this.want = null; this.g.visible = false;
      OFF.forEach((z, i) => { const c = new T.Group(); c.add(coach(new Kit(), i === 1).build({ ink: ST.mat.ink }), glass()); for (const s of [-1, 1]) for (const d of [-1, 1]) { const l = leaf(s, d); c.add(l.m); if (s > 0) this.leaves.push(l); } c.position.z = z; this.g.add(c); }); const e = engine(); e.position.z = LOCO; this.g.add(e); this.walls = {}; this.moveTo(H);
    }
    /** the same train, at another station */
    moveTo(H) { if (this.wall) this.wall.off = true; const w = this.H.w, k = `${H.x},${H.z}`; H.w = w; this.H = H; this.dx = Math.cos(H.yaw); this.dz = -Math.sin(H.yaw); this.g.position.set(H.x, FLOOR, H.z); this.g.rotation.y = HALF + H.yaw; this.wall = this.walls[k] = this.walls[k] || w.box(H.x + 7.6 * this.dx, H.z + 7.6 * this.dz, 52, 4.5, H.yaw); this.wall.off = true; this.mode = 'away'; this.s = H.far; this.v = 0; this.t = 6; this.doors = 0; this.held = false; this.g.visible = false; this.place(); }
    place() { this.g.position.x = this.H.x + this.s * this.dx; this.g.position.z = this.H.z + this.s * this.dz; this.g.updateMatrixWorld(true); for (const l of this.leaves) l.m.position.z = l.d * 0.97 * this.doors; }
    get here() { return this.mode === 'dwell' && this.t > 1.5; }
    call() { if (this.mode === 'dwell') this.t = Math.max(this.t, this.H.hold); else if (this.mode === 'away') this.come(); this.held = true; }
    come() { this.mode = 'in'; this.s = this.H.far; this.v = 30; this.g.visible = true; this.rang = false; }
    update(dt, G) {
      const S = G.sound, X = this.H.x + this.s * this.dx, Z = this.H.z + this.s * this.dz, loud = clamp(1.2 - Math.hypot(X - G.focus.x, Z - G.focus.z) / 170, 0, 1) * (G.indoors ? 0 : 1), hear = (k, o) => loud > 0.05 && S.play(k, { v: loud, ...o }); this.t -= dt; const open = this.mode === 'dwell' && this.t > 1.3; this.doors = clamp(this.doors + (open ? 1.3 : -1.1) * dt, 0, 1); this.wall.off = this.mode !== 'dwell';
      if (this.mode === 'away') { if (this.t <= 0 && Math.hypot(this.H.x - G.focus.x, this.H.z - G.focus.z) < 260 && !G.indoors) this.come(); return; }
      if (this.mode === 'in') { const d = this.s, want = Math.min(31, Math.sqrt(2 * 5.2 * d) + 0.15); this.v = want; this.s = Math.max(0, d - want * dt); if (!this.rang && d < 235) { this.rang = true; hear('trainhorn', { v: loud * 0.6 }); } if (d < 90 && !S.limit('wentbell', 700) && d > 4) hear('bell', { v: loud * 0.5 }); if (this.s < 0.05) { this.s = 0; this.v = 0; this.mode = 'dwell'; this.t = this.held ? this.H.hold : 16; hear('chime'); } }
      else if (this.mode === 'dwell') { if (this.t <= 0 && this.doors <= 0) { this.mode = 'out'; this.v = 0; this.held = false; hear('trainhorn', { v: loud * 0.5 }); if (this.onGone) this.onGone(); } else if (this.t < 1.3 && !this.shutting) { this.shutting = true; hear('chime', { v: loud * 0.7 }); } if (this.t > 1.3) this.shutting = false; }
      else { this.v = Math.min(30, this.v + 4.5 * dt); this.s += this.v * dt; if (this.s >= this.H.far) { this.mode = 'away'; this.t = 70 + Math.random() * 50; this.g.visible = false; } }
      if (this.v > 4) { this.clack = (this.clack || 0) + this.v * dt; if (this.clack > 13) { this.clack = 0; hear('clack', { v: loud * 0.4 }); } this.shoo(G); } this.place();
    }
    /** nobody gets hit. They get told. */
    shoo(G) {
      const P = G.player, o = P.car || P, p = o.pos, r = P.car ? P.car.hl : 0.4, front = this.s + (this.mode === 'in' ? -19 - this.v * 0.6 : 35 + this.v * 0.6), back = this.s + (this.mode === 'in' ? 34 : -18), a = Math.min(front, back), b = Math.max(front, back), x = p.x - this.H.x, z = p.z - this.H.z, u = x * this.dx + z * this.dz, w = -x * this.dz + z * this.dx; if (u < a || u > b || Math.abs(w) > 2.5 + r || p.y > 5) return;
      const q = (w < 0 ? -1 : 1) * (2.6 + r) - w; p.x -= this.dz * q; p.z += this.dx * q; if (o.vel) o.vel.multiplyScalar(0.2); if (!G.sound.limit('shoo', 2500)) { G.sound.play('trainhorn'); G.shake = Math.max(G.shake, 0.3); G.ui.toast(ST.pick(['The train has the right of way. It also has the weight.', 'That was a train.'])); }
    }
  }
  Object.assign(Train, { SEATS, LEN, HW, DOOR, FLOOR, coach, glass, leaf, engine, TEAL, DARK, CREAM }); ST.Train = Train;
})();

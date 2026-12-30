/* The long WENT line: from the tunnel under the 401, past Pearson and York, down to Union. The track, two level crossings, the train that
   uses it, and the ride beside it in "Wrong Platform". Where it runs is in data/world.json (railline); who is on the roof is in data/extra.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, damp, dampAngle, wrap, pick, Kit, g: G3 } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, Train = ST.Train, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), _a = new V3(), _b = new V3();
  const wrapM = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };

  /** corners with a radius, measured in metres from the first point. at(s): where that is and which way it faces; right: w metres to the right */
  const railPath = (R) => {
    if (R.path_) return R.path_; const P = R.path, S = [], push = (x, z) => S.push([x, z]); push(...P[0]); let from = P[0];
    for (let i = 1; i < P.length; i++) {
      const b = P[i], c = P[i + 1], d0 = Math.hypot(b[0] - from[0], b[1] - from[1]), ux = (b[0] - from[0]) / d0, uz = (b[1] - from[1]) / d0, line = (to, n) => { for (let k = 1; k <= n; k++) push(from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n); from = to; }; if (!c) { line(b, Math.ceil(d0 / 2)); break; }
      const d1 = Math.hypot(c[0] - b[0], c[1] - b[1]), vx = (c[0] - b[0]) / d1, vz = (c[1] - b[1]) / d1, turn = Math.acos(clamp(ux * vx + uz * vz, -1, 1)), cut = R.r * Math.tan(turn / 2); line([b[0] - ux * cut, b[1] - uz * cut], Math.ceil((d0 - cut) / 2)); const n = Math.ceil((R.r * turn) / 2), e = [b[0] + vx * cut, b[1] + vz * cut], s0 = from; for (let k = 1; k <= n; k++) { const q = k / n; const a = q * turn, l = R.r * Math.sin(a), h = R.r * (1 - Math.cos(a)), sx = vx - ux * Math.cos(turn), sz = vz - uz * Math.cos(turn), m = Math.hypot(sx, sz) || 1; push(s0[0] + ux * l + (sx / m) * h, s0[1] + uz * l + (sz / m) * h); } from = e;
    }
    const cum = [0]; for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const len = cum[cum.length - 1];
    const seg = (s) => { let lo = 0, hi = cum.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cum[m] <= s) lo = m; else hi = m - 1; } return lo; };
    const yawAt = (i) => Math.atan2(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]);
    const at = (s, w = 0) => { const i = seg(clamp(s, 0, len)), l = cum[i + 1] - cum[i], k = (s - cum[i]) / l, y0 = yawAt(i), y1 = yawAt(Math.min(S.length - 2, i + 1)), yaw = y0 + wrap(y1 - y0) * clamp(k, 0, 1), x = S[i][0] + (S[i + 1][0] - S[i][0]) * k, z = S[i][1] + (S[i + 1][1] - S[i][1]) * k; return { x: x - Math.cos(yaw) * w, z: z + Math.sin(yaw) * w, yaw }; };
    /** the nearest metre of track: s along it, w to the right of it */
    const near = (x, z) => { let b = 1e9, n = 0; for (let i = 0; i < S.length; i += 4) { const d = (S[i][0] - x) ** 2 + (S[i][1] - z) ** 2; if (d < b) { b = d; n = i; } } let best = null; b = 1e9; for (let i = Math.max(0, n - 5); i < Math.min(S.length - 1, n + 5); i++) { const ax = S[i][0], az = S[i][1], dx = S[i + 1][0] - ax, dz = S[i + 1][1] - az, L = dx * dx + dz * dz, t = ((x - ax) * dx + (z - az) * dz) / L, k = clamp(t, i === 0 ? -1e4 : 0, i === S.length - 2 ? 1e4 : 1), d = (x - ax - dx * k) ** 2 + (z - az - dz * k) ** 2; if (d < b) { b = d; best = { s: cum[i] + k * Math.sqrt(L), w: ((z - az) * dx - (x - ax) * dz) / Math.sqrt(L) }; } } return best; };
    return (R.path_ = { len, at, near });
  };
  ST.railPath = railPath;

  // ---------------------------------------------------------------- the ground: ballast, ties, rails, crossings, two tunnel mouths
  ST.City.prototype.railline = function (p) {
    const R = p.rail, L = railPath(R), W = this.w, over = (s) => R.cross.find((c) => Math.abs(s - c.s) < c.half + 0.6); for (const c of R.cross) { const q = L.near(c.at[0], c.at[1]); c.s = q.s; }
    const step = (s) => (s < R.bend[0] || s > R.bend[1] ? 24 : 6); for (let s = 0; s < L.len; ) {
      const l = Math.min(step(s), L.len - s), m = s + l / 2, q = L.at(m), s0 = s, c = L.at(m, 8); s += l; this.take(c.x, c.z, 32, l + 1, q.yaw); this.padAt(q.x, q.z, q.yaw, 6.2, l + (l < 7 ? 0.9 : 0.1), 0x7d756c, 0.8);
      this.add(q.x, q.z, q.yaw, null, (k) => { const n = Math.round(l / 2); for (let i = 0; i < n; i++) { const u = -l / 2 + (i + 0.5) * (l / n); if (!over(m + u)) k.box(0, 0, u, 3, 0.09, 0.32, 0x6b4a34, { ol: 0, snow: 0 }); } for (const e of [-1, 1]) k.box(e * 0.85, 0.06, 0, 0.12, 0.11, l + 0.14, 0x9aa4ad, { ol: 0.3, snow: 0 }); if (Math.floor(s0 / 72) !== Math.floor((s0 - l) / 72)) k.at(-5.2, 0, 0, 0, (e) => { e.box(0, 0, 0, 0.1, 1.5, 0.1, 0x4a4f57); e.box(0, 1.2, 0, 0.5, 0.5, 0.06, 0xf3b429, { ol: 0.6 }); }); });
    }
    for (const c of R.cross) {
      const q = L.at(c.s); this.add(q.x, q.z, q.yaw, null, (k) => {
        for (const x of [-1.9, 0, 1.9]) k.box(x, 0, 0, x ? 1.7 : 1.5, 0.1, c.half * 2 + 0.8, 0x5a4a40, { ol: 0.4, snow: 0 }); for (const e of [-1, 1]) k.at(e * 5.6, 0, e * (c.half + 0.9), 0, (o) => { o.cyl(0, 0, 0, 0.08, 0.1, 3.3, 0xf7f2e4, { n: 8 }); for (const r of [-0.7, 0.7]) o.put(G3.box(1.7, 0.24, 0.06), 0xf7f2e4, { p: [0, 3, 0.08], r: [0, 0, r] }); for (const r of [-0.32, 0.32]) o.ball(0, 2.2, r, 0.13, 0xe0332b, { glow: 1.1, ol: 0.6 }); o.box(0, 2.1, 0, 0.12, 0.2, 0.6, 0x26262b); o.rbox(0, 0, 0, 0.5, 1.1, 0.4, 0.06, 0x8d8f92); this.post(o, 0, 0, 0.25); });
      }, (k) => k.at(5.9, 0, c.half + 3.4, -HALF, (o) => { o.cyl(-1, 0, 0, 0.05, 0.05, 2.4, 0x4a4f57, { n: 6 }); o.cyl(1, 0, 0, 0.05, 0.05, 2.4, 0x4a4f57, { n: 6 }); for (const f of [0, 1]) o.sign(c.sign, 0, 1.8, f ? -0.06 : 0.06, 3, 1.2, { bg: '#f3b429', fg: '#26262b', ry: f ? PI : 0 }); o.box(0, 1.2, 0, 3.1, 1.24, 0.06, 0x26262b); }));
    }
    for (const [s, ry, text] of [[0, 0, R.tunnels[0]], [L.len, PI, R.tunnels[1]]]) {
      const q = L.at(s, 0); this.add(q.x, q.z, q.yaw + ry, (k) => {
        for (const e of [-1, 1]) { k.box(e * 3.9, 0, 11, 0.8, 6.6, 22, 0xa9a598); this.solid(k, e * 3.9, 11, 0.8, 22, 9); k.put(G3.ball(1, 14, 8), 0x7f9a5e, { p: [e * 5.4, 0, 8], s: [5, 5.6, 11] }); k.box(e * 4.6, 0, 21.8, 2.4, 6.4, 0.9, 0xcfc9ba); } k.box(0, 6.4, 11, 9, 0.8, 22, 0x7f9a5e); k.box(0, 0, 0, 8.4, 6.6, 0.8, 0xa9a598); this.solid(k, 0, 0, 8.4, 0.8, 9); k.box(0, 0, 6, 7, 6.4, 0.2, 0x1d1b20, { ol: 0, snow: 0 }); k.box(0, 5.9, 21.8, 11.6, 2, 0.9, 0xcfc9ba); for (const e of [-1, 1]) this.post(k, e * 6.4, 14, 3, 6);
      }, (k) => k.sign(text, 0, 6.9, 22.28, 9, 1.4, { bg: '#fbf1d8', fg: '#14594d' }));
    }
    // what the work crew left beside it
    for (const [s, w, kind] of R.mess) {
      const q = L.at(s, w); if (kind === 'mud') this.padAt(q.x, q.z, q.yaw, 3.6, 4.6, 0x5f4632, 0.95, 3); this.add(q.x, q.z, q.yaw, null, kind === 'hump' ? (k) => { k.put(G3.ball(1, 14, 8), 0x7a5a3c, { p: [0, -0.1, 0], s: [2, 0.62, 2] }); } : kind === 'cones' ? (k) => { for (const [x, z] of [[-1.1, 0], [0, 0.5], [1.1, -0.1]]) { k.cone(x, 0, z, 0.24, 0.72, 0xf0792b, { n: 10 }); k.box(x, 0, z, 0.52, 0.05, 0.52, 0xf0792b, { ol: 0.4 }); k.cyl(x, 0.3, z, 0.17, 0.14, 0.12, 0xf7f2e4, { n: 10, ol: 0.3 }); } } : (k) => { for (let i = 0; i < 5; i++) k.ball(Math.sin(i * 2.3) * 1.5, 0.05, Math.cos(i * 2.9) * 1.9, 0.16, 0x4a3626, { sy: 0.4, lo: 1, ol: 0.4 }); });
    }
  };

  // ---------------------------------------------------------------- the train
  const FROM = [7.6, 24.35, 42.05, 59.75, 77.45], HALVES = [7.6, 8.6, 8.6, 8.6, 8.7], TAIL = 86.2, ROOF = Train.FLOOR + 5.12, TINT = [0x4a6fa5, 0xb9242c, 0x6d7f3a, 0x8a4fc4, 0xd8a13a, 0x55606a, 0x2f7f8f], SKIN = [0x8a5534, 0xbf7a42, 0xe9b896, 0x6b4028, 0xd9a273];
  /** people who paid for a quiet coach and got one */
  const riders = (k, n) => { Train.SEATS.forEach((q, i) => { if ((i * 7 + n * 5) % 16 > 6) return; const c = TINT[(i + n * 3) % TINT.length], s = SKIN[(i * 2 + n) % SKIN.length]; k.put(G3.pill(0.2, 0.34, 5, 10), c, { p: [q.x, 0.86, q.z], ol: 0.6 }); k.ball(q.x, 1.44, q.z, 0.19, s, { ol: 0.6 }); k.ball(q.x, 1.5, q.z - q.d * 0.04, 0.2, 0x1d1512, { sy: 0.86, ol: 0.5 }); k.box(q.x, 0.6, q.z + q.d * 0.3, 0.34, 0.16, 0.5, 0x3a3f4a, { ol: 0.4 }); }); };

  class Rail {
    constructor(G) { this.G = G; const p = G.map.places.railline; this.R = p.rail; this.path = railPath(this.R); this.s = 0; this.v = 0; this.want = 0; this.on = false; this.t = 9; this.cars = null; this.pose = FROM.map(() => ({ x: 0, z: 0, yaw: 0 })); this.arms = this.R.cross.flatMap((c) => [-1, 1].map((e) => this.arm(c, e))); }
    /** a striped pole that thinks it can stop a sedan */
    arm(c, e) { const q = this.path.at(c.s), g = new T.Group(), P = []; for (let i = 0; i < 6; i++) P.push(ST.part(G3.box(0.12, 0.16, c.half / 6), i % 2 ? 0xf7f2e4 : 0xd3323a, { p: [0, 0, -(i + 0.5) * (c.half / 6) - 0.3], ol: 0.5 })); const m = ST.inked(P, { ink: ST.mat.ink }), o = new T.Group(); o.add(m); g.add(o); const s = Math.sin(q.yaw), k = Math.cos(q.yaw), u = e * 5.6, w = e * (c.half + 0.9); g.position.set(q.x + u * k + w * s, 1.05, q.z - u * s + w * k); g.rotation.y = q.yaw + (e < 0 ? PI : 0); g.visible = false; this.G.scene.add(g); return { c, g, o, a: 1.35, k: 0, x: g.position.x, z: g.position.z }; }
    /** built once, the first time anybody is near enough to see it */
    build() {
      if (this.cars) return; const a = ST.atlas; ST.atlas = new ST.Atlas(1024, 512); try { const mk = (n, cab) => { const g = new T.Group(), k = Train.coach(new Kit(), cab); riders(k, n); g.add(k.build({ ink: ST.mat.ink }), Train.glass()); return g; }, A = mk(0, false), B = mk(3, false), C = A.clone(), D = mk(1, true); this.cars = [Train.engine(), A, B, C, D]; } finally { ST.atlas = a; }
      this.leaves = this.cars.map((c, i) => { if (!i) return null; const L = [-1, 1].flatMap((s) => [-1, 1].map((d) => { const l = Train.leaf(s, d); c.add(l.m); return l; })); return { L, open: 0, to: 0 }; }); for (const c of this.cars) { c.visible = false; this.G.scene.add(c); } }
    /** send one down the line. s: where its nose is, v: how fast */
    go(s, v, mine) { this.build(); this.s = s; this.v = mine ? v : Math.min(v, 6); this.want = v; this.on = true; this.mine = !!mine; for (const l of this.leaves) if (l) l.open = l.to = 0; this.place(); }
    stop() { this.on = this.mine = false; this.v = 0; this.t = 45 + Math.random() * 40; if (this.cars) for (const c of this.cars) c.visible = false; }
    clear() { if (this.on) this.stop(); }
    /** a spot on the train: which coach, x across (minus is the right hand side), z along, y above its floor */
    spot(i, x, z, y = 0, out = {}) { const p = this.pose[i], s = Math.sin(p.yaw), c = Math.cos(p.yaw); out.x = p.x + x * c + z * s; out.z = p.z - x * s + z * c; out.y = Train.FLOOR + y; out.yaw = p.yaw; return out; }
    place() { FROM.forEach((o, i) => { const s = this.s - o, q = this.path.at(s), c = this.cars[i]; Object.assign(this.pose[i], q); c.visible = this.on && s > 9 && s < this.path.len - 9; c.position.set(q.x, Train.FLOOR, q.z); c.rotation.y = q.yaw; const l = this.leaves[i]; if (l) for (const e of l.L) e.m.position.z = e.s < 0 ? e.d * 0.97 * l.open : 0; }); }
    get tail() { return this.s - TAIL; }
    update(dt) {
      const G = this.G; if (this.driven) this.driven = false; else this.step(dt); if (G.indoors) return; const f = G.focus;
      for (const a of this.arms) {
        const d = hop(a, f), near = d < 190; a.g.visible = near && d < 170; const ring = this.on && this.s > a.c.s - 130 && this.tail < a.c.s + 5; a.a = damp(a.a, ring ? 0 : 1.35, 2.6, dt); if (!near) continue; a.o.rotation.x = a.a; if (ring && d < 90 && !G.sound.limit('wentbell', 700)) G.sound.play('bell', { v: clamp(1.1 - d / 90, 0, 1) * 0.45 });
      }
      for (const c of this.R.cross) { if (hop({ x: c.at[0], z: c.at[1] }, f) > 260) continue; const ring = this.on && this.s > c.s - 120 && this.tail < c.s + 4, q = this.path.at(c.s), s = Math.sin(q.yaw), k = Math.cos(q.yaw); for (const v of G.traffic.cars) { if (!v.ai || v.mission) continue; const dx = v.pos.x - q.x, dz = v.pos.z - q.z, u = dx * s + dz * k, w = dx * k - dz * s; if (v.railed && (!ring || Math.abs(w) > 60)) { v.railed = false; v.ai.cap = undefined; } if (!ring || Math.abs(u) > c.half + 1 || Math.abs(w) > 44) continue; const to = -(Math.sin(v.yaw) * k - Math.cos(v.yaw) * s) * Math.sign(w), left = Math.abs(w) - v.hl - (this.mine ? 20 : 6.4); if (to > 0.5 && left > -1.5) { v.railed = true; v.ai.cap = left < 1 ? 0 : Math.min(14, left * 0.8); } } }
    }
    step(dt) {
      const G = this.G, f = G.focus; if (!this.on) { if (this.mine) return; this.t -= dt; if (this.t > 0) return; this.t = 6; if (G.indoors || G.missions.now || G.scene_ || G.busy) return; const q = this.path.near(f.x, f.z), p = this.path.at(clamp(q.s, 0, this.path.len)); if (hop(p, f) > 190) return; this.go(clamp(q.s - 330, 20, this.path.len - 200), 21); return; }
      this.v += clamp(this.want - this.v, -5 * dt, 3.4 * dt); const was = this.s; this.s += this.v * dt; const q = this.pose[1], loud = clamp(1.25 - Math.hypot(q.x - f.x, q.z - f.z) / 160, 0, 1) * (G.indoors ? 0 : 1); if (loud > 0.05) { this.clack = (this.clack || 0) + this.v * dt; if (this.clack > 13) { this.clack = 0; G.sound.play('clack', { v: loud * 0.4 }); } for (const c of this.R.cross) if (was < c.s - 90 && this.s >= c.s - 90) G.sound.play('trainhorn', { v: loud * 0.5 }); }
      for (const l of this.leaves) if (l) l.open = clamp(l.open + Math.sign(l.to - l.open) * Math.min(Math.abs(l.to - l.open), dt * 1.6), 0, 1); this.place(); this.shoo(); if (this.tail > this.path.len) this.stop();
    }
    /** nobody gets hit. They get told. */
    shoo() {
      const G = this.G, P = G.player, o = P.car || P, p = o.pos, r = P.car ? P.car.hl * 0.6 : 0.4; if (G.indoors || (p.y > 5 && (!P.car || P.car.aloft)) || P.ridden) return; for (let i = 0; i < FROM.length; i++) { const c = this.pose[i], dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 200) continue; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), u = dx * s + dz * k, w = dx * k - dz * s; if (Math.abs(u) > HALVES[i] + r + (i ? 0 : 1.5) || Math.abs(w) > 2.4 + r) continue; const q = (w < 0 ? -1 : 1) * (2.45 + r) - w; p.x += k * q; p.z -= s * q; if (o.vel) { const n = o.vel.x * k - o.vel.z * s, d = n * Math.sign(q) < 0 ? n : 0; o.vel.x -= k * d; o.vel.z += s * d; } if (!P.car) P.pos.copy(p); if (!G.sound.limit('shoo', 2500)) { G.sound.play('trainhorn', { v: 0.7 }); G.shake = Math.max(G.shake, 0.25); if (!this.mine) G.ui.toast(pick(this.R.shoo), 4); } return; }
    }
  }
  ST.Rail = Rail;

  // ---------------------------------------------------------------- someone on the back of the bike
  Object.assign(M, {
    /** put somebody behind you. They hold on, or they do not */
    pal_(id, look, v, gun) {
      const G = this.G; this.unpal(); G.people.dismiss(id); const C = new ST.Character(ST.CAST[look]), [y, z] = G.bikes.seat(v), o = { id, C, v, twist: 0, head: 0, arms: 'hold' }; v.chassis.add(C.root); C.root.position.set(0, y + 0.07, z - 0.46); G.bikes.sit(C.pose, v); C.pose.lean = 0.04; C.sit = 1; this.pal = o; if (gun) { const d = G.fight.items[gun]; C.hold(ST.Arms.mesh(gun, d), 'R'); }
      const f = (dt) => { if (this.pal !== o) return true; if (v.gone) { this.unpal(); return true; } o.twist = damp(o.twist, o.want || 0, 9, dt); C.pose.arms = o.arms; C.pose.twist = o.twist; C.pose.headYaw = 0; C.pose.steer = v.steer; if (o.t > 0 && (o.t -= dt) <= 0) C.setFace(o.face || 'calm'); C.update(dt); return false; }; G.ticks.push(f); return o;
    },
    unpal() { const o = this.pal; if (!o) return; this.pal = null; o.C.root.removeFromParent(); if (o.C.dispose) o.C.dispose(); },
    async do_pillion(s) { const v = this.cars[s.car]; if (s.off) { this.unpal(); if (s.cast) this.putCast(s.cast, true); return; } this.pal_(s.id, s.look || s.id, v, s.gun); this.G.sound.play('thud', { v: 0.4 }); if (s.text) this.G.ui.toast(s.text, 4.5); },

    /** the tunnel, the horn, and what comes out */
    async do_burst(s) {
      const G = this.G, L = G.line, P = G.player, v = this.cars[s.car], n = L.path.at(s.look, 0), c = L.path.at(s.look + 46, 11), e = L.path.at(s.look + 24, 7); G.busy = true; if (v) v.vel.set(0, 0, 0); L.go(s.from, s.v, true); L.v = s.v * 0.7; for (const l of L.leaves) if (l) l.open = l.to = 0; G.sound.play('trainhorn'); G.shake = 0.3; const end = this.later(() => { G.busy = false; if (G.rig.shotData) G.rig.release(true); });
      try { G.rig.shot({ from: [c.x, 2.1, c.z], to: [e.x, 3.4, e.z], look: [n.x, 3, n.z], lookTo: () => { const q = L.spot(1, 0, 0, 2); return _a.set(q.x, q.y + 1, q.z); }, sec: s.sec, fov: 56, cut: true }); if (s.lines) G.chat(s.lines); await this.sleep(s.sec); } finally { end(); } G.rig.release(true); if (v && P.car === v) { const q = L.path.at(Math.max(40, L.tail + 14), s.lane || 8.5); v.place(q.x, q.z, q.yaw); v.vel.set(Math.sin(q.yaw) * L.v, 0, Math.cos(q.yaw) * L.v); G.rig.behind(true); }
    },

    /** ride beside the train and shoot people off it. crew: [id, look, gun, coach, 'roof' | 'door' | 'nose', where along it, toughness] */
    async do_ride(s) {
      const G = this.G, L = G.line, P = G.player, F = G.fight, v = this.cars[s.car], R = L.R, foes = [], T0 = s.grab ? L.leaves[s.grab.coach] : null; if (s.give) this.gear_(s.give); let level = 1, lane = null, dry = 0, slow = 0, near = 0, late = 0, held = 0, shot = 0.8, tgt = null, over = false, out = ''; if (!L.on) L.go(s.from, s.v, true); L.mine = true; if (T0) T0.to = 1;
      const sit = (p, dt) => { const q = p.q; if (s.duck && dt > 0.002 && (p.duckT -= dt) <= 0) { p.low = !p.low; p.duckT = p.low ? s.duck[2] : s.duck[0] + Math.random() * s.duck[1]; if (!p.low) p.next = Math.max(p.next, 0.7); } p.up = damp(p.up, p.low ? 0 : 1, 7, dt || 1); p.shy = p.up < 0.55; const k = 1 - p.up, o = p.kind === 'door' ? L.spot(q.c, q.x + k * 1.9, q.z + k * 0.9 * Math.sign(q.z || 1), q.y, _b) : L.spot(q.c, q.x, q.z, q.y - k * 1.75, _b); p.pos.set(o.x, o.y, o.z); /* they duck, because nobody pays them enough */ p.floor = p.pos.y; };
      for (const [id, look, gun, c, kind, z, hp] of s.crew || []) { const p = G.people.actor(id, look, 0, 0, 0, { solidGuy: false, shy: false, y: 3 }); p.q = kind === 'door' ? { c, x: -(Train.HW - 0.35), z: z * Train.DOOR, y: 0 } : kind === 'nose' ? { c, x: -0.2, z, y: 4.62 } : { c, x: -0.45, z, y: ROOF - Train.FLOOR }; p.kind = kind; p.up = -0.2 - foes.length * 0.5; p.crew = p.foe = p.high = true; p.ghost = true; p.hp = p.full = hp || s.hp; p.power = s.power; p.arm(gun); p.state = 'ride'; p.next = 1.4 + foes.length * 0.45; p.low = false; p.duckT = 2.5 + foes.length * 0.8; p.char.setFace('mean'); if (kind === 'door') L.leaves[c].to = 1; p.onOut = (o) => { o.off_ = true; const k = L.pose[c].yaw, r = Math.random(), side = kind === 'door' ? 1 : r < 0.7 ? 1 : -1; o.vel.set(Math.sin(k) * L.v * 0.7 - Math.cos(k) * side * 5.5, 0, Math.cos(k) * L.v * 0.7 + Math.sin(k) * side * 5.5); o.up = 3.6; o.ghost = false; o.floor = undefined; G.sound.play('whack', { v: 0.8 }); if (!G.sound.limit('trainoff', 1500)) G.ui.bubble(o.pos.clone(), pick(R.off), 1.8); }; foes.push(p); sit(p, 0.001); }
      const left = () => foes.filter((p) => !p.off_ && !p.gone); const boss = s.boss && foes.find((p) => p.full > 90);
      // hands: no gas and no brake means "stay beside it". No steering means "stay in this lane".
      const drive = (dt) => {
        if (over) return true; if (P.car !== v || G.locked || !L.on) return false; const I = G.I, n = L.path.near(v.pos.x, v.pos.z), yaw = L.path.at(clamp(n.s + 4, 0, L.path.len)).yaw, a = wrap(yaw - v.yaw), goal = this.level_(s, foes, tgt), gap = goal - n.s; near = n;
        if (I.gas < 0.1 && I.brake < 0.1 && Math.abs(a) < 0.9 && Math.abs(gap) < 170) { const to = L.v + clamp(gap * 0.45, -5, 9), d = to - v.speed; if (d > 0.25) I.gas = clamp(d * 0.5 + 0.35, 0, 1); else if (d < -1) I.brake = clamp(-d * 0.16, 0, 0.7); }
        if (Math.abs(I.steer) > 0.12) lane = null; else if (Math.abs(a) < 1 && Math.abs(n.w) < 34 && v.speed > 4) { if (lane === null) lane = clamp(n.w, 5.6, 15); I.steer = clamp(-(a - clamp((lane - n.w) * 0.05, -0.32, 0.32)) * 2.4, -0.75, 0.75); } return false;
      }; G.ticks.push(drive);
      G.fight.wide = 3.2; P.steady = 10; const done = this.later(() => { over = true; P.steady = 0; G.fight.wide = G.fight.loose = 0; G.rig.lead = 0; this.meter(); G.setGoal(null); if (this.pal) { this.pal.want = 0; this.pal.arms = 'hold'; } if (!s.keep) for (const l of L.leaves) if (l) l.to = 0; });
      const flash = (from, to, d, q) => { F.bang(from, d, 0.8); F.streak(from, to); G.sound.play('bolt', { v: q, x: from.x, z: from.z }); };
      try {
        if (s.lines) G.chat(s.lines); if (s.tip) G.tip(s.tip, 14); await this.until((dt) => {
          const on = P.car === v, n = L.path.near(v.pos.x, v.pos.z), gang = left(); L.driven = true; // the train: on time for once, unless you are losing
          let want = s.v; const z = R.slow.find((q) => L.s > q[0] && L.s < q[1]); if (z) { want = Math.min(want, z[2]); if (slow !== z) { slow = z; G.ui.toast(z[3], 5); } } const goal = this.level_(s, foes, tgt), back = goal - n.s; if (back > 45) want *= 0.72; if (L.s > s.by) want *= 0.55; if (!on) want = Math.min(want, 5); L.want = want; L.step(dt);
          if (L.s > L.path.len - 34) return (out = s.fail);
          // how level is the bike
          const lean = Math.abs(v.roll) + Math.max(0, (v.up || 0) * 0.8) + (v.pos.y > 0.35 ? 0.25 : 0), w = on ? 1 - clamp((lean - 0.05) / 0.28, 0, 1) : 0; level = w < level ? damp(level, w, 6, dt) : Math.min(1, level + dt * 0.55); for (const o of R.mess) { if (o.t > G.time || Math.abs(n.s - o[0]) > 1.7 || Math.abs(n.w - o[1]) > 1.9) continue; o.t = G.time + 4; level = Math.max(0, level - (o[2] === 'mud' ? 0.6 : 0.45)); if (o[2] === 'hump') { v.vy = 4.4; G.sound.play('jump'); } else if (o[2] === 'mud') { v.vel.multiplyScalar(0.82); G.sound.play('splash', { v: 0.6 }); G.fx.burst(v.pos.x, 0.3, v.pos.z, 16, { size: 0.16, color: 0x5f4632, speed: 4, up: 3 }); } else { v.vel.multiplyScalar(0.88); G.sound.play('thud'); } if (!G.sound.limit('mess', 6000)) G.chat([pick(R.bumped)], { soft: true }); } if (level < 0.3 && !G.sound.limit('hold', 9000)) G.chat([pick(R.hold)], { soft: true });
          { const a = F.ammo(F.id); dry = on && ST.Arms.isGun(F.now) && a && a[0] + a[1] <= 0 ? dry + dt : 0; if (dry > 1.2 && s.give) { dry = 0; this.gear_(s.give); G.sound.play('reload'); if (F.id !== s.give[0][0]) F.equip(s.give[0][0], true); G.ui.toast(R.clip, 4); } } F.loose = 3 + 5 * (1 - level); // your aim is as steady as the bike
          // the gang
          for (const p of foes) {
            if (p.off_) continue; if (p.ko || p.state === 'down') continue; sit(p, dt); const dx = v.pos.x - p.pos.x, dz = v.pos.z - p.pos.z, d = Math.hypot(dx, dz), A = p.char.pose; if (p.state === 'stagger') { p.char.root.position.copy(p.pos); continue; } p.state = 'ride'; p.yaw = p.head = dampAngle(p.yaw, Math.atan2(dx, dz), 9, dt); p.speed = 0; A.speed = 0; A.arms = d < 42 ? 'aim1' : 'wave'; A.aimY = clamp(-(p.pos.y - v.pos.y) / Math.max(4, d), -0.7, 0.4); A.crouch = p.kind === 'roof' && Math.sin(G.time * 0.7 + p.q.z) > 0.3 ? 1 : 0; p.char.root.position.copy(p.pos); p.char.root.rotation.y = p.yaw;
            p.next -= dt; if (p.next > 0 || p.up < 0.9 || d > 36 || G.busy || P.health <= 0) continue; p.next = s.pace[0] + Math.random() * s.pace[1]; const hit = on && Math.random() < s.aim * (1.2 - d / 60), from = new V3(p.pos.x + Math.sin(p.yaw) * 0.6, p.pos.y + 1.36, p.pos.z + Math.cos(p.yaw) * 0.6), to = new V3(v.pos.x + (hit ? 0 : (Math.random() - 0.5) * 3), v.pos.y + (hit ? 0.9 : Math.random() * 2), v.pos.z + (hit ? 0 : (Math.random() - 0.5) * 3)); flash(from, to, p.gun || F.items.micro_smg, 0.55); if (hit) { v.hp = Math.max(0, v.hp - 5 * (v.tough || 1)); if (Math.random() < 0.55) F.hurt(p.power, p, true); if (!G.sound.limit('ping', 80)) G.sound.play('ping'); }
          }
          // your cousin, who was in the cadets
          shot -= dt; tgt = gang.filter((p) => !p.shy && hop(p.pos, v.pos) < 34).sort((a, b) => hop(a.pos, v.pos) - hop(b.pos, v.pos))[0] || null; const pal = this.pal; if (pal) { pal.arms = tgt ? 'aim1' : 'hold'; pal.want = tgt ? clamp(wrap(Math.atan2(tgt.pos.x - v.pos.x, tgt.pos.z - v.pos.z) - v.yaw), -1.9, 1.9) : 0; pal.C.pose.aimY = tgt ? 0.4 : 0; if (tgt && on && shot <= 0 && level > 0.3) { shot = s.pal[0]; const a = v.yaw + pal.twist, from = new V3(v.pos.x + Math.sin(a) * 0.75 - Math.sin(v.yaw) * 0.6, v.pos.y + 1.62, v.pos.z + Math.cos(a) * 0.75 - Math.cos(v.yaw) * 0.6), hit = Math.random() < 0.18 + 0.62 * level, to = new V3(tgt.pos.x + (hit ? 0 : Math.random() - 0.5), tgt.pos.y + (hit ? 1.1 : 1.9 + Math.random()), tgt.pos.z + (hit ? 0 : Math.random() - 0.5)); F.bang(from, F.items.pistol_9mm, 0.9); F.streak(from, to); G.sound.play('shot', { power: 0.6, v: 0.6 }); if (hit) { const d = Math.hypot(to.x - from.x, to.z - from.z) || 1; F.hitOn(tgt, s.pal[1], { x: (to.x - from.x) / d, z: (to.z - from.z) / d, push: 2, by: 'pal', gun: 1, shot: 1 }); pal.C.setFace('happy'); pal.t = 0.8; } } }
          G.rig.lead = on && Math.abs(back) < 60 && n.w > 0 ? 0.5 : 0;
          const m = Math.max(0, Math.round((L.path.len - 34 - L.s) / 10) * 10); this.meter(level < 0.3 ? s.shaky : 'Bike level', `${Math.round(level * 100)}%`, level, level < 0.3); if (boss && !boss.off_ && level >= 0.3) this.meter(s.boss, `${Math.ceil(Math.max(0, boss.hp / boss.full) * 100)}%`, boss.hp / boss.full, boss.hp < boss.full * 0.35); let text; if (!on) text = 'Get back on the bike!'; else if (Math.abs(back) > 46 && (back > 0 || L.s > 170)) text = back > 0 ? 'Catch up with the train' : 'You are ahead of it. Slow down'; else if (n.w < 0) text = 'Wrong side of the tracks. Cross behind it'; else if (s.grab) text = n.w > 7.8 || Math.abs(back) > 4.6 ? s.grab.far : s.grab.text; else text = `${s.text} (${gang.length} left)`; text += `. Union: ${m} m`; const g = gang[0]; if (!on) G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text, car: v }); else if (Math.abs(back) > 46 && (back > 0 || L.s > 170)) { const q = L.path.at(clamp(goal, 0, L.path.len), 8); G.setGoal({ x: q.x, z: q.z, y: 0, r: 2, text }); } else if (s.grab) { const q = L.spot(s.grab.coach, -3.4, s.grab.z * Train.DOOR, 0, _b); G.setGoal({ x: q.x, z: q.z, y: 0.4, r: 1.2, text }); } else if (g) { const q = tgt || g; G.setGoal({ x: q.pos.x, z: q.pos.z, y: q.pos.y + 0.2, r: 0.5, text }); }
          late = back > 130 ? late + dt : 0; if (late > 14) return (out = s.lost || 'The train got away. It was even on time');
          if (s.grab) { const ok = on && Math.abs(back) < 4.6 && n.w > 2.4 && n.w < 7.8 && level > 0.3; held = clamp(held + (ok ? dt : -dt * 0.5), 0, s.grab.sec); if (pal) { pal.arms = Math.abs(back) < 12 ? 'offer' : 'hold'; pal.want = Math.abs(back) < 12 ? 1.4 : 0; } this.meter(s.grab.name, `${Math.round((held / s.grab.sec) * 100)}%`, held / s.grab.sec, !ok); return held >= s.grab.sec; } return !gang.length;
        });
      } finally { done(); } if (out) { this.fail(out); throw STOP; }
    },
    /** how far along the track you should be to have the right part of the train beside you */
    level_(s, foes, tgt) { const L = this.G.line; if (s.grab) return L.s - FROM[s.grab.coach] + s.grab.z * Train.DOOR; const p = tgt && !tgt.off_ ? tgt : foes.find((q) => !q.off_); return p ? L.s - FROM[p.q.c] + p.q.z - 3 : L.s - 40; },
  });
  // a checkpoint beside a moving train: put the train, the bike and your cousin back where they were
  wrapM('restore', function (old, s, all) {
    if (all && s.rail !== undefined) { const L = this.G.line, q = L.path.at(s.rail - 60, 9), c = s.cars.find((e) => e[0] === s.in); L.stop(); c[2] = q.x; c[3] = q.z; c[4] = q.yaw; } old.call(this, s, all);
    if (all && s.hold) this.G.fight.equip(s.hold, true); if (all && s.pal) this.pal_(s.pal[0], s.pal[1], this.cars[s.in], s.pal[2]); if (all && s.rail !== undefined) { const L = this.G.line, v = this.cars[s.in]; L.go(s.rail, 13, true); L.v = 13; v.vel.set(Math.sin(v.yaw) * 13, 0, Math.cos(v.yaw) * 13); this.G.rig.behind(true); }
  });
  wrapM('clean', function (old) { this.unpal(); const L = this.G.line; if (L && L.mine) L.stop(); old.call(this); }); wrapM('done', function (old) { this.unpal(); const L = this.G.line; if (L) L.mine = false; old.call(this); });
  void HALF;
})();

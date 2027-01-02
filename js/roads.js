/* Turns the road network into something you can see: asphalt, sidewalks, lines, barriers, bridges, lamps, traffic lights and signs. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, seeded, g: G, part, merge, Kit, C } = ST, PI = Math.PI;
  const YELLOW = 0xe9b93a, WHITE = 0xe9e7df, WALK = 0xb7b3ab, CURB = 0x8d8a84;
  const _p = {}, _q = {};

  /** Collects flat ribbons and builds one mesh per layer. Later layers are drawn on top of earlier ones. */
  class Ribbons {
    constructor() { this.L = {}; }
    layer(n) { return this.L[n] || (this.L[n] = { pos: [], nor: [], col: [], side: [], idx: [] }); }
    /** strip along an edge from s0 to s1, between lateral offsets a and b. sa, sb: slush value at each side (-1 = none). */
    strip(n, map, e, s0, s1, a, b, color, sa = -1, sb = -1, lift = 0) {
      if (s1 - s0 < 0.05) return;
      const l = this.layer(n), c = new T.Color(color), S = [s0, ...e.cum.filter((q) => q > s0 + 0.01 && q < s1 - 0.01), s1], k = l.pos.length / 3;
      for (const s of S) {
        for (const [o, sd] of [[a, sa], [b, sb]]) { map.at(e, s, o, _p); l.pos.push(_p.x, _p.y + lift, _p.z); l.nor.push(0, 1, 0); l.col.push(c.r, c.g, c.b); l.side.push(sd); }
      }
      for (let i = 0; i < S.length - 1; i++) { const v = k + i * 2; l.idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
    }
    disc(n, x, y, z, r, color, segs = 24) {
      const l = this.layer(n), c = new T.Color(color), k = l.pos.length / 3;
      l.pos.push(x, y, z); l.nor.push(0, 1, 0); l.col.push(c.r, c.g, c.b); l.side.push(0);
      for (let i = 0; i <= segs; i++) { const a = (i / segs) * PI * 2; l.pos.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); l.nor.push(0, 1, 0); l.col.push(c.r, c.g, c.b); l.side.push(0); if (i) l.idx.push(k, k + i, k + i + 1); }
    }
    build(scene) {
      for (const n in this.L) {
        const l = this.L[n], g = new T.BufferGeometry(), N = +n;
        for (const [k, a, sz] of [['position', l.pos, 3], ['normal', l.nor, 3], ['color', l.col, 3], ['side', l.side, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(a, sz));
        g.setIndex(l.idx);
        // flat layers are painted over the ground in order, before anything stands on it. Testing their depth made long pieces vanish near the camera.
        const m = new T.Mesh(g, ST.roadMat({ polygonOffset: true, polygonOffsetFactor: N < 10 ? -2 - N : -0.5 - (N - 10) * 0.4, polygonOffsetUnits: N < 10 ? -4 - N * 3 : -6 - (N - 10) * 5, /* a raised deck keeps its walls in front of it */ depthWrite: N >= 10, depthTest: N >= 10 }));
        m.receiveShadow = true; m.renderOrder = -4 + N * 0.1; m.frustumCulled = false; scene.add(m);
      }
    }
  }

  class Roads {
    constructor(world, map, scene) {
      this.w = world; this.map = map; this.scene = scene; this.lights = []; this.lamps = [];
      this.kit = new Kit(); this.R = new Ribbons(); this.rnd = seeded(31);
      this.kinds(); for (const e of map.edges) this.edge(e); for (const n of map.nodes) this.node(n);
      this.gantries(); this.R.build(scene);
      const g = this.kit.build(), all = []; g.traverse((m) => { m.castShadow = false; if (m.isMesh) all.push(m); }); this.inks = [];
      for (const m of all) for (const q of ST.tiles(m, 320)) { if (m.material === ST.mat.inkBig) this.inks.push(q); scene.add(q); }
      this.buildLights(); this.pools();
    }
    /** flat layers. Ground-level roads use 1 to 5; elevated decks use 11 to 15 so they really cover what is below. */
    lay(e, k) { return e.high ? k + 10 : k; }

    kinds() {
      const S = this.w.scatter, pole = 0x4a4f57, glow = 0xfff0c8;
      S.kind('lamp', merge([part(G.cyl(0.07, 0.12, 7, 7), pole, { p: [0, 3.5, 0] }), part(G.cyl(0.045, 0.045, 1.9, 5), pole, { p: [0, 7, 0.85], r: [PI / 2 - 0.12, 0, 0] }), part(G.pill(0.15, 0.5, 3, 8), pole, { p: [0, 7.1, 1.9], r: [PI / 2, 0, 0] }), part(G.pill(0.11, 0.42, 3, 8), glow, { p: [0, 7.03, 1.9], r: [PI / 2, 0, 0], glow: 1.5, ol: 0 })]), { far: 330, inkFar: 90 });
      S.kind('mast', merge([part(G.cyl(0.12, 0.2, 12, 7), pole, { p: [0, 6, 0] }), ...[-1, 1].flatMap((s) => [part(G.cyl(0.06, 0.06, 3, 5), pole, { p: [s * 1.4, 12, 0], r: [0, 0, PI / 2 + s * 0.12] }), part(G.pill(0.2, 0.7, 3, 8), glow, { p: [s * 2.9, 12.15, 0], r: [0, 0, PI / 2], glow: 1.5 })])]), { far: 520, inkFar: 120 });
      const bank = (a) => merge([part(G.blob(1, 1), 0xeef3fb, { p: [0, 0, 0], s: [1.5, 0.5, 0.75] }), part(G.blob(1, 1), 0xeef3fb, { p: [a * 1.1, 0, 0.12], s: [0.95, 0.36, 0.6] })]);
      // by spring they are small, grey, and full of last winter
      const slump = (a) => merge([part(G.blob(1, 1), 0x8f8b88, { p: [0, 0, 0], s: [0.62, 0.17, 0.34], top: 0xc9c9cb }), part(G.blob(1, 1), 0x7d7875, { p: [a * 0.62, 0, 0.1], s: [0.32, 0.1, 0.24], top: 0xb4b2b3, ol: 0.6 })]), weeds = (a) => merge([part(G.blob(1, 1), 0x4f7d33, { p: [0, 0, 0], s: [0.6, 0.24, 0.34], top: 0x8fbc50 }), part(G.blob(1, 1), 0x4a7630, { p: [a * 0.55, 0, 0.08], s: [0.34, 0.17, 0.24], top: 0x7fae46, ol: 0.6 }), ...[[-0.2, 0.05], [0.16, -0.08], [a * 0.5, 0.12]].map(([x, z]) => part(G.blob(1, 1), 0xf5c518, { p: [x, 0.25, z], s: [0.07, 0.06, 0.07], ol: 0 }))]); // nobody planted them. Nobody will stop them
      S.kind('bank', bank(1), { far: 150, inkFar: 60, shadow: false, wear: { spring: slump(1), summer: weeds(1) } }); S.kind('bank2', bank(-1), { far: 150, inkFar: 60, shadow: false, wear: { spring: slump(-1), summer: weeds(-1) } });
    }
    lamp(kind, x, y, z, ry) {
      const ref = this.w.scatter.add(kind, x, y, z, 1, ry);
      if (kind === 'lamp') { const o = this.w.circ(x, z, 0.16, y + 7, y - 1); o.thin = true; o.knock = ref; this.lamps.push([x + Math.sin(ry) * 1.9, y, z + Math.cos(ry) * 1.9, 6.5]); } else this.lamps.push([x, y, z, 13]);
    }
    /** a lamp post meets a car */
    knock(o, dx, dz) {
      const m = new T.Matrix4(); this.w.scatter.get(o.knock, m); const p = new T.Vector3().setFromMatrixPosition(m), a = new T.Vector3(dz, 0, -dx).normalize();
      m.premultiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)).premultiply(new T.Matrix4().makeRotationAxis(a, 1.42)).premultiply(new T.Matrix4().makeTranslation(p.x, p.y + 0.15, p.z));
      this.w.scatter.set(o.knock, m); o.off = true;
    }

    edge(e) {
      const R = this.R, m = this.map, k = (n) => this.lay(e, n), g0 = e.a.gap.get(e), g1 = e.b.gap.get(e), A = g0, B = e.len - g1, h = e.half;
      const asphalt = e.type === 'highway' ? 0x64626a : 0x5a585f;
      if (e.walk) { R.strip(k(0), m, e, 0, e.len, -h - e.walk, h + e.walk, WALK); R.strip(k(1), m, e, 0, e.len, -h - 0.28, h + 0.28, CURB); }
      R.strip(k(2), m, e, 0, e.len, -h, 0, asphalt, 1, 0); R.strip(k(2), m, e, 0, e.len, 0, h, asphalt, 0, 1);
      const line = (o, w, c, dash) => { if (!dash) return R.strip(k(3), m, e, A, B, o - w / 2, o + w / 2, c); for (let s = A + 1.5; s < B - 2; s += dash * 2.4) R.strip(k(3), m, e, s, Math.min(B, s + dash), o - w / 2, o + w / 2, c); };
      if (e.median) for (const s of [-1, 1]) line(s * (e.median / 2 + 0.35), 0.2, YELLOW);
      else if (e.lanes > 1) for (const s of [-1, 1]) line(s * 0.16, 0.13, YELLOW); else line(0, 0.15, YELLOW, 3);
      for (const s of [-1, 1]) {
        for (let i = 1; i < e.lanes; i++) line(s * (e.median / 2 + i * e.lane), 0.15, WHITE, e.barrier ? 5 : 3);
        if (e.barrier) line(s * (h - e.shoulder + 0.1), 0.2, WHITE);
      }
      // stop lines and crossings
      for (const [n, s, d] of [[e.a, A, 1], [e.b, B, -1]]) if (n.signal) {
        const at = s + d * (e.walk ? 4 : 1), inner = e.median / 2, o0 = d > 0 ? -h + e.shoulder : inner, o1 = d > 0 ? -inner : h - e.shoulder;
        R.strip(k(3), m, e, at - 0.25, at + 0.25, o0, o1, WHITE);
        if (e.walk) for (let o = -h + 0.7; o < h - 0.5; o += 1.15) R.strip(k(3), m, e, s + d * 0.2 - (d < 0 ? 2.4 : 0), s + d * 0.2 + (d > 0 ? 2.4 : 0), o, o + 0.6, WHITE);
      }
      if (e.tracks) for (const s of [-1.75, 1.75]) for (const q of [-0.75, 0.75]) R.strip(k(4), m, e, 0, e.len, s + q - 0.06, s + q + 0.06, 0x3a3a40);
      if (e.barrier) this.barriers(e, g0, g1); if (e.high) this.bridge(e);
      this.furnish(e, A, B);
      for (const [closed, s, d] of [[e.closedA, 0, 1], [e.closedB, e.len, -1]]) if (closed) this.closed(e, s, d);
    }
    /** a concrete barrier along the edge, solid */
    wall(e, s0, s1, off, colliderBase) {
      if (s1 - s0 < 1) return; const m = this.map, prof = [[-0.32, 0], [-0.14, 0.4], [-0.1, 0.92], [0.1, 0.92], [0.14, 0.4], [0.32, 0]], n = Math.max(1, Math.ceil((s1 - s0) / 24));
      const S = [s0, ...e.cum.filter((c) => c > s0 + 0.1 && c < s1 - 0.1), s1], g = ST.surface((u, v) => { m.at(e, S[Math.round(v * (S.length - 1))], off, _p); const q = prof[Math.round(u * 5)]; return [_p.x + _p.nx * q[0], _p.y + q[1], _p.z + _p.nz * q[0]]; }, 5, S.length - 1, true);
      this.kit.put(g, C.concrete, { ol: 0.6 });
      for (let i = 0; i < n; i++) { const a = m.at(e, lerp(s0, s1, i / n), off, {}), b = m.at(e, lerp(s0, s1, (i + 1) / n), off, {}), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); this.w.box((a.x + b.x) / 2, (a.z + b.z) / 2, 0.6, Math.hypot(b.x - a.x, b.z - a.z) + 0.3, Math.atan2(b.x - a.x, b.z - a.z), y1 + 1, y1 < 4.4 ? -1 : y0 - 1.4).thin = true; }
    }
    barriers(e, g0, g1) {
      const h = e.half - 0.2, open = (n, side) => { // is there a road joining on this side?
        for (const o of n.edges) { if (o === e || o.name === e.name || Math.cos(this.map.headingAt(o, n) - this.map.headingAt(e, n)) < -0.94) continue; const a = this.map.headingAt(o, n), p = this.map.at(e, n === e.a ? 0 : e.len, 0, _q); if (Math.sign(Math.sin(a) * p.nx + Math.cos(a) * p.nz) === side) return true; }
        return n.edges.length > 2 && !n.edges.some((o) => o !== e && Math.abs(Math.cos(this.map.headingAt(o, n) - this.map.headingAt(e, n)) + 1) < 0.25);
      };
      const cut = (n, g) => Math.max(g + 5, this.bend(n, e) + 7);
      for (const s of [-1, 1]) this.wall(e, open(e.a, s) ? cut(e.a, g0) : 0, e.len - (open(e.b, s) ? cut(e.b, g1) : 0), s * h);
      this.wall(e, e.a.arms > 2 ? g0 + 4 : 0, e.len - (e.b.arms > 2 ? g1 + 4 : 0), 0);
    }
    /** two roads that meet at a corner: how wide the other one is (0 when the road just goes on) */
    bend(n, e) { if (n.edges.length !== 2) return 0; const o = n.edges.find((q) => q !== e); return !o || Math.cos(this.map.headingAt(o, n) - this.map.headingAt(e, n)) < -0.7 ? 0 : o.half; }
    bridge(e) {
      const m = this.map, h = e.half + 0.35, S = e.cum;
      const side = (s) => ST.surface((u, v) => { m.at(e, S[Math.round(v * (S.length - 1))], s * h, _p); const lo = _p.y < 4.4 ? -0.2 : _p.y - 1.5; return [_p.x, lerp(_p.y + 0.05, lo, u), _p.z]; }, 1, S.length - 1, s > 0);
      const under = ST.surface((u, v) => { m.at(e, S[Math.round(v * (S.length - 1))], lerp(-h, h, u), _p); return [_p.x, _p.y < 4.4 ? -0.2 : _p.y - 1.5, _p.z]; }, 1, S.length - 1, false);
      this.kit.put(side(1), 0xa7a49c, { ol: 0.5 }); this.kit.put(side(-1), 0xa7a49c, { ol: 0.5 }); this.kit.put(under, 0x75737a, { ol: 0 });
      for (let s = 14; s < e.len - 6; s += 27) {
        m.at(e, s, 0, _p); if (_p.y < 5) continue; const x = _p.x, z = _p.z, y = _p.y, ry = Math.atan2(_p.nx, _p.nz), low = m.nearest(x, z, (o) => !o.high); if (low && low.d < low.e.half + 6) continue;
        const wet = m.inLake(x, z) ? 3.4 : 0; // piers stand on the bottom
        this.kit.at(x, 0, z, ry, (q) => { q.box(0, y - 2.7, 0, 1.4, 1.2, h * 1.7, 0x9c9992); for (const o of [-h * 0.5, h * 0.5]) { q.cyl(0, -wet, o, 0.75, 0.85, y - 2.6 + wet, 0x9c9992, { n: 12 }); const p = q.pt(0, 0, o); this.w.circ(p.x, p.z, 0.85, y - 1.5); } });
      }
      // the end of the ramp: nobody walks inside the concrete
      for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i]; if ((a[2] - 4.4) * (b[2] - 4.4) < 0) { const t = (4.4 - a[2]) / (b[2] - a[2]); m.at(e, lerp(S[i - 1], S[i], t), 0, _p); this.w.box(_p.x, _p.z, h * 2, 0.8, Math.atan2(_p.tx, _p.tz), 2.6); this.kit.at(_p.x, 0, _p.z, Math.atan2(_p.tx, _p.tz), (k) => k.box(0, 0, 0, h * 2, 3.1, 0.5, 0xa7a49c)); } }
    }
    closed(e, s, d) {
      this.map.at(e, s, 0, _p); const ry = Math.atan2(_p.tx * d, _p.tz * d), w = e.half * 2; this.w.box(_p.x + _p.tx * d, _p.z + _p.tz * d, w + 1, 1.2, ry);
      this.kit.at(_p.x + _p.tx * d, 0, _p.z + _p.tz * d, ry, (k) => {
        for (let x = -e.half + 1.4; x < e.half; x += 2.8) { k.box(x, 0, 0, 2.5, 0.85, 0.6, C.orange); for (let i = 0; i < 4; i++) k.box(x - 0.95 + i * 0.63, 1.3, 0, 0.62, 0.5, 0.12, i % 2 ? 0x232126 : C.orange, { ol: 0.4 }); k.box(x - 1, 0.8, 0, 0.1, 1, 0.1, 0x3b3a3d); k.box(x + 1, 0.8, 0, 0.1, 1, 0.1, 0x3b3a3d); }
        for (const q of [-1, 1]) k.cyl(q * 4.6, 0, 0, 0.12, 0.12, 4.6, 0x4a4f57); k.sign('ROAD CLOSED\nfor a few more years', 0, 3.7, 0.12, 9.6, 2, { bg: '#f0792b', fg: '#232126' }); k.box(0, 2.65, -0.02, 9.8, 2.15, 0.15, 0x232126);
        for (const x of [-e.half + 1, 0, e.half - 1]) k.ball(x, 1.95, 0, 0.17, 0xffc23a, { glow: 1.8, lo: 1 });
      });
    }
    /** lamps and snowbanks */
    furnish(e, A, B) {
      const m = this.map, S = this.w.scatter, r = this.rnd;
      if (e.barrier) { for (let s = 22; s < e.len - 10; s += 46) { m.at(e, s, 0, _p); if (s > A && s < B) this.lamp('mast', _p.x, _p.y, _p.z, Math.atan2(_p.tx, _p.tz)); } }
      else { let k = 0; for (let s = A + 9; s < B - 7; s += e.type === 'avenue' ? 15 : 19, k++) { const sd = k % 2 ? 1 : -1, ca = this.bend(e.a, e), cb = this.bend(e.b, e); if ((ca && s < ca + 14) || (cb && s > e.len - cb - 14)) continue; m.at(e, s, sd * (e.half + 0.75), _p); this.lamp('lamp', _p.x, _p.y, _p.z, Math.atan2(-_p.nx * sd, -_p.nz * sd)); } }
      if (e.high) return;
      for (const sd of [-1, 1]) for (let s = A + 6 + r() * 4; s < B - 6; s += e.barrier ? 16 + r() * 20 : 4 + r() * 9) { m.at(e, s, sd * (e.half + (e.barrier ? 1.8 : 0.35)), _p); const z = 0.65 + r() * 0.5; S.add(r() < 0.5 ? 'bank' : 'bank2', _p.x, 0, _p.z, [z, z * (0.8 + r() * 0.5), z], Math.atan2(_p.nx, _p.nz)); }
    }

    // ---------------------------------------------------------------- junctions
    node(n) {
      if (n.arms < 3) return; const E = n.edges, half = Math.max(...E.map((e) => e.half)), least = Math.min(...E.map((e) => e.half)), high = E.some((e) => e.type === 'highway');
      const big = Math.hypot(half, E.some((e) => e.barrier) ? half : least) + (high ? 3 : 1.6), walk = Math.max(...E.map((e) => e.walk));
      if (walk) this.R.disc(0, n.x, n.h, n.z, big + walk * 0.55, WALK); this.R.disc(1, n.x, n.h, n.z, big + 0.28, CURB); this.R.disc(2, n.x, n.h, n.z, big, high ? 0x64626a : 0x5a585f, 28);
      // which roads share a green light: those that run the same way
      const a0 = this.map.headingAt(E[0], n); n.phase = new Map(E.map((e) => [e, Math.abs(Math.cos(this.map.headingAt(e, n) - a0)) > 0.7 ? 0 : 1]));
      if (n.signal) for (const e of E) this.signal(n, e);
    }
    signal(n, e) {
      const m = this.map, out = e.a === n ? 1 : -1, right = -out, mine = (f) => f !== e && n.edges.includes(f); let s = (e.a === n ? 0 : e.len) + out * n.gap.get(e); // drivers coming in keep to their right
      const off = right * (e.half + (e.walk ? 0.9 : 1.4)); m.at(e, s, off, _p); for (let i = 0; i < 24; i++) { const f = m.nearest(_p.x, _p.z, mine); if (!f || Math.abs(f.d) > f.e.half + 0.5) break; s += out * 1.5; if (s < 2 || s > e.len - 2) return; m.at(e, s, off, _p); } /* never on the other road */ const face = Math.atan2(_p.tx * out, _p.tz * out), reach = e.half * (e.barrier ? 0.62 : 0.55), y = e.barrier ? 6.4 : 5.4;
      const far = n.edges.find((o) => o !== e && n.phase.get(o) !== n.phase.get(e)); const x = _p.x, z = _p.z;
      this.w.circ(x, z, 0.2, y).thin = true;
      this.kit.at(x, n.h, z, face, (k) => { // k faces the arriving driver, +x is to their left... so reach over the road
        k.cyl(0, 0, 0, 0.1, 0.16, y + 0.4, 0x4a4f57, { n: 7 }); k.bar([0, y, 0], [-reach * 1, y + 0.2, 0], 0.07, 0x4a4f57);
        for (const [hx, hy] of [[-reach, y - 0.75], [-0.02, 2.6]]) { k.box(hx, hy, 0.05, 0.46, 1.25, 0.34, 0xe0a91e); k.box(hx, hy + 0.05, 0.23, 0.36, 1.15, 0.04, 0x232126, { ol: 0 }); [0.95, 0.6, 0.25].forEach((q, i) => { const p = k.pt(hx, hy + q, 0.28); this.lights.push({ x: p.x, y: p.y, z: p.z, n, e, i }); }); }
        if (far && far.name) k.sign(far.name, -reach * 0.5, y + 0.42, 0.1, 2.5, 0.5, { bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff', px: 60 });
      });
    }
    /** g, y or r for a driver arriving along e */
    state(n, e, t = ST.time.value) { if (n.quiet) return 'g'; const q = (t + n.offset) % 20, me = n.phase ? n.phase.get(e) : 0, k = me ? (q + 10) % 20 : q; return k < 7.4 ? 'g' : k < 9 ? 'y' : 'r'; }
    buildLights() {
      const im = (this.lightMesh = new T.InstancedMesh(new T.SphereGeometry(0.13, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), 420));
      im.setColorAt(0, new T.Color(0x302a20)); im.count = 0; im.frustumCulled = false; this.scene.add(im);
    }
    /** pools of light under the lamps at night */
    pools() {
      const tex = ST.canvas(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,214,140,.62)'); q.addColorStop(0.45, 'rgba(255,196,110,.3)'); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
      const geo = new T.PlaneGeometry(1, 1).rotateX(-PI / 2), im = (this.pool = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -20, polygonOffsetUnits: -60 }), this.lamps.length)), m = new T.Matrix4();
      this.lamps.forEach(([x, y, z, r], i) => im.setMatrixAt(i, m.makeScale(r * 2, 1, r * 2).setPosition(x, y + 0.06, z))); im.frustumCulled = false; im.renderOrder = 2; this.scene.add(im);
    }
    gantries() {
      for (const s of this.map.data.highwaySigns) {
        const m = this.map, e = m.edges.find((q) => { if (q.name !== s.road) return false; const u = (p) => (Math.abs(q.b.x - q.a.x) > Math.abs(q.b.z - q.a.z) ? m.MX(p.x) : m.MY(p.z)); return (s.at - u(q.a)) * (s.at - u(q.b)) <= 0; }); if (!e) continue;
        const flat = Math.abs(e.b.x - e.a.x) > Math.abs(e.b.z - e.a.z), u0 = flat ? m.MX(e.a.x) : m.MY(e.a.z), u1 = flat ? m.MX(e.b.x) : m.MY(e.b.z), t = (s.at - u0) / (u1 - u0), along = u1 > u0 ? s.dir : -s.dir; // travelling with the edge or against it
        m.at(e, t * e.len, along * e.half * 0.5, _p); const face = Math.atan2(-_p.tx * along, -_p.tz * along), w = e.half * 0.5 + 0.6;
        for (const o of [-1, 1]) { m.at(e, t * e.len, along * (o < 0 ? 0 : e.half + 0.7), _q); this.w.circ(_q.x, _q.z, 0.3).thin = true; }
        this.kit.at(_p.x, _p.y, _p.z, face, (k) => { for (const o of [-1, 1]) k.cyl(o * w, 0, 0, 0.18, 0.24, 8.6, 0x7d838c, { n: 8 }); for (const y of [6.5, 8.2]) k.box(0, y, 0, w * 2, 0.16, 0.16, 0x7d838c); const W = Math.min(w * 2 - 1, 10); k.box(0, 6, 0.2, W + 0.2, 2.9, 0.14, 0x232126); k.sign(s.text, 0, 7.45, 0.3, W, 2.7, { bg: '#1c6b3c', fg: '#ffffff', edge: '#ffffff', size: 0.62 }); });
      }
    }

    update(dt, cam) {
      const n = ST.night.value; this.pool.visible = n > 0.05; this.pool.material.opacity = n * 0.9;
      this.tick = (this.tick || 0) - dt; if (this.tick > 0) return; this.tick = 0.2;
      for (const m of this.inks) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - cam.x, b.center.y - cam.y, b.center.z - cam.z) - b.radius < 260; } /* ink lines are thinner than a pixel beyond this */
      /* only the traffic lights around you: there are three thousand in all */
      const c = this._c || (this._c = new T.Color()), ON = { r: 0xff3b2f, y: 0xffc02a, g: 0x35e06a }, K = ['r', 'y', 'g'], im = this.lightMesh, M = im.instanceMatrix.array, m = this._m || (this._m = new T.Matrix4()); let n1 = 0;
      for (const l of this.lights) { if (n1 >= 420) break; if (Math.abs(l.x - cam.x) > 260 || Math.abs(l.z - cam.z) > 260) continue; const s = this.state(l.n, l.e); m.makeTranslation(l.x, l.y, l.z).toArray(M, n1 * 16); im.setColorAt(n1++, c.set(K[l.i] === s ? ON[s] : 0x302a20)); }
      im.count = n1; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
    }
  }
  ST.Roads = Roads;
})();

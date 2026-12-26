/* Two seasons: winter and construction. Closed lanes with barrels you can drive over, holes nobody will fill, and a digger that has not
   moved since it was delivered. Where they are is in data/world.json, works. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { lerp, seeded, clamp, Kit, part, merge, g: G } = ST, PI = Math.PI, HALF = PI / 2, _p = {}, _q = {};

  class Works {
    constructor(world, map, roads, scene) {
      this.w = world; this.map = map; this.roads = roads; this.list = []; this.on = false; this.holes = new Map(); const S = world.scatter, none = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['fac', 4], ['onormal', 3]]) none.setAttribute(k, new T.Float32BufferAttribute(new Array(n * 3).fill(0), n)); none.setIndex([0, 1, 2]);
      const O = 0xf0792b, W = 0xf7f2e4, barrel = merge([part(G.cyl(0.27, 0.31, 1, 12), O, { p: [0, 0.55, 0] }), part(G.cyl(0.295, 0.3, 0.16, 12), W, { p: [0, 0.42, 0], ol: 0 }), part(G.cyl(0.28, 0.29, 0.16, 12), W, { p: [0, 0.78, 0], ol: 0 }), part(G.cyl(0.42, 0.44, 0.1, 12), 0x2b2b30, { p: [0, 0.05, 0], ol: 0.6 }), part(G.ball(0.1, 8, 6), 0xffb43a, { p: [0, 1.12, 0], glow: 2 })]), wear = { spring: barrel, summer: barrel, fall: barrel };
      S.kind('barrel', none, { far: 190, inkFar: 70, shadow: false, wear }); for (const d of map.data.works || []) this.close(d, scene); this.pit(map.data.potholes || 0, scene); (world.onSeason = world.onSeason || []).push((n, s) => this.set(!!s.works)); this.set(!!world.S.works);
    }
    /** one closed lane */
    close(d, scene) {
      const m = this.map, E = m.edges.filter((e) => e.name === d.road && e.lanes > 1); if (!E.length) return; let L = E.reduce((a, e) => a + e.len, 0) * d.k, e = E[0]; for (e of E) { if (L < e.len) break; L -= e.len; } const A = e.a.gap.get(e) + 34, B = e.len - e.b.gap.get(e) - 34, len = Math.min(d.len, B - A); if (len < 24) return; const s0 = clamp(L - len / 2, A, B - len), s1 = s0 + len, dir = d.dir, inner = dir * (e.median / 2 + e.lane * (e.lanes - 1) + 0.25), outer = dir * (e.half - 0.5), solid = [], k = new Kit(), S = this.w.scatter;
      const put = (s, off) => { m.at(e, s, off, _p); const c = this.w.circ(_p.x, _p.z, 0.32, _p.y + 1.05, _p.y - 1); c.thin = true; c.knock = S.add('barrel', _p.x, _p.y, _p.z, 1, s); solid.push(c); };
      // traffic arrives from the low end when dir is 1, and from the high end when it is -1
      const first = dir > 0 ? s0 : s1, way = dir; for (let i = 0; i < 6; i++) put(first - way * (17 - i * 3), lerp(outer, inner, i / 5)); for (let s = s0 + 5; s <= s1; s += 6) put(s, inner);
      const at = (s, off, f, turn = 0) => { m.at(e, s, off, _q); k.at(_q.x, _q.y, _q.z, Math.atan2(_q.tx * way, _q.tz * way) + turn, f); }, mid = (inner + outer) / 2, w = Math.abs(outer - inner);
      at(first - way * 22, dir * (e.half + 0.6), (q) => { for (const x of [-0.8, 0.8]) q.box(x, 0, 0, 0.1, 2.4, 0.1, 0x4a4f57); q.box(0, 1.2, 0, 3.4, 1.9, 0.12, 0xf0792b); q.sign(d.sign, 0, 2.15, 0.08, 3.2, 1.7, { bg: '#f0792b', fg: '#232126' }); }, PI);
      at((s0 + s1) / 2, mid, (q) => { q.box(0, 0.012, 0, w * 0.8, 0.02, len * 0.62, 0x5a4532, { ol: 0.5 }); q.box(w * 0.16, 0.02, 0, w * 0.3, 0.03, len * 0.5, 0x3a2c20, { ol: 0 }); });
      const y = 0xf3b429; at(lerp(s0, s1, 0.62), mid, (q) => { for (const s of [-0.7, 0.7]) q.rbox(s, 0, 0, 0.45, 0.6, 2.6, 0.2, 0x2b2b30); q.rbox(0, 0.6, -0.2, 1.7, 0.6, 2.2, 0.15, y); q.rbox(-0.35, 1.2, 0.2, 0.9, 1.3, 1.2, 0.12, y); q.box(-0.35, 1.5, 0.82, 0.76, 0.75, 0.05, 0x9fc6d8, { ol: 0.5 }); q.rbox(0.1, 1.2, -1, 1.4, 0.7, 0.9, 0.15, 0x35353b); q.bar([0.5, 1.2, 0.8], [0.5, 2.9, 2], 0.16, y); q.bar([0.5, 2.9, 2], [0.5, 1.2, 3.3], 0.13, y); q.rbox(0.5, 0.5, 3.1, 0.7, 0.7, 0.6, 0.12, 0x4a4f57); });
      { m.at(e, lerp(s0, s1, 0.62), mid, _p); solid.push(this.w.box(_p.x, _p.z, 1.9, 4, Math.atan2(_p.tx, _p.tz), _p.y + 2.6, _p.y - 1)); }
      at(lerp(s0, s1, 0.24), mid, (q) => { for (let i = 0; i < 3; i++) q.put(G.cyl(0.42, 0.42, 5, 14), 0xb7b3ab, { p: [-0.5 + i * 0.5, i === 1 ? 1.15 : 0.42, 0], r: [HALF, 0, 0] }); q.at(0.9, 0, -4, 0.4, (c) => { c.box(0, 0.4, 0, 0.5, 0.05, 0.5, 0x2f7f4f); c.box(0, 0.45, -0.25, 0.5, 0.5, 0.05, 0x2f7f4f); for (const a of [-0.22, 0.22]) for (const b of [-0.22, 0.22]) c.box(a, 0, b, 0.04, 0.4, 0.04, 0x9aa4ad, { ol: 0.3 }); c.cyl(0.5, 0, 0.1, 0.06, 0.05, 0.14, 0x7a3a24, { ol: 0.6 }); }); });
      { m.at(e, lerp(s0, s1, 0.24), mid, _p); solid.push(this.w.box(_p.x, _p.z, 1.8, 5, Math.atan2(_p.tx, _p.tz), _p.y + 1.6, _p.y - 1)); }
      const g = k.build(); scene.add(g); m.at(e, (s0 + s1) / 2, 0, _p); (e.works = e.works || []).push({ dir, s0: s0 - (dir > 0 ? 17 : 0), s1: s1 + (dir > 0 ? 0 : 17), lane: e.lanes - 1, of: this }); this.list.push({ g, solid, x: _p.x, z: _p.z });
    }
    /** holes: always the same ones, because nobody has fixed them */
    pit(n, scene) {
      const m = this.map, r = seeded(404), E = m.edges.filter((e) => !e.high && e.len > 40), all = E.reduce((a, e) => a + e.len, 0), geo = (rad, y, c) => part(new T.CircleGeometry(rad, 9).rotateX(-HALF), c, { p: [0, y, 0], ol: 0 }), im = (this.mesh = new T.InstancedMesh(merge([geo(1, 0, 0x3a383e), geo(0.76, 0.004, 0x1f1d22)]), new T.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -26, polygonOffsetUnits: -80 }), n)), mx = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); let i = 0;
      for (let t = 0; t < n * 4 && i < n; t++) { let k = r() * all, e; for (e of E) { if (k < e.len) break; k -= e.len; } if (k < e.a.gap.get(e) + 8 || k > e.len - e.b.gap.get(e) - 8) continue; const side = r() < 0.5 ? -1 : 1, off = side * (e.median / 2 + e.lane * (0.3 + r() * 0.4 + Math.floor(r() * e.lanes))), R = 0.42 + r() * 0.42; m.at(e, k, off, _p); im.setMatrixAt(i++, mx.compose(new T.Vector3(_p.x, _p.y + 0.05, _p.z), q.setFromAxisAngle(up, r() * 6), new T.Vector3(R, 1, R * (0.75 + r() * 0.4)))); const c = Math.floor(_p.x / 32) * 8192 + Math.floor(_p.z / 32); (this.holes.get(c) || this.holes.set(c, []).get(c)).push([_p.x, _p.z, R]); }
      im.count = i; im.frustumCulled = false; im.renderOrder = 1; scene.add(im);
    }
    /** the crews come out, or go home until spring */
    set(on) { this.on = on; if (this.mesh) this.mesh.visible = on; for (const l of this.list) { l.g.visible = on; for (const c of l.solid) c.off = !on; } }
    /** how far a lane is pushed towards the middle here, in lanes (0 to 1) */
    static shift(e, dir, i, s) { let k = 0; for (const w of e.works || []) if (w.of.on && w.dir === dir && w.lane === i) { const a = dir > 0 ? s - w.s0 : w.s1 - s, b = dir > 0 ? w.s1 - s : s - w.s0; k = Math.max(k, ST.smooth ? ST.smooth(-20, 0, a) * ST.smooth(-22, -4, b) : 0); } return k; }
    update(G) {
      if (!this.on) return; const c = G.cam.position; for (const l of this.list) l.g.visible = Math.hypot(l.x - c.x, l.z - c.z) < 380; const v = G.player.car; if (!v || v.pos.y > 0.6) return; const sp = Math.abs(v.speed), L = this.holes.get(Math.floor(v.pos.x / 32) * 8192 + Math.floor(v.pos.z / 32)); if (!L || sp < 5) return; for (const h of L) { if (v.gap(h[0], h[1]) > 0.02 || v.hole === h) continue; v.hole = h; v.pitch = 0.05; v.vel.multiplyScalar(0.95); G.sound.play('thud'); G.shake = Math.max(G.shake, clamp(sp * 0.012, 0.12, 0.34)); G.fx.burst(h[0], 0.1, h[1], 5, { size: 0.1, speed: 2.4, up: 1.6, color: ST.wet.value > 0.3 ? 0x9fc0d2 : 0x6b5a4a }); if (sp > 11) v.hp = Math.max(1, v.hp - 1.2); const S = G.stats; S.potholes = (S.potholes || 0) + 1; if (S.potholes === 1) G.ui.toast('Pothole. The city has a form for that. The form has a waiting list.', 5); return; }
    }
  }
  ST.Works = Works;
})();

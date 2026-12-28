/* The Falls promenade: paving along the river, a round lookout over the water, coin binoculars, a flower clock, carts and tour buses.
   Every word is in data/lookout.json. Who stands there is in data/crowd.json. */
(function () {
  'use strict';
  const ST = window.ST, { g: Geo, seeded } = ST, PI = Math.PI, HALF = PI / 2, hex = (s) => parseInt(s.slice(1), 16), RAIL = 0x2f5a4a, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  Object.assign(ST.City.prototype, {
    lookout(p, id) {
      const m = this.map, D = this.shops.lookout, edge = m.X(402.5), x0 = 484.4, x1 = edge - 0.4, B = [0xe0332b, 0xf5c518, 0x2f9bd0, 0xf0792b, 0x4d9a55]; p.door = { x: D.spot[0], z: D.spot[1] }; p.stop = { x: 479.5, z: D.spot[1] }; p.yaw = HALF;
      const c = D.round, ring = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; ring.push([c[0] + Math.sin(a) * c[2], c[1] + Math.cos(a) * c[2]]); }
      this.w.pad([[x0, 1812], [x1, 1812], [x1, 1964], [x0, 1964]], 0xcfc8ba, 0.4, 2); for (let z = 1816; z < 1962; z += 7) this.w.pad([[x0, z], [x1, z], [x1, z + 0.35], [x0, z + 0.35]], 0x9f968a, 0.4, 3); this.w.pad(ring, 0xb8a68c, 0.4, 4); this.take((x0 + x1) / 2, 1935, x1 - x0, 58);
      // the railing where the dock's railing stops, a bed of flowers on the street side
      this.rail(x1 - 0.4, 1812, x1 - 0.4, 1820);
      for (const [x, z, w, d] of D.beds) this.add(x, z, 0, null, (k) => { const r = seeded(Math.round(z)); k.rbox(0, 0, 0, w, 0.5, d, 0.4, 0xb9b3a6); k.rbox(0, 0.42, 0, w - 0.5, 0.14, d - 0.5, 0.3, 0x5a3a24, { ol: 0.4 }); if (!k.dry) for (let i = 0; i < w * d * 1.5; i++) { const a = (r() - 0.5) * (w - 0.7), b = (r() - 0.5) * (d - 0.7); k.ball(a, 0.62, b, 0.28, 0x4d9a55, { lo: 1, ol: 0.5 }); k.ball(a + 0.1, 0.86, b, 0.13, B[(Math.round(b * 1.2) + 40) % 5], { lo: 1, ol: 0.3 }); } this.solid(k, 0, 0, w, d, 0.6, -1, 1); });
      // the round lookout: steps, a railing, a big sign to stand in front of
      this.add(c[0], c[1], 0, (k) => { k.cyl(0, 0, 0, c[2], c[2] + 0.3, 0.02, 0xa89a80, { n: 30, ol: 0 }); k.box(-c[2] + 1.2, 0, 0, 0.5, 2.6, 13, 0x24587c); k.sign(D.name, -c[2] + 1.48, 1.45, 0, 12, 1.9, { bg: '#24587c', fg: '#ffffff', edge: '#ffffff', ry: HALF }); k.sign(D.back, -c[2] + 0.92, 1.45, 0, 12, 1.9, { bg: '#24587c', fg: '#ffe9a8', edge: '#ffe9a8', ry: -HALF }); this.solid(k, -c[2] + 1.2, 0, 0.5, 13, 2.6); });
      // binoculars. Two dollars. You see the same falls, closer
      for (const [x, z, f] of D.scopes) this.add(x, z, (f * PI) / 180, null, (k) => { k.cyl(0, 0, 0, 0.26, 0.3, 0.1, 0x4a4f57, { n: 14 }); k.cyl(0, 0, 0, 0.09, 0.12, 1.12, 0x9aa4ad, { n: 10 }); k.rbox(0, 1.12, 0, 0.46, 0.36, 0.4, 0.12, 0xc9302c); for (const s of [-0.11, 0.11]) k.put(Geo.cyl(0.085, 0.085, 0.22, 12), 0x26262b, { p: [s, 1.32, 0.26], r: [HALF, 0, 0] }); k.box(0, 1, 0.1, 0.16, 0.12, 0.1, 0xf5c518, { ol: 0.4 }); this.post(k, 0, 0, 0.3, 1.4); });
      for (const [x, z, f] of D.benches) this.add(x, z, (f * PI) / 180, null, (k) => this.bench(k));
      for (const s of D.carts) this.add(s.at[0], s.at[1], (s.face * PI) / 180, null, (k) => { const C = hex(s.color); k.rbox(0, 0.4, 0, 2.6, 0.95, 1.3, 0.14, C); for (const q of [-1, 1]) { k.put(Geo.cyl(0.32, 0.32, 0.1, 14), 0x26262b, { p: [q * 0.85, 0.32, 0.66], r: [HALF, 0, 0] }); for (const b of [-0.5, 0.5]) k.box(q * 1.2, 1.3, b, 0.07, 1.5, 0.07, 0xf7f2e4); } for (let i = 0; i < 7; i++) k.box(-1.38 + i * 0.46, 2.8, 0, 0.46, 0.14, 1.9, i % 2 ? 0xfffaf0 : C); k.sign(s.sign, 0, 0.88, 0.67, 2.4, 0.74, { bg: s.bg, fg: s.fg, edge: s.fg }); for (let i = 0; i < 5; i++) k.rbox(-1 + i * 0.5, 1.35, 0.1, 0.34, 0.3 + (i % 2) * 0.12, 0.4, 0.06, B[i], { ol: 0.6 }); this.solid(k, 0, 0, 2.6, 1.3, 2.8); });
      for (const s of D.boards) this.add(s.at[0], s.at[1], (s.face * PI) / 180, null, (k) => { for (const q of [-1, 1]) k.box(q * s.w * 0.42, 0, 0, 0.1, 2.4, 0.1, 0x3a4048); k.box(0, 2.4 - s.h, 0, s.w, s.h, 0.1, 0x24587c); for (const e of [0, 1]) k.sign(s.t, 0, 2.4 - s.h / 2, e ? -0.06 : 0.06, s.w - 0.12, s.h - 0.12, { bg: s.bg, fg: s.fg, edge: s.fg, ry: e ? PI : 0 }); this.solid(k, 0, 0, s.w, 0.3, 2.4, -1, 1); });
      // flags of nowhere in particular, lamps with baskets
      D.flags.forEach(([x, z], i) => this.add(x, z, 0, null, (k) => { k.cyl(0, 0, 0, 0.06, 0.1, 8, 0xf7f2e4, { n: 8 }); k.ball(0, 8.1, 0, 0.14, 0xf5c518); const c0 = [0xe0332b, 0x2f9bd0, 0xf5c518, 0x4d9a55, 0xf07ab0, 0xf0792b][i % 6]; for (let j = 0; j < 4; j++) k.put(Geo.box(0.6, 1.4, 0.05), j % 2 ? 0xfffaf0 : c0, { p: [0.36 + j * 0.56, 7.1 + Math.sin(j * 1.3) * 0.12, Math.sin(j * 1.5) * 0.16], r: [0, Math.cos(j * 1.5) * 0.3, 0], ol: 0.5 }); this.post(k, 0, 0, 0.14, 8); }));
      for (const [x, z] of D.lamps) this.add(x, z, 0, null, (k) => { k.cyl(0, 0, 0, 0.08, 0.13, 4.6, RAIL, { n: 8 }); k.ball(0, 4.8, 0, 0.32, 0xfff0c8, { glow: 1.8 }); for (const s of [-1, 1]) { k.bar([0, 3.7, 0], [0, 3.9, s * 0.7], 0.03, RAIL, { n: 5, ol: 0.4 }); k.ball(0, 3.5, s * 0.72, 0.32, 0x4d9a55, { lo: 1 }); for (let i = 0; i < 5; i++) k.ball(Math.sin(i * 1.3) * 0.26, 3.6, s * 0.72 + Math.cos(i * 1.3) * 0.26, 0.11, [0xf07ab0, 0xffffff, 0xe0332b][i % 3], { lo: 1, ol: 0.3 }); } this.post(k, 0, 0, 0.16, 4.6); });
      // a clock made of flowers. It is wrong, but in bloom
      this.add(D.clock[0], D.clock[1], 0, null, (k) => { k.put(Geo.cyl(3.4, 3.6, 0.5, 34), 0xb9b3a6, { p: [0, 0.9, 0], r: [0, 0, 0.3] }); k.put(Geo.cyl(3.1, 3.1, 0.52, 34), 0x4d9a55, { p: [0.02, 0.93, 0], r: [0, 0, 0.3], ol: 0.4 }); k.at(0, 0, 0, 0, (q) => { const at = (r, a) => [-0.08 + Math.sin(a) * r * -0.955 * 0 + Math.cos(a) * r * 0.955 + 0, 1.2 + Math.cos(a) * r * 0.295 * 1, Math.sin(a) * r]; if (!q.dry) for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI, [x, y, z] = at(i % 4 ? 2.8 : 2.45, a); q.ball(x, y, z, i % 4 ? 0.17 : 0.27, i % 4 ? [0xe0332b, 0xffffff][i % 2] : 0xf5c518, { lo: 1, ol: 0.4 }); } const o = at(0, 0); for (const [r, a, w] of [[1.7, 2.1, 0.11], [2.2, 4.4, 0.07]]) q.bar([o[0], o[1] + 0.12, o[2]], at(r, a).map((v, i) => v + (i === 1 ? 0.12 : 0)), w, 0x26262b, { n: 6 }); }); this.post(k, 0, 0, 3.6, 1.4); });
      // the buses everybody came on
      const L = D.buses; this.w.pad([[L[0], L[1]], [L[2], L[1]], [L[2], L[3]], [L[0], L[3]]], 0x6b6970, 0.6, 2); this.take((L[0] + L[2]) / 2, (L[1] + L[3]) / 2, L[2] - L[0], L[3] - L[1]); for (let i = 0; i < 3; i++) this.parking.push({ x: L[0] + 4 + i * 4.6, z: (L[1] + L[3]) / 2, yaw: PI, type: 'bus' });
    },
  });
  /** look through the binoculars */
  ST.Lookout = class {
    constructor(G) { this.G = G; } clear() { this.off && this.off(); }
    update() {}
    door(p) { const G = this.G, D = G.data.lookout, s = this.off ? null : D.scopes.find((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 1.5); return s && !G.player.car ? { label: D.look.ask, buy: D.look.price, run: () => this.look(s) } : null; }
    async look(s) {
      const G = this.G, D = G.data.lookout.look, F = G.city.fallsAt; if (G.busy) return; if (G.save.cash < D.price) { G.sound.play('no'); G.ui.toast(D.poor, 4); return; } G.pay(-D.price); G.sound.play('coin'); G.busy = true; let n = 0, live = true; this.off = () => { live = false; this.off = null; G.rig.release(true); G.ui.hud(true); G.locked = false; G.busy = false; }; await G.ui.wipe('', '', () => { G.locked = true; G.ui.hud(false); }, 160);
      const at = [[F.x - 8, 14, F.z + 40], [F.x + 22, 4, F.z + 30], [530, 3, 1890], [F.x - 34, 12, F.z + 34]]; for (const q of at) { if (!live) return; G.rig.shot({ from: [s[0] + 0.6, 3.4, s[1] + 0.4], to: [s[0] + 0.6, 3.4, s[1] + 0.4], look: q, sec: 60, fov: 22, exact: true, cut: true }); G.ui.toast(D.see[(n++ + (G.save.day || 0)) % D.see.length], 2.8); await G.sleep(2800); } if (!live) return; G.sound.play('clack'); this.off(); G.rig.behind(true); G.ui.toast(D.done, 4); G.store(true);
    }
  };
})();

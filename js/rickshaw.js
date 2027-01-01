/* The auto rickshaw: three wheels, one horn, no doors. Its numbers are in data/vehicles.json, the words on its back are in data/haryana.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, g: G, part, merge } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, K = 0x2b2b30, STEEL = 0x9aa0a6, GLASS = 0x6d93a8, YELLOW = 0xf5c518;
  const bar = (a, b, r, c, o = {}) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(); return part(G.cyl(r, r, L, 7), c, { m: new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), ol: 0.6, ...o }); };
  const rb = (x, y, z, w, h, d, r, c, o = {}) => part(G.rbox(w, h, d, r), c, { p: [x, y + h / 2, z], ...o }), box = (x, y, z, w, h, d, c, o = {}) => part(G.box(1, 1, 1), c, { p: [x, y + h / 2, z], s: [w, h, d], ...o }), egg = (x, y, z, w, h, d, c, o = {}) => part(G.ball(1, 14, 10), c, { p: [x, y, z], s: [w, h, d], ...o });

  ST.BODY.auto = (S, c) => {
    const P = [rb(0, 0.3, -0.12, 1.26, 0.12, 2.2, 0.12, K), rb(0, 0.34, -0.86, 1.32, 0.62, 0.92, 0.16, c), rb(0, 0.34, 0.86, 0.98, 0.56, 0.5, 0.2, c), egg(0, 0.72, 1.04, 0.47, 0.32, 0.26, c), egg(0, 0.5, 1.12, 0.2, 0.26, 0.34, c)];
    // the roof, and the back of the roof
    P.push(part(ST.surface((u, v) => { const a = (u - 0.5) * PI; return [Math.sin(a) * 0.7, 1.56 + Math.cos(a) * 0.22, lerp(-1.3, 0.84, v)]; }, 12, 3, true), YELLOW), box(0, 1.5, -0.24, 1.34, 0.08, 2.1, YELLOW, { ol: 0 }), rb(0, 0.92, -1.27, 1.32, 0.72, 0.09, 0.04, YELLOW), box(0, 1.2, -1.325, 0.74, 0.3, 0.02, GLASS, { ol: 0.4 }));
    for (const s of [-1, 1]) P.push(bar([s * 0.46, 0.9, 1.02], [s * 0.63, 1.58, 0.72], 0.032, K), bar([s * 0.64, 0.4, -0.38], [s * 0.64, 1.56, -0.42], 0.03, K), box(s * 0.64, 0.92, -0.95, 0.05, 0.62, 0.62, YELLOW), box(s * 0.645, 0.42, 0.02, 0.03, 0.22, 0.7, c, { ol: 0.6 }), egg(s * 0.34, 0.98, 1.14, 0.06, 0.045, 0.03, 0xffa82a, { glow: 1.2, ol: 0.4 }), egg(s * 0.52, 0.78, -1.33, 0.09, 0.06, 0.03, 0xd8281c, { glow: 1, ol: 0.4 }), bar([s * 0.5, 1.12, 0.95], [s * 0.74, 1.2, 0.98], 0.01, K), egg(s * 0.76, 1.24, 0.98, 0.07, 0.09, 0.02, K, { ol: 0.5 }), box(s * 0.665, 0.6, -0.86, 0.01, 0.07, 0.9, YELLOW, { ol: 0 }));
    P.push(part(ST.surface((u, v) => [(u - 0.5) * lerp(1.2, 0.94, v), lerp(1.54, 0.96, v), lerp(0.75, 1.02, v)], 3, 3, true), GLASS, { ol: 0.3 }), egg(0, 0.84, 1.29, 0.12, 0.12, 0.05, 0xfff2cc, { glow: 1.8, ol: 0.6 }), rb(0, 0.58, 0.06, 0.52, 0.12, 0.4, 0.06, K), rb(0, 0.7, -0.14, 0.5, 0.34, 0.08, 0.04, K), rb(0, 0.66, -0.66, 1.14, 0.16, 0.5, 0.06, 0x8f2c3a), rb(0, 0.8, -0.96, 1.14, 0.46, 0.12, 0.05, 0x8f2c3a), bar([0, 0.62, 0.86], [0, 1.02, 0.6], 0.035, STEEL), bar([-0.3, 1.04, 0.5], [0.3, 1.04, 0.5], 0.022, K), ...[-1, 1].map((s) => bar([s * 0.2, 1.04, 0.5], [s * 0.33, 1.04, 0.49], 0.034, 0x17151b)), egg(0.24, 1.12, 0.66, 0.07, 0.07, 0.07, 0xd8281c), bar([0.24, 1.1, 0.68], [0.24, 1.08, 0.84], 0.018, 0xd8b04a), box(0, 0.42, -1.33, 0.4, 0.14, 0.02, 0xf3f1ea, { ol: 0.4 }));
    // tassels, because one horn is not enough character
    for (let i = 0; i < 7; i++) P.push(egg(lerp(-0.5, 0.5, i / 6), 1.5 - Math.sin((i / 6) * PI) * 0.06, 0.82, 0.035, 0.05, 0.035, [0xe0488a, 0xf0792b, 0x24587c][i % 3], { ol: 0.3 })); return P;
  };

  /** the driver, and what it says on the back */
  ST.Rickshaw = class {
    constructor(G, sheet, R) { this.G = G; this.R = R; this.sheet = sheet; this.plates = R.back.map((t, i) => { const uv = sheet.add(t, 1.16, 0.34, { bg: ['#f7f2e4', '#1f7a44', '#d8281c', '#24587c'][i % 4], fg: i % 4 ? '#ffe04a' : '#b9242c', border: 0 }), g = new T.PlaneGeometry(1.16, 0.34).rotateY(PI).translate(0, 1, -1.335), a = g.attributes.uv; for (let j = 0; j < a.count; j++) a.setXY(j, a.getX(j) ? uv[2] : uv[0], a.getY(j) ? uv[3] : uv[1]); return g; }); this.n = 0; }
    /** every rickshaw in town has something to say */
    dress(v) { if (v.plate) return; v.plate = new T.Mesh(this.plates[this.n++ % this.plates.length], this.sheet.mat); v.chassis.add(v.plate); }
    /** somebody has to drive it */
    man(v, look) { const C = new ST.Character(ST.CAST[look]), [y, z] = this.G.bikes.seat(v); v.chassis.add(C.root); C.root.position.set(0, y, z); this.G.bikes.sit(C.pose, v); C.sit = 1; v.look = look; v.rider = { C, update: (dt) => { C.pose.steer = v.steer; C.update(dt); }, dispose: () => { C.root.removeFromParent(); C.dispose && C.dispose(); } }; }
    update(dt) { const c = this.G.cam.position; for (const v of this.G.fleet.list) { if (v.id !== 'rickshaw') continue; this.dress(v); const r = v.rider; if (!r) continue; if (!v.ai) { r.dispose(); v.rider = null; continue; } const d = Math.hypot(v.pos.x - c.x, v.pos.z - c.z); r.C.root.visible = d < 75; if (d < 45) r.update(dt); } }
    dispose() { for (const g of this.plates) g.dispose(); for (const v of this.G.fleet.list) if (v.plate) { v.plate.removeFromParent(); v.plate = null; } }
  };
  void clamp; void HALF; void merge;
})();

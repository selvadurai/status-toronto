/* Bikes with engines: how they look, how you sit on them, wheelies, helmets, and the man in Oakville who sells them. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, damp, g: G, part } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, Y = new V3(0, 1, 0), K = 0x2b2b30, STEEL = 0x9aa0a6, GLASS = 0x4d6b80;

  // ---------------------------------------------------------------- shapes
  const bar = (a, b, r, c, o = {}) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(); return part(G.cyl(r, r, L, 8), c, { m: new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(Y, d.normalize()), new V3(1, 1, 1)), ol: 0.6, ...o }); };
  const egg = (x, y, z, w, h, d, c, o = {}) => part(G.ball(1, 14, 10), c, { p: [x, y, z], s: [w, h, d], ...o }), box = (x, y, z, w, h, d, c, o = {}) => part(G.rbox(w, h, d, Math.min(w, h, d) * 0.28), c, { p: [x, y - h / 2, z], ...o });
  const pair = (f) => [-1, 1].flatMap(f), head = (y, z, r = 0.085) => egg(0, y, z, r, r, 0.05, 0xfff2cc, { glow: 1.8, ol: 0.6 }), tail = (y, z, w = 0.08) => egg(0, y, z, w, 0.035, 0.03, 0xd8281c, { glow: 1.2, ol: 0.4 });
  /** forks, bars, grips and mirrors */
  const front = (zf, R, y, z, half, c = STEEL) => [...pair((s) => [bar([s * 0.085, R, zf], [s * 0.085, y - 0.04, z], 0.028, c), bar([s * 0.03, y - 0.02, z], [s * half, y + 0.02, z - 0.12], 0.018, K), bar([s * (half - 0.1), y + 0.02, z - 0.1], [s * half, y + 0.02, z - 0.13], 0.03, 0x17151b)]), bar([-0.11, y - 0.05, z], [0.11, y - 0.05, z], 0.026, K)];
  const mirrors = (y, z, half) => pair((s) => [bar([s * half * 0.8, y, z], [s * half, y + 0.2, z + 0.02], 0.01, K), egg(s * half, y + 0.22, z + 0.02, 0.06, 0.04, 0.014, K, { ol: 0.5 })]);
  const SHAPE = {
    scooter: (c) => [box(0, 0.38, 0.08, 0.36, 0.09, 0.5, K), box(0, 0.7, 0.44, 0.44, 0.66, 0.09, c, { r: [-0.24, 0, 0] }), box(0, 0.7, 0.38, 0.34, 0.5, 0.05, 0x55565c, { r: [-0.24, 0, 0], ol: 0.4 }), egg(0, 0.56, -0.42, 0.2, 0.24, 0.44, c), egg(0, 0.8, -0.36, 0.16, 0.06, 0.36, K), egg(0, 0.4, 0.62, 0.11, 0.13, 0.25, c), box(0, 1.02, 0.34, 0.24, 0.16, 0.18, c, { r: [-0.2, 0, 0] }), head(1.03, 0.47), tail(0.68, -0.85), bar([0.2, 0.28, -0.3], [0.2, 0.32, -0.82], 0.045, STEEL), box(0, 0.86, -0.76, 0.26, 0.03, 0.22, STEEL, { ol: 0.5 }), box(0, 0.52, -0.87, 0.2, 0.13, 0.02, 0xf3f1ea, { ol: 0.4 }), ...front(0.62, 0.24, 1.08, 0.36, 0.31), ...mirrors(1.08, 0.3, 0.34)],
    dirt: (c) => [egg(0, 0.86, 0.1, 0.13, 0.13, 0.26, c), ...pair((s) => [box(s * 0.12, 0.84, 0.2, 0.05, 0.26, 0.34, c, { r: [0.35, 0, 0], ol: 0.7 }), bar([s * 0.09, 0.44, 0], [s * 0.09, 0.36, -0.66], 0.03, STEEL)]), box(0, 0.96, -0.32, 0.2, 0.09, 0.78, K, { r: [0.06, 0, 0] }), box(0, 1.03, -0.78, 0.2, 0.035, 0.36, c, { r: [0.3, 0, 0] }), box(0, 0.84, 0.62, 0.17, 0.035, 0.6, c, { r: [0.12, 0, 0] }), box(0, 0.54, 0.02, 0.24, 0.36, 0.36, 0x6d7278), egg(0, 0.4, 0.04, 0.16, 0.1, 0.2, 0x4a4f57), bar([0.13, 0.52, 0.2], [0.16, 0.5, -0.05], 0.03, STEEL), bar([0.16, 0.5, -0.05], [0.15, 0.82, -0.62], 0.048, STEEL), box(0, 1.0, 0.46, 0.22, 0.26, 0.04, 0xf3f1ea, { r: [-0.35, 0, 0] }), head(0.87, 0.52, 0.06), tail(0.99, -0.94, 0.05), ...front(0.72, 0.36, 1.12, 0.32, 0.38, 0xc9a23a)],
    sport: (c) => [egg(0, 0.86, 0.08, 0.17, 0.15, 0.28, c), egg(0, 0.76, 0.48, 0.19, 0.22, 0.34, c), egg(0, 1.0, 0.46, 0.13, 0.15, 0.2, GLASS, { ol: 0.6 }), egg(0, 0.46, 0.14, 0.17, 0.22, 0.44, c), egg(0, 0.46, 0.14, 0.18, 0.09, 0.3, K, { ol: 0 }), box(0, 0.9, -0.3, 0.24, 0.09, 0.4, K), egg(0, 0.92, -0.62, 0.12, 0.09, 0.32, c), box(0, 0.58, -0.1, 0.22, 0.34, 0.4, 0x4a4f57), ...pair((s) => [bar([s * 0.1, 0.42, -0.05], [s * 0.1, 0.32, -0.64], 0.035, STEEL), egg(s * 0.085, 0.8, 0.8, 0.055, 0.032, 0.03, 0xfff2cc, { glow: 1.8, ol: 0.5 })]), bar([0.17, 0.4, -0.16], [0.19, 0.58, -0.7], 0.055, STEEL), egg(0, 0.4, 0.67, 0.09, 0.13, 0.24, c), tail(0.93, -0.93, 0.07), ...front(0.67, 0.32, 0.98, 0.42, 0.3, K), ...mirrors(1, 0.46, 0.3)],
    /** long in front, loud at the back: what the Rust Belts ride */
    chop: (c) => [egg(0, 0.88, 0.14, 0.17, 0.14, 0.32, c), box(0, 0.98, 0.14, 0.05, 0.03, 0.5, 0xf5c86a, { ol: 0 }), box(0, 0.7, -0.34, 0.34, 0.12, 0.44, K, { r: [-0.06, 0, 0] }), box(0, 0.98, -0.6, 0.3, 0.42, 0.08, K, { r: [-0.22, 0, 0] }), egg(0, 0.76, -0.74, 0.16, 0.08, 0.36, c), box(0, 0.56, 0.06, 0.3, 0.36, 0.42, 0x4a4f57), ...pair((s) => [egg(s * 0.12, 0.62, 0.12, 0.1, 0.16, 0.13, STEEL), bar([s * 0.17, 0.36, 0.2], [s * 0.2, 0.3, -0.98], 0.055, STEEL), bar([s * 0.1, 0.4, -0.05], [s * 0.1, 0.36, -0.7], 0.04, STEEL), bar([s * 0.09, 0.32, 1.12], [s * 0.09, 1.08, 0.5], 0.032, 0xc9ccd0), bar([s * 0.06, 1.1, 0.48], [s * 0.3, 1.46, 0.34], 0.02, K), bar([s * 0.3, 1.46, 0.34], [s * 0.36, 1.42, 0.16], 0.03, 0x17151b)]), egg(0, 1.02, 0.62, 0.11, 0.11, 0.09, 0xfff2cc, { glow: 1.8, ol: 0.7 }), tail(0.74, -1.08), bar([0, 0.98, -0.66], [0, 1.6, -0.78], 0.012, STEEL), box(0.1, 1.6, -0.79, 0.24, 0.17, 0.02, 0xb5522a, { ol: 0.6 })],
    cop: (c) => [egg(0, 0.9, 0.08, 0.18, 0.16, 0.3, 0x1f3a5f), egg(0, 0.84, 0.5, 0.26, 0.26, 0.26, c), part(ST.surface((u, v) => [(u - 0.5) * 0.52, 0.98 + v * 0.48, 0.56 - v * 0.2 - Math.pow(u * 2 - 1, 2) * 0.1], 8, 5, true), GLASS, { ol: 0.4 }), box(0, 0.58, 0, 0.3, 0.42, 0.46, 0x4a4f57), box(0, 0.94, -0.34, 0.3, 0.12, 0.56, K), box(0, 0.86, -0.76, 0.26, 0.12, 0.3, c), ...pair((s) => [box(s * 0.29, 0.66, -0.68, 0.2, 0.36, 0.5, c), box(s * 0.396, 0.66, -0.68, 0.02, 0.1, 0.5, 0x1f3a5f, { ol: 0 }), bar([s * 0.1, 0.42, -0.05], [s * 0.1, 0.33, -0.68], 0.035, STEEL), bar([s * 0.16, 0.9, -0.92], [s * 0.16, 1.24, -0.92], 0.014, K), egg(s * 0.16, 1.28, -0.92, 0.055, 0.06, 0.055, s < 0 ? 0xff3b2f : 0x4b8dff, { glow: 1.4, ol: 0.6 }), bar([s * 0.18, 0.3, 0.1], [s * 0.2, 0.34, -0.82], 0.045, STEEL)]), head(0.88, 0.76, 0.1), tail(0.84, -0.93), egg(0, 0.46, 0.7, 0.1, 0.12, 0.28, c), ...front(0.7, 0.33, 1.12, 0.38, 0.37), ...mirrors(1.12, 0.34, 0.38)],
  };
  ST.BODY.moto = (S, c) => SHAPE[S.shape](c);

  // ---------------------------------------------------------------- the helmet
  const LID = (c) => ST.inked([part(ST.surface((u, v) => { const a = u * PI * 2, e = -0.62 + v * (HALF + 0.62); return [Math.sin(a) * Math.cos(e) * 1.3, Math.sin(e) * 1.32 + 0.08, Math.cos(a) * Math.cos(e) * 1.3]; }, 26, 12, true), c, {}), part(ST.surface((u, v) => { const a = (u - 0.5) * 2.1, e = -0.34 + v * 0.62; return [Math.sin(a) * Math.cos(e) * 1.335, Math.sin(e) * 1.34 + 0.08, Math.cos(a) * Math.cos(e) * 1.335]; }, 16, 6, true), 0x26323c, { ol: 0.4 })], { ink: ST.mat.inkThin });

  class Bikes {
    constructor(G) { this.G = G; this.R = G.data.vehicles; this.run = 0; for (const s of this.R.spots) { const p = G.map.places[s.place]; if (!p) continue; const q = G.crews.at(s.place, s.at); G.city.parking.push({ x: q.x, z: q.z, yaw: q.yaw, type: s.type, act: s.act }); } }
    /** how you sit on this one */
    sit(P, v) { const s = v.spec.sit || {}; if (s.stand) { P.sit = 0; P.hip = P.pedal = P.spread = undefined; P.arms = 'bars'; P.lean = 0.05; return; } P.sit = 1; P.hip = s.hip || -1.02; P.knee = s.knee || 1.2; P.spread = s.spread || 0.12; P.arms = 'bars'; P.lean = s.lean === undefined ? 0.24 : s.lean; P.pedal = v.spec.motor ? undefined : 0; }
    /** the first time, somebody explains */
    first(v) { const F = this.G.save.flags; if (v.spec.motor && v.bike && !F.moto && !this.G.missions.now) { F.moto = 1; setTimeout(() => this.G.player.car === v && this.G.tip('wheelie'), 2500); } }
    seat(v) { return v.spec.seat || [0.82, -0.26]; }
    /** put the helmet on, or take it off */
    lid(on) {
      const C = this.G.player.char, v = this.G.player.car; on = on && v && v.spec.motor && v.bike && this.G.save.items.helmet; if (this.hat) { this.hat.removeFromParent(); this.hat = null; } if (!on) return; const B = C.built, g = (this.hat = LID(0xb9242c)), F = C.faceMesh.geometry; F.computeBoundingBox(); C.b.head.add(g); g.position.y = B.headY - B.hipY - C.spec.torsoH; g.scale.set(F.boundingBox.max.x / 0.81, B.top - B.headY, F.boundingBox.max.z);
    }
    /** gas and handbrake together: the front wheel leaves */
    ride(dt, v, gas, hand) {
      const G = this.G, P = G.player; if (!v.spec.motor || !v.bike) return hand; const up = v.up || 0, sp = v.speed, can = hand && gas > 0.3 && sp > 3.5 && v.pos.y < 40 && !(v.vy < 0); if (can || up > 0.02) {
        v.upV = (v.upV || 0) + ((can ? (up < 0.5 ? 2.2 : 0.72) : -4.2) - (v.upV || 0) * 1.6) * dt; v.up = Math.max(0, up + v.upV * dt); if (v.up <= 0) { v.upV = 0; v.up = 0; } if (v.up > 0.28) this.run += sp * dt; if (v.up > 1.18) { const vx = v.vel.x, vz = v.vel.z; this.land(v); P.leave(true); P.fall(vx * 0.55, vz * 0.55, 1.8); G.onLeave(v); P.hurt(this.soft(12)); G.sound.play('crash', { power: 0.4, v: 0.7 }); G.people.startle(P.pos.x, P.pos.z, 'laugh'); G.ui.toast('Too far back. The bike left without you.'); return hand; } if (!v.up) this.land(v); return can ? false : hand;
      } return hand;
    }
    land(v) { const n = Math.round(this.run), S = this.G.stats; this.run = 0; v.up = v.upV = 0; if (n < 12) return; const best = n > (S.wheelie || 0); if (best) S.wheelie = n; this.G.ui.toast(`Wheelie: ${n} metres.${best ? ' Your best yet.' : ''}`, 3); this.G.sound.play('star'); }
    /** one line of the price list at Midlife Cycles */
    offer(id) {
      const G = this.G, S = G.save, t = this.R.types[id], act = +(/Act (\d)/.exec(t.unlock) || [0, 1])[1], has = S.moto && S.moto.type === id; return { name: t.name, about: t.about, price: t.price, why: has ? 'You own one. It is parked at home.' : S.act < act ? 'In the spring.' : '', run: () => {
        const old = G.rides.moto; if (old && !old.gone && old !== G.player.car) { G.strays.delete(old); G.fleet.remove(old); } const L = t.paint, c = parseInt(L[(Math.random() * L.length) | 0].slice(1), 16), q = G.crews.at('bikesO', [-5, 3.5, 0.5]); S.moto = { type: id, color: '#' + c.toString(16).padStart(6, '0') }; G.clearSpot(q.x, q.z, 3); const v = (G.rides.moto = G.fleet.spawn(id, { x: q.x, z: q.z, yaw: q.yaw, color: c })); v.keep = true; v.mine = 'moto'; v.roads = G.roads; G.ui.toast('It is outside. If you lose it, it will be waiting at the basement, like everything else.', 5);
      } };
    }
    /** a police officer in the saddle: only the body, the officer appears when they get off */
    officer(v) { const C = new ST.Character(ST.CAST[Math.random() < 0.5 ? 'cop1' : 'cop2']), [y, z] = this.seat(v); v.chassis.add(C.root); C.root.position.set(0, y, z); this.sit(C.pose, v); C.sit = 1; const g = LID(0xf3f1ea), B = C.built, F = C.faceMesh.geometry; F.computeBoundingBox(); g.position.y = B.headY - B.hipY - C.spec.torsoH; g.scale.set(F.boundingBox.max.x / 0.81, B.top - B.headY, F.boundingBox.max.z); C.b.head.add(g); v.rider = { C, update: (dt) => { C.pose.steer = v.steer; C.update(dt); }, dispose: () => { C.root.removeFromParent(); C.dispose && C.dispose(); } }; }
    /** a helmet takes most of it */
    soft(n) { return this.G.save.items.helmet ? n * 0.4 : n; }
  }
  ST.Bikes = Bikes;
})();

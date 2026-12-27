/* Puffs of snow, smoke and breath, and the stars you see after meeting a bumper. All one pool of little balls. Also cartoon blood, for
   gunshots only: red drops, and flat spots on the ground that shrink away. Settings can switch it off. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, N = 260;
  class Fx {
    constructor(scene) {
      this.m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, depthWrite: false }), N); this.m.frustumCulled = false; this.m.count = 0; this.m.setColorAt(0, new T.Color(1, 1, 1)); scene.add(this.m); this.m.userData.keep = true;
      this.p = Array.from({ length: N }, () => ({ life: 0 })); this.i = 0; this.mx = new T.Matrix4(); this.c = new T.Color(); this.max = N;
      const M = 70, g = new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2), a = g.attributes.position; for (let i = 1; i < a.count; i++) { const k = 1 + 0.16 * Math.sin(i * 2.7) + 0.1 * Math.sin(i * 4.9); a.setXYZ(i, a.getX(i) * k, 0, a.getZ(i) * k); } this.spots = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), M); this.spots.frustumCulled = false; this.spots.count = 0; this.spots.setColorAt(0, new T.Color(1, 1, 1)); this.spots.renderOrder = 2; this.spots.userData.keep = true; scene.add(this.spots); this.s = []; this.eul = new T.Euler(); this.q = new T.Quaternion(); this.v1 = new T.Vector3(); this.v2 = new T.Vector3(); this.up = new T.Vector3(0, 1, 0);
    }
    puff(x, y, z, vx, vy, vz, size, life, color = 0xffffff, grow = 1, g = 0) { const p = this.p[this.i = (this.i + 1) % this.max]; Object.assign(p, { x, y, z, vx, vy, vz, size, life, full: life, color, grow, g }); }
    burst(x, y, z, n, o = {}) { const { speed = 2, size = 0.16, life = 0.7, color = 0xf3f6fb, up = 1.4, g = 5, grow = 0.6 } = o; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = speed * (0.4 + Math.random() * 0.8); this.puff(x, y, z, Math.cos(a) * s, up * (0.4 + Math.random()), Math.sin(a) * s, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.7), color, grow, g); } }
    /** somebody was shot: drops fly the way the bullet was going, and a few land. big: they went down */
    blood(x, y, z, dx = 0, dz = 0, big, who) {
      const G = ST.game; if (!G || G.opt.blood === false) return; for (let i = 0; i < (big ? 13 : 7); i++) { const a = Math.random() * 6.28, s = 0.5 + Math.random() * 1.3, k = 0.6 + Math.random() * 2; this.puff(x, y, z, dx * k + Math.cos(a) * s, 0.5 + Math.random() * 1.7, dz * k + Math.sin(a) * s, 0.03 + Math.random() * 0.04, 0.5 + Math.random() * 0.3, i % 3 ? 0xc4182a : 0x8f0f20, 0.1, 8); }
      const drop = (u, v, r, wait) => { const X = x + u, Z = z + v; if (!G.indoors && G.map.inLake(X, Z)) return; const w = G.world.ground ? G.world.ground(X, Z, y) : 0, Y = G.indoors ? 0 : w; if (Y > y || y - Y > 3) return; if (this.s.length >= 70) this.s.shift(); this.s.push({ x: X, y: Y + 0.022, z: Z, r, t: -wait, a: Math.random() * 6.28, life: 24 + Math.random() * 10, c: Math.random() < 0.5 ? 0xb01526 : 0x9c1122, in: G.indoors ? G.indoors.id : '' }); };
      for (let i = 0; i < (big ? 4 : 2); i++) { const k = 0.3 + Math.random() * 0.9; drop(dx * k + (Math.random() - 0.5) * 0.6, dz * k + (Math.random() - 0.5) * 0.6, 0.05 + Math.random() * 0.09, 0.3); } if (big) { drop(dx * 0.7, dz * 0.7, 0.42, 0.8); const q = this.s[this.s.length - 1]; if (q && q.r === 0.42) q.who = who; }
    }
    stains(dt) {
      const G = ST.game, L = this.s; if (!L.length) { this.spots.count = 0; return; } const dim = 1 - 0.55 * ST.night.value, here = G && G.indoors ? G.indoors.id : ''; let n = 0; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; if (q.t > q.life) { L.splice(i, 1); continue; } if (q.t < 0 || q.in !== here) continue; if (q.who) { const w = q.who; q.who = null; if (!w.gone) { q.x = w.pos.x - Math.sin(w.yaw) * 0.95; q.z = w.pos.z - Math.cos(w.yaw) * 0.95; q.y = w.pos.y + 0.022; } } const k = Math.min(1, q.t / (q.r > 0.3 ? 2.4 : 0.12)), r = q.r * Math.sqrt(k) * Math.min(1, (q.life - q.t) / 5); this.mx.compose(this.v1.set(q.x, q.y, q.z), this.q.setFromAxisAngle(this.up, q.a), this.v2.set(r, 1, r * 0.86)); this.spots.setMatrixAt(n, this.mx); this.spots.setColorAt(n++, this.c.set(q.c).multiplyScalar(here ? 0.9 : dim)); }
      this.spots.count = n; if (n) { this.spots.instanceMatrix.needsUpdate = true; this.spots.instanceColor.needsUpdate = true; }
    }
    update(dt) {
      this.stains(dt);
      let n = 0; const dim = 1 - 0.5 * ST.night.value;
      for (const p of this.p) { if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) continue; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = 1 - p.life / p.full, s = p.size * (1 + k * p.grow) * Math.min(1, (1 - k) * 2.2); this.mx.makeScale(s, s, s).setPosition(p.x, p.y, p.z); this.m.setMatrixAt(n, this.mx); this.m.setColorAt(n++, this.c.set(p.color).multiplyScalar(dim)); }
      this.m.count = n; if (n) { this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; }
    }
  }
  ST.Fx = Fx;
})();

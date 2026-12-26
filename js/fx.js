/* Puffs of snow, smoke and breath, and the stars you see after meeting a bumper. All one pool of little balls. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, N = 260;
  class Fx {
    constructor(scene) {
      this.m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, depthWrite: false }), N); this.m.frustumCulled = false; this.m.count = 0; this.m.setColorAt(0, new T.Color(1, 1, 1)); scene.add(this.m); this.m.userData.keep = true;
      this.p = Array.from({ length: N }, () => ({ life: 0 })); this.i = 0; this.mx = new T.Matrix4(); this.c = new T.Color(); this.max = N;
    }
    puff(x, y, z, vx, vy, vz, size, life, color = 0xffffff, grow = 1, g = 0) { const p = this.p[this.i = (this.i + 1) % this.max]; Object.assign(p, { x, y, z, vx, vy, vz, size, life, full: life, color, grow, g }); }
    burst(x, y, z, n, o = {}) { const { speed = 2, size = 0.16, life = 0.7, color = 0xf3f6fb, up = 1.4, g = 5, grow = 0.6 } = o; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = speed * (0.4 + Math.random() * 0.8); this.puff(x, y, z, Math.cos(a) * s, up * (0.4 + Math.random()), Math.sin(a) * s, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.7), color, grow, g); } }
    update(dt) {
      let n = 0; const dim = 1 - 0.5 * ST.night.value;
      for (const p of this.p) { if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) continue; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = 1 - p.life / p.full, s = p.size * (1 + k * p.grow) * Math.min(1, (1 - k) * 2.2); this.mx.makeScale(s, s, s).setPosition(p.x, p.y, p.z); this.m.setMatrixAt(n, this.mx); this.m.setColorAt(n++, this.c.set(p.color).multiplyScalar(dim)); }
      this.m.count = n; if (n) { this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; }
    }
  }
  ST.Fx = Fx;
})();

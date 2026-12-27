/* The jetpack. A cheat, and proud of it. Walk around with it on; hold Jump to leave the ground, hold Jump to rise, Duck to sink, Run to go
   much too fast. Everything you can hold in your hands still works up there. Words and numbers: data/codes.json, jet. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, damp, dampAngle, wrap, pick } = ST, V3 = T.Vector3, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), _v = new V3();
  class Jetpack {
    constructor(G) { this.G = G; this.R = G.data.codes.jet; this.on = false; this.v = new V3(); this.held = 0; this.flame = []; }
    /** in the air on two jets and a prayer */
    get up() { return !!this.fn && this.G.player.ridden === this.fn; }
    get height() { return this.G.player.pos.y - (this.floor || 0); }
    get high() { return this.up && this.height > 1.3; }
    /** put it on, or take it off */
    wear(on) { const G = this.G; this.on = on; if (on) { this.dress(); G.tip('jetpack', 12); } else { this.stop(); if (this.mesh) this.mesh.removeFromParent(); } }
    clear() { this.stop(); }
    dress() {
      const c = this.G.player.char; if (!this.mesh) { const k = new ST.Kit(), RED = 0xd3323a, W = 0xf7f2e4, S = 0x9aa4ad; for (const s of [-1, 1]) { k.cyl(s * 0.105, -0.2, 0, 0.09, 0.09, 0.4, RED, { n: 14 }); k.ball(s * 0.105, 0.2, 0, 0.09, W, { sy: 1.2 }); k.cyl(s * 0.105, 0.02, 0, 0.094, 0.094, 0.05, W, { n: 14, ol: 0.3 }); k.cyl(s * 0.105, -0.3, 0, 0.085, 0.05, 0.11, 0x3b3a3d, { n: 12 }); k.box(s * 0.105, -0.12, -0.1, 0.02, 0.2, 0.09, S, { ol: 0.4 }); } k.rbox(0, -0.14, 0.02, 0.12, 0.26, 0.1, 0.03, S, { ol: 0.6 }); k.ball(0, 0.05, -0.05, 0.03, 0xffd24a, { glow: 1.4, ol: 0.4 }); this.mesh = k.build(); const hot = new T.MeshBasicMaterial({ color: 0xffb13a, transparent: true, opacity: 0.92 }), core = new T.MeshBasicMaterial({ color: 0xfff3c4 }); for (const s of [-1, 1]) for (const [m, r, h] of [[hot, 0.075, 0.5], [core, 0.04, 0.28]]) { const f = new T.Mesh(new T.ConeGeometry(r, h, 10).rotateX(Math.PI).translate(0, -h / 2, 0), m); f.position.set(s * 0.115, -0.3, -0.02); f.rotation.set(0.32, 0, s * 0.12); f.visible = false; this.mesh.add(f); this.flame.push(f); } }
      if (this.mesh.parent !== c.b.spine) { c.b.spine.add(this.mesh); this.mesh.position.set(0, 0.32, -0.27); }
    }
    update(dt) {
      const G = this.G, P = G.player; if (!this.on) return; this.dress(); this.mesh.visible = !P.car; if (this.fn && !this.up) this.off();
      const I = G.I, can = G.playing && !P.car && !G.indoors && !P.ridden && !P.busy && !P.swim && P.down <= 0 && !G.locked && !G.busy && !P.sat && P.health > 0 && !(G.police.held || G.police.hidden || G.unlocks.air || G.tower.up || G.finale.up); if (this.up) return; if (!can) { this.held = 0; return; }
      this.held = I.lift > 0 ? this.held + dt : 0; if (this.held > 0.2 || (P.air && P.vy < -9)) this.start(); // it catches you, because somebody has to
    }
    start() { const G = this.G, P = G.player; this.v.set(P.vel.x, Math.max(-3, P.vy), P.vel.z); this.held = 0; P.stance = 0; P.air = false; P.vy = 0; this.floor = G.world.ground(P.pos.x, P.pos.z, P.pos.y); this.t = 0; this.fn = (dt) => this.fly(dt); P.ridden = this.fn; G.sound.play('whoosh'); G.stats.jets = (G.stats.jets || 0) + 1; if (G.stats.jets % 4 === 1) G.ui.toast(pick(this.R.up), 4); }
    /** hand the legs back */
    stop() { const P = this.G.player; if (this.fn && P.ridden === this.fn) { P.ridden = null; P.vel.set(this.v.x, 0, this.v.z).clampLength(0, 7); P.vy = this.v.y; P.air = this.height > 0.3; } this.off(); }
    off() { if (!this.fn) return; const G = this.G, P = G.player; this.fn = null; P.root.rotation.set(0, P.yaw, 0, 'XYZ'); for (const f of this.flame) f.visible = false; if (G.air.far && !G.air.v) G.air.wide(false); }
    /** what is under you: streets, roofs and the lake, which does not count */
    under(p) { const W = this.G.world; let h = W.ground(p.x, p.z, p.y); for (const o of W.near(p.x, p.z)) { if (o.off || o.r !== undefined) continue; const t = ST.high(o); if (t > h && t <= p.y + 0.7 && ST.World.inside(o, p.x, p.z, 0)) h = t; } return Math.max(h, -0.2); }
    /** push out of anything as tall as it really is */
    bump(p) {
      const W = this.G.world, r = 0.42; for (const o of W.near(p.x, p.z)) { if (o.off || (o.thin && o.r !== undefined && o.r < 0.3)) continue; const top = ST.high(o); if (p.y > top - 0.3 || p.y + 1.85 < o.base) continue; const dx = p.x - o.x, dz = p.z - o.z; let nx, nz, deep; if (o.r !== undefined) { const d = Math.hypot(dx, dz) || 0.01; deep = o.r + r - d; nx = dx / d; nz = dz / d; } else { const u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c, pu = o.hw + r - Math.abs(u), pv = o.hd + r - Math.abs(v); if (pu <= 0 || pv <= 0) continue; if (pu < pv) { deep = pu; const s = Math.sign(u || 1); nx = s * o.c; nz = -s * o.s; } else { deep = pv; const s = Math.sign(v || 1); nx = s * o.s; nz = s * o.c; } } if (deep <= 0) continue;
        if (top - p.y < 0.9) { p.y = top + 0.02; continue; } p.x += nx * deep; p.z += nz * deep; const n = this.v.x * nx + this.v.z * nz; if (n < 0) { if (n < -13 && !this.G.sound.limit('jetbump', 700)) { this.G.sound.play('thud'); this.G.shake = 0.3; } this.v.x -= n * nx; this.v.z -= n * nz; } }
    }
    fly(dt) {
      const G = this.G, P = G.player, I = G.I, R = this.R, p = P.pos, A = P.char.pose, v = this.v, stop = G.locked || G.busy; if (!this.on || P.car || G.indoors || P.down > 0 || P.swim || P.busy || P.health <= 0 || G.police.held) { this.stop(); return; }
      this.t += dt; I.jump = I.duck = false; const lift = stop ? 0 : I.lift, fast = I.run && !stop, cy = G.rig.yaw, l = stop ? 0 : Math.hypot(I.x, I.y), k = l > 1 ? 1 / l : 1, wx = l ? (Math.sin(cy) * I.y - Math.cos(cy) * I.x) * k : 0, wz = l ? (Math.cos(cy) * I.y + Math.sin(cy) * I.x) * k : 0, sp = fast ? R.fast : R.speed;
      v.x = damp(v.x, wx * sp, l ? 2.4 : 1.7, dt); v.z = damp(v.z, wz * sp, l ? 2.4 : 1.7, dt); this.floor = this.under(p); const h = p.y - this.floor; v.y = damp(v.y, lift > 0 ? (p.y > R.roof ? 0 : fast ? R.rise * 1.5 : R.rise) : lift < 0 ? -R.sink * (h < 4 ? 0.45 : 1) : Math.sin(this.t * 2.1) * 0.22, 3.4, dt); const c = G.world.ceiling(p.x, p.z, p.y); if (c < 98 && c - p.y < 2.05 && v.y > 0) v.y = 0; // 99 means sky
      const n = Math.max(1, Math.ceil((Math.hypot(v.x, v.z) * dt) / 0.4)); for (let i = 0; i < n; i++) { p.x += (v.x * dt) / n; p.z += (v.z * dt) / n; this.bump(p); } G.fence(p); if (G.air.over_(p) && h < 26) { v.y = Math.max(v.y, 7); G.air.warn(); } p.y += v.y * dt; this.floor = this.under(p);
      if (p.y <= this.floor + 0.02) { const lake = this.floor < -0.1 && G.map.inLake(p.x, p.z); if (lake) { p.y = this.floor + 0.02; v.y = Math.max(0, v.y); } else if (lift <= 0 && v.y <= 0) { const hit = -v.y; p.y = this.floor; v.y = 0; this.stop(); P.pos.y = this.floor; P.air = false; P.vy = 0; P.head = P.yaw; G.sound.play('land'); P.char.squash = clamp(hit / 6, 0.3, 1); G.fx.burst(p.x, p.y + 0.06, p.z, 10, { size: 0.13, speed: 2.2, up: 0.8 }); return; } else p.y = this.floor + 0.02; }
      const aim = P.strafe !== null && P.strafe !== undefined; if (aim) P.head = P.strafe; else if (l > 0.1) P.head = Math.atan2(wx, wz); P.yaw = dampAngle(P.yaw, P.head, aim ? 22 : 6, dt); const s = Math.sin(P.yaw), q = Math.cos(P.yaw), f = (v.x * s + v.z * q) / R.fast, side = (v.x * q - v.z * s) / R.fast; P.vel.set(v.x, 0, v.z);
      Object.assign(A, { air: 0, sit: 0, legYaw: 0, climb: 0, crouch: 0, crawl: 0, speed: 0, back: 1, tilt: 0, lean: 0, arms: P.fight || 'hipsy' }); this.pitch = damp(this.pitch || 0, clamp(f, -0.5, 1) * (aim ? 0.35 : 0.85), 5, dt); this.roll = damp(this.roll || 0, -clamp(side, -1, 1) * 0.5, 5, dt); P.root.position.copy(p); P.root.rotation.set(this.pitch, P.yaw, this.roll, 'YXZ');
      const w = clamp(0.45 + (lift > 0 ? 0.6 : lift < 0 ? -0.2 : 0) + Math.hypot(v.x, v.z) / 60, 0.2, 1.4); for (const m of this.flame) { m.visible = true; m.scale.set(1, w * (0.8 + Math.random() * 0.45), 1); } if (Math.random() < dt * 40) { this.mesh.getWorldPosition(_v); G.fx.puff(_v.x + (Math.random() - 0.5) * 0.2, _v.y - 0.75, _v.z, v.x * 0.3, -3 - w * 2, v.z * 0.3, 0.1, 0.5, Math.random() < 0.5 ? 0xdfe3e6 : 0xff9a3a, 2.4, -0.6); } if (!G.sound.limit('jet', 105)) G.sound.play('jet', { v: 0.35 + w * 0.5 });
      if (h < 3 && Math.random() < dt * 24) { const a = Math.random() * 6.28; G.fx.puff(p.x, this.floor + 0.1, p.z, Math.cos(a) * 4, 0.5, Math.sin(a) * 4, 0.16, 0.6, 0xe6e2d6, 2, 0); } G.stats.jetted = (G.stats.jetted || 0) + dt; const far = h > 22 || (G.air.far && h > 14); if (far !== !!G.air.far || (far && G.world.q !== G.air.wq)) G.air.wide(far);
      if (p.y > R.roof - 1 && !G.sound.limit('jetroof', 9000)) G.ui.toast(R.top, 4);
    }
  }
  ST.Jetpack = Jetpack;
  // officers on foot look up, but not that far up
  { const P0 = ST.Police.prototype, old = P0.look; P0.look = function () { const G = this.G, J = G.jet; if (J && J.up && J.height > R0) { const H = this.heli; return !!(H && H.t > 5 && hop(H.p, G.player.pos) < 90); } return old.call(this); }; } const R0 = 28; void wrap;
})();

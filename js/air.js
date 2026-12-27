/* Things with wings: how they look, how they fly, where they are parked, and how to leave one in a hurry.
   Space is up, C is down. Prices, places and what people say are in data/air.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, pick, g: G3, part } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const GLASS = 0x2c4456, K = 0x232126, STEEL = 0xaab2b8, WHITE = 0xf3f1ea, _a = new V3(), _b = new V3(), _c = new V3();
  const box = (x, y, z, w, h, d, c, o = {}) => part(G3.rbox(w, h, d, Math.min(w, h, d) * 0.3), c, { p: [x, y, z], ...o }), slab = (x, y, z, w, h, d, c, o = {}) => part(G3.box(1, 1, 1), c, { p: [x, y, z], s: [w, h, d], ...o }), pair = (f) => [-1, 1].flatMap(f), loft = (S, c, o) => part(ST.loft(S, 0.8), c, o || {}), ball = (x, y, z, a, b, d, c, o = {}) => part(G3.ball(1, 14, 10), c, { p: [x, y, z], s: [a, b, d], ...o });
  const stick = (a, b, r, c, o) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(); return part(G3.cyl(r, r, 1, 7), c, { m: new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, L, 1)), ol: 0.5, ...o }); };
  const wheel = (x, z, r) => part(G3.cyl(r, r, r * 0.7, 14), K, { p: [x, r, z], r: [0, 0, HALF], ol: 0.6 });

  // ---------------------------------------------------------------- shapes. Nose is +z, ground is 0.
  const SHAPE = {
    /** high wing, two seats, one engine, no worries */
    prop: (c) => [loft([[-4.1, 1.35, 1.6, 0.02], [-4, 1.3, 1.66, 0.12], [-2.2, 1.02, 1.95, 0.44], [-0.8, 0.82, 2.3, 0.62], [1.2, 0.78, 2.32, 0.66], [1.9, 0.8, 1.84, 0.62], [3.4, 0.86, 1.66, 0.48], [3.66, 0.98, 1.54, 0.3], [3.68, 1.1, 1.4, 0.02]], WHITE), loft([[-1, 1.68, 2.18, 0.57], [1.1, 1.66, 2.24, 0.68], [1.82, 1.66, 1.9, 0.64]], GLASS, { ol: 0.3 }), loft([[-3.9, 1.3, 1.44, 0.17], [-2.2, 1.24, 1.42, 0.46], [-0.8, 1.16, 1.36, 0.645], [1.9, 1.14, 1.34, 0.645], [3.5, 1.14, 1.32, 0.48]], c, { ol: 0 }), box(0, 2.38, 0.45, 11.6, 0.17, 1.6, c), slab(0, 2.39, -0.28, 11.2, 0.1, 0.24, WHITE, { ol: 0 }), ...pair((s) => [stick([s * 0.6, 0.95, 0.4], [s * 3, 2.32, 0.5], 0.05, STEEL), wheel(s * 1.15, 0.7, 0.34), stick([s * 0.5, 0.95, 0.6], [s * 1.12, 0.4, 0.7], 0.06, STEEL), box(s * 1.25, 1.56, -3.6, 2.3, 0.1, 0.85, c), ball(s * 5.8, 2.38, 0.6, 0.09, 0.09, 0.12, s > 0 ? 0xff4030 : 0x50e080, { glow: 2.4, ol: 0 })]), box(0, 2.15, -3.72, 0.12, 1.5, 0.95, c, { r: [-0.25, 0, 0] }), wheel(0, -3.7, 0.17)],
    /** two wings, because one was not showing off enough */
    stunt: (c) => [loft([[-3.3, 1.1, 1.35, 0.02], [-3.2, 1.05, 1.4, 0.1], [-1.4, 0.78, 1.62, 0.42], [0.2, 0.62, 1.72, 0.52], [1.6, 0.62, 1.66, 0.55], [2.7, 0.66, 1.6, 0.56], [2.95, 0.8, 1.46, 0.42], [3, 1, 1.2, 0.02]], c), loft([[2.0, 0.6, 1.7, 0.6], [2.55, 0.6, 1.7, 0.62]], WHITE, { ol: 0.4 }), ball(0, 1.74, -0.35, 0.34, 0.36, 0.62, GLASS, { ol: 0.4 }), box(0, 0.86, 0.7, 7.4, 0.13, 1.25, c), box(0, 2.42, 1.0, 7.8, 0.13, 1.25, c), ...pair((s) => [slab(s * 2.2, 2.5, 1, 0.7, 0.02, 1.2, WHITE, { ol: 0 }), slab(s * 3.2, 2.5, 1, 0.5, 0.02, 1.2, WHITE, { ol: 0 }), stick([s * 2.9, 0.9, 0.5], [s * 2.9, 2.4, 0.8], 0.05, WHITE), stick([s * 2.9, 0.9, 1.1], [s * 2.9, 2.4, 1.4], 0.05, WHITE), stick([s * 0.35, 1.6, 1], [s * 0.6, 2.4, 1], 0.04, STEEL), wheel(s * 0.9, 1.1, 0.32), stick([s * 0.4, 0.75, 1], [s * 0.86, 0.36, 1.1], 0.06, c), box(s * 0.95, 1.28, -2.9, 1.7, 0.08, 0.75, WHITE)]), box(0, 1.8, -2.95, 0.1, 1.15, 0.85, WHITE, { r: [-0.25, 0, 0] }), slab(0, 1.95, -3.05, 0.13, 0.3, 0.6, c, { ol: 0 }), wheel(0, -2.9, 0.15)],
    /** a shed that flies. Smells of oranges. */
    cargo: (c) => [loft([[-8.2, 3.3, 3.9, 0.02], [-8, 3.1, 4.1, 0.3], [-4.4, 1.5, 4.3, 1.3], [-1.6, 0.8, 4.35, 1.6], [3.6, 0.8, 4.35, 1.6], [5.6, 0.95, 4.1, 1.45], [6.9, 1.3, 3.1, 1], [7.3, 1.7, 2.6, 0.4], [7.34, 2, 2.3, 0.02]], c), loft([[-7, 2.7, 3, 0.62], [-1.6, 2.2, 2.6, 1.62], [3.6, 2.2, 2.6, 1.62], [5.5, 2.2, 2.6, 1.47]], 0xf0792b, { ol: 0 }), loft([[5.3, 3.3, 4.02, 1.42], [6.1, 3.2, 3.76, 1.24], [6.5, 3.1, 3.42, 1.12]], GLASS, { ol: 0.3 }), box(0, 4.5, 0.9, 21, 0.34, 2.9, c), ...pair((s) => [part(G3.cyl(0.62, 0.5, 3.4, 14), 0x8d9299, { p: [s * 4.6, 4.1, 1.9], r: [HALF, 0, 0] }), wheel(s * 1.75, -0.3, 0.62), wheel(s * 1.75, 1.2, 0.62), box(s * 1.72, 1.1, 0.45, 0.8, 0.9, 3.1, c), box(s * 2.9, 6.3, -7.3, 5.4, 0.2, 1.7, c), ball(s * 10.5, 4.5, 1, 0.13, 0.13, 0.2, s > 0 ? 0xff4030 : 0x50e080, { glow: 2.4, ol: 0 })]), box(0, 5.2, -7, 0.24, 3.2, 2.2, c, { r: [-0.35, 0, 0] }), wheel(0, 5.2, 0.45), slab(0, 2.4, 5.2, 0.1, 0.1, 0.1, K, { ol: 0 })],
    /** the usual helicopter, in four moods */
    heli: (c, S) => {
      const mil = S.mood === 'mil', L = mil ? 1.35 : 1, trim = S.trim || WHITE; return [ball(0, 1.62, 0.5, 0.98, 1.08, 1.85 * L, c), ball(0, 1.74, 1.42 * L, 0.88, 0.84, 1.15, GLASS, { ol: 0.4 }), loft([[-6 * L, 2.05, 2.3, 0.1], [-3 * L, 1.75, 2.35, 0.24], [-1, 1.2, 2.55, 0.66]], c), box(0, 2.72, 0.1, 0.9, 0.5, 1.9, trim), part(G3.cyl(0.1, 0.13, 0.7, 8), K, { p: [0, 3.05, 0.2], ol: 0.4 }), box(0, 2.9, -5.9 * L, 0.1, 1.6, 0.75, trim, { r: [-0.4, 0, 0] }), box(0, 2.2, -5.2 * L, 2.1, 0.09, 0.55, c), ...pair((s) => [stick([s * 1.05, 0.08, -1.3], [s * 1.05, 0.08, 1.9], 0.07, K), stick([s * 1.05, 0.08, 1.9], [s * 1.05, 0.3, 2.3], 0.07, K), stick([s * 1.05, 0.1, -0.6], [s * 0.6, 0.85, -0.5], 0.06, K), stick([s * 1.05, 0.1, 1.2], [s * 0.6, 0.85, 1.1], 0.06, K), box(s * 0.93, 1.5, 0.35, 0.06, 1.1, 1.05, trim, { ol: 0.4 }), slab(s * 0.965, 1.82, 0.35, 0.03, 0.5, 0.8, GLASS, { ol: 0 }), ...(mil ? [box(s * 1.35, 1.35, 0.2, 1.2, 0.12, 0.7, c), part(G3.cyl(0.24, 0.24, 1.7, 12), K, { p: [s * 1.7, 1.12, 0.35], r: [HALF, 0, 0] }), stick([s * 0.42, 0.62, 1.9], [s * 0.42, 0.62, 3], 0.05, K)] : [])]), ...(S.mood === 'news' ? [ball(0, 0.62, 1.9, 0.26, 0.26, 0.26, K), ball(0, 0.62, 2.12, 0.12, 0.12, 0.1, 0x7fb4ff, { ol: 0 }), slab(0, 2.04, -2.2, 0.62, 0.2, 2.2, 0xf3b429, { ol: 0 })] : []), ...(S.mood === 'cop' ? [part(G3.cyl(0.2, 0.26, 0.3, 12), STEEL, { p: [0, 0.5, 1.5] }), ball(-0.3, 2.98, -0.6, 0.11, 0.09, 0.11, 0xff3b2f, { glow: 2, ol: 0 }), ball(0.3, 2.98, -0.6, 0.11, 0.09, 0.11, 0x3b7fff, { glow: 2, ol: 0 })] : []), ball(0, 2.36, -5.95 * L, 0.09, 0.09, 0.09, 0xff4030, { glow: 2.4, ol: 0 })];
    },
  };
  ST.BODY.air = (S, c) => SHAPE[S.shape](c, S);

  // ---------------------------------------------------------------- blades
  const geo = {}, BLADES = { prop: (r) => [slab(0, 0, 0, 0.17, r * 2, 0.05, K), slab(0, 0, 0, r * 2, 0.17, 0.05, K), ball(0, 0, 0.06, 0.2, 0.2, 0.24, 0xd3323a)], rotor: (r) => [slab(0, 0, 0, r * 2, 0.05, 0.27, K), slab(0, 0, 0, 0.27, 0.05, r * 2, K), part(G3.cyl(0.16, 0.16, 0.2, 10), STEEL, {})], tail: (r) => [slab(0, 0, 0, 0.04, r * 2, 0.13, K), slab(0, 0, 0, 0.04, 0.13, r * 2, K)] };
  let blur = null; const disc = (kind, r) => { blur = blur || new T.MeshBasicMaterial({ color: 0xdfe6ea, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }); const m = new T.Mesh(new T.CircleGeometry(r, 26), blur); if (kind === 'rotor') m.rotation.x = HALF; else if (kind === 'tail') m.rotation.y = HALF; return m; };
  /** hang the spinning parts on a fresh aircraft */
  ST.airframe = (v) => { v.blades = v.spec.blades.map(([kind, x, y, z, r]) => { const k = kind + r, g = geo[k] || (geo[k] = ST.merge(BLADES[kind](r))), h = new T.Group(), b = new T.Group(), d = disc(kind, r); b.add(new T.Mesh(g, ST.mat.car), new T.Mesh(g, ST.mat.inkThin)); d.visible = false; h.add(b, d); h.position.set(x, y, z); v.chassis.add(h); return { kind, b, d }; }); v.rpm = 0; v.aloft = false; v.lift = 0; };

  // ---------------------------------------------------------------- the air
  /** what is really up there. Some walls are only pretending to be sixty metres tall. */
  const high = (o) => (o.top < 98 || o.top > 99.5 ? o.top : o.r !== undefined ? 8 : 13), IN = ST.World.inside;
  /** like Object.assign, but getters stay getters */
  ST.mix = (to, from) => Object.defineProperties(to, Object.getOwnPropertyDescriptors(from));
  ST.mix(ST.Vehicle.prototype, {
    /** the ground, or a roof, or a deck: whatever would stop you */
    under(x, z) { const W = this.w, y = this.pos.y; let h = W.ground(x, z, y); for (const o of W.near(x, z)) { if (o.off || o.r !== undefined) continue; const t = high(o); if (t > h && t <= y + 0.9 && IN(o, x, z, 0)) h = t; } return h; },
    get height() { return this.pos.y - (this.floor || 0); },
    fly(dt, gas, turn) {
      const S = this.spec, A = S.air, p = this.pos, s = Math.sin(this.yaw), c = Math.cos(this.yaw), dead = this.hp <= 0 || this.dead, lift = dead ? 0 : this.lift || 0; let f = this.vel.x * s + this.vel.z * c, side = this.vel.x * c - this.vel.z * s; this.braking = false; this.road = true; this.slip = 0; this.floor = this.under(p.x, p.z);
      this.rpm = clamp(this.rpm + (dead ? -0.35 : this.on ? 0.75 : -0.4) * dt, 0, 1); const go = this.rpm > 0.55; this.steer = damp(this.steer, turn, 5, dt); this.stall = false;
      if (A.heli) {
        const want = go && (this.aloft || lift > 0) ? gas * (gas > 0 ? this.top : this.top * 0.45) * (this.boost || 1) : 0; f = this.aloft ? damp(f, want, gas ? A.push : 0.7, dt) : damp(f, 0, 5, dt); side = damp(side, 0, this.aloft ? 1.1 : 8, dt); if (this.aloft) { this.av = damp(this.av, -this.steer * A.turn, 5, dt); this.yaw = wrap(this.yaw + this.av * dt); }
        if (!this.aloft && lift > 0 && go) { this.aloft = true; this.vy = 1; } if (this.aloft) { const top = lift > 0 && p.y > A.roof ? 0 : lift; this.vy = damp(this.vy, dead ? -13 : top > 0 ? top * A.climb : top * A.climb * (this.height < 5 ? 0.42 : 1), dead ? 0.8 : 2.4, dt); }
        this.pitch = damp(this.pitch, this.aloft ? clamp(f / this.top, -0.5, 1) * 0.3 : 0, 3, dt); this.roll = damp(this.roll, this.aloft ? this.steer * (0.12 + 0.3 * clamp(f / this.top, 0, 1)) : 0, 3, dt); if (dead && this.aloft) this.yaw = wrap(this.yaw + dt * 4);
      } else {
        const st = A.stall, air = this.aloft; let want = air ? (gas > 0 ? this.top : gas < 0 ? st * 0.94 : Math.max(st * 1.35, this.top * 0.68)) : gas > 0 ? this.top * 0.8 : 0; if (dead || !go) want = air ? st * 1.05 : 0; const push = air ? A.push * (f < want ? 1 : gas < 0 ? 0.9 : 0.45) : gas > 0 ? A.push : gas < 0 || dead ? 13 : f > 3 ? 1.6 : 3; if (f < want) f = Math.min(want, f + push * dt); else f = Math.max(want, f - push * dt); if (!air && gas < 0 && f < 0.3) f = damp(f, -3, 2, dt); this.braking = !air && gas < 0 && f > 1;
        if (air) { this.av = damp(this.av, -this.steer * A.turn * clamp(st / Math.max(st, f) + 0.35, 0.4, 1), 3.4, dt); f -= this.vy * 0.05 * dt * 9.8; } else this.av = damp(this.av, -this.steer * clamp(Math.abs(f) / 7, 0, 1) * (f > st * 0.8 ? 0.35 : 1.05) * Math.sign(f || 1), 7, dt); this.yaw = wrap(this.yaw + this.av * dt); side = damp(side, 0, 7, dt);
        const k = clamp((f - st) / (st * 0.45), 0, 1); if (!air && lift > 0 && f > st) { this.aloft = true; this.vy = 1.4; } if (this.aloft) { this.stall = f < st * 1.02 && !dead; const up = lift > 0 ? (p.y > A.roof ? 0 : lift * A.climb * k) : lift < 0 ? lift * A.climb * (this.height < 7 ? 0.36 : 1.25) : 0; this.vy = damp(this.vy, dead ? -11 : up - Math.max(0, st - f) * 1.1, dead ? 0.6 : 1.9, dt); }
        this.pitch = damp(this.pitch, this.aloft ? -Math.atan2(this.vy, Math.max(12, f)) * 0.95 : 0, 4, dt); this.roll = damp(this.roll, this.aloft ? this.steer * 0.82 : 0, 2.8, dt);
      }
      if (this.trick) f = this.tumble_(dt, f); const s2 = Math.sin(this.yaw), c2 = Math.cos(this.yaw), h = this.trick && this.trick.kind === 'loop' ? Math.cos(this.trick.a) : 1; this.vel.x = f * h * s2 + side * c2; this.vel.z = f * h * c2 - side * s2; this.soar(dt);
    },
    /** a roll or a loop, already in progress */
    tumble_(dt, f) { const t = this.trick; t.t += dt; const k = clamp(t.t / t.T, 0, 1); t.a = k * PI * 2; f = Math.max(f, this.spec.air.stall * 1.5); if (t.kind === 'loop') this.vy = f * Math.sin(t.a) * 0.96; else this.vy = Math.max(this.vy, 0.4); if (k >= 1) { this.trick = null; this.vy = 0; this.onTrick && this.onTrick(t.kind); } return f; },
    soar(dt) {
      const p = this.pos, W = this.w, H = this.spec.size[2]; p.x += this.vel.x * dt; p.z += this.vel.z * dt; const s = Math.sin(this.yaw), c = Math.cos(this.yaw); let hit = 0; if (this.aloft) p.y += this.vy * dt;
      for (const o of this.circles) for (const q of W.near(p.x + s * o, p.z + c * o)) { if (q.off || (this.aloft && q.thin && q.r !== undefined && q.r < 0.3 && this.height > 7)) continue; const x = p.x + s * o, z = p.z + c * o, top = high(q); if (p.y + 0.12 > top - 0.3 || p.y + H * 0.8 < q.base) continue; const dx = x - q.x, dz = z - q.z, r = this.hw * 0.95; let nx = 0, nz = 0, deep = 0;
        if (q.r !== undefined) { const d = Math.hypot(dx, dz) || 0.01; deep = q.r + r - d; nx = dx / d; nz = dz / d; } else { const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c, pu = q.hw + r - Math.abs(u), pv = q.hd + r - Math.abs(v); if (pu <= 0 || pv <= 0) continue; if (pu < pv) { deep = pu; nx = Math.sign(u || 1) * q.c; nz = -Math.sign(u || 1) * q.s; } else { deep = pv; nx = Math.sign(v || 1) * q.s; nz = Math.sign(v || 1) * q.c; } } if (deep <= 0) continue;
        if (top - p.y < 1.1 && this.aloft) { p.y = top + 0.02; continue; } p.x += nx * deep; p.z += nz * deep; const vn = this.vel.x * nx + this.vel.z * nz; if (vn < 0) { this.vel.x -= vn * nx * 1.4; this.vel.z -= vn * nz * 1.4; hit = Math.max(hit, -vn); if (this.aloft && -vn > 8) { const to = Math.atan2(this.vel.x, this.vel.z); this.yaw = ST.lerp(this.yaw, this.yaw + wrap(to - this.yaw), 0.5); this.trick = null; } } }
      if (hit > 2.5) this.bump(hit, 'wall'); const g = (this.floor = this.under(p.x, p.z)), wet = g < -1.4; if (!this.aloft) { if (p.y > g + 0.6) { this.aloft = true; this.vy = 0; } else p.y = damp(p.y, g, 14, dt); }
      if (this.aloft && p.y <= (wet ? -0.7 : g) && this.vy <= 0.5) { const v = -this.vy; p.y = wet ? -0.7 : g; this.trick = null; if (wet) { this.sunk = true; this.vel.multiplyScalar(0.3); this.aloft = false; this.vy = 0; } else { const tail = this.spec.air.heli ? 1 : 0.9; this.aloft = false; this.vy = 0; if (this.hp <= 0) this.boom = true; else if (v > 6.5) this.bump(4 + (v - 6.5) * 4.6 * tail, 'ground'); else this.onTouch && this.onTouch(v); } }
      if (this.sunk) { p.y = Math.max(-2.6, p.y - dt); this.vel.multiplyScalar(Math.exp(-2.5 * dt)); } this.turnBlades(dt); this.sync(); this.shadow_();
    },
    turnBlades(dt) { const w = this.rpm * 34, blurry = this.rpm > 0.62; for (const q of this.blades) { q.d.visible = blurry; q.b.visible = !blurry || q.kind !== 'prop'; if (q.kind === 'rotor') q.b.rotation.y += w * dt; else if (q.kind === 'tail') q.b.rotation.x += w * 1.4 * dt; else q.b.rotation.z += w * 1.3 * dt; } },
    /** the shadow stays on the ground, where it is safe */
    shadow_() { const h = clamp(this.height, 0, 200), m = this.shade; if (!m) return; m.position.y = -Math.min(this.pos.y - Math.max(-0.6, this.floor), 200) + 0.06; m.visible = h < 120; const k = 1 + h * 0.004, S = this.spec, w = S.span || S.size[1]; m.scale.set(lerp(S.size[1], w, 0.5) * k, 1, S.size[0] * 0.8 * k); },
  });
  const V = ST.Vehicle.prototype, wrapV = (k, f) => { const old = V[k]; V[k] = function (...a) { return f.call(this, old, ...a); }; };
  wrapV('drive', function (old, dt, gas, turn, hand, o) { if (this.spec.air) { this.fly(dt, gas, turn); return; } old.call(this, dt, gas, turn, hand, o); });
  wrapV('move', function (old, dt) { if (this.spec.air) { this.soar(dt); return; } old.call(this, dt); });
  wrapV('sync', function (old) { old.call(this); const t = this.trick; if (t) { const C = this.chassis; if (t.kind === 'loop') C.rotation.x = -t.a; else C.rotation.z += t.a * t.way; C.position.y = t.kind === 'roll' ? 0.6 : 0; } });

  // ---------------------------------------------------------------- everything that is not the aircraft itself
  class Air {
    constructor(G) { this.G = G; this.R = G.data.air; this.parked = {}; this.t = 0; this.ping = 0; this.loose = []; const old = ST.Police.prototype.look; if (!old.air) { const f = function () { const A = this.G.air, v = this.G.player.car; if (A && A.up && v) { const H = this.heli; if (H && H.t > 5 && hop(H.p, v.pos) < 90) return true; return v.height < 26 && this.units.some((u) => u.crew && hop(u.v.pos, v.pos) < 55); } return old.call(this); }; f.air = 1; ST.Police.prototype.look = f; } }
    get S() { return this.G.save; }
    get v() { const v = this.G.player.car; return v && v.spec.air ? v : null; }
    /** off the ground, by more than a hop */
    get up() { const v = this.v; return !!(v && v.aloft && v.height > 2.5); }
    get school() { return this.S.mission >= this.R.needs; }
    get wings() { return !!this.S.flags.wings; }
    get spots() { if (this.list) return this.list; const m = this.G.map, L = []; this.R.spots.forEach((b, i) => { const p = m.places[b.place]; if (!p) return; let q; if (b.apron !== undefined) q = p.apron[b.apron]; else if (b.pad) q = p.pad; else { const y = p.yaw || 0, s = Math.sin(y), c = Math.cos(y), [u, v, r] = b.at; q = { x: p.x + u * c + v * s, z: p.z - u * s + v * c, yaw: y + (r || 0) }; } L.push({ i, ...b, x: q.x, z: q.z, yaw: q.yaw, y: q.y }); }); return (this.list = L); }
    open(b) { const S = this.S; return S.mission >= (b.needs || this.R.needs) && (!b.flag || S.flags[b.flag]) && (!b.own || (S.hangar || []).includes(b.type)) && !(this.G.missions.now && this.G.missions.now.def.noplanes); }
    clear() { for (const k in this.parked) { const v = this.parked[k]; if (v && !v.gone && v !== this.G.player.car) this.G.fleet.remove(v); } this.parked = {}; this.loose = []; this.ping = 0; this.land_(); this.wide(false); }
    /** a code: wings, a parachute and something to fly */
    gift() { const S = this.S; S.flags.wings = 1; S.flags.school = 6; S.items.chute = 1; S.hangar = [...new Set([...(S.hangar || []), 'prop', 'stunt', 'heli'])]; }
    owned(id) { return (this.S.hangar || []).includes(id); }

    update(dt) {
      const G = this.G, P = G.player, v = this.v; for (const q of this.loose.slice()) this.adrift(q, dt); if (v) this.flight(v, dt); else if (this.far) this.wide(false); if (this.chute) return; if (!v && P.air && P.vy < -8 && !G.indoors && !P.ridden && this.S.items.chute && P.pos.y - G.world.ground(P.pos.x, P.pos.z, P.pos.y) > 16) { this.dive(P.vel.clone()); return; }
      this.t -= dt; if (this.t > 0) return; this.t = 0.7; const F = G.focus; if (!this.was || hop(this.was, F) > 90) this.warm = false; this.was = { x: F.x, z: F.z }; for (const o of G.fleet.list) if (o.spec.air && o !== v && !o.auto && !this.loose.includes(o)) { o.on = false; if (o.rpm > 0) { o.fly(0.05, 0, 0); } }
      for (const b of this.spots) { const q = this.parked[b.i], d = hop(b, F); if (q) { if (q.gone || !G.fleet.list.includes(q)) { delete this.parked[b.i]; continue; } if (q.took) { if (hop(q.pos, b) > 60) delete this.parked[b.i]; continue; } if (d > 330 || !this.open(b)) { G.fleet.remove(q); delete this.parked[b.i]; } continue; } if (d > 260 || G.indoors || !this.open(b) || (d < 60 && this.warm && G.sees(b.x, 1, b.z))) continue; if (G.fleet.list.some((o) => hop(o.pos, b) < 7)) continue; const n = G.fleet.spawn(b.type, { x: b.x, z: b.z, yaw: b.yaw, y: b.y, color: b.color ? parseInt(b.color.slice(1), 16) : undefined }); n.keep = true; n.stand = b; n.roads = G.roads; n.hold = true; n.floor = n.pos.y; this.parked[b.i] = n; } this.warm = true;
    }
    /** engine, height, radar, smoke, and the end of the world */
    flight(v, dt) {
      const G = this.G, S = this.S, h = v.height, R = this.R; if (!v.onTouch) { v.onTouch = (q) => this.touched(v, q); v.onTrick = (k) => this.tricked(v, k); }
      const far = h > 24 || (this.far && h > 14); if (far !== !!this.far || (far && G.world.q !== this.wq)) this.wide(far); if (v.aloft && !G.sound.limit('blades', v.spec.air.heli ? 170 : 1e9)) G.sound.play('rotor', { v: 0.32 }); if (v.aloft) { G.stats.flown = (G.stats.flown || 0) + dt; this.edge(v, dt); }
      if (v.stall && !G.sound.limit('stall', 1500)) { G.sound.play('beep'); G.ui.toast('STALL. More speed or less sky.', 1.6); } if (v.boom) { v.boom = false; this.crash(v); return; } if (v.hp <= 0 && v.aloft && !G.sound.limit('dead', 5000)) G.ui.toast(S.items.chute ? R.say.dead : R.say.dead2, 4); this.radar(v, dt);
      const H = G.police.heli; if (H && G.police.stars > 3 && v.aloft && !H.go && hop(H.p, v.pos) < 70 && !G.sound.limit('helishot', 900)) { G.sound.play('ping'); G.fx.burst(v.pos.x, v.pos.y + 1.2, v.pos.z, 4, { size: 0.08, color: 0xffd24a, speed: 4 }); if (!G.missions.now || Math.random() < 0.6) v.hp = Math.max(0, v.hp - 2.4 * G.hard.hurt); }
      if (v.sunk && G.missions.now && G.missions.cars[v.mission] === v) G.missions.wreck(R.say.wet);
    }
    touched(v, q) { const G = this.G; G.sound.play(q > 4 ? 'thud' : 'land'); if (q > 3.5) G.shake = Math.max(G.shake, 0.3); this.last = { t: G.time, q }; G.event('touch', q || 0.1); if (!v.spec.air.heli) G.fx.burst(v.pos.x, v.pos.y + 0.1, v.pos.z, 8, { size: 0.16, speed: 1.6, up: 1, color: 0xd9dde0 }); }
    tricked(v, k) { const G = this.G; G.stats.tricks = (G.stats.tricks || 0) + 1; G.event('trick', k); G.sound.play('goal'); G.ui.toast(pick(this.R.say[k]), 2.5); }
    /** H, or the button beside Down */
    trick(v) { const G = this.G; if (!v.spec.air.tricks) { G.sound.horn(v); return; } if (v.trick || !v.aloft) return; const I = G.I; if (v.speed < v.spec.air.stall * 1.25) { G.ui.toast('Too slow for that. Physics called.', 2); return; } const loop = I.lift > 0.3; v.trick = { kind: loop ? 'loop' : 'roll', t: 0, T: loop ? 3.1 : 1.15, a: 0, way: I.steer < -0.2 ? -1 : 1 }; G.sound.play('whoosh'); }
    /** the map ends. The aircraft turns around before you do. */
    edge(v, dt) {
      const G = this.G, b = G.map.bounds, p = v.pos, m = 90; let to = null, name = ''; for (const l of G.map.limits) if (this.S.mission < l.needs && p.x > l.x0 && p.x < l.x1 && p.z > l.z0 && p.z < l.z1) { to = Math.atan2(0, -1); name = `${l.opens} opens with Mission ${l.needs}. Not yet.`; }
      if (p.x < b.x0 + m) to = HALF; else if (p.x > b.x1 - m) to = -HALF; else if (p.z < b.z0 + m) to = 0; else if (p.z > b.z1 - m) to = PI; if (to === null) return; { const y0 = v.yaw, f = v.speed; v.yaw = ST.dampAngle(y0, to, 1.6, dt); v.vel.x = Math.sin(v.yaw) * f; v.vel.z = Math.cos(v.yaw) * f; } p.x = clamp(p.x, b.x0 + 30, b.x1 - 30); p.z = clamp(p.z, b.z0 + 30, b.z1 - 30); if (!G.sound.limit('edge', 7000)) G.ui.toast(name || pick(this.R.say.edge), 4);
    }
    /** over there, somebody is watching a green screen */
    radar(v, dt) {
      const G = this.G, B = G.border, S = this.S, R = this.R.radar, over = v.aloft && B.abroad(v.pos.x, v.pos.z); if (!over || S.flags.pr || B.off || G.missions.now) { if (this.ping) { this.ping = 0; G.missions.meter(); } if (over && S.flags.pr && !this.hello) { this.hello = 1; G.ui.toast(R.legal, 5); } if (!over) this.hello = 0; return; }
      if (!this.hello) { this.hello = 1; G.ui.toast(R.warn, 6); } const hi = v.height > R.low; this.ping = clamp(this.ping + (hi ? dt : -dt * 1.5), 0, R.sec); if (this.ping > 0) G.missions.meter('Radar', hi ? `Get under ${R.low} m` : 'Losing you', this.ping / R.sec, hi); else G.missions.meter(); if (hi && !G.sound.limit('ping1', 900)) G.sound.play('beep', { v: 0.5 });
      if (this.ping >= R.sec) { this.ping = R.sec * 0.5; if (G.police.stars < 3) { G.ui.banner('RADAR', R.seen[0], R.seen[1], '', 4); G.sound.play('alarm'); } G.police.atLeast(3); }
    }
    /** you can see further from up here */
    wide(on) { const w = this.G.world; if (on) { const Q = this.G.q; this.wq = { ...Q, fogNear: Q.fogNear * 2, fogFar: Q.fogFar * 1.35 + 150 }; w.q = this.wq; } else if (this.far) w.q = this.G.q; this.far = on; if (!on) this.wq = null; w.setFog(); }

    // ---------------------------------------------------------------- getting in
    door(p) { const G = this.G, P = G.player; if (P.car || G.missions.wants('foot')) return null; const v = G.fleet.nearest(p.x, p.z, p.y, 2.2, (q) => q.spec.air && !q.sunk && !q.aloft && !q.vendor && q.hp > 0); return v ? { label: this.label(v), car: v, run: () => this.take(v) } : null; }
    price(v) { const b = v.stand; return b && !v.took && !b.own && b.rent && !this.owned(v.id) && !this.G.missions.now ? b.rent : 0; }
    label(v) { const n = this.price(v), b = v.stand; return n ? `Rent the ${v.spec.short}: ${ST.money(n)}` : b && b.steal && !v.took ? `Take the ${v.spec.short}` : `Get in the ${v.spec.short}`; }
    take(v) {
      const G = this.G, S = this.S, R = this.R, n = this.price(v), b = v.stand, no = (t) => { G.sound.play('no'); G.ui.toast(t, 5); }; if (!this.wings && !v.mission && !(G.missions.now && G.missions.now.def.anywings)) return no(R.say.nowings); if (S.cash < n) return no(R.say.poor.replace('%s', ST.money(n)));
      if (n) { G.pay(-n); G.sound.play('till'); G.ui.toast(pick(R.say.rent), 5); } if (b && b.steal && !v.took) { G.ui.toast(R.say.steal[v.spec.mood] || R.say.steal.any, 5); G.police.last = { x: v.pos.x, z: v.pos.z }; G.police.atLeast(b.steal); } v.took = true; G.strays.add(v); v.keep = !!v.mission; if (!S.flags.flew) { S.flags.flew = 1; setTimeout(() => G.player.car === v && G.tip(v.spec.air.heli ? 'heli' : 'plane', 12), 900); } G.player.enter(v);
    }

    // ---------------------------------------------------------------- getting out, higher up
    /** leaving an aircraft that is not on the ground */
    bail(v) {
      const G = this.G, P = G.player, h = v.height; if (!this.S.items.chute) { G.sound.play('no'); G.ui.toast(this.R.say.nochute.replace('%h', Math.round(h)), 4); return; } if (h < 22) { G.sound.play('no'); G.ui.toast('Too low to jump, too high to step.', 3); return; }
      v.lift = 0; const vel = v.vel.clone(), at = v.at(v.hw + 1.6, -0.5, new V3()); P.leave(true); G.onLeave(v); P.pos.copy(at).setY(v.pos.y + 0.5); v.on = true; v.hold = true; v.keep = true; this.loose.push(v); v.loose = 0; this.dive(vel);
    }
    /** an aircraft with no opinions about where it is going */
    adrift(v, dt) { const G = this.G; if (v.gone || !G.fleet.list.includes(v) || G.player.car === v) { this.loose.splice(this.loose.indexOf(v), 1); return; } v.loose += dt; v.on = v.loose < 2; v.hp = Math.min(v.hp, v.loose > 2 ? 0 : v.hp); v.lift = 0; v.fly(dt, 0, 0.1); if (Math.random() < dt * 9) G.fx.puff(v.pos.x, v.pos.y + 1.5, v.pos.z, 0, 1, 0, 0.5, 1.4, 0x55565c, 2.2, -0.4); if (v.boom || v.sunk || v.loose > 60 || !v.aloft) { this.loose.splice(this.loose.indexOf(v), 1); if (v.sunk) G.fx.burst(v.pos.x, -0.6, v.pos.z, 26, { speed: 6, size: 0.4, up: 7, color: 0xcfe6f2 }); else if (hop(v.pos, G.player.pos) < 300) G.fight.explode(v.pos.x, v.pos.y + 0.8, v.pos.z, 7, 90, v, true); if (v.mission && G.missions.cars[v.mission] === v) v.hp = 0; else G.fleet.remove(v); } }
    crash(v) { const G = this.G, P = G.player, m = G.missions.now && G.missions.cars[v.mission] === v; G.fight.explode(v.pos.x, v.pos.y + 0.8, v.pos.z, 6, 50, v); if (P.car === v) { P.leave(true); G.onLeave(v); } if (m) return; G.fx.burst(v.pos.x, v.pos.y + 1, v.pos.z, 20, { size: 0.4, speed: 5, up: 6, color: 0x55565c, life: 2 }); G.fleet.remove(v); P.fall(4, 2, 2); P.hurt(62); if (P.health > 0) G.ui.toast(pick(this.R.say.crash), 5); }

    // ---------------------------------------------------------------- falling, with style
    canopy() { const k = new ST.Kit(), C = [0xd3323a, 0xf7f2e4]; for (let i = 0; i < 8; i++) { const a0 = -1.15 + (i * 2.3) / 8, a1 = a0 + 2.3 / 8; k.put(ST.surface((u, w) => { const a = lerp(a0, a1, u); return [Math.sin(a) * 4.4, Math.cos(a) * 3.1 + 2.6 + Math.sin(w * PI) * 0.25, lerp(-1.2, 1.2, w)]; }, 3, 4, true), C[i % 2], { ol: 0.5 }); } for (const s of [-1, 1]) for (const [a, z] of [[1.1, 1.1], [0.55, 1.1], [1.1, -1.1], [0.55, -1.1]]) k.bar([s * 0.22, 1.5, 0], [s * Math.sin(a) * 4.35, Math.cos(a) * 3.05 + 2.6, z], 0.012, 0xf7f2e4, { ol: 0 }); return k.build(); }
    /** vel: how you left. Works from planes, helicopters and towers. */
    dive(vel) {
      const G = this.G, P = G.player, A = P.char.pose, D = (this.chute = { v: vel ? vel.clone().multiplyScalar(0.7) : new V3(), vy: 0, open: 0, g: null, t: 0, y0: P.pos.y }); P.swim = false; P.air = true; P.vel.set(0, 0, 0); G.sound.play('whoosh'); if (!this.S.flags.dived) { this.S.flags.dived = 1; G.tip('dive', 9); }
      P.ridden = (dt) => {
        const I = G.I, W = G.world, p = P.pos, cy = G.rig.yaw, stop = G.locked; D.t += dt; const floor = Math.max(W.ground(p.x, p.z, p.y), -1.1), h = p.y - floor; if (!D.open && ((I.jump && D.t > 0.5) || (h < 34 && D.t > 0.6) || (h < 60 && D.v.y < -30 && h < 48))) this.pull(D); I.jump = false; const far = D.open ? 8.6 : 17, wx = stop ? 0 : Math.sin(cy) * I.y - Math.cos(cy) * I.x, wz = stop ? 0 : Math.cos(cy) * I.y + Math.sin(cy) * I.x; if (D.open) D.open = Math.min(1, D.open + dt * 1.6);
        if (D.open) { P.head = wrap(P.head - (stop ? 0 : I.x) * 1.3 * dt); D.v.x = damp(D.v.x, Math.sin(P.head) * (5 + 4.6 * I.y), 1.6, dt); D.v.z = damp(D.v.z, Math.cos(P.head) * (5 + 4.6 * I.y), 1.6, dt); D.vy = damp(D.vy, -(4.6 + Math.max(0, I.y) * 1.6), 2.6, dt); } else { D.v.x = damp(D.v.x, wx * far, 0.9, dt); D.v.z = damp(D.v.z, wz * far, 0.9, dt); D.vy = Math.max(-42, D.vy - 15 * dt); if (Math.hypot(wx, wz) > 0.2) P.head = Math.atan2(wx, wz); }
        p.x += D.v.x * dt; p.z += D.v.z * dt; const x = p.x, z = p.z; W.resolve(p, 0.5, p.y, 1.8); if (x !== p.x || z !== p.z) { D.v.multiplyScalar(0.4); if (D.open) { P.head = Math.atan2(p.x - x, p.z - z); } } G.fence(p); p.y += D.vy * dt; P.yaw = ST.dampAngle(P.yaw, P.head, 5, dt); P.vel.set(D.v.x, 0, D.v.z);
        Object.assign(A, { air: D.open ? 0 : 1, sit: 0, legYaw: 0, climb: 0, crouch: 0, crawl: 0, speed: 0, back: 1, tilt: 0, lean: D.open ? 0.05 : 0, arms: D.open ? 'up' : 'wide' }); P.root.position.copy(p); P.root.rotation.set(D.open ? 0.08 : 1.2, P.yaw, 0, 'YXZ'); if (D.g) { D.g.position.copy(p); D.g.rotation.set(0, P.yaw, -I.x * 0.16); const k = ST.smooth(0, 1, D.open); D.g.scale.set(0.25 + 0.75 * k, 0.4 + 0.6 * k, 0.25 + 0.75 * k); } if (!D.open && !G.sound.limit('wind', 700)) G.sound.play('whoosh', { v: 0.3 });
        G.missions.meter('Height', `${Math.max(0, Math.round(h))} m`, clamp(h / Math.max(40, D.y0), 0, 1), !D.open && h < 70); if (h > 0.05) return; const hard = -D.vy, wet = G.map.inLake(p.x, p.z) && floor < -0.9; this.land_(); p.y = wet ? -1.25 : floor; P.vel.set(D.v.x * 0.5, 0, D.v.z * 0.5); P.vy = 0; P.air = false; P.head = P.yaw; if (wet) return; G.fx.burst(p.x, p.y + 0.1, p.z, 14, { size: 0.14, speed: 2.4, up: 1.4 }); if (hard > 11) { P.fall(D.v.x, D.v.z, 1.6); P.hurt((hard - 9) * 3.4); G.sound.play('thud'); } else { P.char.squash = 1; G.sound.play('land'); G.stats.jumps = (G.stats.jumps || 0) + 1; G.event('landed'); this.ondown && this.ondown(p); }
      };
    }
    pull(D) { const G = this.G; D.open = 0.01; D.g = this.canopy(); G.scene.add(D.g); G.sound.play('thud'); G.sound.play('whoosh'); G.shake = 0.4; const P = G.player; P.head = P.yaw; G.event('chute'); }
    /** pack it away */
    land_() { const D = this.chute, P = this.G.player; if (!D) return; this.chute = null; P.ridden = null; P.root.rotation.set(0, P.yaw, 0, 'XYZ'); if (D.g) { D.g.removeFromParent(); D.g.traverse((m) => m.isMesh && m.geometry.dispose()); } P.char.pose.arms = 'swing'; this.G.missions.meter(); }
  }
  ST.Air = Air; void _a; void _b; void _c;
})();

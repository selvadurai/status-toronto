/* Landing, made easy. Three helps:
   1. A soft touch: hold Down as long as you like, the last metres go slowly, and Slow cannot stall you (Vehicle.soft, used in js/air.js).
   2. The Land button: the aircraft finds the nearest open runway and lands itself. Touch the controls and it is yours again.
   3. Rings that show the way down when you want to do it yourself, and one short piece of advice at a time.
   Words and numbers are in data/air.json under "landing". */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, pick, high } = ST, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), IN = ST.World.inside, A = ST.Air.prototype;
  let ringG = null; const ring = (G) => { ringG = ringG || new T.TorusGeometry(1, 0.045, 6, 36); const m = new T.Mesh(ringG, G.markMat); m.visible = false; G.scene.add(m); return m; };

  /** a landing place that did not work: look a bit farther out each time */
  const r0 = (a) => (a.out = (a.out || 0) + 14);

  ST.mix(A, {
    get L() { return this.R.landing; }, get help() { return this.G.opt.land !== false; },
    /** every runway: from one end to the other, how wide, how high the ground is */
    get strips() { if (this.strips_) return this.strips_; const M = this.G.map.places, W = this.G.world; return (this.strips_ = Object.keys(this.L.runways).filter((id) => M[id] && M[id].strip).map((id) => { const q = M[id].strip, x0 = Math.min(q.x, q.x1), x1 = Math.max(q.x, q.x1), z = q.z; return { id, x0, x1, z, w: this.L.runways[id].w, name: this.L.runways[id].name, y: W.ground((x0 + x1) / 2, z, 0) }; })); },
    /** may you land there without somebody in uniform having an opinion? */
    allowed(q) { const G = this.G, d = G.map.districtAt((q.x0 + q.x1) / 2, q.z), g = this.goal; if (g && g.x > q.x0 - 30 && g.x < q.x1 + 30 && Math.abs(g.z - q.z) < 40) return true; if (d && G.maps.closed(d)) return false; for (const l of G.map.limits) if (this.S.mission < l.needs && q.x0 > l.x0 && q.x0 < l.x1 && q.z > l.z0 && q.z < l.z1) return false; const v = this.v, B = G.border; if (q.id === 'northwood') return G.north.calm; return !B.abroad(q.x0, q.z) || !!this.S.flags.pr || !!B.off || !!(v && B.abroad(v.pos.x, v.pos.z)); },
    /** one way in: from which end, how far out it starts, and how steep it must be to miss the roofs */
    lane(q, way, v, near) {
      const S = v.spec, F = S.air, va = F.stall * 1.32, R = va / (F.turn * clamp(F.stall / va + 0.35, 0.4, 1)), side = (S.span || 8) / 2 + 3, D = 300 + R * 1.5, b = this.G.map.bounds, x = way > 0 ? q.x0 : q.x1, W = this.G.world, len = q.x1 - q.x0, tops = []; if (!near && (x - way * (D + 40) < b.x0 + 130 || x - way * (D + 40) > b.x1 - 130)) return null;
      for (let s = 12; s <= D + 30; s += 6) for (const e of [-side, 0, side]) { const px = x - way * s, pz = q.z + e; let t = W.ground(px, pz, 0); for (const o of W.near(px, pz)) if (!o.off && IN(o, px, pz, 2)) t = Math.max(t, high(o)); tops.push([s, t + 5 - q.y]); }
      /* something tall right before the runway: touch down farther along instead of diving over it */
      let slope = 9, aim = 14; for (let a = 14; a <= Math.max(14, len * 0.36); a += 20) { let k = 0.125; for (const [s, t] of tops) k = Math.max(k, t / (s + a)); if (k < slope - 0.02) { slope = k; aim = a; } if (slope < 0.17) break; }
      return { q, way, x, z: q.z, y: q.y, D, R, va, slope, aim, yaw: way > 0 ? HALF : -HALF, len };
    },
    /** where you are, seen from the start of the runway: s along it (negative is before it), e to the side, H how high you should be */
    seen_(l, p) { const s = (p.x - l.x) * l.way; return { s, e: p.z - l.z, H: l.y + l.slope * Math.max(0, l.aim - s) }; },
    /** the best way in from here */
    way_(v) { let best = null, cost = 1e9; const p = v.pos, g = this.goal; for (const q of this.strips) { if (!this.allowed(q)) continue; const mine = g && Math.abs(g.z - q.z) < 40 && g.x > q.x0 - 30 && g.x < q.x1 + 30; for (const way of [1, -1]) { const l = this.lane(q, way, v); if (!l || l.slope > 0.36) continue; const ix = l.x - way * l.D, d = Math.hypot(p.x - ix, p.z - l.z), back = Math.cos(v.yaw - Math.atan2(ix - p.x, l.z - p.z)), c = d + (l.slope - 0.125) * 2500 + (1 - back) * 60 + ((ix - p.x) * way < 0 ? 180 : 0) - (mine ? 1e5 : 0); if (c < cost) { cost = c; best = l; } } } return best; },

    // ---------------------------------------------------------------- the button
    /** G, the Land button, or down on the cross of a gamepad */
    land() {
      const G = this.G, v = this.v, L = this.L; if (!v || G.busy || (G.locked && !G.canDrive)) return; if (this.auto) { this.yours(true); return; } if (v.hp <= 0) return; if (!v.aloft) { G.sound.play('ui'); G.ui.toast(L.down, 3); return; }
      const a = { v, t: 0, free: {}, tries: 0, off: 0, look: 0 }; if (v.spec.air.heli) { const q = this.spot_(v); if (!q) { G.sound.play('no'); G.ui.toast(L.none, 4); return; } a.heli = q; a.name = q.name; } else { const l = this.way_(v); if (!l) { G.sound.play('no'); G.ui.toast(L.none, 4); return; } a.lane = l; a.name = l.q.name; a.st = 'go'; }
      v.trick = null; this.auto = a; a.far = this.left(a) || 1; G.sound.play('goal', { v: 0.6 }); const s = G.missions.now && G.missions.now.def.school ? pick(L.school) : a.heli && a.heli.here ? pick(L.here) : L.go.replace('%n', a.name); G.ui.toast(`${s} ${G.touch ? L.take.touch : L.take.key}`, 5);
    },
    /** metres to go */
    left(a) { const p = a.v.pos; if (a.heli) return hop(p, a.heli) + a.v.height; const l = a.lane; return a.st === 'go' ? Math.hypot(p.x - (l.x - l.way * l.D), p.z - l.z) + l.D : Math.max(0, -(p.x - l.x) * l.way); },
    /** hands back on the controls */
    yours(say) { const a = this.auto, G = this.G; if (!a) return; this.auto = null; a.v.sinkTo = null; if (this.shown) { this.shown = false; G.missions.meter(); } if (say) { G.sound.play('ui'); G.ui.toast(this.L.yours, 2.5); } },
    /** down, stopped, and nobody is clapping. Somebody is always clapping. */
    landed_() { const a = this.auto, G = this.G, L = this.L; this.yours(false); G.sound.play('goal'); G.stats.autoland = (G.stats.autoland || 0) + 1; if (!this.goal) G.ui.toast(pick(L.done).replace('%n', a.name || L.somewhere), 4); },

    /** what the autopilot does with the controls this moment: gas, turn. Up and down goes through v.sinkTo */
    pilot(dt, v, I) {
      const a = this.auto; if (!a) { v.sinkTo = null; return this.hand_(dt, v, I); } if (a.v !== v || v.hp <= 0 || v.sunk) { this.yours(false); return null; } a.t += dt;
      const f = a.free, now = { turn: Math.abs(I.steer) > 0.4, lift: I.lift !== 0, gas: I.gas > 0.5, brake: I.brake > 0.5 && v.aloft }; for (const k in now) if (!now[k]) f[k] = 1; else if (f[k]) { this.yours(true); return null; }
      return a.heli ? this.hover_(dt, v, a) : this.glide_(dt, v, a);
    },
    /** you are flying, near a runway, and Down is held: the nose finds the middle line, the speed comes off, and it cannot sink below the rings */
    hand_(dt, v, I) {
      const l = this.near_; if (!this.help || !l || !v.aloft) { this.want = 0; if (!l || !v.rolled || I.gas > 0.1 || Math.abs(I.steer) > 0.15 || !this.help) return null; const { s, e } = this.seen_(l, v.pos); return s > l.len + 20 || Math.abs(e) > 40 ? null : { gas: I.gas - I.brake, turn: this.aim_(v, l.yaw + clamp(e * l.way * 0.05, -0.3, 0.3), 1.6) }; }
      this.want = I.lift > 0 ? 0 : I.lift < 0 ? 5 : Math.max(0, (this.want || 0) - dt); if (!this.want) return null; const p = v.pos, f = v.speed, F = v.spec.air, { s, e, H } = this.seen_(l, p), off = Math.abs(wrap(l.yaw - v.yaw)), n = { gas: clamp(I.gas - I.brake, -1, 1), turn: clamp(I.steer, -1, 1) }, free = Math.abs(n.turn) < 0.15; if (s > l.len) return null;
      if (free) { n.turn = this.aim_(v, Math.atan2(l.way * (l.R * 1.15 + Math.min(60, Math.abs(e) * 0.4)), -e), 2.6); if (s > -300 && off < 0.6) p.z -= clamp(e * 0.8, -4, 4) * dt; } if (Math.abs(n.gas) < 0.1) n.gas = f > l.va + 1.2 ? -1 : f < l.va - 1 ? 1 : 0; if (I.lift < 0) { const wide = s > -60 && Math.abs(e) > l.q.w * 0.45; v.sinkTo = wide ? 0 : clamp(-(s < l.aim ? l.slope * f * Math.max(0, Math.cos(l.yaw - v.yaw)) : 0) + (H - p.y) * 0.9, -Math.min(F.climb * 1.25, 1.1 + v.height * 0.55), s > -4 ? -0.9 : 0); } return n;
    },
    /** steer at this heading */
    aim_(v, yaw, k = 2.2) { return clamp(-wrap(yaw - v.yaw) * k, -1, 1); },
    /** how far you can fly this way before something stops you */
    open_(x, z, yaw, y, far, side) { const W = this.G.world, s = Math.sin(yaw), c = Math.cos(yaw); for (let d = 8; d < far; d += 8) for (const e of [0, -side, side]) { const px = x + s * d + c * e, pz = z + c * d - s * e; if (W.ground(px, pz, y) + 9 > y) return d; for (const o of W.near(px, pz)) if (!o.off && y > o.base - 4 && high(o) + 5 > y && IN(o, px, pz, 3)) return d; } return far; },
    /** the highest thing between here and there */
    roofs_(x0, z0, x1, z1, side) { const W = this.G.world, n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 12), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = (z1 - z0) / l, nz = -(x1 - x0) / l; let t = 0; for (let i = 0; i <= n; i++) for (const e of [-side, 0, side]) { const x = x0 + ((x1 - x0) * i) / n + nx * e, z = z0 + ((z1 - z0) * i) / n + nz * e; t = Math.max(t, W.ground(x, z, 0)); for (const o of W.near(x, z)) if (!o.off && IN(o, x, z, 2)) t = Math.max(t, high(o)); } return t; },
    /** the way there that hits nothing, close to the way we want */
    dodge_(v, a, want, side) { const p = v.pos, far = clamp(v.speed * 5, 110, 260); let best = 0, cost = 1e9; for (const o of [0, 0.22, -0.22, 0.45, -0.45, 0.75, -0.75, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, ...[v.yaw, 0, HALF, PI, -HALF].map((k) => wrap(k - want))]) { const d = this.open_(p.x, p.z, want + o, p.y, far, side), c = Math.abs(o) + Math.abs(o - a.off) * 0.35 + (1 - d / far) * 5 + Math.abs(wrap(want + o - v.yaw)) * (d < far || a.tight ? 0.45 : 0.1); if (c < cost) { cost = c; best = o; a.tight = d < far; } } return best; },
    /** an aeroplane: go round to the far end, line up, come down, stop */
    glide_(dt, v, a) {
      const G = this.G, F = v.spec.air, l = a.lane, p = v.pos, f = v.speed, side = (v.spec.span || 8) / 2 + 2, { s, e, H } = this.seen_(l, p), n = { gas: 0, turn: 0 }, pace = (w) => (f > w + 1.2 ? -1 : f < w - 1 ? 1 : 0), climb = clamp((f - F.stall) / (F.stall * 0.45), 0, 1) * F.climb;
      if (!v.aloft) { // rolling
        if (a.st !== 'line' && a.st !== 'roll') { this.yours(true); return null; } a.st = 'roll'; v.sinkTo = null; const g = this.goal, go = g && Math.abs(g.z - p.z) < g.w / 2 + 6 && (g.x - p.x) * l.way > g.d / 2 - 4; n.turn = this.aim_(v, l.yaw + clamp(e * l.way * 0.05, -0.3, 0.3), 1.6); if (go) { n.gas = f > 9 ? -0.5 : f < 7 ? 1 : 0; return n; } n.gas = f > 0.8 ? -1 : 0; if (f <= 0.8) { v.vel.set(0, 0, 0); a.still = (a.still || 0) + dt; if (a.still > 0.25) this.landed_(); } return n;
      }
      if (a.st === 'go') {
        if (a.side === undefined) a.side = e >= 0 ? 1 : -1; const ix = l.x - l.way * l.D, back = s > -l.D * 0.8, X = ix - (back ? l.way * l.R * 0.4 : 0), Z = l.z + (back || a.turned ? a.side * l.R * 2 : clamp(e, -1, 1) * 0), d = Math.hypot(X - p.x, Z - p.z); if (back) a.turned = 1; let want = Math.atan2(X - p.x, Z - p.z);
        if ((a.look -= dt) <= 0) { a.look = 0.2; if (a.sky === undefined || a.t - a.skyT > 2.5) { a.skyT = a.t; a.sky = clamp(this.roofs_(p.x, p.z, X, Z, side + 4) + 16, 48, F.roof - 8); } a.off = this.dodge_(v, a, want, side); }
        const end = l.y + l.slope * (l.D + l.aim), y = a.tight ? Math.min(F.roof - 6, p.y + 30) : Math.min(a.sky, end + Math.max(0, d - 120) * 0.24); n.turn = this.aim_(v, want + a.off); n.gas = a.tight ? pace(F.stall * 1.2) : d < 260 + f * 4 ? pace(l.va) : d > 900 ? 1 : 0; v.sinkTo = clamp((y - p.y) * 0.7, -Math.min(F.climb, 2 + v.height * 0.4), climb); if (a.tight) v.sinkTo = clamp(Math.min(F.roof - 6, a.sky) - p.y, 0, Math.max(F.climb, 34));
        if (d < Math.max(40, l.R * 0.9) || (s < -l.D * 0.9 && s > -l.D * 1.6 && Math.abs(e) < l.R * 2.2)) { a.st = 'line'; a.look = 0; } return n;
      }
      // on the line: aim at a point on it a little ahead, and come down the slope
      const ahead = l.R * 1.15 + Math.min(60, Math.abs(e) * 0.4), want = Math.atan2(l.way * ahead, -e), off = Math.abs(wrap(l.yaw - v.yaw)); n.turn = this.aim_(v, want, 2.6); n.gas = pace(l.va);
      if (s > -260 && off < 0.5) p.z -= clamp(e * 0.7, -3, 3) * dt; if (s > -70 && s < 0 && (Math.abs(e) > l.q.w * 0.42 || off > 0.4 || p.y - H > 22)) { a.st = 'go'; a.side = -(a.side || 1); a.turned = 1; a.sky = undefined; a.tries++; if (a.tries === 1) G.ui.toast(this.L.again, 3); return n; }
      if (s > l.len * 0.6) { a.st = 'go'; a.turned = 1; a.sky = undefined; a.tries++; return n; }
      const y = Math.max(H, s < -l.D * 0.6 && off > 0.6 ? l.y + l.slope * l.D * 0.8 : 0); v.sinkTo = clamp(-(s < l.aim ? l.slope * f * Math.max(0, Math.cos(l.yaw - v.yaw)) : 0) + (y - p.y) * 0.9, -Math.min(F.climb * 1.25, 1.1 + v.height * 0.55), climb); if (s > -4 && v.sinkTo > -0.9) v.sinkTo = -0.9; return n;
    },

    // ---------------------------------------------------------------- the ones without wings
    /** flat, dry, and nobody lives on top of it */
    flat_(v, x, z) { const G = this.G, W = G.world, y = v.pos.y, h = W.ground(x, z, y), r = v.spec.size[0] * 0.75; if (h < -1) return false; const d = G.map.districtAt(x, z); if (!this.goal && !G.missions.now && d && G.maps.closed(d)) return false; for (let i = 0; i < 29; i++) { const a = (i / 14) * PI * 2, q = i === 28 ? 0 : i < 14 ? r : r * 0.5, px = x + Math.sin(a) * q, pz = z + Math.cos(a) * q; if (Math.abs(W.ground(px, pz, y) - h) > 1.1) return false; for (const o of W.near(px, pz)) if (!o.off && high(o) > h + 0.5 && IN(o, px, pz, 1.2)) return false; } return true; },
    /** the pad you were asked for, or right here, or the nearest flat place */
    spot_(v, from = 0) { const p = v.pos, g = this.goal, L = this.L; if (g && !from) return { x: g.x, z: g.z, name: L.mark }; for (let r = from; r <= 170; r += r < 40 ? 8 : 14) { const n = r ? Math.ceil((r * 2 * PI) / 16) : 1; for (let i = 0; i < n; i++) { const a = v.yaw + (i / n) * PI * 2, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (this.flat_(v, x, z)) return { x, z, here: r < 45, name: L.place }; } } const q = this.strips.filter((s) => this.allowed(s)).sort((a, b) => Math.abs(a.z - p.z) + Math.abs(clamp(p.x, a.x0, a.x1) - p.x) - Math.abs(b.z - p.z) - Math.abs(clamp(p.x, b.x0, b.x1) - p.x))[0]; return q ? { x: clamp(p.x, q.x0 + 20, q.x1 - 20), z: q.z, name: q.name } : null; },
    hover_(dt, v, a) {
      const F = v.spec.air, q = a.heli, p = v.pos, d = hop(p, q), n = { gas: 0, turn: 0 }; if (!v.aloft) { v.sinkTo = null; v.vel.multiplyScalar(Math.exp(-6 * dt)); a.still = (a.still || 0) + dt; if (a.still > 0.3) this.landed_(); return n; } let want = Math.atan2(q.x - p.x, q.z - p.z);
      if (a.down && v.height > 0.3 && Math.abs(v.vy) < 5 && Math.abs(p.y - (a.y0 === undefined ? 1e9 : a.y0)) < 0.02) { if ((a.stuck = (a.stuck || 0) + dt) > 1.2) { a.stuck = 0; a.down = false; const o = this.spot_(v, r0(a)); if (o) a.heli = o; } } else a.stuck = 0; a.y0 = p.y;
      if (d < 4 || a.down) { a.down = d < 9; const k = Math.min(1, dt * 1.6); p.x += (q.x - p.x) * k; p.z += (q.z - p.z) * k; v.vel.x *= Math.exp(-3 * dt); v.vel.z *= Math.exp(-3 * dt); v.sinkTo = v.speed > 4 ? 0 : -Math.min(F.climb, 1.1 + v.height * 0.5); return n; }
      if ((a.look -= dt) <= 0) { a.look = 0.2; if (a.sky === undefined || a.t - a.skyT > 2.5) { a.skyT = a.t; a.sky = Math.min(F.roof - 6, Math.max(12, this.roofs_(p.x, p.z, q.x, q.z, 6) + 10)); } a.off = d > 60 ? this.dodge_(v, a, want, 6) : 0; } const low = p.y < a.sky - 2, err = Math.abs(wrap(want + a.off - v.yaw)); n.turn = this.aim_(v, want + a.off, 2); n.gas = err > 0.9 || (low && d < 60) ? 0 : clamp((Math.min(v.top * 0.75, d * 0.42) * (a.tight || low ? 0.45 : 1)) / v.top, 0, 1); if (d < 25 && v.speed > d * 0.8) n.gas = -0.3; v.sinkTo = clamp((Math.max(a.sky, a.tight ? p.y + 12 : 0) - p.y) * 0.8, d < 120 ? -F.climb : -2, F.climb); return n;
    },

    // ---------------------------------------------------------------- doing it yourself
    /** rings down to the runway in front of you, and what to do about it */
    guide_(v, dt) {
      const G = this.G, L = this.L, K = this.rings_ || (this.rings_ = [0, 1, 2, 3, 4].map(() => ring(G))), hide = () => { if (this.near_) { this.near_ = null; for (const r of K) r.visible = false; if (this.shown && !this.auto) { this.shown = false; G.missions.meter(); } } }, m = G.missions.now;
      if (!v || !this.help || this.auto || v.spec.air.heli || !v.aloft || v.trick || v.hp <= 0 || (m && !this.goal) || this.ping || v.height > 190) { hide(); return; }
      if ((this.nearT = (this.nearT || 0) - dt) <= 0) { this.nearT = 0.4; let best = null, c = 1e9; for (const q of this.strips) { if (hop(v.pos, { x: (q.x0 + q.x1) / 2, z: q.z }) > 1100 || !this.allowed(q)) continue; for (const way of [1, -1]) { const s = (v.pos.x - (way > 0 ? q.x0 : q.x1)) * way, e = Math.abs(v.pos.z - q.z), was = this.near_ && this.near_.q === q && this.near_.way === way; if (s < -760 || s > (q.x1 - q.x0) * (was ? 1 : 0.4) || e > 60 + Math.max(0, -s) * 0.5 || Math.cos(v.yaw - way * HALF) < (was ? 0.2 : 0.6) || (!was && v.speed > v.spec.air.stall * 3.6)) continue; const l = was ? this.near_ : this.lane(q, way, v, true); if (l && l.slope < 0.36 && e - s < c) { c = e - s; best = l; } } } if (!best) { hide(); return; } this.near_ = best; }
      const l = this.near_; if (!l) return; const { s, e, H } = this.seen_(l, v.pos), t = G.time; K.forEach((r, i) => { const q = -(48 + i * 72), on = q > s + 6; r.visible = on; if (!on) return; const y = l.y + l.slope * (l.aim - q) + 1.4; r.position.set(l.x + l.way * q, y, l.z); r.rotation.y = HALF; r.scale.setScalar((5.5 + i * 1.1) * (1 + Math.sin(t * 4 - i) * 0.04)); });
      const N = (k) => (G.touch ? L.touch[k] : G.controls.name(k)), dy = v.pos.y - H, I = G.I || {}, far = Math.max(0, -s), k = s > l.len * 0.6 ? ['past', 'land'] : dy < -10 - far * 0.07 ? ['low', 'hand'] : I.lift < 0 && Math.abs(I.steer) > 0.4 && far < 500 ? ['off'] : I.gas > 0.5 && v.speed > v.spec.air.stall * 1.8 ? ['fast', 'up'] : !(I.lift < 0) ? ['down', 'duck'] : s > -60 ? ['now', 'duck'] : ['good', 'duck']; if (this.adv !== k[0] && (this.advT = (this.advT || 0) - dt) <= 0) { this.adv = k[0]; this.advK = k[1]; this.advT = 0.5; }
      const g = L.say[this.adv]; this.shown = true; G.missions.meter(L.title.replace('%n', l.q.name), g.replace('%k', this.advK ? N(this.advK) : ''), clamp(1 + s / 760, 0, 1), this.adv === 'low' || this.adv === 'past' || this.adv === 'fast');
    },
    /** once a frame while you fly, and once when you stop */
    ease_(v, dt) {
      const G = this.G, a = this.auto; if (a && a.t > 170) this.yours(true); if (!!this.shown !== !!this.lined) { this.lined = !!this.shown; document.body.classList.toggle('lining', this.lined); } if (v) v.soft = this.help; if (a && a.v !== v) this.yours(false); if (this.auto && v && (!G.missions.now || this.goal) && !this.ping) { this.shown = true; G.missions.meter(this.L.auto, `${a.name} · ${Math.max(0, Math.round(this.left(a) / 10) * 10)} m`, 1 - this.left(a) / a.far); } this.guide_(v, dt);
      if (!v || !v.aloft || v.height < 12) { this.upT = 0; return; } this.upT = (this.upT || 0) + dt; const F = this.S.flags; if (this.upT > 22 && !a && !G.missions.now && (F.landtip || 0) < 3 && !this.told) { this.told = true; F.landtip = (F.landtip || 0) + 1; G.ui.toast(G.touch ? this.L.tip.touch : this.L.tip.key.replace('%k', G.controls.name('land')), 6); }
    },
  });
})();

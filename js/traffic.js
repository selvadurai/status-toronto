/* Other people's cars. They follow lanes, stop for lights and for you, honk about it, and lose the plot when hit. Also parked cars,
   the King streetcar and the snow plow. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, pick, hash2 } = ST, PI = Math.PI, _p = {}, V = ST.Vehicle;

  class Traffic {
    constructor(G) {
      this.G = G; this.map = G.map; this.fleet = G.fleet; this.cars = []; this.parked = new Map(); this.taken = new Map(); this.off = false; this.t = 0; this.scan = 0;
      const ty = G.data.vehicles.types; this.bag = Object.keys(ty).flatMap((k) => Array(ty[k].traffic).fill(k)); this.tram = 0;
    }
    get want() { const h = this.G.world.hour, q = this.G.q.cars; const e = this.G.player.car && this.G.map.nearest(this.G.focus.x, this.G.focus.z); return this.off || this.none || this.G.indoors ? 0 : this.G.away ? (h < 5 || h > 23 ? 4 : Math.min(11, Math.max(8, q))) : Math.round(q * (e && e.e.barrier && e.d < 20 ? 1.5 : 1) * (h < 5 ? 0.4 : h < 7 || h > 22 ? 0.65 : 1) * Math.max(1, Math.min(this.rush || 1, 30 / q))); }
    /** the highway you are on, if everybody else is on it too */
    get jam() { const P = this.G.focus, n = this.rush > 1 && this.G.player.car && this.G.map.nearest(P.x, P.z, (e) => e.barrier); return n && n.d < 24 ? n : null; }

    // ---------------------------------------------------------------- lanes
    /** one stretch of lane, as points to follow */
    lane(e, dir, i, s0, s1) {
      const base = e.median / 2 + e.lane * (i + 0.5), work = e.works && e.works.some((w) => w.of.on && w.dir === dir && w.lane === i), off = (this.map.left ? -dir : dir) * base; if (work) { const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 5)), P = []; for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n); this.map.at(e, s, dir * (base - e.lane * ST.Works.shift(e, dir, i, s)), _p); P.push([_p.x, _p.z, _p.y]); } return this.seg(P, { e, dir, i, node: dir > 0 ? e.b : e.a }); } const S = [s0, ...(dir > 0 ? e.cum.filter((c) => c > s0 + 0.5 && c < s1 - 0.5) : e.cum.filter((c) => c < s0 - 0.5 && c > s1 + 0.5).reverse()), s1], pts = S.map((s) => { this.map.at(e, s, off, _p); return [_p.x, _p.z, _p.y]; });
      return this.seg(pts, { e, dir, i, node: dir > 0 ? e.b : e.a });
    }
    seg(pts, o) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1], ...o }; }
    static along(g, s, out) { let i = 1; while (i < g.cum.length - 1 && g.cum[i] < s) i++; const a = g.pts[i - 1], b = g.pts[i], t = clamp((s - g.cum[i - 1]) / (g.cum[i] - g.cum[i - 1] || 1), 0, 1); out.x = lerp(a[0], b[0], t); out.z = lerp(a[1], b[1], t); out.y = lerp(a[2], b[2], t); out.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); return out; }
    /** what comes after this stretch: a curve through the junction, then the next lane */
    next(ai) {
      const g = ai.segs[ai.segs.length - 1], n = g.node, e = g.e, tram = ai.v.id === 'streetcar'; let opts = n.edges.filter((o) => o !== e && !o.shut && !(o.a === n ? o.closedB : o.closedA) && (!tram || o.tracks)); if (tram && !opts.length) opts = [e]; if (!opts.length) opts = [e];
      const h = this.map.headingAt(e, n) + PI, turnOf = (o) => wrap(this.map.headingAt(o, n) - h); let o = opts[0]; if (opts.length > 1) { const st = opts.filter((q) => Math.abs(turnOf(q)) < 0.6); o = st.length && Math.random() < 0.62 ? pick(st) : pick(opts); }
      const dir = o.a === n ? 1 : -1, turn = o === e ? PI : turnOf(o), i = tram ? 0 : Math.abs(turn) < 0.6 ? Math.min(g.i, o.lanes - 1) : turn < 0 ? o.lanes - 1 : 0, gap = n.gap.get(o) + (o === e ? 3 : 0), far = dir > 0 ? o.b : o.a, s0 = dir > 0 ? gap : o.len - gap, s1 = dir > 0 ? o.len - far.gap.get(o) - (far.signal && o.walk ? 4 : 0.5) : far.gap.get(o) + (far.signal && o.walk ? 4 : 0.5), L = this.lane(o, dir, i, s0, s1);
      const A = g.pts[g.pts.length - 1], A0 = g.pts[g.pts.length - 2], B = L.pts[0], B1 = L.pts[1], d = Math.hypot(B[0] - A[0], B[1] - A[1]);
      if (d > 0.8) { const u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, a = u(A0, A), b = u(B, B1), k = d * (o === e ? 1.6 : 0.95), P = [], N = Math.max(4, Math.ceil(d / 2.5)); for (let j = 0; j <= N; j++) { const t = j / N, t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = 3 * t2 - 2 * t3, h11 = t3 - t2; P.push([h00 * A[0] + h10 * k * a[0] + h01 * B[0] + h11 * k * b[0], h00 * A[1] + h10 * k * a[1] + h01 * B[1] + h11 * k * b[1], lerp(A[2], B[2], t)]); } ai.segs.push(this.seg(P, { e: o, dir, i, turn, cross: true })); }
      ai.segs.push(L);
    }

    // ---------------------------------------------------------------- coming and going
    spawn(near) {
      const G = this.G, P = G.focus, fast = G.player.car ? Math.abs(G.player.car.speed) : 0, jam = this.jam, r0 = near ? 30 : jam ? 60 : fast > 14 ? 110 : 75, r1 = jam ? 230 : fast > 14 ? 300 : 190, way = jam && G.player.car ? Math.sign(Math.sin(G.player.car.yaw) * this.map.at(jam.e, jam.s, 0, _p).tx + Math.cos(G.player.car.yaw) * _p.tz) || 1 : 0;
      // every 20 m of road, once per lane, so long highways get their fair share
      const spots = this.spots || (this.spots = this.map.edges.flatMap((e) => { const L = []; for (let s = 10; s < e.len; s += 20) { this.map.at(e, s, 0, _p); for (let i = 0; i < e.lanes; i++) L.push({ e, s, x: _p.x, z: _p.z }); } return L; })), near2 = spots.filter((o) => { const d = Math.hypot(o.x - P.x, o.z - P.z); return d > r0 - 10 && d < r1 + 10 && (!jam || o.e.barrier); });
      for (let tries = 0; tries < 10 && near2.length; tries++) {
        const o = pick(near2), e = o.e, s = clamp(o.s + Math.random() * 20 - 10, 4, e.len - 4); this.map.at(e, s, 0, _p); const d = Math.hypot(_p.x - P.x, _p.z - P.z); if (e.shut || d < r0 || d > r1) continue; const dir = jam && e.name === jam.e.name && Math.random() < 0.8 ? way : Math.random() < 0.5 ? 1 : -1; if (dir > 0 ? e.closedB : e.closedA) continue;
        if (!near && d < (jam ? 105 : 150) && G.sees(_p.x, _p.y + 1, _p.z)) continue; let id = pick(this.G.away ? this.G.hary.bag : this.bag); const S = this.fleet.data.types[id]; if (S.highway && !e.barrier) id = 'sedan'; if (id === 'bus' && e.type !== 'avenue') id = 'suv'; if (G.world.weather === 'storm' && G.world.S.snow > 0.5 && Math.random() < 0.08) id = 'plow';
        const n = dir > 0 ? e.b : e.a, end = dir > 0 ? e.len - n.gap.get(e) - (n.signal && e.walk ? 4 : 0.5) : n.gap.get(e) + (n.signal && e.walk ? 4 : 0.5); if (Math.abs(end - s) < 12 || (end - s) * dir < 0) continue; const i = (Math.random() * e.lanes) | 0, g = this.lane(e, dir, i, s, end), q = Traffic.along(g, 0, {}); if (this.fleet.list.some((v) => Math.hypot(v.pos.x - q.x, v.pos.z - q.z) < v.hl + 9)) continue;
        return this.put(id, g, e.speed * 0.8);
      }
    }
    put(id, g, speed, o = {}) { const q = Traffic.along(g, 0, {}), v = this.fleet.spawn(id, { x: q.x, z: q.z, yaw: q.yaw, y: q.y, ...o }); v.roads = this.G.roads; v.driver = v.on = true; v.voice = Math.random() < 0.5 ? 'man' : 'woman'; v.look = 'walk' + ((Math.random() * this.G.data.people.crowd.count) | 0); if (this.G.away) this.G.hary.hire(v); const ai = { v, segs: [g], s: 0, speed, mode: 'rail', pace: 0.82 + Math.random() * 0.26, wait: 0, honk: 2 }; v.ai = ai; this.cars.push(v); return v; }
    /** the streetcars: always one somewhere on King, and one on Dundas */
    streetcar() { if (this.off) return; const P = this.G.focus, E = this.map.edges.filter((e) => e.tracks && !this.cars.some((v) => v.id === 'streetcar' && v.rails === e.name)); if (!E.length) return; const e = pick(E); this.map.at(e, e.len / 2, 0, _p); const d = Math.hypot(_p.x - P.x, _p.z - P.z); if (d > 420 || d < 60) return; this.put('streetcar', this.lane(e, 1, 0, e.a.gap.get(e), e.len - e.b.gap.get(e) - 4), 6).rails = e.name; }
    leave(v) { const i = this.cars.indexOf(v); if (i >= 0) this.cars.splice(i, 1); v.ai = null; }
    drop(v) { this.leave(v); this.fleet.remove(v); }
    /** cars you got out of: the newest three wait for you, the rest are towed once you are far away */
    forget() { const G = this.G, P = G.focus, L = [...G.strays].reverse(); let n = 0; for (const v of L) { if (v.gone) { G.strays.delete(v); continue; } if (v === G.player.car || v.keep || v.mine) continue; const d = Math.hypot(v.pos.x - P.x, v.pos.z - P.z); if (d > 130 && (++n > 3 || d > 500 || G.missions.now) && (d > 260 || !G.sees(v.pos.x, 1, v.pos.z))) { G.strays.delete(v); this.fleet.remove(v); } } }
    clear(r = 1e9) { const P = this.G.focus; for (const v of this.cars.slice()) if (Math.hypot(v.pos.x - P.x, v.pos.z - P.z) < r) this.drop(v); }
    park(now) { // parked cars come and go with distance
      const G = this.G, P = G.focus, spots = G.city.parking, near = []; spots.forEach((s, i) => { const d = Math.hypot(s.x - P.x, s.z - P.z); if (d < 120) near.push([d, i]); }); near.sort((a, b) => a[0] - b[0]); const keep = new Set(G.indoors ? [] : near.slice(0, G.q.parked).map((q) => q[1]));
      for (const [i, v] of this.parked) if (!keep.has(i) && !v.keep) { if (v.moved) { this.parked.delete(i); G.strays.add(v); } else if (!G.sees(v.pos.x, 1, v.pos.z) || Math.hypot(v.pos.x - P.x, v.pos.z - P.z) > 110) { this.fleet.remove(v); this.parked.delete(i); } }
      for (const i of keep) { if (this.parked.has(i) || (this.taken.get(i) || 0) > this.t) continue; const s = spots[i], d = Math.hypot(s.x - P.x, s.z - P.z); if (s.act > G.save.act) continue; if (!now && d < 70 && G.sees(s.x, 1, s.z)) continue; if (this.fleet.list.some((v) => Math.hypot(v.pos.x - s.x, v.pos.z - s.z) < v.hl + 1.8)) continue; const h = hash2(i, 7), ids = ['sedan', 'compact', 'suv', 'minivan', 'pickup', 'sedan', 'suv', 'van'], pal = this.fleet.data.paint, id = s.type || ids[(h * ids.length) | 0], v = this.fleet.spawn(id, { x: s.x, z: s.z, yaw: s.yaw, ...(this.fleet.data.types[id].paint ? {} : { color: parseInt(pal[(hash2(i, 3) * pal.length) | 0].slice(1), 16) }) }); v.roads = G.roads; v.parked = i; this.parked.set(i, v); }
    }

    // ---------------------------------------------------------------- driving
    update(dt) {
      const G = this.G, P = G.focus; this.t += dt; this.scan -= dt;
      if (this.scan <= 0) {
        this.scan = 0.35; for (const v of this.cars.slice()) { const d = Math.hypot(v.pos.x - P.x, v.pos.z - P.z), lim = G.player.car && Math.abs(G.player.car.speed) > 14 ? 330 : 230; if ((d > lim && v.id !== 'streetcar') || d > 480 || v.ai.lost > 9) if (d > 60 || v.ai.lost > 9) this.drop(v); }
        if (this.cars.length > this.want) { const v = this.cars.find((c) => !G.sees(c.pos.x, 1, c.pos.z)); if (v) this.drop(v); } else if (this.cars.length < this.want) for (let i = 0; i < 2; i++) this.spawn(); if (Math.random() < 0.2) this.streetcar(); this.park(); this.forget();
      }
      for (const v of this.cars) { v.ai.mode === 'rail' ? this.rail(v, dt) : this.loose(v, dt); if (v.hurt > 0) { if (v.hurt > 2.5 && v.voice) G.people.shout(v, v.hurt > 9 ? 'crash' : 'dent'); v.hurt = 0; } }
      // cars against cars: only the ones that are being driven by you or have come off their lane
      const L = this.fleet.list; for (let i = 0; i < L.length; i++) { const a = L[i]; if (!(a === G.player.car || (a.ai && a.ai.mode !== 'rail') || a.vel.lengthSq() > 0.05)) continue; for (let j = 0; j < L.length; j++) { const b = L[j]; if (a === b || (j < i && (b === G.player.car || (b.ai && b.ai.mode !== 'rail') || (b.vel.lengthSq() > 0.05)))) continue; if (a.ai && a.ai.mode === 'rail' && b.ai && b.ai.mode === 'rail') continue; const k = V.clash(a, b); if (k > 0) for (const c of [a, b]) { if (c.ai && k > 0.8) this.shake(c, k); if (c.parked !== undefined) c.moved = true; } } }
      // things nobody is driving roll to a stop
      for (const v of L) if (!v.ai && v !== G.player.car && !v.hold) { if (v.vel.lengthSq() > 0.02 || Math.abs(v.av) > 0.02) v.drive(dt, 0, 0, true); else { v.vel.set(0, 0, 0); v.braking = false; } v.hurt = 0; }
    }
    shake(v, k) { const ai = v.ai; ai.mode = 'loose'; ai.back = 0.7 + Math.min(2.2, k * 0.16); ai.lost = 0; }
    /** following a lane */
    rail(v, dt) {
      const G = this.G, ai = v.ai; let g = ai.segs[0]; if (ai.segs.length < 3) this.next(ai); const left = g.len - ai.s, nx = ai.segs[1], S = v.spec;
      let want = Math.min(g.e.speed * ai.pace, v.top * 0.92) * (G.world.weather === 'storm' ? 0.72 : 1) * (this.rush > 1 && g.e.barrier ? 0.36 : 1); if (g.cross) want = Math.min(want, Math.abs(g.turn) > 0.6 ? 6 : 40); const slowFor = (d, to) => { want = Math.min(want, Math.sqrt(to * to + 2 * 4.2 * Math.max(0, d))); };
      if (!g.cross && nx && nx.cross && Math.abs(nx.turn) > 0.6) slowFor(left, 5.5);
      if (!g.cross && g.node.signal) { const st = G.roads.state(g.node, g.e), stop = (v.vel.x * v.vel.x + v.vel.z * v.vel.z) / 11; if (st === 'r' || (st === 'y' && left > stop)) { if (left < 60) slowFor(left - v.hl - 0.6, 0); if (left - v.hl < 0.8) want = 0; } }
      // anything in the way?
      const sy = Math.sin(v.yaw), cy = Math.cos(v.yaw), look = 7 + ai.speed * 1.7; let block = null, bd = look;
      const see = (x, z, r, w, who, y) => { if (Math.abs(y - v.pos.y) > 2.5) return; const dx = x - v.pos.x, dz = z - v.pos.z, f = dx * sy + dz * cy - v.hl - r; if (f < -r || f > bd) return; const l = Math.abs(dx * cy - dz * sy); if (l < v.hw + w + 0.2) { bd = Math.max(0, f); block = who; } };
      for (const o of this.fleet.list) { if (o === v) continue; const same = Math.cos(wrap(o.yaw - v.yaw)); if (same < -0.5 && o.ai && o.ai.mode === 'rail') continue; if (ai.wait > 7 && o !== G.player.car && o.ai) continue; see(o.pos.x, o.pos.z, lerp(o.hw, o.hl, Math.abs(same)), lerp(o.hl, o.hw, Math.abs(same)) * 0.95, o, o.pos.y); }
      if (!G.player.car && !G.indoors) see(G.player.pos.x, G.player.pos.z, 0.5, 0.5, G.player, G.player.pos.y); for (const p of G.people.list) if (p.pos) see(p.pos.x, p.pos.z, 0.5, 0.35, p, p.pos.y || 0); for (const p of G.surprise.flock) see(p.pos.x, p.pos.z, 0.6, 0.7, p, p.pos.y);
      if (block) { const ov = block.vel ? Math.max(0, block.vel.x * sy + block.vel.z * cy) : 0; want = Math.min(want, Math.max(0, bd - 1.6) < 0.5 ? 0 : Math.sqrt(ov * ov + 2 * 5 * Math.max(0, bd - 1.8))); }
      if (ai.cap !== undefined) want = Math.min(want, ai.cap); const acc = want > ai.speed ? S.accel * 0.38 : -(block && bd < 5 ? 14 : 7.5); v.braking = want < ai.speed - 0.4 || ai.speed < 0.2; ai.speed = want > ai.speed ? Math.min(want, ai.speed + acc * dt) : Math.max(want, ai.speed + acc * dt);
      if (ai.speed < 0.4 && block) { ai.wait += dt; ai.honk -= dt; if (ai.honk < 0 && ai.wait > 1.6 && (block === G.player || block === G.player.car || Math.random() < 0.3)) { ai.honk = 3 + Math.random() * 5; G.sound.horn(v); if (block === G.player || block === G.player.car) G.people.shout(v, 'blocked'); } } else ai.wait = Math.max(0, ai.wait - dt * 2);
      ai.s += ai.speed * dt; while (ai.s > g.len) { ai.s -= g.len; ai.segs.shift(); if (ai.segs.length < 3) this.next(ai); g = ai.segs[0]; }
      // steer from a point behind to a point ahead, so long things bend round corners
      const q = Traffic.along(g, ai.s, _p), x = q.x, z = q.z, y = q.y; let tx = q.yaw; const la = ai.s + Math.min(6, 1.4 + v.hl); { let h = g, s = la, i = 0; while (s > h.len && ai.segs[i + 1]) { s -= h.len; h = ai.segs[++i]; } const f = Traffic.along(h, s, {}); tx = Math.atan2(f.x - x, f.z - z); }
      const oy = v.yaw; v.yaw = ST.dampAngle(v.yaw, tx, 9, dt); v.steer = damp(v.steer, clamp(-wrap(tx - v.yaw) * 2.4, -1, 1), 8, dt); v.vel.set(Math.sin(v.yaw) * ai.speed, 0, Math.cos(v.yaw) * ai.speed); v.pos.set(x, y, z); v.spin += ai.speed * dt; v.roll = damp(v.roll, clamp(wrap(v.yaw - oy) / Math.max(dt, 0.001) * ai.speed * 0.0062, -0.06, 0.06), 5, dt); v.sync();
    }
    /** knocked off its lane: slide, then find the way back */
    loose(v, dt) {
      const ai = v.ai; ai.back -= dt; ai.lost = (ai.lost || 0) + dt; if (ai.back > 0 || v.hp <= 0) { v.drive(dt, 0, 0, true); if (v.hp <= 0) ai.lost = Math.min(ai.lost, 5); return; }
      const g = ai.segs[0]; let s = ai.s, best = 1e9; for (let q = Math.max(0, ai.s - 25); q <= Math.min(g.len, ai.s + 30); q += 2) { Traffic.along(g, q, _p); const d = Math.hypot(_p.x - v.pos.x, _p.z - v.pos.z); if (d < best) { best = d; s = q; } }
      const on = Traffic.along(g, s, _p), dy = Math.abs(wrap(on.yaw - v.yaw)); if (best < 0.9 && dy < 0.35) { ai.s = s; ai.mode = 'rail'; ai.speed = Math.max(0, v.speed); ai.lost = 0; return; }
      if (ai.lost > 6 && !this.G.sees(v.pos.x, 1, v.pos.z)) { ai.s = s; ai.mode = 'rail'; ai.speed = 0; ai.lost = 0; return; } const a = Traffic.along(g, Math.min(g.len, s + 7), _p), to = Math.atan2(a.x - v.pos.x, a.z - v.pos.z), turn = wrap(to - v.yaw); if (Math.abs(turn) > 1.9) v.drive(dt, -0.7, clamp(turn, -1, 1), false); else v.drive(dt, v.speed < 6 ? 0.7 : 0, clamp(-turn * 1.8, -1, 1), false);
    }
    /** pull the driver out: they are left standing on the road, with opinions */
    evict(v) { const G = this.G, had = v.ai; this.leave(v); if (v.parked !== undefined) { this.parked.delete(v.parked); this.taken.set(v.parked, this.t + 240); v.parked = undefined; } if (had && v.voice) { const p = v.at(v.hw + 0.9, 0.2); G.people.angry(p.x, p.z, v); } if (!v.mine && !v.mission && !v.hired && !v.spec.tank && !v.spec.air) { if (v.id.startsWith('police')) G.police.report(G.police.R.crimes.cop, v.pos.x, v.pos.z); else G.police.crime(had ? 'jack' : 'steal', v.pos.x, v.pos.z); } v.driver = null; }
  }
  ST.Traffic = Traffic;
})();

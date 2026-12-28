/* Surprises on the street, when you have nothing else to do: a man with your phone, a raccoon with your samosas, a goose with a grudge, a
   stranger who wants to race. Every one can be walked away from. All words, numbers and the order: data/surprise.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, clamp, lerp, wrap, dampAngle, g: Geo, Kit } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), $ = (id) => document.getElementById(id);

  // ================================================================== things that are not people
  const BROWN = 0x8a7458, PALE = 0xe3d8c4, BLACK = 0x1f1d20, LEATHER = 0x7a4a26;
  const PROPS = {
    goose(k) {
      k.put(Geo.ball(1, 18, 12), BROWN, { p: [0, 0.44, 0], s: [0.19, 0.19, 0.36] }); k.put(Geo.ball(1, 16, 10), PALE, { p: [0, 0.38, 0.05], s: [0.17, 0.16, 0.32], ol: 0.3 }); k.put(Geo.ball(1, 10, 8), 0xffffff, { p: [0, 0.45, -0.32], s: [0.1, 0.07, 0.11], ol: 0.5 }); k.put(Geo.ball(1, 10, 6), BLACK, { p: [0, 0.5, -0.43], s: [0.075, 0.025, 0.1], ol: 0.5 });
      k.bar([0, 0.5, 0.27], [0, 0.78, 0.37], 0.062, BLACK); k.bar([0, 0.78, 0.37], [0, 0.98, 0.38], 0.054, BLACK); k.put(Geo.ball(1, 14, 10), BLACK, { p: [0, 1.02, 0.42], s: [0.075, 0.075, 0.115] }); k.put(Geo.ball(1, 12, 8), 0xffffff, { p: [0, 0.985, 0.4], s: [0.08, 0.05, 0.05], ol: 0 }); k.cone(0, 0.945, 0.56, 0.034, 0.13, 0x35353b, { r: [HALF, 0, 0], ol: 0.5 });
      for (const s of [-1, 1]) { k.ball(s * 0.058, 1.045, 0.47, 0.016, 0xffffff, { lo: 1, ol: 0 }); k.ball(s * 0.066, 1.045, 0.478, 0.009, BLACK, { lo: 1, ol: 0 }); k.bar([s * 0.05, 1.085, 0.44], [s * 0.066, 1.062, 0.51], 0.008, BLACK, { ol: 0 }); k.bar([s * 0.08, 0.3, 0.02], [s * 0.08, 0.03, 0.04], 0.018, BLACK, { ol: 0.4 }); k.box(s * 0.08, 0, 0.08, 0.09, 0.025, 0.13, BLACK, { ol: 0.4 }); }
    },
    wing(k) { k.put(Geo.ball(1, 14, 8), 0x6f5c44, { p: [0.03, 0, -0.03], s: [0.035, 0.12, 0.3] }); for (let i = 0; i < 3; i++) k.put(Geo.ball(1, 10, 6), i % 2 ? 0x5a4a38 : 0x7d6850, { p: [0.045, -0.05 + i * 0.03, -0.2 - i * 0.05], s: [0.02, 0.05, 0.17], ol: 0.4 }); },
    wallet(k) { k.box(0, 0, 0, 0.3, 0.07, 0.22, LEATHER); k.box(0, 0.07, 0, 0.27, 0.02, 0.19, 0x7fbf8a, { ol: 0.4 }); k.box(0.04, 0.085, 0.01, 0.25, 0.012, 0.17, LEATHER, { r: [0, 0.12, 0.14], ol: 0.5 }); k.ball(-0.12, 0.05, 0.115, 0.016, 0xf5c518, { lo: 1, ol: 0.3 }); },
    bill(k) { k.box(0, 0, 0, 0.42, 0.014, 0.2, 0x7fbf8a, { ol: 0.6 }); k.cyl(0, 0.014, 0, 0.06, 0.06, 0.004, 0xfbf1d8, { n: 12, ol: 0 }); k.box(0.02, 0.02, 0.03, 0.4, 0.014, 0.19, 0x8fd0a0, { r: [0, 0.35, 0], ol: 0.6 }); },
    bag(k) { k.box(0, -0.16, 0, 0.24, 0.26, 0.17, 0xd9b98a); k.box(0, 0.1, 0, 0.25, 0.02, 0.18, 0xc9a673, { ol: 0.4 }); for (const [x, z] of [[-0.05, 0.02], [0.06, -0.02]]) k.cone(x, 0.09, z, 0.055, 0.11, 0xe0963c, { n: 4 }); },
    stop(k) { k.cyl(0, -0.1, 0, 0.018, 0.018, 0.62, 0x5a4a38, { n: 8, ol: 0.4 }); k.put(Geo.cyl(0.24, 0.24, 0.03, 8), 0xc9302c, { p: [0, 0.72, 0], r: [HALF, PI / 8, 0] }); k.sign(ST.game.data.surprise.crossing.sign, 0, 0.72, 0.022, 0.34, 0.16, { bg: '#c9302c', fg: '#ffffff' }); k.sign(ST.game.data.surprise.crossing.sign, 0, 0.72, -0.022, 0.34, 0.16, { bg: '#c9302c', fg: '#ffffff', ry: PI }); },
  };
  const made = {}, prop = (id) => { if (id === 'raccoon') return ST.streamProp(id); if (!made[id]) { const k = new Kit(); PROPS[id](k); for (const q of k.parts || []) q.snow = 0; made[id] = k.build(); } return made[id].clone(); };

  /** something small with legs and a plan */
  class Beast {
    constructor(G, id, x, z, yaw, o = {}) { this.G = G; this.id = id; this.pos = new V3(x, G.world.ground(x, z, o.y || 0), z); this.yaw = yaw; this.speed = 0; this.t = Math.random() * 9; this.up = 0; this.lean = 1; const g = (this.g = new T.Group()); g.add(prop(id)); if (id === 'goose') { this.wings = [-1, 1].map((s) => { const w = new T.Group(), m = prop('wing'); m.scale.x = s; w.add(m); w.position.set(s * 0.17, 0.5, 0.02); w.userData.s = s; g.add(w); return w; }); this.open = 0; } G.scene.add(g); this.sync(); }
    solid(a, l) { const x = this.pos.x + Math.sin(a) * l, z = this.pos.z + Math.cos(a) * l; return this.G.world.blocked(x, this.pos.y + 0.5, z, 0.25) || this.G.map.inLake(x, z); }
    /** head for that way, round what is in it */
    go(dt, a, v) {
      let to = a; for (const d of this.lean > 0 ? [0, 0.5, 1, 1.6, 2.2, -0.6, -1.1, -1.7] : [0, -0.5, -1, -1.6, -2.2, 0.6, 1.1, 1.7]) if (!this.solid(a + d, 0.8) && !this.solid(a + d, 1.7)) { to = a + d; if (d) this.lean = Math.sign(d); break; }
      this.speed = ST.damp(this.speed, v, 8, dt); this.yaw = dampAngle(this.yaw, to, 10, dt); this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; this.G.world.resolve(this.pos, 0.25, this.pos.y); this.pos.y = ST.damp(this.pos.y, this.G.world.ground(this.pos.x, this.pos.z, this.pos.y), 14, dt); this.move(dt);
    }
    look(dt, p) { this.speed = ST.damp(this.speed, 0, 9, dt); this.yaw = dampAngle(this.yaw, Math.atan2(p.x - this.pos.x, p.z - this.pos.z), 6, dt); this.move(dt); }
    move(dt) { this.t += dt * (2 + this.speed * 2.6); this.sync(); }
    sync() { const g = this.g, k = Math.min(1, this.speed / 3), goose = this.id === 'goose'; g.position.set(this.pos.x, this.pos.y + this.up + Math.abs(Math.sin(this.t)) * k * (goose ? 0.05 : 0.09), this.pos.z); g.rotation.set(goose ? 0.22 * (this.open || 0) : Math.sin(this.t) * 0.12 * k, this.yaw, goose ? Math.sin(this.t) * 0.1 * k : 0); if (this.wings) for (const w of this.wings) w.rotation.z = w.userData.s * (this.open * (1.25 + Math.sin(this.t * (this.up ? 3 : 1.5)) * 0.55)); }
    off() { this.g.removeFromParent(); }
  }

  class Surprise {
    constructor(G) { this.G = G; this.R = G.data.surprise; this.wait = this.R.first; this.now = null; this.flock = []; this.t = 0; }
    get S() { return this.G.save; }
    get mem() { return (this.S.surprise = this.S.surprise || { seen: {}, last: [] }); }
    get scale() { return 1 + this.S.missions.length / this.R.scale; }
    cash(n) { return Math.max(5, Math.round((n * this.scale) / 5) * 5); }
    get nophone() { return !!(this.now && this.now.nophone); }
    /** nothing on your plate */
    get free() {
      const G = this.G, P = G.player; return G.opt.surprise !== false && G.playing && !G.busy && !G.locked && !G.scene_ && !G.missions.now && !G.indoors && !G.dlg && !G.police.stars && !G.police.held && !G.jobs.list.length && !G.fares.now && !G.match.her && !G.dating.date && !G.dating.talk && !G.mog.run && !G.mog.pal && !G.stream.run && !G.skate.run && !G.hoops.run && !G.chad.run && !G.fishing.on && !G.drill && !G.spar && !G.tower.up && !G.photoOn && !P.air && !P.swim && !(P.down > 0) && P.health > 40 && !G.streets.goal() && !G.homes.raid && !G.unlocks.air && !G.air.up && !G.air.chute && !G.jet.up && !G.park.on && !(P.car && (P.car.spec.air || P.car.spec.boat || P.car.spec.tank)) && P.pos.y < 2.5 && P.pos.y > -0.6;
    }

    // ================================================================== which one, and when
    can(id) { const d = this.R[id], S = this.S; return !((d.m && S.mission < d.m) || (d.lvl && (this.G.rank.mem || { lvl: 0 }).lvl < d.lvl)); }
    next(car) { const L = this.R[car ? 'drive' : 'foot'].filter((id) => this.can(id)), M = this.mem; if (!car && M.grudge) return 'goose'; const N = L.filter((id) => !M.seen[id]), fresh = N[((this.miss || 0) / 2 | 0) % N.length]; return fresh || pick(L.filter((id) => !M.last.includes(id))) || pick(L); }
    begin(id) {
      const o = (this[id + '_'] || this[id]).call(this, this.R[id]); if (!o) { this.wait = this.R.retry; this.miss = (this.miss || 0) + 1; return false; } this.miss = 0; const M = this.mem; M.seen[id] = (M.seen[id] || 0) + 1; M.last = [id, ...M.last.filter((k) => k !== id)].slice(0, 3); this.now = Object.assign(o, { id, t: 0, cast: o.cast || [], beasts: o.beasts || [], bits: o.bits || [] }); this.G.dirty(); return true;
    }
    gap() { const [a, b] = this.R.every; return a + Math.random() * (b - a); }
    /** over. good: { cash, big, line } */
    end(won) {
      const o = this.now, G = this.G; if (!o) return; this.now = null; this.wait = this.gap(); if (o.off) o.off(); for (const id of o.cast) this.shoo(id); for (const b of o.beasts) this.fly(b, !!won); for (const m of o.bits) m.g.removeFromParent(); this.flock = []; if (o.metered) G.missions.meter(); G.setGoal(null); if (G.player.arms === 'dance') G.player.arms = null; G.player.slow = 0;
      if (won) { const d = this.R[o.id], n = won.cash || 0; if (n) G.pay(n); G.rank.add(won.xp === undefined ? d.xp : won.xp); if (d.respect) this.S.respect += d.respect; G.stats.surprises = (G.stats.surprises || 0) + 1; G.sound.play('passed'); G.ui.banner(d.title, (won.big || d.won).replace('%n', money(n)), (won.line || (Array.isArray(d.wonline) ? pick(d.wonline) : d.wonline)).replace('%n', money(n)), 'done', 4.6); }
      G.store(true);
    }
    /** people walk off into the rest of their day; you do not see them vanish */
    shoo(id) { const G = this.G, a = G.people.actors[id]; if (!a) return; if (a.gone || a.ko || a.dead) { /* he gets up later, or he does not. Either way he is part of the street now */ delete G.people.actors[id]; if (!a.gone) { a.solidGuy = a.keepUp = false; a.after = 'walk'; a.onOut = a.onHit = null; G.people.crowd.push(a); } return; } if (!['fight', 'down', 'rise'].includes(a.state)) { const y = Math.atan2(a.pos.x - G.player.pos.x, a.pos.z - G.player.pos.z); a.char.pose.arms = 'swing'; a.char.pose.bounce = 0; a.char.hold(null, 'R'); a.solidGuy = true; a.go(a.pos.x + Math.sin(y) * 60, a.pos.z + Math.cos(y) * 60, { speed: a.hurry || 1.8 }); } const t0 = G.time; delete G.people.actors[id]; G.people.actors[id + '_' + ((this.n = (this.n || 0) + 1) % 40)] = a; const key = id + '_' + (this.n % 40); G.ticks.push(() => { if (G.time - t0 < 14 && G.playing && !a.gone && !G.indoors && (hop(a.pos, G.player.pos) < 34 || G.time - t0 < 3)) return false; if (G.people.actors[key] === a) G.people.dismiss(key); return true; }); }
    /** birds leave upwards, raccoons sideways */
    fly(b, calm) { const G = this.G, t0 = G.time, a = b.id === 'goose' && !calm ? b.yaw : Math.atan2(b.pos.x - G.player.pos.x, b.pos.z - G.player.pos.z) + (Math.random() - 0.5); G.ticks.push((dt) => { const t = G.time - t0; if (t > 6 || !G.playing || G.indoors) { b.off(); return true; } if (b.id === 'goose') { b.open = Math.min(1, t * 3); b.up += dt * (1 + t * 1.6); b.yaw = dampAngle(b.yaw, a, 3, dt); b.speed = 4 + t * 2; b.pos.x += Math.sin(b.yaw) * b.speed * dt; b.pos.z += Math.cos(b.yaw) * b.speed * dt; b.move(dt * 0.6); } else b.go(dt, a, 7); return false; }); }
    /** the city, wiped or walked into: nothing is left behind */
    clear() { const o = this.now, G = this.G; if (!o) return; this.now = null; this.wait = 25; if (o.off) o.off(); for (const id of o.cast) G.people.dismiss(id); for (const b of o.beasts) b.off(); for (const m of o.bits) m.g.removeFromParent(); this.flock = []; if (o.metered) G.missions.meter(); if (!G.missions.now) G.setGoal(null); if (G.player.arms === 'dance') G.player.arms = null; G.player.slow = 0; }

    update(dt) {
      if (this.of !== this.S) { this.clear(); this.of = this.S; this.wait = this.R.first; } const G = this.G, P = G.player, o = this.now; if (o) {
        o.t += dt; if (G.missions.now || G.indoors || G.busy && !o.busy || !G.playing || P.health <= 0 || G.police.held || (G.police.stars && !o.cops) || P.swim || G.air.up || G.air.chute || G.jet.up) { this.clear(); return; } if (G.paused) return; o.step(dt); return;
      }
      if (!this.S.missions.includes('m02')) return; if ((this.t -= dt) > 0) return; this.t = 0.5; if (!this.free || !G.rank.calm) return; if ((this.wait -= 0.5) > 0) return; const car = !!P.car; if (car && (P.car.bike && !P.car.spec.motor)) { this.wait = 3; return; } this.begin(this.next(car));
    }
    goal() { const o = this.now; return o && o.goal ? o.goal() : null; }
    event(k) { const o = this.now; if (k === 'horn' && o && o.honked) o.honked(); }
    door(p) { const o = this.now; return o && o.act && !this.G.player.car ? o.act(p) : null; }
    drive(p) { const o = this.now; return o && o.actcar ? o.actcar(p) : null; }

    // ================================================================== finding a place for it
    /** a spot on the ground you can walk to in a straight line */
    spot(a, b, o = {}) {
      const G = this.G, P = G.player, y0 = P.pos.y, w = G.world, from = o.from || P.pos; for (let i = 0; i < 40; i++) {
        const q = (o.yaw === undefined ? Math.random() * PI * 2 : o.yaw + (Math.random() - 0.5) * (o.spread || 1.2)), r = lerp(a, b, Math.random()), x = from.x + Math.sin(q) * r, z = from.z + Math.cos(q) * r, y = w.ground(x, z, y0); if (Math.abs(y - y0) > 0.7 || w.blocked(x, y + 0.8, z, 0.5) || G.map.inLake(x, z)) continue; if (o.hidden && i < 24 && G.sees(x, 1, z)) continue; let ok = true; for (let k = 0.12; k < 1; k += 0.08) if (w.blocked(lerp(x, from.x, k), y + 0.8, lerp(z, from.z, k), 0.35)) { ok = false; break; } if (ok) return { x, z, y };
      } return null;
    }
    /** a piece of road in front of the car: { x, z, tx, tz, e, half } */
    road(m, test) { const G = this.G, v = G.player.car, p = v ? v.pos : G.player.pos, yaw = v ? v.yaw : G.player.yaw, n = G.map.nearest(p.x, p.z, (e) => !e.high && !e.barrier); if (!n || n.d > n.e.half + 3) return null; const a = G.map.at(n.e, n.s, 0, {}), dir = a.tx * Math.sin(yaw) + a.tz * Math.cos(yaw) > 0 ? 1 : -1, s = n.s + dir * m; if (Math.abs(a.tx * Math.sin(yaw) + a.tz * Math.cos(yaw)) < 0.7 || s < 10 || s > n.e.len - 10 || (test && !test(n.e))) return null; const q = G.map.at(n.e, s, 0, {}); return { ...q, tx: q.tx * dir, tz: q.tz * dir, e: n.e, half: n.e.half, s, dir }; }
    actor(id, look, q, o) { const P = this.G.player.pos, a = this.G.people.actor(id, look, q.x, q.z, Math.atan2(P.x - q.x, P.z - q.z), { y: q.y, ...o }); a.wise = true; return a; }
    /** pushed, and slow to understand what just happened */
    stun(y) { const P = this.G.player; P.push = { x: Math.sin(y) * 2.4, z: Math.cos(y) * 2.4, t: 0.35 }; P.slow = 0.22; }
    say(a, L, sec = 3.6) { this.G.ui.bubble(a, pick(L), sec); }
    away(a, wob = 0) { const P = this.G.player.pos; return Math.atan2(a.pos.x - P.x, a.pos.z - P.z) + wob; }

    // ================================================================== 1. a man with your phone
    thief(D) {
      const G = this.G, P = G.player, q = this.spot(...D.far, { hidden: true }); if (!q || G.phone.on) return null; const a = this.actor('sup_a', pick(D.looks), q); let k = 0, dash = 0, wob = 0, stare = 0, next = 6, line = 0, back = 0; const o = {
        cast: ['sup_a'], a, st: 'come', step: (dt) => {
          const d = hop(a.pos, P.pos); if (o.st === 'back') { if ((back -= dt) <= 0) { o.nophone = false; G.sound.play('ding'); G.ui.toast(D.back, 7); this.end(); } return; }
          if (o.st === 'come') { if (P.car || d > 45 || o.t > 14) { a.hurry = 3; this.end(); this.wait = 40; return; } if ((k -= dt) <= 0) { k = 0.2; a.go(P.pos.x, P.pos.z, { speed: D.come, near: 0.7 }); } if (d < 1.15 && !P.busy) { o.st = 'run'; o.nophone = true; o.t = 0; dash = D.dash[1]; this.stun(a.yaw); P.look && P.look('shock', 1.2); a.solidGuy = false; a.hp = 60; a.keepUp = true; a.onHit = () => this.caught(o, D); a.char.pose.arms = 'phone'; G.sound.play('grab'); G.sound.play('order', { v: 0.5 }); G.ui.banner('', D.title, '', 'fail', 1.6); G.ui.toast(D.took, 4); } return; }
          if (P.slow && o.t > 1.3) P.slow = 0; if ((d < 1.2 && o.t > 1.6) || a.state === 'down' || a.ko || a.dead) return this.caught(o, D); if (o.t > D.sec || d > D.lose) { o.st = 'back'; back = 9; G.people.dismiss('sup_a'); G.sound.play('failed', { v: 0.6 }); G.ui.toast(D.lost, 5); return; }
          dash -= dt; next -= dt; if (stare > 0) stare -= dt; else if (next <= 0) { next = 6 + Math.random() * 4; stare = 1.7; this.say(a, [D.lines[line++ % D.lines.length]], 3); } if ((k -= dt) <= 0) { k = 0.22; if (Math.random() < 0.14) wob = (Math.random() - 0.5) * 1.6; const y = a.steer(this.away(a, wob)); a.go(a.pos.x + Math.sin(y) * 9, a.pos.z + Math.cos(y) * 9, { speed: dash > 0 ? D.dash[0] : stare > 0 ? D.stare : D.pace, near: 0.2 }); a.char.pose.arms = stare > 0 ? 'phone' : 'swing'; }
        },
        goal: () => (o.st === 'run' ? { x: a.pos.x, z: a.pos.z, y: a.pos.y, r: 1, title: D.title, text: D.goal } : null),
      }; return o;
    }
    caught(o, D) { if (this.now !== o || o.st !== 'run') return; o.nophone = false; const a = o.a, n = this.cash(D.cash); a.onHit = null; a.keepUp = false; if (!a.ko && !a.dead) { a.calmDown(); a.state = 'idle'; a.char.pose.arms = 'hands'; this.say(a, D.sorry, 4); } this.G.sound.play('grab'); this.end({ cash: n }); }

    // ================================================================== 2. a raccoon with your lunch
    raccoon(D) {
      const G = this.G, P = G.player, q = this.spot(...D.far, { hidden: true }); if (!q) return null; const b = new Beast(G, 'raccoon', q.x, q.z, 0), bag = prop('bag'); let st = 'come', dash = 0, stop = 0, next = 3.4, wob = 0, i = 0; const o = {
        beasts: [b], step: (dt) => {
          const d = hop(b.pos, P.pos), to = Math.atan2(P.pos.x - b.pos.x, P.pos.z - b.pos.z); if (st === 'come') { if (P.car || d > 45 || o.t > 14) { this.end(); this.wait = 40; return; } b.go(dt, to, D.come); if (d < 0.95 && !P.busy) { st = 'run'; o.t = 0; dash = D.dash[1]; b.g.add(bag); bag.position.set(0, 0.36, 0.62); this.stun(b.yaw); P.look && P.look('shock', 1.2); G.sound.play('grab'); G.sound.play('no'); G.ui.toast(D.took, 4.5); } return; }
          if (P.slow && o.t > 1.2) P.slow = 0; if (d < 1.25 && o.t > 1.5) { G.player.health = Math.min(100, P.health + D.health); G.stores.full = Math.min(130, G.stores.full + 25); G.sound.play('eat'); this.end({}); return; } if (o.t > D.sec || d > D.lose) { G.sound.play('failed', { v: 0.6 }); G.ui.toast(D.lost, 5); this.end(); return; }
          dash -= dt; if (stop > 0) { stop -= dt; b.look(dt, P.pos); if (stop <= 0 || d < 2.2) { stop = 0; next = lerp(D.stop[1], D.stop[1] * 1.8, Math.random()); dash = 0.7; } return; } if ((next -= dt) <= 0 && d > 5) { stop = D.stop[0]; G.ui.toast(D.stare[i++ % D.stare.length], 2.6); return; } if (Math.random() < dt * 1.2) wob = (Math.random() - 0.5) * 2; b.go(dt, this.away(b, wob), dash > 0 ? D.dash[0] : D.pace);
        },
        goal: () => (st === 'run' ? { x: b.pos.x, z: b.pos.z, y: b.pos.y, r: 0.8, title: D.title, text: D.goal } : null),
      }; return o;
    }

    // ================================================================== 3. the goose
    goose(D) {
      const G = this.G, P = G.player, M = this.mem, q = this.spot(...D.far); if (!q) return null; const b = new Beast(G, 'goose', q.x, q.z, Math.atan2(P.pos.x - q.x, P.pos.z - q.z)); let st = 'look', bites = 0, bt = 0, honk = 0; G.sound.play('goose'); G.ui.toast(M.grudge ? D.grudge : D.hint, 4); delete M.grudge; const o = {
        beasts: [b], step: (dt) => {
          const d = hop(b.pos, P.pos); if ((honk -= dt) <= 0) { honk = st === 'look' ? 1.3 : 1.7; G.sound.play('goose', { n: st === 'look' ? 1 : 2 }); } if (st === 'look') { b.open = Math.min(1, b.open + dt * 0.5); b.look(dt, P.pos); if (P.car || d > 40) { this.end(); this.wait = 40; return; } if (o.t > D.stare || d < 3) { st = 'run'; o.t = 0; o.metered = true; G.sound.play('punch', { v: 0.5 }); G.ui.toast(D.go, 3); } return; }
          if (P.car) { G.ui.toast(D.car, 5); this.end({ cash: 0, xp: Math.round(D.xp / 2), big: D.won, line: D.car }); return; } b.open = 1; b.go(dt, Math.atan2(P.pos.x - b.pos.x, P.pos.z - b.pos.z), d < 0.8 ? 0.4 : D.pace); if ((bt -= dt) <= 0 && d < 0.95 && Math.abs(P.pos.y - b.pos.y) < 0.9) { bt = 1.5; bites++; G.sound.play('slap'); if (P.health > 22) G.fight.hurt(D.bite, b, true); G.shake = Math.max(G.shake, 0.2); P.push = { x: Math.sin(b.yaw) * 3, z: Math.cos(b.yaw) * 3, t: 0.22 }; }
          G.missions.meter(D.title, `${Math.max(0, Math.ceil(D.sec - o.t))} s`, Math.max(0, 1 - o.t / D.sec), true); if (bites >= D.bites) { G.sound.play('failed', { v: 0.6 }); G.ui.toast(D.lost, 5); this.end(); return; } if (o.t > D.sec || d > D.lose) this.end({ cash: this.cash(D.cash) });
        },
        goal: () => (st === 'run' ? { x: b.pos.x, z: b.pos.z, y: b.pos.y, r: 0.8, title: D.title, text: D.goal } : null),
      }; return o;
    }

    // ================================================================== 4. Norm's wallet
    wallet(D) {
      const G = this.G, P = G.player, q = this.spot(...D.ahead, { yaw: G.rig.yaw, spread: 1.4 }); if (!q) return null; const m = { g: prop('wallet') }, n = this.cash(D.cash); m.g.position.set(q.x, q.y + 0.02, q.z); m.g.scale.setScalar(1.5); G.scene.add(m.g); let st = 'lie', a = null, k = 0; G.sound.play('chime', { v: 0.5 }); const o = {
        bits: [m], cast: ['sup_a'], step: (dt) => { if (st === 'lie') { m.g.rotation.y += dt * 0.6; if (o.t > D.wait || hop(q, P.pos) > 45) { this.end(); this.wait = 60; } return; } const d = hop(a.pos, P.pos); if ((k -= dt) <= 0) { k = 2.6; if (d > 5) { a.go(a.home.x + (Math.random() - 0.5) * 4, a.home.z + (Math.random() - 0.5) * 4, { speed: 1.2 }); a.char.pose.arms = pick(['hands', 'hipsy', 'facepalm']); } else { a.state = 'idle'; a.face(P.pos.x, P.pos.z); } } if (d > 120 || o.t > 150 || a.ko || a.dead) this.end(); },
        goal: () => (st === 'lie' ? { x: q.x, z: q.z, y: q.y, r: 0.9, title: D.title, text: D.goal } : { x: a.pos.x, z: a.pos.z, y: a.pos.y, r: 1.2, title: D.title, text: D.find }),
        act: (p) => (st === 'lie' && hop(q, p) < 1.8 ? { label: D.label, run: () => { G.sound.play('grab'); G.ui.choice(D.title, D.text.replace('%n', money(n)), [[D.give, () => { if (this.now !== o) return; const h = this.spot(...D.owner) || this.spot(12, 22) || this.spot(6, 12); m.g.visible = false; if (!h) { this.end({ cash: this.cash(D.gift) }); return; } st = 'give'; o.t = 0; a = this.actor('sup_a', D.look, h); a.home = h; G.ui.toast(D.find, 5); }], [D.keep.replace('%n', money(n)), () => { if (this.now !== o) return; G.pay(n); this.S.respect -= 2; G.sound.play('coin'); G.ui.toast(D.kept.replace('%n', money(n)), 5); this.end(); G.sleep(24000).then(() => G.playing && G.phone.text(D.from, D.guilt)); }]]); } } : st === 'give' && hop(a.pos, p) < 2.5 ? { label: D.hand, run: () => { a.state = 'idle'; a.face(P.pos.x, P.pos.z); a.char.pose.arms = 'cheer'; a.char.setFace('happy'); P.arms = 'offer'; G.sleep(900).then(() => P.arms === 'offer' && (P.arms = null)); this.say(a, [D.thanks], 5); this.end({ cash: this.cash(D.gift) }); } } : null),
      }; return o;
    }

    // ================================================================== 5. seven strangers and a song
    mob(D) {
      const G = this.G, P = G.player, L = []; const few = G.q.people < 12 ? 5 : 7; for (let i = 0; i < few; i++) { const q = this.spot(...D.far); if (q) L.push(q); } if (L.length < 4) return null; const c = { x: P.pos.x, z: P.pos.z }, y0 = G.rig.yaw, cast = L.map((q, i) => { const a = this.actor('sup_' + i, D.looks[i % D.looks.length], q), row = i < 3 ? 0 : 1, n = row ? L.length - 3 : 3, j = (row ? i - 3 : i) - (n - 1) / 2, u = j * 1.5, w = 1.7 + row * 1.5; a.at = [c.x + Math.sin(y0) * w + Math.cos(y0) * u, c.z + Math.cos(y0) * w - Math.sin(y0) * u]; a.go(...a.at, { speed: 4.6, near: 0.25 }); return a; }); let st = 'come', beat = 0, n = 0; G.sound.play('whistle'); G.ui.toast(D.hint, 5); G.sleep(2600).then(() => this.now === o && this.say(cast[0], D.say, 3)); const o = {
        cast: cast.map((a, i) => 'sup_' + i), step: (dt) => {
          for (const a of cast) if (a.state === 'idle') { const y = y0 + PI; a.head = Math.atan2(Math.sin(y), Math.cos(y)); const go = o.t > 3; if (go && a.char.pose.arms !== 'dance') { a.char.pose.arms = 'dance'; a.char.pose.bounce = 1; a.char.setFace('happy'); } } if (o.t > 3 && (beat -= dt) <= 0) { beat = 0.26; n++; G.sound.play(n % 4 === 1 ? 'thud' : n % 4 === 3 ? 'clap' : 'click', { v: n % 4 === 3 ? 0.3 : 0.45 }); }
          const gone = hop(P.pos, c) > 6.5; if (st === 'dance') { o.d += dt; P.char.pose.bounce = 1; if (Math.hypot(G.I.x, G.I.y) > 0.4 && o.d > 0.6) { st = 'come'; P.arms = null; P.char.pose.bounce = 0; o.t = 5; } G.missions.meter(D.word, `${Math.max(0, Math.ceil(D.sec - o.d))} s`, clamp(o.d / D.sec, 0, 1)); o.metered = true; if (o.d >= D.sec) { P.arms = null; P.char.pose.bounce = 0; for (const a of cast) a.char.pose.arms = 'cheer'; G.sound.play('clap'); G.event('danced', 'mob'); this.end({ cash: this.cash(D.cash) }); } return; } if (o.metered) { o.metered = false; G.missions.meter(); } if (gone || o.t > D.wait || P.car) { G.ui.toast(D.left, 4); this.end(); }
        },
        off: () => { P.char.pose.bounce = 0; }, goal: () => ({ x: c.x, z: c.z, y: P.pos.y, r: 1.4, title: D.title, text: D.goal }), act: () => (st === 'come' && o.t > 2.4 && hop(P.pos, c) < 6 ? { label: D.label, run: () => { st = 'dance'; o.d = 0; P.vel.set(0, 0, 0); P.arms = 'dance'; P.head = y0 + PI; P.look && P.look('happy', 6); } } : null),
      }; return o;
    }

    // ================================================================== 6. somebody's trunk has opened
    cash_(D) {
      const G = this.G, P = G.player, car = P.car, r = this.road(lerp(...D.ahead, Math.random()) + (car ? Math.abs(car.speed) * 2.2 : 0)) || (car ? null : (() => { const q = this.spot(12, 20, { yaw: G.rig.yaw }); return q && { ...q, tx: Math.sin(G.rig.yaw), tz: Math.cos(G.rig.yaw) }; })()); if (!r) return null; const L = [], one = Math.max(5, Math.round((D.each * this.scale) / 5) * 5); for (let i = 0; i < D.n; i++) { const u = (Math.random() - 0.5) * D.wide * 2, w = (Math.random() - 0.5) * Math.min(D.wide, (r.half || 5) * 2), x = r.x + r.tx * u - r.tz * w, z = r.z + r.tz * u + r.tx * w, y = G.world.ground(x, z, P.pos.y); if (G.world.blocked(x, y + 0.4, z, 0.3)) continue; const g = prop('bill'); g.scale.setScalar(1.35); G.scene.add(g); L.push({ g, x, z, y, p: Math.random() * 6, h: 3 + Math.random() * 3 }); } if (L.length < 6) { for (const m of L) m.g.removeFromParent(); return null; }
      let got = 0, greed = 0; G.sound.play('order'); G.ui.toast(D.hint, 4); const take = (m) => { L.splice(L.indexOf(m), 1); m.g.removeFromParent(); }; const o = {
        bits: L, metered: true, step: (dt) => {
          const v = P.car; for (const m of L.slice()) { m.h = Math.max(0, m.h - dt * 2.4); const f = Math.sin(o.t * 2 + m.p), x = m.x + Math.sin(o.t * 0.7 + m.p) * 0.5, z = m.z + Math.cos(o.t * 0.9 + m.p) * 0.5; m.g.position.set(x, m.y + 0.12 + m.h + Math.abs(f) * 0.14, z); m.g.rotation.set(f * 0.5, o.t * 0.8 + m.p, Math.cos(o.t * 1.6 + m.p) * 0.5); const near = v ? v.gap(x, z) < 0.9 : Math.hypot(P.pos.x - x, P.pos.z - z) < 1.35; if (near && m.h < 1.6) { got += one; take(m); G.sound.play('coin', { v: 0.7 }); } }
          if ((greed -= dt) <= 0) { greed = 0.8; for (const p of G.people.crowd) { if (!L.length || p.foe || p.ko || p.greed || !['walk', 'idle'].includes(p.state)) continue; const d = Math.hypot(p.pos.x - r.x, p.pos.z - r.z); if (d > 26 || Math.random() < 0.4) continue; const m = pick(L); p.greed = true; const was = p.wise; p.wise = true; p.go(m.x, m.z, { speed: 4.2, near: 0.8, then: () => { if (L.includes(m)) { take(m); p.char.pose.arms = 'cheer'; } p.greed = false; p.wise = was; G.sleep(700).then(() => { if (!p.gone && p.state === 'idle') { p.char.pose.arms = 'swing'; p.state = 'walk'; p.goalS = null; } }); } }); } }
          G.missions.meter(D.meter, got ? '+' + money(got) : `${Math.max(0, Math.ceil(D.sec - o.t))} s`, Math.max(0, 1 - o.t / D.sec)); if (L.length && o.t < D.sec && Math.hypot(P.pos.x - r.x, P.pos.z - r.z) < 110) return; if (got) this.end({ cash: got }); else { G.ui.toast(D.none, 6); this.end(); }
        }, goal: () => ({ x: r.x, z: r.z, y: 0, r: 5, title: D.title, text: P.car ? D.goalcar : D.goal, flat: true }),
      }; return o;
    }

    // ================================================================== 7. a robbery, sort of
    mugger(D) {
      const G = this.G, P = G.player, q = this.spot(...D.far); if (!q) return null; const a = this.actor('sup_a', D.look, q), n = Math.min(this.S.cash, this.cash(D.ask)); let st = 'come', k = 0; const mad = () => { if (st === 'fight' || this.now !== o) return; st = 'fight'; a.solidGuy = false; this.say(a, [D.mad], 3); a.rage({ hp: D.hp, power: D.power, quit: 40 }); a.onOut = () => this.now === o && this.end({ cash: this.cash(D.cash) }); }; const o = {
        cast: ['sup_a'], step: (dt) => {
          const d = hop(a.pos, P.pos); if (st === 'fight') { if (a.ko || a.dead) return; if (P.health < 26) { const m = Math.min(this.S.cash, n); a.calmDown(); if (m) G.pay(-m); P.health = Math.max(P.health, 40); G.ui.toast(D.beat.replace('%n', money(m)), 7); this.end(); return; } if (d > 42 || P.car && d > 25 || !a.foe) { if (a.foe) a.calmDown(); G.ui.toast(D.run, 5); this.end(); } return; } if (d > 45 || o.t > 40) { this.end(); return; } if (P.car && st === 'come') { this.end(); this.wait = 40; return; }
          if (st === 'come') { if ((k -= dt) <= 0) { k = 0.3; a.go(P.pos.x, P.pos.z, { speed: d > 8 ? 3.6 : 2.2, near: 1.5 }); } if (d < 2.2) { st = 'ask'; o.t = 0; a.state = 'idle'; a.char.pose.arms = 'point'; a.onHit = mad; G.sound.play('no'); G.ui.banner('', D.title, '', 'fail', 1.6); this.say(a, D.say, 5); } return; } a.face(P.pos.x, P.pos.z); if (o.t > D.wait || d > 7) mad();
        },
        goal: () => (st === 'come' ? null : { x: a.pos.x, z: a.pos.z, y: a.pos.y, r: 0.9, title: D.title, text: st === 'ask' ? D.label.replace('%n', money(n)) + '?' : '' }),
        act: (p) => (st === 'ask' && n > 0 && hop(a.pos, p) < 3.4 ? { label: D.label.replace('%n', money(n)), run: () => { G.pay(-n); G.sound.play('coin'); P.arms = 'offer'; G.sleep(800).then(() => P.arms === 'offer' && (P.arms = null)); G.ui.toast(D.gave, 6); a.onHit = null; this.end(); } } : null),
      }; return o;
    }

    // ================================================================== 8. people who know who you are
    fans(D) {
      const G = this.G, P = G.player, L = D.looks.map(() => this.spot(...D.far)).filter(Boolean); if (L.length < 2) return null; const cast = L.map((q, i) => this.actor('sup_' + i, D.looks[i], q)); let k = 0, st = 'come'; G.ui.toast(D.hint, 4.5); const o = {
        cast: cast.map((a, i) => 'sup_' + i), step: (dt) => {
          if (P.car || o.t > D.wait + 4) { G.ui.toast(D.left, 4); this.end(); return; } if (st === 'snap') return; if ((k -= dt) <= 0) { k = 0.25; let in_ = 0; cast.forEach((a, i) => { const y = G.rig.yaw + PI + (i - 1) * 0.75, x = P.pos.x + Math.sin(y) * 1.5, z = P.pos.z + Math.cos(y) * 1.5, d = Math.hypot(a.pos.x - x, a.pos.z - z); if (d > 0.9) { a.go(x, z, { speed: clamp(d, 1.6, 5), near: 0.4 }); a.char.pose.arms = 'swing'; } else { in_++; a.state = 'idle'; a.face(P.pos.x, P.pos.z); a.char.pose.arms = i ? 'cheer' : 'phone'; a.char.setFace('happy'); } }); if (in_ && !o.said) { o.said = 1; G.sound.play('chime', { v: 0.5 }); this.say(cast[1] || cast[0], D.say, 4); } }
        }, goal: () => ({ x: cast[0].pos.x, z: cast[0].pos.z, y: cast[0].pos.y, r: 1, title: D.title, text: D.goal }),
        act: () => (st === 'come' && cast.some((a) => hop(a.pos, P.pos) < 2.6) ? { label: D.label, run: () => { st = 'snap'; P.arms = 'flex'; P.vel.set(0, 0, 0); P.look && P.look('smug', 3); for (const a of cast) { a.state = 'idle'; } G.sleep(900).then(() => { if (this.now !== o) return; G.sound.play('shutter'); G.ui.flash(); G.sleep(900).then(() => { if (P.arms === 'flex') P.arms = null; if (this.now === o) this.end({}); }); }); } } : null),
        off: () => { if (P.arms === 'flex') P.arms = null; },
      }; return o;
    }

    // ================================================================== 9. geese have the right of way
    crossing(D) {
      const G = this.G, P = G.player, v = P.car, r = this.road(30 + Math.abs(v.speed) * 2.6, (e) => e.half < 12); if (!r || Math.abs(v.speed) < 3) return null; const side = Math.random() < 0.5 ? 1 : -1, nx = -r.tz * side, nz = r.tx * side, off = r.half + 1.4, L = []; for (let i = 0; i < D.n; i++) { const u = off + i * 1.15; const b = new Beast(G, 'goose', r.x + nx * u, r.z + nz * u, Math.atan2(-nx, -nz)); b.u = u; b.pace = 1.25; L.push(b); } const far = -off - 2.4, gx = r.x + nx * 0.4 + r.tx * 1.5, gz = r.z + nz * 0.4 + r.tz * 1.5, a = this.actor('sup_a', D.guard, { x: gx, z: gz, y: G.world.ground(gx, gz, 0) }); a.char.hold(prop('stop'), 'R'); a.char.pose.arms = 'up'; a.head = Math.atan2(-r.tx, -r.tz); this.flock = L; let stood = 0, talk = 0, honk = 1; G.sound.play('goose'); G.ui.toast(D.hint, 4.5); const o = {
        cast: ['sup_a'], beasts: L, st: 0, step: (dt) => {
          const car = P.car; if ((honk -= dt) <= 0) { honk = 2.2 + Math.random() * 2; G.sound.play('goose', { n: 1, x: r.x, z: r.z }); } if (talk > 0) talk -= dt; let all = true; L.forEach((b, i) => { const lead = i ? L[i - 1].u : -1e9, go = talk <= 0 && b.u > far && (lead <= far || b.u - lead > 0.95); b.speed = go ? b.pace : 0; if (go) b.u -= b.pace * dt; if (b.u > far) all = false; b.pos.x = r.x + nx * b.u; b.pos.z = r.z + nz * b.u; b.pos.y = G.world.ground(b.pos.x, b.pos.z, 0); b.yaw = dampAngle(b.yaw, talk > 0 && car ? Math.atan2(car.pos.x - b.pos.x, car.pos.z - b.pos.z) : Math.atan2(-nx, -nz), 7, dt); b.move(dt); });
          const p = P.car ? P.car.pos : P.pos, d = Math.hypot(p.x - r.x, p.z - r.z); if (car && Math.abs(car.speed) > 1.5 && L.some((b) => car.gap(b.pos.x, b.pos.z) < 0.5)) { for (let i = 0; i < 12; i++) G.fx.puff(r.x + (Math.random() - 0.5) * 4, 0.8, r.z + (Math.random() - 0.5) * 4, 0, 1.4, 0, 0.08, 1.2, 0xe3d8c4, 0.2); for (let i = 0; i < 3; i++) G.sound.play('goose', { n: 3 }); this.mem.grudge = 1; a.char.pose.arms = 'facepalm'; G.ui.toast(D.bad, 6); this.end(); return; }
          if (car && d < 28 && Math.abs(car.speed) < 0.8) stood += dt; if (d > 95 || o.t > D.wait) { this.end(); return; } if (all) { if (stood > 2) this.end({ cash: D.cash }); else this.end(); }
        }, honked: () => { if (talk <= 0) { talk = 3.5; G.ui.toast(D.horn, 4); G.sound.play('goose', { n: 3 }); } },
        goal: () => ({ x: r.x - r.tx * 7, z: r.z - r.tz * 7, y: 0, r: 3, title: D.title, text: D.goal, flat: true }),
      }; return o;
    }

    // ================================================================== 10. a stranger with an engine
    race(D) {
      const G = this.G, P = G.player, v = P.car, S = this.S; if (v.speed < 3 || v.spec.air || ['streetcar', 'bus', 'plow', 'truck', 'bobtruck', 'tank'].includes(v.id)) return null; const s0 = Math.sin(v.yaw), c0 = Math.cos(v.yaw), M = G.map.places, all = Object.keys(M).filter((k) => { const p = M[k]; if (!p.door || !p.name || !D.finish.includes(p.icon) || G.shut(p.door.x, p.door.z)) return false; const dx = p.door.x - v.pos.x, dz = p.door.z - v.pos.z, d = Math.hypot(dx, dz); return d > D.len[0] * 0.8 && d < D.len[1] && (dx * s0 + dz * c0) / d > 0.45; });
      let L = null, to = null, i0 = 0; for (let n = 0; n < 6 && all.length && !L; n++) { const id = all.splice((Math.random() * all.length) | 0, 1)[0], q = ST.raceLine(G.map, { at: [v.pos.x, v.pos.z, v.yaw], path: [[M[id].door.x, M[id].door.z]] }); if (q.length < 60) continue; const far = Math.max(D.ahead[0], v.speed * 4.2), k = q.findIndex((a) => a.s > far); if (k < 0 || q[k].s > D.ahead[1] + 60 || q[q.length - 1].s - q[k].s < D.len[0] || q[q.length - 1].s - q[k].s > D.len[1] * 1.35) continue; if (q[4].dx * s0 + q[4].dz * c0 < 0.7 || q.slice(0, k + 6).some((a) => a.y > 1.5) || q[k].dx * q[k + 5].dx + q[k].dz * q[k + 5].dz < 0.9) continue; L = q; i0 = k; to = M[id].name; } if (!L) return null;
      const X = L[i0], quick = S.mission >= D.fastm && v.spec.top > 175, [type, color] = pick(quick ? D.fast : D.cars), name = pick(D.names), yaw = Math.atan2(X.dx, X.dz), n = Math.round(clamp(S.cash * D.stake[0], D.stake[1], D.stake[2]) / 50) * 50, bet = S.cash >= n ? n : 0, end = L[L.length - 1].s - X.s, T0 = (t) => t.replaceAll('%p', name).replaceAll('%n', money(bet)).replaceAll('%q', to);
      G.clearSpot(X.x, X.z, 6); const r = G.fleet.spawn(type, { x: X.x - X.dz * 1.2, z: X.z + X.dx * 1.2, yaw, color: color ? parseInt(color.slice(1), 16) : undefined }); r.keep = r.hold = r.on = true; r.driver = true; r.roads = G.roads; let st = 'wait', rev = 1.2, Q = null, me = null, line = null, marks = [], next = 0, out = 0, slow = 0; G.sleep(900).then(() => this.now === o && G.sound.horn(r)); G.ui.toast(pick(D.hint), 5);
      const track = (q, p, W) => { let b = 1e9, j = q.i; for (let i = Math.max(0, q.i - 6); i < Math.min(line.length, q.i + W); i++) { const d = Math.hypot(line[i].x - p.x, line[i].z - p.z); if (d < b) { b = d; j = i; } } q.i = j; q.s = line[j].s; return b; };
      const go = async () => {
        st = 'grid'; o.busy = o.cops = true; const c = P.car; line = L.slice(i0).map((a) => ({ ...a, s: a.s - X.s })); G.busy = true; await G.ui.wipe('', '', () => { if (this.now !== o || P.car !== c) return; const w = X.room ? -Math.max(3.2, X.room) : 0, b = X.room ? 0 : 8.5; r.place(X.x, X.z, yaw); G.clearSpot(X.x - X.dz * w - X.dx * b, X.z + X.dx * w - X.dz * b, 5); c.place(X.x - X.dz * w - X.dx * b, X.z + X.dx * w - X.dz * b, yaw); c.vel.set(0, 0, 0); c.hp = Math.max(c.hp, 60); G.rig.behind(true); G.traffic.rush = 0.5; }, 160); G.busy = false; if (this.now !== o || P.car !== c) return this.lost(o, D, bet, T0);
        G.locked = true; try { for (const w of D.go) { if (this.now !== o) return; G.ui.banner('', w, '', '', 0.75); G.sound.play(w === 'GO' ? 'goal' : 'beep'); if (w === 'GO') break; await G.sleep(720); } } finally { G.locked = false; } if (this.now !== o) return; o.t = 0; o.metered = true; me = { i: 0, s: 0 }; Q = { name, v: r, i: 0, s: 0, k: 0, lat: 0, pace: clamp((c.spec.top / 3.6) * D.pace[0], D.pace[1], D.pace[2]) }; marks = []; for (let s = 180; s < end - 110; s += 180) marks.push(s); marks.push(end - 5); st = 'run'; o.car = c;
      };
      const o = {
        line: () => line, step: (dt) => {
          if (st === 'wait') { const d = hop(r.pos, v.pos); if (d < 60 && (rev -= dt) <= 0) { rev = 1.6 + Math.random(); G.sound.horn(r); } if (P.car !== v || d > 190 || o.t > D.wait) { if (P.car === v) G.ui.toast(T0(D.gone), 5); this.end(); } return; } if (st !== 'run') return;
          const near = track(me, P.pos, 20), on = P.car === o.car && !o.car.gone; track(Q, r.pos, 14); if (!Q.done && Q.s >= end - 8) { Q.done = 1; G.sound.horn(r); } G.missions.rival(Q, dt, line, me.s, [Q]); out = !on || near > 75 ? out + dt : 0; if (out > (on ? 7 : 12)) return this.lost(o, D, bet, T0); if (Q.done && (slow += dt) > 0.6) { this.pay(-bet); G.sound.play('failed'); G.ui.banner(D.title, T0(D.lose), T0(D.loseline), 'fail', 4.6); this.end(); return; }
          while (next < marks.length && me.s >= marks[next] - 9 && near < line[me.i].half * 1.7 + 6) { next++; if (next < marks.length) G.sound.play('beep'); } if (next >= marks.length) { G.stats.races = (G.stats.races || 0) + 1; this.S.respect += 1; this.end({ cash: bet, line: T0(D.wonline) }); return; } G.missions.meter(D.place[Q.s > me.s ? 1 : 0], `${Math.max(0, Math.round((end - me.s) / 10) * 10)} m`, me.s / end);
        },
        off: () => { G.traffic.rush = 1; r.hold = r.on = false; r.driver = null; r.keep = false; if (!r.gone) G.strays.add(r); },
        goal: () => { if (st === 'run') { if (P.car !== o.car) return { x: o.car.pos.x, z: o.car.pos.z, y: 0, r: 2, title: D.title, text: D.back, car: o.car }; const g = line[Math.min(line.length - 1, Math.round(marks[Math.min(next, marks.length - 1)] / 6))]; return { x: g.x, z: g.z, y: g.y, r: 7, title: T0(D.to), text: next === marks.length - 1 ? D.last : T0(Q.s > me.s ? D.front : D.behind), flat: true }; } return st === 'wait' ? { x: r.pos.x, z: r.pos.z, y: 0, r: 5, title: D.title, text: T0(D.goal), flat: true } : { x: L[i0 + 5].x, z: L[i0 + 5].z, y: L[i0 + 5].y, r: 4, title: T0(D.to), text: D.grid, flat: true }; },
        actcar: () => (st === 'wait' && hop(r.pos, v.pos) < 15 && Math.abs(v.speed) < 9 ? { label: T0(bet ? D.label : D.honour), run: go } : null),
      }; return o;
    }
    pay(n) { if (n) this.G.pay(n); }
    lost(o, D, bet, T0) { if (this.now !== o) return; this.pay(-bet); this.G.sound.play('failed'); this.G.ui.toast(T0(D.lost), 6); this.end(); }

    // ================================================================== 11. a man with a bag
    getaway(D) {
      const G = this.G, P = G.player, v = P.car; if (!G.fares.fit(v) || Math.abs(v.speed) > 9 || v.id === 'cargo') return null; const r = this.road(4); if (!r) return null; const q = this.spot(...D.far, { from: v.pos }); if (!q) return null; const a = this.actor('sup_a', D.look, q); let st = 'come', k = 0, out = 0, seen = 0; a.char.hold(prop('bag'), 'R'); this.say(a, D.say, 5); G.sound.play('whistle'); const o = {
        cast: ['sup_a'], step: (dt) => {
          if (st === 'come') { const d = hop(a.pos, v.pos); if (P.car !== v || d > 48 || o.t > D.wait) { G.ui.toast(D.left, 5); this.end(); return; } if ((k -= dt) <= 0) { k = 0.3; if (d > 2.7) a.go(v.pos.x, v.pos.z, { speed: 5.6, near: 2.5 }); else { a.state = 'idle'; a.face(v.pos.x, v.pos.z); a.char.pose.arms = 'fist'; } if (d < 4 && !o.said) { o.said = 1; this.say(a, D.say, 4); } } return; }
          out = P.car === v ? 0 : out + dt; if (v.gone || v.hp <= 0 || out > 9) { G.ui.toast(D.lost, 5); this.end(); return; } o.metered = true; G.missions.meter(D.title, D.goal, G.police.stars ? (G.police.lost || 0) / G.police.cool : 1); if (G.police.stars) seen = 1; else if (seen || o.t > 6) { const c = Math.cos(v.yaw), s = Math.sin(v.yaw), b = this.actor('sup_a', D.look, { x: v.pos.x - c * 2, z: v.pos.z + s * 2, y: v.pos.y }); b.char.hold(prop('bag'), 'R'); b.hurry = 4.5; G.sound.play('door'); this.end({ cash: this.cash(D.cash) }); }
        },
        actcar: () => (st === 'come' && hop(a.pos, v.pos) < 3.6 && Math.abs(v.speed) < 3 ? { label: D.label, run: () => { st = 'ride'; o.cops = true; o.t = 0; G.people.dismiss('sup_a'); G.sound.play('door'); G.ui.toast(D.in, 5); G.police.atLeast(D.stars); } } : null),
        goal: () => (st === 'come' ? { x: a.pos.x, z: a.pos.z, y: 0, r: 1, title: D.title, text: D.label + '?' } : null),
      }; return o;
    }
  }
  ST.Surprise = Surprise; ST.Beast = Beast;
})();

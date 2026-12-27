/* More things a mission can ask for: choices, bills, fights, chases in both directions, a driving test, and a car with a brick in it.
   Each one is a verb that data/missions.json can use, like the ones in missions.js. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, Kit } = ST, PI = Math.PI, V3 = T.Vector3, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  Object.assign(M, {
    /** steps can belong to one side of a choice: "when": ["m04", "buy"] */
    fits(s) { return !s.when || this.G.save.flags[s.when[0]] === s.when[1]; },
    async do_choice(s) { const G = this.G; let got = null; await this.sleep(0.2); G.ui.choice(s.title, s.text, s.options.map((o) => [o.label, () => (got = o)])); await this.until(() => got); G.save.flags[s.flag] = got.set; G.dirty(); },
    /** money leaves. You pay what you have; nobody gets stuck for being poor. */
    async do_bill(s) { const G = this.G, n = this.now.replay ? 0 : Math.min(G.save.cash, s.amount); G.pay(-n); G.sound.play('coin'); G.ui.banner('', `−${ST.money(s.amount)}`, s.text, '', 3); if (s.flag && !this.now.replay) G.save.flags[s.flag] = (G.save.flags[s.flag] || 0) + s.amount; await this.sleep(2.2); document.getElementById('banner').hidden = true; },
    /** something for good: a licence, a grudge */
    async do_give(s) { const G = this.G, S = G.save; if (s.licence && !(S.licence === 'real' && s.licence === 'fake')) S.licence = s.licence; if (s.gang) for (const k in s.gang) S.gangs[k] = (S.gangs[k] || 0) + s.gang[k]; if (s.relation) for (const k in s.relation) S.relations[k] = (S.relations[k] || 0) + s.relation[k]; if (s.cash && !this.now.replay) G.pay(s.cash); if (s.flags) Object.assign(S.flags, s.flags); if (s.banner) { G.sound.play('passed'); G.ui.banner(...s.banner, 'done', 3.6); await this.sleep(2.6); document.getElementById('banner').hidden = true; } if (s.heal) G.player.health = 100; G.dirty(); },
    async do_wanted(s) { this.G.police.atLeast(s.stars); },
    async do_text(s) { this.G.phone.text(s.from, s.text); },
    /** cut to a little later, somewhere near */
    async do_cut(s) { const G = this.G; G.busy = true; await G.ui.wipe(s.title || '', s.sub || '', () => { if (s.hour) G.world.setHour(s.hour); if (s.weather) G.world.setWeather(s.weather, true); if (s.dismiss) for (const id of s.dismiss) G.people.dismiss(id); if (s.drop) for (const id of s.drop) { const v = this.cars[id]; if (v) { if (G.player.car === v) G.player.leave(true); G.fleet.remove(v); delete this.cars[id]; } } if (s.cars) for (const c of s.cars) this.putCar(c, true); if (s.player) { const p = this.pos(s.player); if (G.player.car) G.player.leave(true); G.player.warp(p.x, p.z, p.yaw); G.rig.behind(true); G.settle(); } if (s.cast) this.putCast(s.cast, true); }, 700); G.busy = false; },

    // ---------------------------------------------------------------- a fight
    /** everybody in the list wants a word. It is over when they are all sitting down. */
    async do_fight(s) {
      const G = this.G, P = G.player; if (P.car) P.leave(true); const L = s.crew.map(([id, look, gear, spot, tough], i) => { const at = spot && (spot.car ? this.cars[spot.car].at(spot.side[0], spot.side[1]) : Array.isArray(spot) && !G.indoors ? this.pos(spot) : G.rooms.spot(spot)), old = G.people.actors[id], a = G.rig.yaw + (i - (s.crew.length - 1) / 2) * 0.75; let r = 8, x, z; do { x = P.pos.x + Math.sin(a) * r; z = P.pos.z + Math.cos(a) * r; r -= 1; } while (r > 3 && G.world.blocked(x, 0.9, z, 0.4)); if (at) { x = at.x; z = at.z; } const p = old || G.people.actor(id, look, x, z, at ? at.yaw : a + PI, { voice: ST.voices[look] ? look : 'flower1', ...(G.indoors ? { y: 0, floor: 0 } : {}) }); p.crew = true; p.keepUp = true; p.beaten = false; p.mount = null; p.state = 'idle'; p.char.pose.arms = 'swing'; return [p, gear, tough]; });
      for (const [p] of L) p.face(P.pos.x, P.pos.z); if (s.lines) await G.talk(s.lines, { cam: s.cam }); if (!this.now || this.now.dead) throw STOP; for (const [p, gear, tough] of L) { p.arm(gear || null); p.rage({ hp: tough || s.hp || 40, power: (s.power || 6), quit: 1e9 }); p.onOut = () => (p.beaten = true); } G.tip('hit', 6); const left = () => L.filter(([p]) => !p.beaten && !p.gone).length;
      const top = s.boss && L.find((q) => q[2]); await this.until(() => { const n = left(); if (!n) return true; if (top) { const q = clamp(top[0].beaten ? 0 : top[0].hp / top[2], 0, 1); this.meter(s.boss, `${Math.ceil(q * 100)}%`, q, q < 0.35); } const far = L.find(([p]) => !p.beaten); if (hop(far[0].pos, P.pos) > 34) G.setGoal({ x: far[0].pos.x, z: far[0].pos.z, y: 0, r: 2, text: 'Go back and finish this' }); else { if (G.goal) G.setGoal(null); G.ui.goal(this.title, `${s.text} (${n} left)`); } for (const [p] of L) if (!p.beaten && p.state === 'idle') p.rage({ hp: p.hp, power: s.power || 6, quit: 1e9 }); return false; }); if (top) this.meter(); G.setGoal(null); G.ui.goal(); G.sound.play('goal'); for (const [p] of L) { p.foe = false; p.arm(null); p.onOut = null; } await this.sleep(1.4);
    },

    // ---------------------------------------------------------------- being chased
    async do_flee(s) {
      const G = this.G, P = G.player, g = G.people.actors[s.who]; if (!g) return; g.wise = true; g.crew = true; let t = 0, near = 0, far = 0; G.sound.play('whistle'); G.setGoal(null); const slow = { easy: 0.86, normal: 1, hard: 1.08 }[G.save.difficulty] || 1; let out = '';
      await this.until((dt) => { t += dt; const d = hop(g.pos, P.pos); if (s.to) { const q = this.pos(s.to); if (hop(q, P.pos) < s.r && d > 2) return true; G.setGoal({ x: q.x, z: q.z, y: 0, r: s.r, text: s.text, flat: true }); } else G.ui.goal(this.title, s.text); if (g.state !== 'down' && g.state !== 'rise' && g.state !== 'stagger') g.go(P.pos.x, P.pos.z, { speed: (t > s.tired ? 2.4 : s.speed) * slow * (d < 5 ? 0.94 : 1), near: 0.5 }); if (!G.sound.limit('huff', 5200)) G.people.bark(g, t > s.tired ? 'huff' : 'staff', true); near = d < (P.car ? 2.4 : 1.15) && (!P.car || Math.abs(P.car.speed) < 2.5) && P.down <= 0 ? near + dt : 0; if (near > 0.45) { out = 'caught'; return true; } far = d > s.far ? far + dt : 0; return far > 0.8 || t > s.tired + 16; });
      if (out) { this.fail(s.fail); throw STOP; } g.wise = false; g.go(g.pos.x, g.pos.z, { speed: 0.1 }); G.setGoal(null); G.ui.goal(); G.sound.play('goal'); await this.sleep(0.6);
    },

    // ---------------------------------------------------------------- chasing
    /** somebody else on your bike */
    mount(p, v) { p.mount = v; v.rider = p; v.hold = true; v.keep = true; const A = p.char.pose; A.sit = 1; A.hip = -1.02; A.knee = 1.2; A.spread = 0.12; A.lean = 0.24; A.arms = 'bars'; p.char.sit = 1; p.wise = true; p.ride = v; },
    dismount(p) { const v = p.mount; if (!v) return; p.mount = p.ride = v.rider = null; v.hold = false; const A = p.char.pose; A.sit = 0; A.hip = A.knee = A.spread = A.lean = 0; A.arms = 'swing'; p.char.sit = 0; },
    async do_steal(s) { const G = this.G, v = this.cars[s.car]; let p = G.people.actors[s.who]; if (!p) p = G.people.actor(s.who, s.look, v.pos.x, v.pos.z, v.yaw, { voice: s.look }); if (G.player.car === v) G.player.leave(true); p.pos.copy(v.pos); p.yaw = p.head = v.yaw; this.mount(p, v); p.go(s.path[0][0], s.path[0][1], { speed: 3.2, near: 2.5 }); G.sound.play('chime', { v: 0.4 }); G.player.lookAt = p.pos; if (s.lines) { G.chat(s.lines); await this.sleep(2.2); } G.player.lookAt = null; },
    async do_chase(s) {
      const G = this.G, P = G.player, p = G.people.actors[s.who], v = this.cars[s.car]; let i = 0, t = 0, lost = 0, said = false, hit = false; p.crew = true; p.onHit = () => (hit = true); const L = s.path;
      await this.until((dt) => {
        t += dt; const d = hop(p.pos, P.pos), q = L[i]; if (Math.hypot(q[0] - p.pos.x, q[1] - p.pos.z) < 5) i = i + 1 < L.length ? i + 1 : s.loop || 0; const low = t > s.low; if (low && !said) { said = true; if (s.dying) G.chat(s.dying); } const k = low ? 0.55 : d < 6 ? 1.06 : d > 26 ? 0.72 : 1; p.go(L[i][0], L[i][1], { speed: s.speed * k, near: 0.5 }); G.setGoal({ x: p.pos.x, z: p.pos.z, y: p.pos.y, r: 1, text: s.text, car: v });
        lost = d > s.lose ? lost + dt : 0; if (lost > 5) { hit = false; return true; } if (d < 1.9 && !P.car) hit = true; if (P.car && P.car !== v && P.car.gap(p.pos.x, p.pos.z) < 0.6) hit = true; return hit;
      }); G.setGoal(null); p.onHit = null; if (!hit) { this.fail(s.fail); throw STOP; } this.dismount(p); p.wise = false; G.sound.play('crash', { power: 0.5, v: 0.8 }); G.shake = 0.25; const a = p.yaw; p.solidGuy = false; p.keepUp = true; p.fall(Math.sin(a) * 4, Math.cos(a) * 4, 2.6); p.solidGuy = true; v.vel.set(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5); G.ui.banner('', 'GOT HIM', 'He slid a surprisingly long way.', 'done', 2); await this.sleep(2);
    },

    // ---------------------------------------------------------------- the driving test
    /** start or end the part where every mistake is written down */
    async do_exam(s) { this.exam = s.on ? this.sheet() : null; if (s.on) this.G.ui.toast('The examiner clicks a pen.'); },
    sheet() { return { n: 0, max: { easy: 6, normal: 4, hard: 3 }[this.G.save.difficulty] || 4, wait: 0, node: null }; },
    fault(why) { const E = this.exam, G = this.G; if (!E || E.wait > 0) return; E.wait = 3.2; E.n++; G.sound.play('no'); G.ui.toast(`Fault ${E.n} of ${E.max}: ${why}`, 3); G.chat([['m04_exam_sigh_01', 'm04_exam_sigh_02', 'm04_exam_sigh_03'][E.n % 3]], { soft: true }); if (E.n >= E.max) this.fail('Too many faults. She used the whole pen.'); },
    marking(dt) {
      const E = this.exam, G = this.G, v = G.player.car; if (!E) return; E.wait -= dt; if (!v) return; if (this.heard.crash > 1.6) this.fault('you touched something.'); this.heard.crash = 0; const near = G.map.nearest(v.pos.x, v.pos.z), k = Math.abs(v.kmh); if (near && near.d < near.e.half + 3) { const slow = this.limit && near.e.name === this.limit.road, top = slow ? this.limit.kmh : near.e.speed * 3.6 + 28; E.fast = k > top + 4 ? (E.fast || 0) + dt : 0; if (E.fast > 1) { E.fast = 0; this.fault(slow ? `${Math.round(k)} in the bingo zone.` : `${Math.round(k)}. That is a number, not a goal.`); } }
      const n = G.map.nodes.find((q) => q.signal && !q.quiet && Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < q.half + 1); if (!n) E.node = null; else if (E.node !== n) { E.node = n; const back = G.map.nearest(v.pos.x - Math.sin(v.yaw) * (n.half + 9), v.pos.z - Math.cos(v.yaw) * (n.half + 9)); if (k > 14 && back && n.edges.includes(back.e) && G.roads.state(n, back.e) === 'r') this.fault('that light was red.'); }
    },
    /** between two parked cars, with feeling */
    async do_park(s) {
      const G = this.G, P = G.player, q = this.nearCurb(s.near), sn = Math.sin(q.yaw), cs = Math.cos(q.yaw), gap = { easy: 7.8, normal: 7.2, hard: 6.6 }[G.save.difficulty] || 7.2, v = this.cars[s.car]; s.with.forEach(([id, type], i) => { const k = i ? 1 : -1; this.putCar([id, type, q.x + sn * gap * k, q.z + cs * gap * k, q.yaw], true); }); const k = new Kit(), g = new T.Group(); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(a * 1.35, 0, b * 3.1, 0.14, 0.05, 1, 0xf3b429, { glow: 1.4, ol: 0 }); k.box(a * 0.9, 0, b * 3.6, 1, 0.05, 0.14, 0xf3b429, { glow: 1.4, ol: 0 }); } g.add(k.build()); g.position.set(q.x, G.world.ground(q.x, q.z, 0) + 0.06, q.z); g.rotation.y = q.yaw; G.scene.add(g); this.props.box = g; let ok = 0;
      await this.until((dt) => { const c = P.car; if (c !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: 'Get back in the car', car: v }); return false; } const dx = v.pos.x - q.x, dz = v.pos.z - q.z, along = dx * sn + dz * cs, side = dx * cs - dz * sn, turn = Math.abs(wrap(v.yaw - q.yaw)), tilt = Math.min(turn, Math.abs(turn - PI)), d = Math.hypot(dx, dz), inside = Math.abs(along) < 1.6 && Math.abs(side) < 1.25 && tilt < 0.28; G.setGoal({ x: q.x, z: q.z, y: 0, r: 1.6, text: d > 16 ? s.text : inside ? 'That is it. Stop.' : tilt >= 0.28 && d < 3 ? 'Straighten out' : Math.abs(along) < 2 && d < 5 ? 'Closer to the curb' : 'Between the two cars', flat: true }); ok = inside && Math.abs(v.speed) < 0.35 ? ok + dt : 0; return ok > 0.7; }); g.removeFromParent(); delete this.props.box; G.setGoal(null); G.sound.play('ding'); for (const [id] of s.with) { const c = this.cars[id]; if (c) { c.keep = false; G.strays && G.strays.add && G.strays.add(c); delete this.cars[id]; } }
    },

    // ---------------------------------------------------------------- the brick
    /** somebody walks into the scene without a cut. side: next to a car */
    async do_cutin(s) { const G = this.G; if (s.leave) { const p = G.people.actors[s.leave]; if (p) { p.ghost = true; p.go(p.pos.x - 14, p.pos.z - 10, { speed: 5.4, near: 1, then: () => G.people.dismiss(s.leave) }); } } for (const c of s.cast) { if (c[2] === 'side') { const v = this.cars[s.car], q = v.at(-v.hw - 2.6, v.hl + 1.6); this.putCast([[c[0], c[1], q.x, q.z, v.yaw - PI / 2]], true); } else this.putCast([c], true); } await this.sleep(0.4); },
    /** hold the brake long enough and it comes loose */
    async do_kick(s) { const G = this.G, P = G.player, v = this.cars[s.car]; let t = 0; await this.until((dt) => { if (P.car !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: 'Get back in the car', car: v }); return false; } const p = this.pos(s.at), d = hop(v.pos, p); if (d > s.r) { G.setGoal({ x: p.x, z: p.z, y: 0, r: 5, text: s.text, flat: true }); t = 0; return false; } G.setGoal(null); G.ui.goal(this.title, s.text); t = G.I.brake > 0.3 && Math.abs(v.speed) < 2 ? t + dt : Math.max(0, t - dt); return t > 0.9; }); v.stuck = 0; v.vel.set(0, 0, 0); if (G.police.stars) { G.police.clear(); G.sound.play('clear'); } G.setGoal(null); G.ui.goal(); G.sound.play('thud'); G.shake = 0.3; const q = v.at(v.hw + 0.8, 0.4); G.fx.burst(q.x, 0.8, q.z, 14, { speed: 3, size: 0.12, up: 3, color: 0xa8452a }); G.ui.banner('', 'THE BRICK IS OUT', 'It has seen things.', 'done', 2.2); await this.sleep(2.2); },
    async do_brick(s) { const v = this.cars[s.car]; if (v) { v.stuck = s.on ? 1 : 0; if (s.on) { this.G.sound.play('thud'); this.G.shake = 0.3; } } },
    /** a set of wheels for a mission you came to on foot */
    mansion(at) { return this.G.city.mansions.reduce((a, b) => (Math.hypot(a.x - at[0], a.z - at[1]) < Math.hypot(b.x - at[0], b.z - at[1]) ? a : b)); },
  });
})();

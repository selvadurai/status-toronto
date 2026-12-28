/* Act 2's verbs: stripping cars, a police check, a wedding with a DJ who turns round, somebody's uncle in the mirror, and being small
   behind furniture. data/missions.json says who, where and how many. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, pick, Kit } = ST, PI = Math.PI, V3 = T.Vector3, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), $ = (id) => document.getElementById(id), _a = new V3(), _b = new V3();
  /** hold the old version of a verb and do something first */
  const wrapV = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };

  /** what comes off a car, and how it looks in your arms */
  const PART = {
    wheels: () => { const k = new Kit(); for (const x of [-0.16, 0.16]) { k.put(ST.g.cyl(0.33, 0.33, 0.22, 18), 0x232126, { p: [x, 0.33, 0], r: [0, 0, PI / 2] }); k.put(ST.g.cyl(0.2, 0.2, 0.24, 12), 0xb9c0c4, { p: [x, 0.33, 0], r: [0, 0, PI / 2], ol: 0.3 }); } return k; },
    door: (c) => { const k = new Kit(); k.rbox(0, 0, 0, 0.12, 0.62, 1, 0.05, c); k.box(0, 0.62, -0.05, 0.05, 0.34, 0.7, 0x9fc4da, { ol: 0.5 }); k.box(0.08, 0.42, 0.3, 0.04, 0.05, 0.16, 0xd9dfe2, { ol: 0.3 }); return k; },
    seat: () => { const k = new Kit(); k.rbox(0, 0, 0, 0.5, 0.18, 0.5, 0.08, 0x4a4338); k.rbox(0, 0.14, -0.2, 0.5, 0.62, 0.16, 0.08, 0x4a4338); k.rbox(0, 0.78, -0.2, 0.28, 0.16, 0.12, 0.05, 0x4a4338); return k; },
    stereo: () => { const k = new Kit(); k.rbox(0, 0.1, 0, 0.5, 0.2, 0.3, 0.03, 0x26232c); k.box(-0.05, 0.16, 0.155, 0.26, 0.09, 0.01, 0x6fe08a, { glow: 1.2, ol: 0 }); k.ball(0.18, 0.2, 0.16, 0.04, 0xd9dfe2, { lo: 1 }); k.bar([0, 0.1, -0.15], [0.1, -0.1, -0.2], 0.012, 0xb9242c, { ol: 0.2 }); return k; },
    horn: () => { const k = new Kit(); k.put(ST.g.cone(0.18, 0.4, 14), 0xf3b429, { p: [0, 0.2, 0], r: [PI / 2, 0, 0] }); k.ball(0, 0.2, -0.24, 0.1, 0xb9242c); return k; },
  };
  /** the hole it leaves */
  const gone = (v, part) => { const k = new Kit(), w = v.hw, l = v.hl, y = 0.3 + (v.spec.lift || 0); if (part === 'wheels') { v.wheels = []; for (const a of [-0.7, 0.7]) for (const b of [-0.55, 0.55]) k.box(a * w, -0.02, b * l, 0.34, 0.26, 0.26, 0xa8745c, { ol: 0.6 }); } else if (part === 'door') { k.box(-w - 0.005, y, 0.1, 0.05, 0.56, 1.1, 0x26232c, { ol: 0.3 }); k.box(-w + 0.02, y + 0.1, -0.1, 0.06, 0.3, 0.6, 0x6b5a48, { ol: 0 }); } else if (part === 'seat') k.box(w + 0.005, y, 0.1, 0.05, 0.56, 1.1, 0x26232c, { ol: 0.3 }); else if (part === 'horn') k.box(0, y + 0.02, l + 0.005, w * 1.3, 0.34, 0.05, 0x26232c, { ol: 0.3 }); else { k.box(0, y + 0.45, l * 0.46, 1.1, 0.06, 0.7, 0x26232c, { ol: 0.3 }); k.bar([0.1, y + 0.5, l * 0.46], [0.3, y + 0.75, l * 0.5], 0.015, 0xb9242c, { ol: 0.2 }); } const g = k.build(); v.chassis.add(g); (v.bits = v.bits || []).push(g); };

  ST.gone = gone;

  /** walk out of a mission from the pause menu: you are put back where it starts, and it waits */
  M.drop = async function () { const G = this.G, P = G.player, d = this.now && this.now.def; if (!d || G.busy) return; const at = P.pos, p = d.start ? this.pos(d.start) : this.now.from || (G.indoors || at.y > 4 ? this.pos('basement.door') : { x: at.x, z: at.z, yaw: P.yaw }); G.busy = true; await G.ui.wipe('Never mind', 'Nobody needs to know.', () => { this.stop(); G.police.clear(); G.fight.clear(); if (G.indoors) { G.stores.gone(); G.rooms.leave(); } if (P.car) P.leave(true); P.warp(p.x, p.z, p.yaw || 0); G.rig.behind(true); G.settle(); }); G.busy = false; G.store(true); };

  // ------------------------------------------------------------------ small changes to old verbs
  wrapV('done', function (old) { const G = this.G, { def, replay } = this.now, S = G.save; if (def.sets && !replay) for (const k in def.sets) S[k] = def.sets[k]; old.call(this); G.season(S.season); if (def.sets && def.sets.outfit && !replay) G.wear(S.outfit); else G.dress(); this.eye(0); });
  wrapV('stop', function (old, keep) { const was = this.now; old.call(this, keep); this.eye(0); if (was) { this.G.season(this.G.save.season); this.G.dress(); } });
  wrapV('halt', function (old) { this.eye(0); this.G.traffic.rush = 1; this.G.player.slow = 0; for (const g of this.fans || []) g.removeFromParent(); this.fans = []; for (const v of this.tails || []) { v.hold = false; v.driver = v.on = false; } this.tails = []; old.call(this); });
  wrapV('restore', function (old, s, all) { const def = this.now.def; if (all) this.G.season(s.season || def.season || (def.odd || def.extra ? this.G.save.season : ST.seasonOf(def.act))); if (all && s.grown !== undefined) this.now.grown = s.grown; if (all && s.off) this.now.off = true; old.call(this, s, all); if (all && s.rush) this.G.traffic.rush = s.rush; this.G.dress(); });
  wrapV('start', function (old, id, replay) { const r = old.call(this, id, replay), d = this.now && this.now.def; if (d) { this.now.grown = false; this.G.season(d.season || (d.odd || d.extra ? this.G.save.season : ST.seasonOf(d.act))); this.G.dress(); } return r; });
  wrapV('do_wipe', async function (old, s) { if (s.season || s.hour || s.weather || s.grown) { const G = this.G, u = G.ui.wipe; G.ui.wipe = (a, b, f, ...z) => { G.ui.wipe = u; return u.call(G.ui, a, b, () => { if (s.grown) this.now.grown = true; if (s.season) G.season(s.season); if (s.hour) G.world.setHour(s.hour); if (s.weather) G.world.setWeather(s.weather, true); f && f(); if (s.season) G.settle(); }, ...z); }; } await old.call(this, s); });
  wrapV('do_outfit', async function (old, s) { if (s.grown) this.now.grown = true; await old.call(this, s); if (s.say) this.G.ui.toast(s.say, 5); });
  wrapV('do_give', async function (old, s) {
    const G = this.G, S = G.save; if (s.weapon) { G.fight.give(s.weapon, { quiet: true }); const w = G.fight.items[s.weapon], a = G.fight.ammo(s.weapon); if (a && s.rounds) a[1] = Math.max(a[1], s.rounds); if (s.lesson) G.tip(s.lesson, 9); if (w && !s.banner) G.ui.toast(`${w.name}. Yours now.`, 4); } if (s.suspend) this.now.off = true;
    if (s.account && S.rydr.account !== s.account) { S.rydr.own = S.rydr.rating; S.rydr.account = s.account; S.rydr.rating = G.data.crews.account.start; } if (s.account) this.now.off = false; if (s.crew && !this.now.replay) for (const k in s.crew) G.crews.rep(k, s.crew[k]); await old.call(this, s);
  });
  /** boxes are not on the app: no stars, nobody saw */
  wrapV('do_deliver', async function (old, s) { if (!s.quiet) return old.call(this, s); const G = this.G; G.jobs.list = G.jobs.list.filter((o) => o.free); G.sound.play('ding'); G.ui.banner('', 'DELIVERED', s.say || 'Nobody saw. Everybody saw.', 'done', 2.2); });
  wrapV('do_car', async function (old, s) { if (!s.at) return old.call(this, s); this.G.sound.horn(this.putCar([s.id, s.type, ...s.at], true)); });
  wrapV('do_outside', async function (old, s) { for (const id of s.drop || []) { const v = this.cars[id]; if (v) { if (this.G.player.car === v) this.G.player.leave(true); this.G.fleet.remove(v); delete this.cars[id]; } } await old.call(this, s); });
  wrapV('do_goto', async function (old, s) { if (s.rush) this.G.traffic.rush = s.rush; await old.call(this, s); });
  wrapV('do_enter', async function (old, s) { const v = this.cars[s.car]; if (s.locked && v) v.locked = false; await old.call(this, s); });
  Object.assign(M, {
    async do_heal() { this.G.player.health = 100; },
    /** a line about the controls, only when it is first needed */
    async do_tip(s) { this.G.tip(s.id, s.sec || 9); },
    /** the little eye: how close you are to being noticed, from 0 to 1 */
    eye(k, hot) { const e = $('eye'); if (!e) return; const on = k > 0.02 || !!hot; if (e.hidden === on) e.hidden = !on; if (on) { e.firstElementChild.style.height = Math.round(clamp(k, 0, 1) * 100) + '%'; e.classList.toggle('hot', k > 0.55 || !!hot); } },
    /** a place given as a number pair from the front of somewhere, or in a room */
    rel(s, q) { const G = this.G; if (G.indoors) return G.rooms.spot(q); if (!s.from) return { x: q[0], z: q[1], yaw: q[2] || 0 }; const p = G.map.places[s.from]; return { x: p.x + q[0], z: p.z + q[1], yaw: q[2] || 0 }; },

    // ---------------------------------------------------------------- the chop shop
    /** parts off cars and onto a shelf, before somebody official arrives */
    async do_strip(s) {
      const G = this.G, P = G.player, rack = this.pos(s.rack), all = s.cars.length * s.parts.length, L = s.cars.map((id) => ({ v: this.cars[id], left: s.parts.slice() })); let t = s.time * G.hard.time, got = 0, busy = 0, now = null, has = null, warned = 0; const near = () => { let b = null, bd = 1.5; for (const c of L) if (c.left.length && c.v && !c.v.gone) { const d = c.v.gap(P.pos.x, P.pos.z); if (d < bd) { bd = d; b = c; } } return b; };
      G.offerAct = () => { if (P.car || P.busy || has || busy > 0) return null; const c = near(); return c ? { label: s.takes[c.left[0]], run: () => { now = c; busy = s.sec; P.arms = 'low2'; P.lookAt = c.v.pos; } } : null; };
      try {
        await this.until((dt) => {
          t -= dt; if (P.car) { P.leave(true); G.ui.toast('Dolly: “Take it APART, honey. Not for a spin.”'); } if (t <= 0) return true; if (t < 20 && !warned) { warned = 1; G.chat(s.hurry); }
          if (busy > 0) { busy -= dt; P.vel.multiplyScalar(0); if (!G.sound.limit('ratchet', 230)) { G.sound.play('ping', { v: 0.5 }); G.fx.burst(P.pos.x + Math.sin(P.yaw) * 0.6, P.pos.y + 0.8, P.pos.z + Math.cos(P.yaw) * 0.6, 3, { size: 0.05, color: 0xffd24a, speed: 2.4 }); } if (busy <= 0) { P.arms = null; P.lookAt = null; has = now.left.shift(); gone(now.v, has); P.hold(PART[has](now.v.color).build(), 'bagR'); G.sound.play('thud'); } }
          const m = Math.floor(t / 60), clock = `${m}:${String(Math.floor(t % 60)).padStart(2, '0')}`, c = has ? null : L.filter((q) => q.left.length).sort((a, b) => hop(a.v.pos, P.pos) - hop(b.v.pos, P.pos))[0]; if (has) { G.setGoal({ x: rack.x, z: rack.z, y: 0, r: 2.4, text: `Put it on the rack. ${got} of ${all}, ${clock}`, flat: true }); if (hop(rack, P.pos) < 2.6) { const o = PART[has](0x8d9299).build(), i = got; o.position.set(rack.x + 0.9, [0.1, 0.98, 1.88][i % 3], rack.z - 1.5 + (i % 9) * 0.36); o.scale.setScalar(0.72); o.rotation.y = 1.4 + i; G.scene.add(o); this.props['rack' + i] = o; has = null; P.hold(null); got++; G.sound.play('coin'); } } else if (c) G.setGoal({ x: c.v.pos.x, z: c.v.pos.z, y: 0, r: 2, text: busy > 0 ? 'Righty tighty. Other one.' : `${s.text}. ${got} of ${all}, ${clock}`, car: c.v });
          return got >= all;
        });
      } finally { G.offerAct = null; P.arms = null; P.lookAt = null; if (has) P.hold(null); } G.setGoal(null); if (got < all) { this.fail(s.fail); throw STOP; } G.sound.play('goal');
    },

    // ---------------------------------------------------------------- the police would like to know
    /** a check at the side of the road on your way to somewhere. Stop and be boring, or do not stop. */
    async do_spot(s) {
      const G = this.G, P = G.player, q = this.pos(s.cop), to = this.pos(s.to), n = s.id || 'spot'; this.putCar([n + 'car', 'police', s.car[0], s.car[1], s.car[2]], true); this.cars[n + 'car'].on = true; this.putCast([[n, s.look || 'cop1', q.x, q.z, q.yaw]], true); const cop = G.people.actors[n]; cop.char.pose.arms = 'cross'; let still = 0, near = false, out = '', told = false; const dead = this.now;
      await this.until((dt) => {
        const d = hop(P.pos, cop.pos), e = hop(P.pos, to), v = P.car; if (s.in && v !== this.cars[s.in]) { const c = this.cars[s.in]; G.setGoal({ x: c.pos.x, z: c.pos.z, y: 0, r: 2, text: 'Get back in', car: c }); if (hop(P.pos, c.pos) > 170) this.bring(s.in); return false; }
        if (d < 34) { near = true; if (!told) { told = true; G.sound.play('whistle'); G.ui.toast(s.see, 6); cop.char.pose.arms = 'up'; } } G.setGoal(near ? { x: q.x, z: q.z, y: 0, r: 7, text: 'Police check. Stop beside the officer and be boring. Or do not stop', flat: true } : { x: to.x, z: to.z, y: 0, r: s.r, text: s.text, flat: true });
        still = d < 11 && Math.abs(v ? v.speed : 0) < 1 ? still + dt : 0; if (still > 0.7) { out = 'stop'; return true; } if (near && d > 44) { out = 'ran'; return true; } if (!near && e < s.r) { out = 'missed'; return true; } return false;
      }); G.setGoal(null);
      if (out === 'stop') {
        const v = P.car, side = v ? v.at(-v.hw - 0.9, 0.3) : null; if (side) cop.go(side.x, side.z, { speed: 2.6, near: 0.5, then: () => cop.face(v.pos.x, v.pos.z) }); let over = false, t = 0, bad = false; G.chat(s.lines).then(() => (over = true)); await this.until((dt) => { t += dt; const I = G.I; G.ui.goal(this.title, `${s.act}`); if (P.car) P.car.vel.multiplyScalar(Math.exp(-3 * dt)); if (t > 1.6 && ((P.car && Math.abs(P.car.speed) > 1.2) || I.gas > 0.4 || this.heard.horn || !P.car)) bad = true; return bad || (over && t > 4); }); if (dead.dead) throw STOP; G.ui.goal(); if (!bad) { G.sound.play('ding'); G.chat(s.bye); cop.char.pose.arms = 'wave'; } else { G.hushChat(); G.ui.toast(s.nervous, 5); out = 'ran'; }
      }
      if (out === 'ran') { G.police.atLeast(s.stars); G.people.bark(cop, 'stopcop', true); }
    },

    // ---------------------------------------------------------------- photographs of a genius
    async do_photos(s) {
      const G = this.G, P = G.player, a = G.people.actors[s.who]; let n = 0, cool = 0; a.solidGuy = true; const pose = () => { a.char.pose.arms = s.poses[n % s.poses.length][0]; a.char.setFace && a.char.look && 0; }; pose();
      G.offerAct = () => (P.car || n >= s.n || cool > 0 || hop(P.pos, a.pos) > 7 || hop(P.pos, a.pos) < 1.2 ? null : { label: 'Take the picture', run: () => { n++; cool = 2.3; P.arms = 'phone'; P.lookAt = a.pos; G.sound.play('shutter'); G.ui.flash(); G.chat([s.poses[n - 1][1]]); } }); try { await this.until((dt) => { const was = cool; cool -= dt; if (was > 0 && cool <= 0) { P.arms = null; P.lookAt = null; if (n < s.n) pose(); } a.face(P.pos.x, P.pos.z); G.setGoal({ x: a.pos.x, z: a.pos.z, y: 0, r: 2.4, text: hop(P.pos, a.pos) < 1.2 ? 'Back up. His jacket needs room' : `${s.text} (${n} of ${s.n})`, flat: true }); return n >= s.n && cool <= 0; }); } finally { G.offerAct = null; P.arms = null; P.lookAt = null; } G.setGoal(null);
    },

    // ---------------------------------------------------------------- the wedding
    /** while the music plays you may move. When it stops, somebody is looking at you. */
    async do_heist(s) {
      const G = this.G, P = G.player, dj = G.people.actors[s.who], exit = G.rooms.spot(s.exit), L = s.items.map((n, i) => { const p = G.rooms.spot(n), m = ST.speaker(); m.position.set(p.x, 0, p.z); m.rotation.y = p.yaw; m.userData.keep = true; G.scene.add(m); this.props['sp' + i] = m; return { p, m, got: false }; }); const guests = []; s.guests.forEach(([look, spot], i) => { const p = G.rooms.spot(spot), a = G.people.actor('guest' + i, look, p.x, p.z, i * 1.7, { y: 0, floor: 0 }); a.char.pose.arms = 'dance'; a.char.pose.bounce = 1; guests.push(a); });
      const hard = { easy: 0.7, normal: 1, hard: 1.35 }[G.save.difficulty] || 1; let state = 'away', t = 5, sus = 0, has = null, left = L.length, beat = 0, hint = 0;
      G.offerAct = () => { if (has || P.busy) return null; const q = L.find((o) => !o.got && hop(o.p, P.pos) < 1.7); return q ? { label: 'Take the speaker', run: () => { q.got = true; has = q; q.m.removeFromParent(); P.hold(ST.speaker(0.82), 'bagR'); P.slow = 0.62; G.sound.play('grab'); if (!hint) { hint = 1; G.ui.toast(s.hint, 7); } } } : null; };
      try {
        await this.until((dt) => {
          t -= dt; if (t <= 0) { if (state === 'away') { state = 'warn'; t = 0.95 / Math.sqrt(hard); G.sound.play('static', { v: 0.5 }); } else if (state === 'warn') { state = 'look'; t = 1.5 + Math.random() * 1.5 * hard; } else { state = 'away'; t = 2.8 + Math.random() * 2.6; } const on = state === 'away'; for (const a of guests) { a.char.pose.arms = on ? 'dance' : 'cross'; a.char.pose.bounce = on ? 1 : 0; if (!on) a.face(dj.pos.x, dj.pos.z); } dj.char.pose.arms = state === 'look' ? 'hipsy' : state === 'warn' ? 'talk' : 'low2'; }
          if (state === 'away') { dj.head = PI; beat -= dt; if (beat <= 0) { beat = 1.85; G.sound.play('dhol', { v: 0.7 }); } } else dj.face(P.pos.x, P.pos.z); const v = Math.hypot(P.vel.x, P.vel.z), seen = state === 'look' && has && v > 0.45; sus = clamp(sus + dt * (seen ? 1.7 * hard : -0.22), 0, 1.05); this.eye(sus, state === 'look' && has); if (seen && !G.sound.limit('djlook', 2600)) G.people.bark(dj, 'djuncle', true); if (sus >= 1) return true;
          if (has && hop(exit, P.pos) < 1.8) { has = null; left--; P.hold(null); P.slow = 0; G.sound.play('trunk'); G.ui.toast(left ? s.more[left - 1] : s.all, 4); } if (!left) return true; const goal = has ? exit : L.filter((o) => !o.got).sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0].p, txt = has ? (state === 'look' ? s.freeze : state === 'warn' ? s.warn : s.carry) : `${s.text} (${left} left)`; G.setGoal({ x: goal.x, z: goal.z, y: 0, r: 1.3, text: txt, flat: true }); return false;
        });
      } finally { G.offerAct = null; P.slow = 0; if (has) P.hold(null); this.eye(0); } G.setGoal(null); if (left) { this.fail(s.fail); throw STOP; } G.sound.play('goal');
    },
    /** the groom has arrived, slowly, with everyone he has ever met, exactly where you need to drive */
    async do_baraat(s) {
      const G = this.G, c = this.pos(s.at); s.crowd.forEach(([look, u, v], i) => { const p = G.people.actor('bar' + i, look, c.x + u, c.z + v, Math.random() * 6, { solidGuy: false, shy: true }); p.state = 'dance'; p.t = 1e9; p.after = 'dance'; if (look.startsWith('dholi')) { p.char.hold(ST.Arms.loose('dhol'), 'R'); p.drums = true; } }); const v = this.putCar(['horse', 'ebike', c.x + s.groom[0], c.z + s.groom[1], s.groom[2]], true), g = G.people.actor('groom', 'groom', v.pos.x, v.pos.z, v.yaw, {}); v.mine = null; this.mount(g, v); let n = 0; const band = (dt) => { n -= dt; if (!this.now || !G.people.actors.groom) return true; if (n <= 0 && !G.indoors) { n = 1.85; if (hop(G.player.pos, c) < 90) G.sound.play('dhol', { x: c.x, z: c.z }); } return false; }; G.ticks.push(band); if (s.lines) G.chat(s.lines);
    },
    /** follow somebody by road, badly. Same road sense as a cruiser. */
    steerTo(v, u, X, dt, want) {
      const G = this.G, d = hop(v.pos, X), sp = v.speed; u.plan = (u.plan || 0) - dt; if (u.plan <= 0 || !u.path) { u.plan = 1.3; u.path = d > 24 ? G.map.route(v.pos.x, v.pos.z, X.x, X.z) : null; u.i = 0; } let gx = X.x, gz = X.z; const ahead = 9 + Math.abs(sp) * 0.62;
      if (u.path && u.path.length > 1) { const L = u.path; let best = 1e9; for (let i = u.i; i < Math.min(L.length, u.i + 12); i++) { const q = Math.hypot(L[i][0] - v.pos.x, L[i][1] - v.pos.z); if (q < best) { best = q; u.i = i; } } let left = ahead, x = v.pos.x, z = v.pos.z, k = u.i; if (k < L.length - 1 && (L[k + 1][0] - L[k][0]) * (v.pos.x - L[k][0]) + (L[k + 1][1] - L[k][1]) * (v.pos.z - L[k][1]) > 0) k++; for (; k < L.length; k++) { const q = Math.hypot(L[k][0] - x, L[k][1] - z); if (q >= left) { gx = x + ((L[k][0] - x) / q) * left; gz = z + ((L[k][1] - z) / q) * left; left = 0; break; } left -= q; x = L[k][0]; z = L[k][1]; } if (left) { gx = x; gz = z; } }
      const a = wrap(Math.atan2(gx - v.pos.x, gz - v.pos.z) - v.yaw), w = want * (Math.abs(a) > 0.9 ? 0.3 : Math.abs(a) > 0.4 ? 0.55 : 1); if (u.back > 0) { u.back -= dt; v.drive(dt, -0.9, clamp(a, -1, 1), false); return d; } if (Math.abs(sp) < 0.9) { u.still = (u.still || 0) + dt; if (u.still > 1.2) { u.still = 0; u.back = 1.1; } } else u.still = 0; v.drive(dt, sp < w ? 1 : sp > w + 3 ? -0.8 : 0, clamp(-a * 2, -1, 1), Math.abs(a) > 1.1 && sp > 9); v.hurt = 0; v.hp = Math.max(v.hp, 30); return d;
    },
    /** an uncle, a minivan and a grudge */
    async do_tail(s) {
      const G = this.G, P = G.player, mine = this.cars[s.in], v = this.putCar([s.car, s.type, s.at[0], s.at[1], s.at[2]], true), u = {}; v.hold = v.driver = v.on = true; v.roads = G.roads; (this.tails = this.tails || []).push(v); G.people.dismiss(s.who); let t = 0, far = 0, near = 0, beat = 0; const k = { easy: 0.82, normal: 0.94, hard: 1.06 }[G.save.difficulty] || 0.94; if (s.lines) G.chat(s.lines);
      await this.until((dt) => {
        t += dt; const tired = t > s.tired, d = this.steerTo(v, u, P.pos, dt, Math.max(7, Math.min(24, (P.car ? Math.abs(P.car.speed) : 4) * 1.04 + 1.5) * k) * (tired ? 0.45 : 1) * (d0(v, P) < 12 ? 0.8 : 1)); beat -= dt; if (beat <= 0) { beat = 1.85; if (d < 120) G.sound.play('dhol', { x: v.pos.x, z: v.pos.z }); if (d < 60 && Math.random() < 0.35) G.sound.horn(v); } if (d < 30 && !G.sound.limit('uncleyell', 6500)) G.people.bark({ pos: v.pos, voice: 'djuncle', quiet: 0, car: v }, 'djchase', true);
        if (P.car !== mine) { G.setGoal({ x: mine.pos.x, z: mine.pos.z, y: 0, r: 2, text: 'Get back in the van', car: mine }); near = d < 6 ? near + dt : 0; } else { G.setGoal(null); G.ui.goal(this.title, tired ? s.dying : `${s.text} (${Math.round(d)} m)`); near = d < 7 && Math.abs(mine.speed) < 1.5 ? near + dt : 0; } if (near > 4.4) return true; far = d > s.lose ? far + dt : 0; return far > 1.4 || (tired && d > 70) || t > s.tired + 60;
      }); G.ui.goal(); if (near > 4.4) { this.fail(s.fail); throw STOP; } v.hold = v.driver = v.on = false; this.tails = []; G.sound.play('goal'); if (s.lost) G.chat(s.lost);
    },

    // ---------------------------------------------------------------- being quiet
    /** guards who walk in circles, what they can see, and a dollar coin */
    async do_sneak(s) {
      const G = this.G, P = G.player, goal = s.at === undefined ? null : typeof s.at === 'string' ? this.pos(s.at) : this.rel(s, s.at), hard = { easy: 0.75, normal: 1, hard: 1.25 }[G.save.difficulty] || 1, R = s.range || 11, W = 0.6; this.fans = this.fans || []; const COL = G.indoors ? 0xf09a1a : 0xffd24a; let seen = 0, went = false, tossed = 0, hot = false; const din = { t: 0 };
      const L = s.guards.map(([id, look, path], i) => { const Q = path.map((q) => this.rel(s, q)), old = G.people.actors[id], p = old || G.people.actor(id, look, Q[0].x, Q[0].z, 0, G.indoors ? { y: 0, floor: 0 } : {}); p.wise = false; p.crew = true; const geo = new T.CircleGeometry(1, 20, PI / 2 - W, W * 2).rotateX(-PI / 2).rotateY(PI), m = new T.MeshBasicMaterial({ color: COL, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -30 }), f = new T.Mesh(geo, m); f.renderOrder = 3; f.userData.keep = true; G.scene.add(f); this.fans.push(f); p.onHit = () => { seen = Math.max(seen, 0.6); g.look = { x: P.pos.x, z: P.pos.z }; g.wait = 3; }; const g = { p, Q, i: 0, wait: i * 0.6, f, look: null }; return g; });
      for (const n of s.cams || []) { const D = G.indoors.def, [x, z, yaw, sweep, rate] = D.cams[n], geo = new T.CircleGeometry(1, 18, PI / 2 - 0.42, 0.84).rotateX(-PI / 2).rotateY(PI), f = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x6db7e8, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -30 })); f.renderOrder = 3; f.userData.keep = true; G.scene.add(f); this.fans.push(f); L.push({ cam: D.eyes[n], p: { pos: new V3(G.rooms.now.ox + x, 0, z), yaw }, Q: [], wait: 0, f, yaw0: yaw, sweep, rate, n }); }
      const y0 = (x, z) => (G.indoors ? 0 : G.world.ground(x, z, 0)); G.offerAct = () => { if (P.car || P.busy) return null; if (goal && s.label && hop(goal, P.pos) < s.r) return { label: s.label, run: () => (went = true) }; if (tossed > 0) return null; return { label: 'Toss a loonie', run: () => { tossed = 4.5; const a = G.rig.yaw; let d = 12; _a.set(P.pos.x, P.pos.y + 1.6, P.pos.z); while (d > 2.5) { _b.set(P.pos.x + Math.sin(a) * d, P.pos.y + 1.6, P.pos.z + Math.cos(a) * d); if (G.fight.open(_a, _b) && !G.world.blocked(_b.x, P.pos.y + 0.4, _b.z, 0.3)) break; d -= 1; } din.x = _b.x; din.z = _b.z; din.t = 5; din.fresh = true; if (G.save.cash > 0) G.pay(-1); P.char.squash = 0.5; G.sound.play('swing', { v: 0.4 }); setTimeout(() => { G.sound.play('coin', { x: din.x, z: din.z }); G.fx.burst(din.x, y0(din.x, din.z) + 0.2, din.z, 8, { size: 0.09, color: 0xf5c518, speed: 1.8, up: 2.4 }); }, 420); } }; };
      try {
        await this.until((dt) => {
          tossed -= dt; din.t -= dt; let top = 0; const low = P.stance, head = low === 2 ? 0.35 : low === 1 ? 0.72 : 1.45, run = Math.hypot(P.vel.x, P.vel.z) > 5.4 && !low; hot = false;
          for (const g of L) {
            const p = g.p, d = hop(p.pos, P.pos); if (g.cam) { p.yaw = g.yaw0 + Math.sin(G.time * g.rate + g.n * 2) * g.sweep; g.cam.rotation.y = p.yaw; const far = R * 1.05 * (low ? 0.8 : 1), a = Math.abs(wrap(Math.atan2(P.pos.x - p.pos.x, P.pos.z - p.pos.z) - p.yaw)), sees = d < far && a < 0.42 && G.fight.open(_a.set(p.pos.x, 2.6, p.pos.z), _b.set(P.pos.x, P.pos.y + head, P.pos.z)); if (sees) { hot = true; top = Math.max(top, (1.7 - 0.9 * (d / far)) * (low ? 0.8 : 1)); if (!G.sound.limit('cam', 420)) G.sound.play('beep'); } g.f.position.set(p.pos.x, 0.09, p.pos.z); g.f.rotation.y = p.yaw; g.f.scale.setScalar(far); g.f.material.color.set(sees ? 0xff3b2f : 0x6db7e8); g.f.material.opacity = sees ? 0.55 : 0.34; continue; } if (din.fresh && hop(p.pos, din) < 17) { g.look = { x: din.x, z: din.z, go: true }; g.wait = 5.5; G.people.bark(p, 'loonie', true); } if (run && d < 6.5 && !(g.wait > 0 && g.look)) { g.look = { x: P.pos.x, z: P.pos.z }; g.wait = 1.6; }
            if (g.wait > 0) { g.wait -= dt; if (g.look) { const q = hop(p.pos, g.look); if (g.look.go && q > 1.3) { if (p.state !== 'go' || !g.sent) { g.sent = true; p.go(g.look.x, g.look.z, { speed: 2.1, near: 1.2 }); } } else { if (p.state === 'go') p.state = 'idle'; p.face(g.look.x, g.look.z); if (g.look.go) p.char.pose.arms = 'low2'; } } else p.head += Math.sin(G.time * 1.4 + g.i) * dt * 0.8; if (g.wait <= 0) { g.look = null; g.sent = false; p.char.pose.arms = 'swing'; } } else if (p.state !== 'go') { const q = g.Q[g.i]; if (g.arrived) { g.arrived = false; g.i = (g.i + 1) % g.Q.length; g.wait = 0.9; } else if (g.Q.length > 1 || hop(p.pos, q) > 0.6) p.go(q.x, q.z, { speed: s.speed || 1.35, near: 0.35, then: () => (g.arrived = true) }); else p.head = q.yaw; }
            const far = R * (low === 2 ? 0.5 : low === 1 ? 0.66 : 1), a = Math.abs(wrap(Math.atan2(P.pos.x - p.pos.x, P.pos.z - p.pos.z) - p.yaw)), sees = !P.car && Math.abs(p.pos.y - P.pos.y) < 2 && ((d < far && a < W) || d < 1.1) && G.fight.open(_a.set(p.pos.x, p.pos.y + 1.55, p.pos.z), _b.set(P.pos.x, P.pos.y + head, P.pos.z)) && !G.fight.smoke(p.pos, P.pos); if (sees) { hot = true; top = Math.max(top, (2.3 - 1.7 * (d / far)) * (low ? 0.75 : 1)); if (!g.look || !g.look.go || d < 5) { g.look = { x: P.pos.x, z: P.pos.z }; g.wait = Math.max(g.wait, 1.4); } if (!G.sound.limit('hey', 5200)) G.people.bark(p, s.bark || 'rajaguard', true); }
            g.f.position.set(p.pos.x, p.pos.y + 0.09, p.pos.z); g.f.rotation.y = p.yaw; g.f.scale.setScalar(far); g.f.material.color.set(sees ? 0xff3b2f : g.wait > 0 && g.look ? 0xf0592b : COL); g.f.material.opacity = sees ? 0.5 : G.indoors ? 0.42 : 0.24;
          }
          din.fresh = false; seen = clamp(seen + (top ? top * dt * hard : -dt * 0.3), 0, 1.02); this.eye(seen, hot); if (seen >= 1) return true; if (goal) { G.setGoal({ x: goal.x, z: goal.z, y: 0, r: Math.min(s.r, 1.6), text: hot ? 'They can see you. Get behind something' : s.text, flat: true }); if (!s.label && hop(goal, P.pos) < s.r) went = true; } return went;
        });
      } finally { G.offerAct = null; this.eye(0); for (const g of L) { g.f.removeFromParent(); if (!g.cam) g.p.onHit = null; } this.fans = []; } G.setGoal(null); if (!went) { G.sound.play('whistle'); this.fail(pick(s.fail)); throw STOP; } G.sound.play('goal');
    },
    /** off the pedestal and into your jacket */
    async do_take(s) { const G = this.G, D = G.indoors && G.indoors.def; if (D && D[s.prop]) D[s.prop].visible = !!s.back; if (!s.back && s.banner) { G.sound.play('grab'); G.ui.banner('', ...s.banner, 'done', 2.4); await this.sleep(1.6); } },
  });
  const d0 = (v, P) => hop(v.pos, P.pos);
})();

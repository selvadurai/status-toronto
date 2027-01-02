/* Bonus missions: small stories that wait in the phone. The list, the words and the numbers are in data/bonus.json; this file adds the
   steps that only they use: a clock, rooms with people already in them, a wheelie counter, a low flight, flyers, a turtle's dignity. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, clamp, Kit, esc } = ST, PI = Math.PI, HALF = PI / 2, STOP = ST.STOP, M = ST.Missions.prototype, V3 = T.Vector3, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), time = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
  const wrapM = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };

  // ---------------------------------------------------------------- the list in the phone
  ST.Phone.prototype.odd = function () {
    const G = this.G, O = G.data.odd, B = G.data.bonus, S = G.save, now = G.missions.now, did = (m) => !m || S.missions.includes(m), row = (j) => { const last = (S.odd || {})[j.id], done = last === S.day || (j.once && last), no = !did(j.since) ? B.locked.replace('%n', +j.since.slice(1)) : j.visa && !G.border.visa ? B.visa : j.needs && !S.properties[j.needs] ? B.needs[j.needs] : ''; return `<div class="item ${now && now.id === j.id ? 'hot' : ''}"><div><b>${esc(j.title)}</b><span>${no ? esc(no) : `${esc(j.text)} ${j.reward ? ST.money(j.reward) : ''}`}</span></div>${now || no ? '' : done ? `<span>${j.once ? 'Done' : 'Tomorrow'}</span>` : `<button class="small" data-odd="${j.id}">${last ? 'Again' : 'Start'}</button>`}</div>`; };
    const e = this.frame('Side jobs', `<p class="lead">${esc(B.lead)}</p>` + B.groups.map(([k, n]) => { const L = B.jobs.filter((j) => j.group === k); return `<h3>${esc(n)}</h3>` + L.map(row).join(''); }).join('') + (did(O.since) ? `<h3>${esc(B.rocky)}</h3>` + O.jobs.map((j) => row({ ...j, text: `“${j.text}”` })).join('') : ''));
    e.querySelectorAll('[data-odd]').forEach((b) => (b.onclick = () => { this.close(); if (G.police.stars) { G.ui.toast('Lose the police first.'); return; } if (G.indoors) { G.ui.toast('Go outside first.'); return; } if (G.player.car && G.player.car.pos.y > 14) { G.ui.toast('Land first.'); return; } G.missions.start(b.dataset.odd); }));
  };

  // ---------------------------------------------------------------- rooms with people already in them
  wrapM('restore', function (old, s, all) {
    this.only(!!s.heli); if (!s.venue) return old.call(this, s, all); const G = this.G; old.call(this, { ...s, cast: null, player: null, stars: 0 }, all); if (all || !G.indoors || G.rooms.now.id !== s.venue[0]) this.open_(...s.venue); if (all && s.player) { const p = this.pos(s.player); G.player.warp(p.x, p.z, p.yaw, 0); G.rig.behind(true); } if (s.cast) this.putCast(this.seats_(s.cast), true);
  });
  wrapM('done', function (old) { const d = this.now.def; if (d.respect) { this.G.save.respect += d.respect; } old.call(this); });
  wrapM('halt', function (old) { this.venue = null; this.only(false); const t = this.G.transit; if (t.trip && t.trip.job) { t.trip = null; this.G.rig.roll = 0; } old.call(this); });

  Object.assign(M, {
    /** in a room, [x, z] counts from the middle of the room */
    seats_(L) { const G = this.G; return L.map((c) => (Array.isArray(c[2]) && G.indoors ? [c[0], c[1], G.rooms.now.ox + c[2][0], c[2][1], c[3] || 0] : c)); },
    async do_swim(s) { this.swim_(!s.off); },
    swim_(on) { const f = ST.SETS.aquarium.fish.find((o) => o.mode === 'pet'); f.fled = !on; if (on) f.m.visible = true; },
    /** only the helicopter comes. The cars are at lunch */
    only(on) { this.G.police.solo = on; },
    /** go in through the front, or wherever. at: a spot. o.bare: nobody but the people the mission brings */
    open_(id, at, o = {}) {
      const G = this.G, few = G.q.people < 12; for (const k in G.people.actors) G.people.dismiss(k); if (G.player.car) G.player.leave(true); G.club.clear(); G.sights.clear(); G.rooms.enter(id, at || 'door'); this.venue = id;
      if (G.club.R.clubs[id]) { const B = G.club, N = o.music ? B.R.music[o.music] : B.music(id); B.here = { id, C: B.R.clubs[id], M: N, t: 0, bill: 0, hits: 0 }; G.radio.stage = N; G.radio.cue(); B.people(); for (const a of ['club_door', 'club_host', 'club_reg0', 'club_reg1', 'club_reg2']) G.people.dismiss(a); }
      else if (id === 'aquarium') { this.swim_(!G.save.flags.turtled); if (!o.bare) { G.sights.here = id; G.sights.fill(); } }
      else if (id === 'coach') { const X = G.transit, D = ST.SETS.coach, N = X.R.map.stations; X.trip = { job: 1, from: 'union', to: 'wentB', t: 0, T: 1e9, far: 3, a: N.union, b: N.wentB, v: 22, said: 99 }; D.out.forEach((q, i) => { q.z = (i - (D.out.length - 1) / 2) * 46; X.dress(q, X.trip); }); G.scene.background = G.world.fogC.clone(); D.land[0].visible = G.world.S.snow > 0.4; D.land[1].visible = !D.land[0].visible; if (G.world.hour < 6.5 || G.world.hour > 20) G.scene.background.multiplyScalar(0.5); (o.riders || []).slice(0, few ? 3 : 9).forEach(([look, i], n) => { const s = ST.Train.SEATS[i], a = G.people.actor('sit' + n, look, G.rooms.now.ox + s.x + (s.x > 0 ? 0.24 : -0.24), s.z + s.d * 0.02, s.d > 0 ? 0 : PI, { floor: 0.4, y: 0.4, ghost: true }); a.char.pose.sit = 1; a.char.sit = 1; a.char.pose.arms = n % 2 ? 'phone' : 'lap'; }); }
      if (o.crowd) o.crowd.forEach(([look, x, z, yaw, arms], i) => { if (few && i > 4) return; const a = G.people.actor('mob' + i, look, G.rooms.now.ox + x, z, yaw || 0, { y: 0, floor: 0 }); a.char.pose.arms = arms || 'swing'; });
    },
    async do_venue(s) { const G = this.G; G.busy = true; await this.wipe(s.title || '', s.sub || '', () => { if (s.hour) G.world.setHour(s.hour); this.open_(s.id, s.at, s.o); if (s.cast) this.putCast(this.seats_(s.cast), true); G.rig.behind(true); }, s.title ? 700 : 250); G.busy = false; },

    // -------------------------------------------------------------- a clock that runs while you do other things
    async do_clock(s) {
      if (s.off) { if (this.clk) { this.clk(); this.clk = null; } return; } const G = this.G, run = this.now, all = s.sec * (s.soft ? 1 : G.hard.time); const say = (s.says || []).slice(); let t = all, off = false; if (this.clk) this.clk(); this.clk = this.later(() => { off = true; if (!s.quiet) this.meter(); });
      G.ticks.push((dt) => { if (off || this.now !== run || run.dead) return true; if (G.busy || (G.dlg && G.dlg.lock)) return false; t -= dt; if (t <= 0 && !s.soft) { const c = this.clk; this.clk = null; if (c) c(); this.fail(s.fail); return true; } if (s.quiet) { while (say.length && t < say[0][1]) G.ui.toast(say.shift()[0], 5); return false; } this.meter(s.name, t > 0 ? time(t) : s.late, Math.max(0, t / all), t < 10 && !s.soft); return false; });
    },

    // -------------------------------------------------------------- one wheel, a great many witnesses
    async do_wheelie(s) {
      const G = this.G, B = G.bikes, v = this.cars[s.car]; let sum = 0, t = s.sec * G.hard.time, was = 0, on = false; if (s.tip) G.tip('wheelie');
      await this.until((dt) => {
        if (v.gone) { this.bring(s.car); return false; } if (G.player.car !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: v.pos.y, r: 2, text: 'Back on the bike', car: v }); t -= dt; } else { const e = G.map.nameAt(v.pos.x, v.pos.z)[0]; on = s.roads.includes(e); if (!on) { const q = this.pos(s.at); G.setGoal({ x: q.x, z: q.z, y: q.y || 0, r: 9, text: s.text, flat: true }); } else { G.setGoal(null); G.ui.goal(this.title, s.text); t -= dt; } }
        const n = v.up > 0.28 ? B.run : 0; if (n < was) { if (on) sum += was; was = 0; } else was = n; const got = sum + (on ? was : 0); this.meter(`${Math.min(s.need, Math.round(got))} of ${s.need} m`, `${Math.max(0, Math.ceil(t))} s`, got / s.need, t < 12); if (got >= s.need) return true; if (t <= 0) { this.fail(s.fail); return true; } return false;
      }); this.meter(); G.setGoal(null); if (!this.now || this.now.dead) throw STOP; G.sound.play('goal');
    },
    /** close enough to read the back of the truck */
    async do_split(s) {
      const G = this.G, v = this.cars[s.car], seen = new Map(); let n = 0, t = s.sec * G.hard.time, combo = 0, more = 0; const calm = this.later(() => { G.traffic.rush = 1; }); G.traffic.rush = 1.8;
      await this.until((dt) => {
        if (v.gone) { this.bring(s.car); return false; } t -= dt; combo -= dt; more -= dt; if (more <= 0 && v.speed > 5) { more = 0.3; this.lunch(v, s.roads); } if (G.player.car !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: v.pos.y, r: 2, text: 'Back on the bike', car: v }); } else { const q = this.pos(s.at), on = s.roads.some((n) => { const m = G.map.nearest(v.pos.x, v.pos.z, (e) => e.name === n); return m && m.d < 40; }); if (on) { G.setGoal(null); G.ui.goal(this.title, s.text); } else G.setGoal({ x: q.x, z: q.z, y: 0, r: 9, text: s.go, flat: true });
          for (const c of G.fleet.list) { if (c === v || c.gone || Math.abs(c.pos.x - v.pos.x) > 14 || Math.abs(c.pos.z - v.pos.z) > 14) continue; const dx = c.pos.x - v.pos.x, dz = c.pos.z - v.pos.z, sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), along = dx * sn + dz * cs, side = Math.abs(dx * cs - dz * sn) - c.hw, was = seen.get(c); if (was > 0 && along <= 0 && side > 0 && side < s.gap && v.kmh > s.kmh && !c.vendor) { n++; combo = 4; G.sound.play('beep', { v: 0.7 }); if (!G.sound.limit('splitsay', 3600)) G.ui.toast(pick(s.jokes), 2.6); seen.set(c, -99); } else if (was !== -99) seen.set(c, along); else if (Math.abs(along) > 12) seen.delete(c); } }
        this.meter(`${n} of ${s.n} cars`, `${Math.max(0, Math.ceil(t))} s`, n / s.n, t < 12); if (n >= s.n) return true; if (t <= 0) { this.fail(s.fail); return true; } return false;
      }); calm(); this.meter(); G.setGoal(null); if (!this.now || this.now.dead) throw STOP; G.sound.play('goal');
    },

    /** the highway at lunch: there is always somebody in front of you */
    lunch(v, roads) {
      const G = this.G, R = G.traffic, sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), ahead = (x, z) => (x - v.pos.x) * sn + (z - v.pos.z) * cs, side = (x, z) => Math.abs((x - v.pos.x) * cs - (z - v.pos.z) * sn); if (!R.spots) return;
      if (G.fleet.list.filter((c) => c !== v && ahead(c.pos.x, c.pos.z) > 8 && ahead(c.pos.x, c.pos.z) < 230 && side(c.pos.x, c.pos.z) < 15).length >= 11) return;
      const L = R.spots.filter((o) => roads.includes(o.e.name) && !o.e.shut && side(o.x, o.z) < 20 && ahead(o.x, o.z) > 85 && ahead(o.x, o.z) < 225); if (!L.length) return; const o = pick(L), e = o.e, q = G.map.at(e, o.s, 0, {}), dir = sn * q.tx + cs * q.tz > 0 ? 1 : -1; if (dir > 0 ? e.closedB : e.closedA) return;
      const n = dir > 0 ? e.b : e.a, gap = n.gap.get(e) + (n.signal && e.walk ? 4 : 0.5), end = dir > 0 ? e.len - gap : gap; if ((end - o.s) * dir < 14) return; const g = R.lane(e, dir, (Math.random() * e.lanes) | 0, o.s, end), at = R.constructor.along(g, 0, {}); if (G.fleet.list.some((c) => Math.hypot(c.pos.x - at.x, c.pos.z - at.z) < c.hl + 7)) return; R.put(pick(['sedan', 'compact', 'suv', 'minivan', 'pickup', 'van', 'sedan']), g, e.speed * 0.4);
    },

    // -------------------------------------------------------------- in the air
    /** below the radar, above the ducks */
    async do_low(s) {
      const G = this.G, v = this.cars[s.car], q = this.pos(s.at); let hot = 0; if (s.lines) G.chat(s.lines);
      await this.until((dt) => { if (!this.seat_(v)) return false; const h = v.pos.y, far = Math.hypot(v.pos.x - s.from[0], v.pos.z - s.from[1]) > s.free, hi = far && h > s.y; hot = clamp(hot + (hi ? dt / s.grace : -dt * 0.3), 0, 1); if (hi && !G.sound.limit('radar', 900)) G.sound.play('beep', { v: 0.6 }); G.setGoal({ x: q.x, z: q.z, y: 0, r: s.r * 0.3, text: hi ? s.high : s.text, flat: true }); this.meter(hi ? 'They can see you' : 'Height', `${Math.round(h)} m of ${s.y}`, hi ? hot : h / s.y, hi); if (hot >= 1) { this.fail(s.fail); return true; } return hop(v.pos, q) < s.r; }); this.meter(); G.setGoal(null); if (!this.now || this.now.dead) throw STOP; G.sound.play('goal');
    },
    /** paper, from the sky, on people who did not ask */
    async do_drop(s) {
      const G = this.G, v = this.cars[s.car], L = s.list.map((q) => ({ ...q, p: this.pos(q.at) })), fall = []; let i = 0, wait = 0; if (s.lines) G.chat(s.lines); const throwOut = () => { const q = L[i]; wait = 1.1; G.sound.play('whoosh'); for (let k = 0; k < (G.opt.still ? 10 : 26); k++) { const m = new T.Mesh(new T.PlaneGeometry(0.9, 1.2), paper()); m.position.copy(v.pos); m.position.y -= 1; m.userData = { x: (Math.random() - 0.5) * 9 + v.vel.x * 0.5, z: (Math.random() - 0.5) * 9 + v.vel.z * 0.5, a: Math.random() * 9 }; G.scene.add(m); fall.push(m); } G.ui.toast(q.say, 5); i++; G.sound.play('goal'); if (i < L.length && s.mid && i === Math.floor(L.length / 2)) G.chat(s.mid); };
      const clean = this.later(() => { for (const m of fall) m.removeFromParent(); }); G.offerAct = () => { const q = L[i]; return q && wait <= 0 && G.player.car === v && v.aloft && v.pos.y > 14 && hop(v.pos, q.p) < s.r ? { label: s.verb, run: throwOut } : null; };
      G.ticks.push((dt) => { for (const m of fall) { const u = m.userData; u.x *= 1 - dt * 0.8; u.z *= 1 - dt * 0.8; u.a += dt * 3; m.position.x += (u.x + Math.sin(u.a) * 2) * dt; m.position.z += (u.z + Math.cos(u.a * 0.8) * 2) * dt; m.position.y = Math.max(0.1, m.position.y - 4.6 * dt); m.rotation.set(u.a, u.a * 0.7, 0); } return !fall.length || !fall[0].parent; });
      try { await this.until((dt) => { wait -= dt; if (!this.seat_(v)) return false; if (i >= L.length) return wait < -1.5; const q = L[i], d = hop(v.pos, q.p); G.setGoal({ x: q.p.x, z: q.p.z, y: 0, r: s.r * 0.4, text: d < s.r ? s.now : `${s.text}: ${q.name} (${i} of ${L.length})`, flat: true }); return false; }); } finally { G.offerAct = null; } G.setGoal(null); setTimeout(clean, 9000);
    },

    // -------------------------------------------------------------- water and a helicopter
    /** stay where nobody stays */
    async do_dare(s) {
      const G = this.G, v = this.cars[s.car], q = this.pos(s.at); let t = 0; if (s.lines) G.chat(s.lines);
      await this.until((dt) => { if (G.player.car !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: -1, r: 2, text: 'Back on the jet ski', car: v }); t = Math.max(0, t - dt); return false; } const d = hop(v.pos, q), inn = d < s.r; if (d < s.r * 2.6) { v.vel.x += s.push[0] * dt; v.vel.z += s.push[1] * dt; G.shake = Math.max(G.shake || 0, 0.12 * (G.opt.still ? 0 : 1)); if (Math.random() < dt * 14) G.fx.burst(v.pos.x + (Math.random() - 0.5) * 8, 0.5 + Math.random() * 3, v.pos.z + (Math.random() - 0.5) * 8, 2, { size: 0.4, color: 0xe4f1f6, speed: 3, up: 2 }); } t = inn ? t + dt : Math.max(0, t - dt * 0.7); G.setGoal({ x: q.x, z: q.z, y: -1, r: s.r, text: inn ? s.stay : s.text, flat: true }); if (d < s.r * 3) this.meter(s.name, `${Math.floor(t)} of ${s.sec} s`, t / s.sec); else this.meter(); return t >= s.sec; }); this.meter(); G.setGoal(null); G.sound.play('goal');
    },
    /** under the highway, engine off, holding your breath for no reason */
    async do_duck(s) {
      const G = this.G, P = G.player; let fuel = s.sec * this.level, t = 0; const all = fuel; G.police.fly(); if (G.police.heli) G.police.heli.t = 0; if (s.lines) G.chat(s.lines); const L = s.at.map((q) => this.pos(q));
      await this.until((dt) => { const Q = G.police; if (!Q.heli) Q.fly(); Q.heat = Math.max(Q.heat, 4); if (Q.stars < 4) Q.atLeast(4); const roof = G.world.ceiling(P.pos.x, P.pos.z, P.pos.y + 1.6) < 24, slow = !P.car || Math.abs(P.car.speed) < 1.2, ok = roof && slow; Q.last = { x: P.pos.x, z: P.pos.z }; const q = L.slice().sort((a, b) => hop(a, P.pos) - hop(b, P.pos))[0]; fuel -= dt * (ok ? 1 : 0.12); t += dt; if (!ok && !G.sound.limit('heliyell', 7000)) G.ui.toast(pick(s.yell), 4); if (roof) { G.setGoal(null); G.ui.goal(this.title, ok ? s.stay : 'Stop. Engine off'); } else G.setGoal({ x: q.x, z: q.z, y: 0, r: 6, text: s.text, flat: true }); if (!ok && Q.seen && t > 9) { P.hurt(0); } this.meter(s.name, `${Math.ceil((fuel / all) * 100)}%`, fuel / all, fuel / all < 0.25); return fuel <= 0; });
      this.meter(); G.setGoal(null); const H = G.police.heli; G.police.clear(); void H; G.sound.play('goal');
    },

    // -------------------------------------------------------------- people in a big room
    /** one of these people is waiting for you. The others are also waiting, but not for you */
    async do_find(s) {
      const G = this.G, P = G.player, spots = s.spots.slice().sort(() => Math.random() - 0.5), L = s.people.map((q, i) => { const o = spots[i], r = G.rooms.spot(o), a = G.people.actor('who' + i, q.look, r.x, r.z, o[2] || 0, { y: 0, floor: 0 }); a.char.pose.arms = q.arms || 'swing'; return { ...q, a }; }); let wrong = 0, got = null; const clue = () => G.phone.text(s.from, s.clues[Math.min(wrong, s.clues.length - 1)]); clue(); G.ui.toast(s.clues[0], 8);
      G.offerAct = () => { if (got) return null; const q = L.find((o) => !o.no && hop(o.a.pos, P.pos) < 1.9); return q ? { label: s.verb, run: () => { q.a.face(P.pos.x, P.pos.z); if (q.right) { got = q; return; } q.no = true; wrong++; G.sound.play('no'); G.ui.toast(`“${q.say}”`, 5); if (wrong < s.max) setTimeout(() => { if (this.now && !this.now.dead && !got) { clue(); G.ui.toast(s.clues[Math.min(wrong, s.clues.length - 1)], 8); } }, 2600); } } : null; };
      try { await this.until(() => { G.ui.goal(this.title, `${s.text} (${wrong} wrong of ${s.max})`); this.meter(s.meter, wrong ? 'They are looking at you' : 'Nobody is looking', wrong / s.max, wrong > 1); if (wrong >= s.max) { this.fail(s.fail); return true; } return !!got; }); } finally { G.offerAct = null; this.meter(); } if (!got) throw STOP; G.sound.play('goal'); this.who = got.a;
    },
    /** glass, and what is under it */
    async do_grab(s) {
      const G = this.G, P = G.player, L = s.cases.map(([x, z]) => ({ p: G.rooms.spot([x, z]), hp: 2 })), marks = L.map((q) => { const k = new Kit(); k.rbox(0, 0, 0, 1.5, 0.9, 0.8, 0.05, 0x5a3a26); k.box(0, 0.9, 0, 1.4, 0.34, 0.7, 0xbfe0ea, { ol: 0.6 }); for (let i = 0; i < 5; i++) k.put(ST.g.ring(0.07, 0.024, 6, 12), 0xf5c518, { p: [-0.5 + i * 0.25, 1.26, 0.1 * (i % 2)], r: [HALF, 0, 0], glow: 0.7, ol: 0.3 }); const g = k.build(); g.position.set(q.p.x, 0, q.p.z); G.scene.add(g); G.world.box && 0; return g; }), wipe = this.later(() => { for (const m of marks) m.removeFromParent(); }); let t = s.sec * G.hard.time, n = 0, loud = false;
      G.offerAct = () => { const q = L.filter((o) => o.hp > 0 && hop(o.p, P.pos) < 1.9).sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0]; return q && !P.busy ? { label: q.hp > 1 ? s.verb : s.take, run: () => { if (G.sound.limit('grabcase', 420)) return; P.char.squash = 0.6; if (!loud) { loud = true; G.sound.play('alarm'); G.people.startle(P.pos.x, P.pos.z, 'robbed'); } q.hp--; if (q.hp === 1) { G.sound.play('glass'); G.fx.burst(q.p.x, 1.3, q.p.z, 22, { size: 0.1, speed: 4, up: 3, color: 0xcfeef6 }); } else { n++; G.sound.play('coin'); G.fx.burst(q.p.x, 1.4, q.p.z, 12, { size: 0.12, speed: 2.4, up: 4, color: 0xf5c518 }); marks[L.indexOf(q)].visible = false; if (n < L.length) G.ui.toast(s.jokes[(n - 1) % s.jokes.length], 3); } } } : null; };
      try { await this.until((dt) => { if (loud) { t -= dt; if (!G.sound.limit('mallalarm', 1500)) G.sound.play('alarm', { v: 0.5 }); } const q = L.filter((o) => o.hp > 0).sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0]; if (q) G.setGoal({ x: q.p.x, z: q.p.z, y: 0, r: 1.1, text: `${s.text} (${n} of ${L.length})` }); this.meter(s.name, loud ? time(t) : 'Quiet', loud ? t / (s.sec * G.hard.time) : 1, t < 10); if (t <= 0) { this.fail(s.fail); return true; } return n >= L.length; }); } finally { G.offerAct = null; this.meter(); G.setGoal(null); } if (!this.now || this.now.dead) throw STOP; G.sound.play('goal'); void wipe;
    },
  });
  let sheet = null; const paper = () => { if (sheet) return sheet; const t = ST.canvas(128, 176, (c) => { c.fillStyle = '#f5c518'; c.fillRect(0, 0, 128, 176); c.fillStyle = '#2a170c'; c.font = '900 30px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.fillText('ROCKY', 64, 44); c.fillText('BARS', 64, 76); c.fillRect(20, 92, 88, 46); c.font = '700 16px sans-serif'; c.fillText('LIVE*', 64, 160); }); t.colorSpace = T.SRGBColorSpace; return (sheet = new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); };
  // a deck over your head hides you from the sky, in a car too
  const Q = ST.Police.prototype, look = Q.look, send = Q.send; Q.look = function () { const H = this.heli, G = this.G, P = G.player.pos; if (H && G.world.ceiling(P.x, P.z, P.y + 1.6) < 24) { this.heli = null; const a = look.call(this); this.heli = H; return a; } return look.call(this); }; Q.send = function (...a) { if (this.solo) return undefined; return send.apply(this, a); };
  void V3; void esc;
})();

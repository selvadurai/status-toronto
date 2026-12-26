/* Plays the missions in data/missions.json, one step at a time. A step waits until it is done; if you fail, the last checkpoint puts
   everything back. Nothing here knows any story: it only knows verbs. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp } = ST, PI = Math.PI, STOP = { stop: true };
  class Missions {
    constructor(G) { this.G = G; this.defs = Object.fromEntries(G.data.missions.missions.map((m) => [m.id, m])); this.now = null; this.waits = []; this.cars = {}; this.props = {}; this.heard = {}; }
    // ---------------------------------------------------------------- before a mission
    get next() { const s = this.G.save; return Object.values(this.defs).find((m) => m.number === s.mission && !s.missions.includes(m.id)) || null; }
    /** the mission standing on a corner somewhere, waiting for you */
    waiting() { if (this.now) return null; const m = this.next; if (!m || m.auto) return null; const p = this.pos(m.start); return { ...m, x: p.x, z: p.z }; }
    find(P) { const m = this.waiting(); return m && Math.hypot(m.x - P.x, m.z - P.z) < 3 ? { label: `Start: ${m.title}`, run: () => this.start(m.id) } : null; }
    wants(k) { return !!this.now && this.want === k; }

    // ---------------------------------------------------------------- places and waiting
    pos(r) {
      const G = this.G; if (Array.isArray(r)) return { x: r[0], z: r[1], yaw: r[2] || 0, y: 0 }; if (typeof r === 'string') { const [a, b] = r.split('.'); if (a === 'room') return G.rooms.spot(b); const p = G.map.places[a], q = p[b || 'door']; return { x: q.x, z: q.z, yaw: p.yaw || 0, y: 0 }; }
      if (r.mansion) { const m = this.mansion(r.mansion), q = r.part ? m[r.part] : m; return { x: q.x, z: q.z, yaw: q.yaw !== undefined ? q.yaw : m.yaw, y: 0 }; } if (r.house) { const k = r.house.join(); this.houses = this.houses || {}; const h = this.houses[k] || (this.houses[k] = G.city.houses.reduce((a, b) => (Math.hypot(a.x - r.house[0], a.z - r.house[1]) < Math.hypot(b.x - r.house[0], b.z - r.house[1]) ? a : b))); return r.part === 'curb' ? { x: h.curb.x, z: h.curb.z, yaw: h.yaw, y: 0 } : { x: h.x, z: h.z, yaw: h.yaw, y: 0 }; }
      return { x: 0, z: 0, yaw: 0, y: 0 };
    }
    /** resolves once test() is true; test runs every frame */
    until(test) { const run = this.now; return new Promise((ok, no) => this.waits.push({ test, ok, no, run })); }
    sleep(sec) { let t = sec; return this.until((dt) => (t -= dt) <= 0); }
    event(k, d) { this.heard[k] = d || true; if (k === 'crash' && this.crashLines && d > 5.5) { const L = this.crashLines; if (!this.G.sound.limit('crashline', 9000)) this.G.chat([L[(this.crashN = (this.crashN || 0) + 1) % L.length]], { soft: true }); } }

    // ---------------------------------------------------------------- running
    async start(id, replay) {
      const G = this.G, def = this.defs[id]; if (this.now) this.stop(); if (G.jobs.list.length || G.jobs.online) G.jobs.clear(); this.now = { id, def, replay, i: 0, t: 0 }; this.cp = null; G.maps.way = G.save.way = null; const intro = !def.auto || replay; if (intro) { G.ui.banner(`Mission ${def.number}`, def.title, def.sub); G.sound.play('goal'); } return this.play(0);
    }
    /** carry on from a saved checkpoint */
    async resume(c) { const def = this.defs[c.id], s = def.steps[c.i]; if (!s || s.do !== 'check') return this.start(c.id); this.now = { id: c.id, def, i: c.i, t: 0 }; this.cp = { i: c.i, step: s }; const o = def.steps.slice(0, c.i).reverse().find((q) => q.do === 'outfit' || q.outfit); if (o) this.G.wear(o.outfit || o.id); this.restore(s, true); return this.play(c.i + 1); }
    async play(i) {
      const run = (this.now = { ...this.now, i, dead: false }), G = this.G; try {
        for (; run.i < run.def.steps.length; run.i++) { const s = run.def.steps[run.i]; if (run.dead) return; if (!this.fits(s)) continue; this.heard = {}; if (s.teach && s.do !== 'teach') this.lesson(s.teach); await this['do_' + s.do](s, run.i); if (run.dead) return; if (s.teach && s.do !== 'teach') this.unlesson(); } this.done();
      } catch (e) { if (e !== STOP) throw e; }
    }
    /** forget everything that is under way */
    halt() { const G = this.G; if (this.now) this.now.dead = true; for (const w of this.waits.splice(0)) w.no(STOP); G.hush(); G.setGoal(null); G.ui.teach(null); G.phone.quiet(); this.want = null; this.exam = this.limit = null; this.crashLines = this.redLines = this.along = null; G.canDrive = false; G.locked = false; document.body.classList.remove('scene'); if (G.rig.shotData) G.rig.release(true); G.player.lookAt = null; G.player.arms = null; }
    clean() { const G = this.G; for (const id in G.people.actors) if (G.people.actors[id].mount) this.dismount(G.people.actors[id]); for (const id in G.people.actors) G.people.dismiss(id); for (const k in this.props) this.props[k].removeFromParent(); this.props = {}; G.player.hold(null); for (const k in this.cars) { const v = this.cars[k]; v.keep = false; if (G.player.car === v) G.player.leave(true); if (!v.gone) G.fleet.remove(v); G.strays.delete(v); } this.cars = {}; G.jobs.clear(); }
    /** keep: leave the checkpoint in the save, for quitting to the title */
    stop(keep) { this.halt(); this.clean(); this.now = null; if (!keep) this.G.save.check = null; }
    async fail(why) { if (!this.now || this.now.dead) return; const G = this.G; this.halt(); G.sound.play('failed'); G.ui.banner('Mission failed', why, 'Try again from the last checkpoint', 'fail', 2.8); G.busy = true; await G.sleep(2300); G.busy = false; if (this.now) this.retry(); }
    async retry(arms) { const G = this.G; G.police.clear(); if (!this.now) return; if (!this.now.dead) this.halt(); const c = this.cp || { i: 0 }; G.busy = true; await G.ui.wipe('Again', G.save.difficulty === 'hard' ? 'You chose this' : 'Nobody saw that', () => { this.clean(); G.fight.clear(); if (this.cp && this.cp.kit) G.fight.back(this.cp.kit); if (this.cp) this.restore(c.step, true); }); G.busy = false; this.play(this.cp ? c.i + 1 : 0); }
    done() {
      const G = this.G, { def, replay } = this.now, s = G.save, pay = replay ? Math.round(def.reward / 4) : def.reward; this.halt(); this.now = null; s.check = null; for (const id in G.people.actors) if (!G.indoors) G.people.dismiss(id); for (const k in this.cars) { this.cars[k].keep = false; } this.cars = {}; G.jobs.clear(); if (!s.missions.includes(def.id)) { s.missions.push(def.id); s.mission = Math.max(s.mission, def.number + 1); s.relations.cousin++; } G.pay(pay); G.sound.play('passed'); G.ui.banner(`Mission ${def.number} passed`, def.title, `+${ST.money(pay)}`, 'done', 4.2); G.afterMission(def); G.store(true);
    }
    update(dt) {
      if (!this.now) return; for (const w of this.waits.slice()) { if (!this.waits.includes(w)) continue; let r = false; r = w.test(dt); if (r) { const i = this.waits.indexOf(w); if (i >= 0) this.waits.splice(i, 1); w.ok(r); } }
      this.marking(dt); if (!this.now) return; const G = this.G, o = G.jobs.list.find((q) => !q.free); if (o && o.time && !(G.dlg && G.dlg.lock)) { o.time -= dt; if (o.time <= 0) { o.time = 0; this.fail('Out of time'); return; } } if (this.lessonT) { this.lessonT -= dt; if (this.lessonT <= 0) this.unlesson(); }
      if (this.lessonDone && this.heard[this.lessonDone]) { this.lessonDone = null; G.ui.taught(); this.lessonOn = null; } const car = G.player.car, mine = car && Object.values(this.cars).includes(car); if (mine && car.hp <= 0) this.fail(car.bike ? 'You broke the bike' : 'You broke the car'); else if (mine && car.sunk && !car.bike) this.fail('The lake is not a shortcut');
    }
    lesson(id) { const G = this.G, t = G.controls.lesson(id), L = G.data.lessons[id]; if (!t) return; G.ui.teach(t); this.lessonOn = id; this.lessonDone = L.done; this.lessonT = L.sec || 0; }
    unlesson() { if (this.lessonOn) this.G.ui.teach(null); this.lessonOn = this.lessonDone = null; this.lessonT = 0; }

    // ---------------------------------------------------------------- putting things in place
    putCar([id, type, x, z, yaw], fresh) { if (typeof x === 'object') { const p = z ? this.pos(x) : this.nearCurb(x); x = p.x; z = p.z; yaw = p.yaw; } const G = this.G, old = this.cars[id]; if (old && !old.gone) { if (!fresh) return old; if (G.player.car === old) G.player.leave(true); G.fleet.remove(old); } G.clearSpot(x, z, 5); const hue = this.now ? this.now.id + id : id, H = (this.hues = this.hues || {}), v = G.fleet.spawn(type, { x, z, yaw, color: H[hue] }); H[hue] = v.color; v.keep = true; v.roads = G.roads; v.mission = id; this.cars[id] = v; if (type === 'ebike') v.mine = 'bike'; if (type === 'cousin') v.mine = 'car'; return v; }
    putCast(L, fresh) { for (const [id, look, x, z, yaw] of L) { if (this.G.people.actors[id] && !fresh) continue; let p; if (x === 'beside') { const v = this.cars.cousin, q = v.at(v.hw + 1.1, 0.8); p = { x: q.x, z: q.z, yaw: v.yaw + PI / 2 }; } else if (typeof x === 'string') p = this.G.rooms.spot(x); else if (typeof x === 'object') { p = this.pos(x); if (z === 'out') { const s = Math.sin(p.yaw), c = Math.cos(p.yaw); p = { ...p, x: p.x - s * 1.15, z: p.z - c * 1.15 }; } } else p = { x, z, yaw }; const a = this.G.people.actor(id, look, p.x, p.z, p.yaw || 0, this.G.indoors ? { y: 0, floor: 0 } : {}); if (id === 'harpreet') { a.char.pose.arms = 'lap'; } if (id === 'priya') a.char.pose.arms = 'cup'; if (id === 'registrar' || id === 'examiner') a.char.pose.arms = 'offer'; if (id === 'cook' || id === 'student') a.char.pose.arms = 'bagR'; } }
    nearCurb(r) { const p = this.pos(r), m = this.G.map, n = m.nearest(p.x, p.z, (e) => !e.high && !e.barrier), q = m.at(n.e, clamp(n.s, 8, n.e.len - 8), n.side * (n.e.half - 1.05), {}); return { x: q.x, z: q.z, yaw: Math.atan2(q.tx * n.side, q.tz * n.side) }; }
    /** set the world to a checkpoint. all: also move the player. */
    restore(s, all) {
      const G = this.G, P = G.player; this.exam = s.exam ? this.sheet() : null; if (all && P.car) P.leave(true); if (all && s.hour) G.world.setHour(s.hour); if (all && s.weather) G.world.setWeather(s.weather, true); if (s.outfit) G.wear(s.outfit); if (s.room) { G.rooms.enter(s.room, s.roomAt); } else if (all && G.indoors) G.rooms.leave(); if (s.props) for (const [id, x, z, yaw] of s.props) { if (this.props[id]) this.props[id].removeFromParent(); const m = (this.props[id] = ST.makeSuitcase()); m.position.set(x, 0, z); m.rotation.y = yaw; m.userData.keep = true; G.scene.add(m); }
      if (s.cars) for (const c of s.cars) this.putCar(c, all); if (s.carNear) { const q = this.nearCurb(s.carNear); this.putCar(['cousin', 'cousin', q.x, q.z, q.yaw], all); } if (s.dismiss) for (const id of s.dismiss) G.people.dismiss(id); if (all && s.player && !s.in) { const p = this.pos(s.player); P.warp(p.x, p.z, p.yaw); G.rig.behind(true); } if (s.cast) this.putCast(s.cast, all); if (all && s.in && this.cars[s.in]) { P.warp(this.cars[s.in].pos.x, this.cars[s.in].pos.z); P.enter(this.cars[s.in], true); G.rig.behind(true); }
      if (all && s.online) G.jobs.online = true; if (all && s.heat) { const L = this.now.def.steps; let o = null; for (let i = 0; i < (this.cp ? this.cp.i : 0); i++) if (L[i].do === 'order') o = L[i]; if (o) { this.do_order(o); const q = G.jobs.list.find((x) => !x.free); if (q) { q.heat = s.heat; if (s.timer) q.time = s.timer * G.hard.time; else if (s.timer === undefined) q.time = 0; } } } if (all) { P.health = 100; if (!G.indoors) G.settle(); }
    }

    // ---------------------------------------------------------------- the verbs
    async do_world(s) { const G = this.G; if (s.hour && (!s.from || G.world.hour < s.from || G.world.hour > s.to)) G.world.setHour(s.hour); if (s.weather) G.world.setWeather(s.weather, false); }
    async do_outfit(s) { this.G.wear(s.id); }
    async do_check(s, i) { const first = !this.cp; this.cp = { i, step: s, kit: this.G.fight.keep() }; this.restore(s, first); if (!this.now.replay) { this.G.save.check = { id: this.now.id, i }; this.G.saveSoon(); } }
    async do_talk(s) { const L = s.lines.map((l) => { if (typeof l === 'string') return l; const o = this.G.jobs.list.find((q) => !q.free); return o && o.heat >= l.heat ? l.hot : l.cold; }); await this.G.talk(L, { cam: s.cam, shoes: s.shoes }); if (this.now.dead) throw STOP; }
    async do_chat(s) { const p = this.G.chat(s.lines); if (s.wait) { let over = false; p.then(() => (over = true)); await this.until(() => over); } }
    async do_send(s) { const p = this.G.people.actors[s.id]; if (p) p.go(s.to[0], s.to[1], { speed: s.speed, then: (q) => s.face && q.face(s.face[0], s.face[1]) }); }
    async do_dismiss(s) { for (const id of s.ids) this.G.people.dismiss(id); }
    async do_use(s) {
      const G = this.G, P = G.player, p = this.pos(s.at); if (s.cast && !s.late && !s.cast.some((c) => c[0] === 'aunty')) this.putCast(s.cast); let went = false; const goal = { x: p.x, z: p.z, y: 0, r: s.r, text: s.text }; G.setGoal(goal);
      G.offerAct = () => { if (s.foot && P.car) return null; if (P.car || P.busy || Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > s.r) return null; return { label: s.label, run: () => (went = true) }; }; try { await this.until(() => (P.car && s.foot && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 14 ? G.ui.goal(this.title, 'Get off and go to the door') : G.ui.goal(this.title, s.text), went)); } finally { G.offerAct = null; } G.setGoal(null); if (s.sound) G.sound.play(s.sound); if (s.take && this.props[s.take]) { const m = this.props[s.take]; delete this.props[s.take]; P.hold(m, 'bagR'); } if (s.stow) { P.hold(null); } if (s.cast) { await this.sleep(0.8); this.putCast(s.cast); G.sound.play('door', { v: 0.6 }); }
    }
    get title() { return this.now ? this.now.def.title : ''; }
    async do_enter(s) { const G = this.G, P = G.player; if (s.swap) { const b = this.cars.bike; if (b && !b.gone && P.car !== b) { b.keep = false; } } await this.until(() => { const v = this.cars[s.car]; if (!v || v.gone) return true; if (P.car === v) return true; G.setGoal({ x: v.pos.x, z: v.pos.z, y: v.pos.y, r: 2, text: s.text, car: v }); return false; }); G.setGoal(null); if (s.with) { G.people.dismiss(s.with); G.sound.play('door'); } }
    async do_exit(s) { const G = this.G; G.ui.goal(this.title, s.text); await this.until(() => !G.player.car); G.ui.goal(); if (s.cast) { this.putCast(s.cast); G.sound.play('door'); } }
    async do_teach(s) { const G = this.G, u = s.until || {}; this.lesson(s.what); let t = s.limit || 1e9; await this.until((dt) => { t -= dt; return t <= 0 || (u.speed && G.player.car && G.player.car.kmh > u.speed) || (u.horn && this.heard.horn); }); if (this.lessonOn) { G.ui.taught(); this.lessonOn = this.lessonDone = null; } }
    async do_goto(s) {
      const G = this.G, P = G.player; if (s.cast) this.putCast(s.cast); this.crashLines = s.crash; this.redLines = s.red; this.limit = s.limit || null; let top = 0; const along = (s.along || []).map((a) => ({ ...a })); let t = 0, chain = Promise.resolve(), still = 0; const dead = this.now;
      await this.until((dt) => {
        t += dt; const near = s.near && this.cars[s.near], p = near ? near.pos : this.pos(s.at), d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z), v = s.in && this.cars[s.in]; if (s.horn && near && !G.sound.limit('calling', 4200)) G.sound.horn(near);
        if (v && P.car !== v) { if (v.gone) { this.bring(s.in); return false; } G.setGoal({ x: v.pos.x, z: v.pos.z, y: v.pos.y, r: 2, text: 'Get back in the car', car: v }); if (Math.hypot(P.pos.x - v.pos.x, P.pos.z - v.pos.z) > 170) this.bring(s.in); return false; } if (s.keep && P.car !== this.cars[s.keep]) this.mind(s.keep);
        if (s.clear && G.police.stars && G.police.seen && d < s.r + 25) { G.setGoal(null); G.ui.goal(this.title, 'Not while the police can see you. Shake them off'); return false; } if (P.car && d < (s.zone || 150)) top = Math.max(top, P.car.kmh); G.setGoal({ x: p.x, z: p.z, y: 0, r: s.r, text: s.text, flat: true }); for (const a of along) if (!a.done && ((a.t && t > a.t) || (a.at && Math.hypot(P.pos.x - a.at[0], P.pos.z - a.at[1]) < a.r) || (a.road && G.map.nameAt(P.pos.x, P.pos.z)[0] === a.road))) { a.done = true; chain = chain.then(() => (dead.dead ? 0 : G.chat(a.lines, { tag: a.phone ? '(on the phone)' : '' }))); }
        if (s.red) this.lights(); if (d < s.r && (!s.foot || !P.car)) { if (!s.stop) return true; still = Math.abs(P.car ? P.car.speed : 0) < 0.8 ? still + dt : 0; if (still > 0.25) return true; if (P.car) G.ui.goal(this.title, 'Stop here'); } return false;
      }); if (s.fast && top < s.fast) this.fault(`you merged at ${Math.round(top)}. The trucks were surprised.`); this.limit = null; this.crashLines = this.redLines = null; G.setGoal(null); if (s.stop || s.at === 'rootbun.stop') G.hushChat();
    }
    /** ran a red? someone will mention it */
    lights() { const G = this.G, v = G.player.car; if (!v || Math.abs(v.speed) < 5) return; const n = G.map.nodes.find((q) => q.signal && Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < q.half + 1.5); if (!n) { this.inNode = null; return; } if (this.inNode === n) return; this.inNode = n; const back = G.map.nearest(v.pos.x - Math.sin(v.yaw) * (n.half + 9), v.pos.z - Math.cos(v.yaw) * (n.half + 9)); if (back && n.edges.includes(back.e) && G.roads.state(n, back.e) === 'r' && !G.sound.limit('redline', 30000)) G.chat(this.redLines, { soft: true }); }
    /** the ride has been lost: put it back near you */
    bring(id) { const G = this.G, P = G.player.pos, old = this.cars[id], n = G.map.nearest(P.x, P.z, (e) => !e.barrier && !e.high), q = G.map.at(n.e, clamp(n.s + 7, 6, n.e.len - 6), n.side * (n.e.half - 1.1), {}), type = old.id; this.putCar([id, type, q.x, q.z, Math.atan2(q.tx * n.side, q.tz * n.side)], true); if (type === 'cousin' || type === 'ebike') G.chat(['cousin_help_01'], { tag: '(on the phone)' }); }
    mind(id) { const v = this.cars[id], P = this.G.player.pos; if (v && (v.gone || v.hp <= 0 || v.sunk || Math.hypot(v.pos.x - P.x, v.pos.z - P.z) > 190)) this.bring(id); }
    async do_wipe(s) { const G = this.G; G.busy = true; await G.ui.wipe(s.title, s.sub, () => { if (s.outfit) G.wear(s.outfit); if (s.cars) for (const c of s.cars) this.putCar(c, true); }); G.busy = false; }
    async do_room(s) { const G = this.G; G.busy = true; await G.ui.wipe(s.say || '', '', () => { for (const id in G.people.actors) G.people.dismiss(id); G.rooms.enter(s.id, s.at); if (s.cast) this.putCast(s.cast, true); if (s.timer === 0) for (const o of G.jobs.list) o.time = 0; const n = this.now.def.steps[this.now.i + 1]; if (n && n.do === 'check' && n.cast) this.putCast(n.cast, true); }, 350); G.busy = false; }
    async do_outside(s) { const G = this.G; G.busy = true; await G.ui.wipe(s.say || '', '', () => { for (const id in G.people.actors) G.people.dismiss(id); G.rooms.leave(); if (s.hour) G.world.setHour(s.hour); if (s.cars) for (const c of s.cars) this.putCar(c, true); const p = this.pos(s.at); G.player.warp(p.x, p.z, p.yaw); G.rig.behind(true); G.settle(); }); G.busy = false; }
    async do_phone(s) { const G = this.G; this.want = 'online'; G.phone.nudge = true; G.phone.note('rydr'); G.ui.goal(this.title, s.text); await this.until(() => { if (!G.phone.on) this.lessonOn || this.lesson('phone'); else if (this.lessonOn) this.unlesson(); return this.heard.online; }); this.want = null; G.ui.goal(); G.phone.shut(); }
    async do_call(s) { const G = this.G; let up = false; G.phone.ring(s.who, s.name).then(() => (up = true)); G.ui.goal(this.title, `${s.name} is calling`); await this.until(() => up); G.ui.goal(); this.unlesson(); if (s.teach) this.lessonOn = null; await G.talk(s.lines, { cam: s.cam === 'tower' ? 'tower' : 'face', tag: '(on the phone)', phone: s.who }); if (this.now.dead) throw STOP; G.sound.play('hangup'); G.player.arms = null; }
    async do_order(s) { const G = this.G; G.jobs.list = G.jobs.list.filter((o) => o.free); G.jobs.list.push({ id: 'm', food: s.food, who: s.to, note: s.note, cool: s.cool, heat: 100, hurt: 0, got: true, pay: s.pay, time: s.timer ? s.timer * G.hard.time : 0 }); G.sound.play('grab'); if (!this.now.dead) G.phone.text(s.to, s.note); }
    async do_deliver(s) { const G = this.G, i = G.jobs.list.findIndex((o) => !o.free); if (i < 0) return; const o = G.jobs.list[i]; G.jobs.list.splice(i, 1); G.jobs.finish(o, s.stars, s.tip); }
    async do_car(s) { const G = this.G, q = this.nearCurb(s.near), P = G.player.pos; let x = q.x, z = q.z; const b = this.cars.bike; if (b && Math.hypot(b.pos.x - x, b.pos.z - z) < 4.5) { x += Math.sin(q.yaw) * 6.5; z += Math.cos(q.yaw) * 6.5; } const v = this.putCar([s.id, s.type, x, z, q.yaw], true); if (s.cast) this.putCast([[s.cast, s.cast, 'beside']], true); G.sound.horn(v); }
    async do_lift(s) { await this.G.scenes.lift(s); if (this.now.dead) throw STOP; } async do_scene(s) { await this.G.scenes[s.name](s); if (this.now.dead) throw STOP; }
    async do_sleep(s) { const G = this.G; G.busy = true; await G.ui.wipe('Zzz', 'Six other people are also asleep. Loudly.', () => { for (const id in G.people.actors) G.people.dismiss(id); }, 1300); await G.ui.wipe(s.text, 'Minus nineteen. Practically spring.', () => { G.save.day++; G.rooms.leave(); G.world.setHour(s.hour); G.world.setWeather(s.weather, true); const d = G.map.places.basement.door; G.player.warp(d.x - 1.4, d.z, -PI / 2); G.rig.behind(true); G.settle(); }, 900); G.busy = false; }
  }
  ST.Missions = Missions; ST.STOP = STOP;
})();

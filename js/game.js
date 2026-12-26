/* Start here. Loads the data, builds the world, runs the clock, and holds everything the other files share (G). */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, damp, pick } = ST, V3 = T.Vector3, PI = Math.PI, $ = (id) => document.getElementById(id), _v = new V3(), _w = new V3();
  const FILES = ['world', 'seasons', 'people', 'shops', 'vehicles', 'clips', 'dialogue', 'food', 'jobs', 'clothing', 'properties', 'missions', 'lessons', 'settings'];

  class Game {
    constructor() {
      this.opt = ST.Save.options(); this.touch = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; this.data = {}; this.time = 0; this.shake = 0; this.strays = new Set(); this.ticks = []; this.sleeps = []; this.I = { x: 0, y: 0, run: false, jump: false, duck: false, gas: 0, brake: 0, steer: 0, hand: false };
      this.playing = this.paused = this.busy = this.locked = this.canDrive = this.photoOn = false; this.save = ST.Save.fresh(); this.save.stats = {}; this.slot = 1; this.goal = null; this.indoors = null; this.outAt = { x: 0, z: 0 }; this.dlg = null; this.skip = null; this.focusAt = null; this.scene_ = false; this.rides = {}; this.fpsT = 0; this.fpsN = 0; this.savedAt = 0; this.freeT = 0; this.last = 0;
    }

    // ---------------------------------------------------------------- loading
    async boot() {
      const ui = (k, s) => { const e = document.querySelector('#load i'); e.style.width = k * 100 + '%'; if (s) $('loadsay').textContent = s + '…'; return new Promise((r) => setTimeout(r, 0)); }, get = async (f) => { const r = await fetch('data/' + f + '.json'); if (!r.ok) throw new Error('Could not load data/' + f + '.json'); return r.json(); };
      await Promise.all([...FILES.map(async (f) => (this.data[f] = await get(f))), document.fonts.load('900 20px Grandstander'), document.fonts.load('700 20px Grandstander'), ST.loadIcons()]); const say = this.data.settings.loading.slice(); let k = 0.12; const step = () => ui((k += 0.12), say.shift()); await ui(k, say.shift());
      this.pickQuality(); const canvas = $('view'); let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { throw new Error('This browser cannot draw 3D (no WebGL). Try another browser.'); } this.gl = gl; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.info.autoReset = true;
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, 0.12, 2600); ST.atlas = new ST.Atlas(); this.map = new ST.CityMap(this.data.world); await step(); this.world = new ST.World(this.scene, this.map, this.data.seasons, this.q); await step(); this.roads = new ST.Roads(this.world, this.map, this.scene); await step(); this.city = new ST.City(this.scene, this.world, this.map, this.data.shops, this.q); await step();
      ST.loadCast(this.data.people); this.fx = new ST.Fx(this.scene); this.fleet = new ST.Fleet(this.scene, this.world, this.data.vehicles, this.fx); this.sound = ST.sound; this.sound.G = this; this.sound.setVol({ voices: this.opt.voices, music: this.opt.music, effects: this.opt.effects }); this.ui = new ST.UI(this); this.voice = new ST.Voice(this, this.data.clips); this.player = new ST.Player(this); this.rig = new ST.Rig(this); this.people = new ST.People(this); this.traffic = new ST.Traffic(this); this.rooms = new ST.Rooms(this); this.phone = new ST.Phone(this); this.jobs = new ST.Jobs(this); this.missions = new ST.Missions(this); this.maps = new ST.MapUI(this); this.dialogue = new ST.Talk(this); this.scenes = new ST.Scenes(this); this.controls = new ST.Controls(this); await step();
      this.world.onKnock = (o, dx, dz, v) => this.roads.knock(o, dx, dz, v); this.marker(); this.photoSetup(); this.wear('student'); this.resize(); addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200)); this.front(); this.world.setFog(); this.frame(0, true); await ui(1); this.last = performance.now(); requestAnimationFrame((t) => this.loop(t)); this.ui.ready(); if (!this.opt.warned) this.ui.warning(() => { this.opt.warned = true; this.keepOpt(); this.paused = false; this.sound.play('open'); });
    }
    /** a sensible picture for this machine. Automatic can step down later if it runs slowly. */
    pickQuality() { const o = this.opt.gfx, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8; if (!this.auto) this.auto = this.touch ? (cores <= 4 || mem <= 3 ? 'low' : 'medium') : cores >= 8 && mem >= 8 ? 'high' : 'medium'; const id = o === 'auto' ? this.auto : o; this.qid = id; this.q = { ...this.data.settings.quality[id] }; }
    get autoName() { return this.auto[0].toUpperCase() + this.auto.slice(1); }
    setGfx() { this.pickQuality(); this.world.setQuality(this.q); this.city.q = this.q; this.resize(); this.fpsT = this.fpsN = 0; }
    keepOpt() { ST.Save.keep(this.opt); this.maps && (this.maps.tv = null); $('fps').hidden = !this.opt.fps; }
    resize() { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, this.q.ratio); this.gl.setPixelRatio(r); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.px = h * r; this.ui && this.ui.look(); }

    // ---------------------------------------------------------------- the title screen
    front() {
      const P = this.player; this.playing = false; this.paused = false; this.busy = false; this.locked = true; this.scene_ = true; this.ui.hud(false); this.rooms.leave(); this.wear('student'); this.world.setWeather('flurries', true); this.world.setHour(18.4); P.warp(715, 621.2, 0.86); P.arms = 'wave'; P.look('happy', 1e9); if (!this.case) { this.case = ST.makeSuitcase(); this.scene.add(this.case); } this.case.visible = true; this.case.position.set(P.pos.x + 0.34, P.pos.y, P.pos.z - 0.76); this.case.rotation.y = 1.1; this.settle(true); this.titleShot(); this.ui.title();
    }
    titleShot() { const p = this.player.pos, tall = this.cam.aspect < 0.8; this.tallTitle = tall; /* the tower sits west-north-west of here */ const t = this.map.places.tower6, dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz), a = Math.atan2(dx / l, dz / l) + (tall ? 0 : 0.13), f = [Math.sin(a), Math.cos(a)], r = [-f[1], f[0]], cam = (back, side, h, look, fov) => { const x = p.x - f[0] * back - r[0] * side, z = p.z - f[1] * back - r[1] * side; this.rig.shot({ from: [x, h, z], look: [x + f[0] * 5, look, z + f[1] * 5], sec: 1, fov, exact: true }); }; if (tall) cam(6, 0.5, 0.9, 0.55, 50); else cam(4.4, 1.5, 0.85, 1.72, 48); }

    // ---------------------------------------------------------------- starting and stopping a game
    async begin(slot, save, difficulty, first) {
      const fresh = !save, S = (this.save = save || ST.Save.fresh()); this.slot = slot; if (difficulty) S.difficulty = difficulty; S.stats = S.stats || {}; this.missions.stop(true); this.hush(); this.busy = true; this.ui.shut(); this.setPaused(false); this.phone.shut();
      const go = async () => { this.ui.untitle(); this.case.visible = false; this.rig.release(true); this.rooms.leave(); for (const v of this.fleet.list.slice()) { if (v === this.player.car) this.player.leave(true); this.fleet.remove(v); } this.traffic.cars.length = 0; this.traffic.parked.clear(); this.strays.clear(); this.rides = {}; for (const id in this.people.actors) this.people.dismiss(id); this.player.arms = null; this.player.lookAt = null; this.player.faceT = 0; this.player.health = 100; this.player.hold(null); this.phone.roll = []; this.phone.ping = {}; this.playing = true; this.locked = false; this.scene_ = false; this.wear(S.outfit); this.world.setHour(S.hour); this.world.setWeather(S.weather, true); this.maps.way = S.way; this.maps.tv = null; this.maps.nav = null; this.ui.lastCash = undefined; this.weatherT = 200; this.momT = 300; this.savedAt = S.playTime; if (fresh) return; const at = S.pos || { x: this.map.places.basement.door.x - 5, z: this.map.places.basement.door.z, yaw: -PI / 2 }; this.player.warp(at.x, at.z, at.yaw); this.rig.behind(true); this.ui.hud(true); };
      if (fresh) { this.store(true); await this.ui.wipe('', '', go, 1, false, true); await this.scenes.intro(); if (!this.playing) return; this.busy = false; this.missions.start('m01'); return; }
      await this.ui.wipe('', '', async () => { await go(); const c = S.check, m = this.missions.next; if (c && this.missions.defs[c.id]) this.missions.resume(c); else if (m && m.auto) this.missions.start(m.id); else this.settle(); }, 200); this.busy = false;
    }
    quit() { this.ui.shut(); this.store(true); const s = this.save; this.busy = true; this.setPaused(false); this.ui.wipe('', '', () => { this.missions.stop(true); this.jobs.clear(); this.phone.shut(); this.playing = false; if (this.player.car) this.player.leave(true); this.save = s; this.goal = null; this.maps.nav = null; this.rig.release(true); this.front(); }); }
    setPaused(b) { this.paused = b && this.playing; this.sound.pause(this.paused); if (b) this.controls && this.controls.clear(); }
    /** the page went into the background */
    hide() { if (!this.playing) return; this.store(); if (!this.paused && !this.busy && !this.scene_ && !this.photoOn) this.ui.pause(); this.sound.pause(true); }

    // ---------------------------------------------------------------- saving
    dirty() { this.unsaved = true; }
    saveSoon() { this.unsaved = true; this.saveIn = 0.4; }
    store(force) {
      if (!this.playing || (!force && !this.unsaved)) return; const S = this.save, P = this.player; S.hour = Math.round(this.world.hour * 100) / 100; S.weather = this.world.weather; S.health = Math.round(P.health); S.way = this.maps.way; if (!this.missions.now) { const o = this.indoors ? this.outAt : P.pos; S.pos = { x: Math.round(o.x * 10) / 10, z: Math.round(o.z * 10) / 10, yaw: Math.round(P.yaw * 100) / 100 }; } this.unsaved = false; this.savedAt = S.playTime; if (!ST.Save.put(this.slot, S) && !this.noStore) { this.noStore = true; this.ui.toast('This browser will not keep saves. Use a save code from the pause menu.', 6); }
    }

    // ---------------------------------------------------------------- shared odds and ends
    get focus() { return this.focusAt || this.player.pos; }
    get hard() { return this.data.settings.difficulty[this.save.difficulty] || this.data.settings.difficulty.normal; }
    get calm() { return this.opt.still ? 0.12 : 1; }
    get stats() { return this.save.stats; }
    /** resolves after some seconds of unpaused play */
    sleep(ms) { return new Promise((ok) => this.sleeps.push({ t: ms / 1000, ok })); }
    sees(x, y, z) { _v.set(x, y, z).project(this.cam); return _v.z < 1 && Math.abs(_v.x) < 1.15 && Math.abs(_v.y) < 1.4; }
    cold() { return this.save.act === 1 && this.world.S.snow > 0 && !this.indoors && !(this.player.car && !this.player.car.bike) && this.outfit.warm < 0.6; }
    wear(id) { const O = this.data.clothing.outfits, o = O[id] || O.student; this.outfit = o; this.save.outfit = O[id] ? id : 'student'; if (!this.save.wardrobe.includes(this.save.outfit)) this.save.wardrobe.push(this.save.outfit); if (this.player && this.worn !== o.look) { this.worn = o.look; this.player.char.dress(ST.CAST[o.look]); delete this.ui.faces.pankaj; } }
    pay(n) { this.save.cash += n; if (n > 0) this.stats.earned = (this.stats.earned || 0) + n; this.dirty(); }
    event(k, d) { this.missions.event(k, d); }
    turn(dx, dy) { if ((this.playing && !this.paused) || this.photoOn) this.rig.turn(dx, dy); }
    zoom(d) { this.rig.dist = clamp(this.rig.dist + d * 0.5, 2.6, 7.5); }
    horn() { const v = this.player.car; if (!v || this.sound.limit('myhorn', 200)) return; this.sound.horn(v); this.event('horn'); this.people.startle(v.pos.x, v.pos.z, 'horn'); }
    openMap() { if (!this.playing || this.busy || this.scene_ || (this.dlg && this.dlg.lock)) return; if (this.maps.on) { this.ui.close(); return; } if (this.phone.on) { if (this.phone.must) return; this.phone.close(); } this.sound.play('open'); this.maps.open(); this.setPaused(true); }
    setGoal(g) { if (!g) { this.goal = null; if (this.ui) this.ui.goal(); return; } const o = this.goal; if (!o || o.x !== g.x || o.z !== g.z) { this.goal = { kind: 'goal', y: 0, ...g }; if (!o || Math.hypot(o.x - g.x, o.z - g.z) > 3) this.maps.replan(true); } else Object.assign(o, g); this.ui.goal(g.title || (this.missions.now ? this.missions.title : 'Rydr Eats'), g.text); }
    /** clear a space before putting something there */
    clearSpot(x, z, r) { for (const v of this.fleet.list.slice()) { if (v === this.player.car || v.keep || Math.hypot(v.pos.x - x, v.pos.z - z) > r + v.hl * 0.5) continue; if (v.ai) this.traffic.drop(v); else { if (v.parked !== undefined) { this.traffic.parked.delete(v.parked); this.traffic.taken.set(v.parked, this.traffic.t + 120); } this.strays.delete(v); this.fleet.remove(v); } } }
    /** after jumping somewhere: load it, fill it with people, behind a black screen */
    settle(quiet) { const P = this.focus; this.city.update(P, P.x, P.z, true); if (!quiet) { this.traffic.clear(); this.people.clear(); } this.traffic.park(true); if (!quiet) for (let i = 0; i < this.traffic.want * 0.7; i++) this.traffic.spawn(true); this.people.fill(); this.rideCheck(true); this.maps.tv = null; }

    // ---------------------------------------------------------------- things that happen to you
    onEnter(v) { const S = this.stats; if (!v.mine && !v.counted) { v.counted = true; S.cars = (S.cars || 0) + 1; if (S.cars === 1) this.ui.toast('Borrowed. The police arrive in the next milestone.'); } this.maps.tv = null; }
    onLeave() {}
    onCrash(v, q, what, other) { if (q < 1.2) return; const S = this.stats; this.sound.play('crash', { power: clamp(q / 12, 0.15, 1), v: clamp(q / 9, 0.25, 1) }); this.shake = Math.max(this.shake, clamp(q * 0.055, 0, 0.8)); if (q > 3) { S.crashes = (S.crashes || 0) + 1; this.jobs.shake(q); this.people.startle(v.pos.x, v.pos.z, 'laugh'); } this.event('crash', q); }
    onHitPerson(p, v, sp) { const S = this.stats; S.knocked = (S.knocked || 0) + 1; this.sound.play('thud'); this.shake = Math.max(this.shake, 0.25); this.people.bark(p, 'hitped', true); if (S.knocked === 1) this.ui.toast('They are fine. They would like a word.'); }
    /** the end of the world is a snowbank */
    fence(p, v) { const b = this.map.bounds, m = 26, R = this.indoors; if (R) return; const x = clamp(p.x, b.x0 + m, b.x1 - m), z = clamp(p.z, b.z0 + m, b.z1 - m); if (x === p.x && z === p.z) return; p.x = x; p.z = z; if (v) v.vel.multiplyScalar(0.6); if (!this.sound.limit('edge', 7000)) this.ui.toast(pick(this.data.settings.edge)); }
    /** into the lake. Everyone does it once. */
    async splash(v) {
      const P = this.player; this.sound.play('splash'); this.fx.burst(P.pos.x, -0.8, P.pos.z, 26, { speed: 5, size: 0.3, up: 5, color: 0xcfe6f2 }); if (v && this.missions.now && Object.values(this.missions.cars).includes(v)) { await this.sleep(1500); P.swim = false; return; } this.busy = true; this.locked = true; await this.sleep(900);
      await this.ui.wipe('Minus twenty-two', 'And that is the water, which is warmer', () => { if (P.car) { const c = P.car; P.leave(true); if (!c.keep || c.mine) { this.strays.delete(c); this.fleet.remove(c); } } const n = this.map.nearest(P.pos.x, P.pos.z, (e) => e.walk && !e.high), q = this.map.at(n.e, clamp(n.s, 10, n.e.len - 10), n.side * (n.e.half + 1.6), {}); P.warp(q.x, q.z, this.map.headingAt(n.e, n.e.a)); P.health = 100; this.jobs.shake(99); this.rig.behind(true); this.settle(); }); P.swim = false; this.busy = false; this.locked = false; P.look('cold', 6); this.chat(['cousin_wet_01'], { tag: '(on the phone)', soft: true });
    }

    // ---------------------------------------------------------------- what the action button does right now
    get action() {
      const P = this.player, p = P.pos; if (!this.playing || this.locked || this.busy || P.busy || P.down > 0 || this.photoOn || (this.phone.on && !this.phone.calling)) return null; if (this.phone.calling) return null; const o = this.offerAct && this.offerAct(); if (o) return o; if (P.car) return null; if (this.indoors) return this.inside(p); const j = this.jobs.find(p) || this.missions.find(p); if (j) return j;
      if (!this.missions.now) { const d = this.map.places.basement.door; if (Math.hypot(d.x - p.x, d.z - p.z) < 2) return { label: 'Go in', run: () => this.home() }; } const v = this.fleet.nearest(p.x, p.z, p.y, 1.7, (q) => q.id !== 'streetcar' && Math.abs(q.speed) < 9 && !q.sunk); if (v) return { label: v.bike ? 'Get on the e-bike' : v.mine ? "Drive your cousin's car" : `Take the ${v.spec.name || v.id}`, car: v, run: () => P.enter(v) }; return null;
    }
    act() { if (this.dlg && this.dlg.lock) { this.advance(); return; } const P = this.player, a = this.action; if (a) { a.run(); return; } if (P.car && !this.locked && !this.busy) P.leave(); }
    /** at home */
    inside(p) {
      if (this.missions.now || !this.rooms.now || this.rooms.now.id !== 'basement') return null; const near = (n, r) => { const s = this.rooms.spot(n); return Math.hypot(s.x - p.x, s.z - p.z) < r; }; if (near('exit', 1.4)) return { label: 'Go out', run: () => this.goOut() }; if (near('bed', 1.6)) return { label: 'Sleep and save', run: () => this.nap() }; if (near('fridge', 1.3)) return { label: 'Change clothes', run: () => this.wardrobe() };
      for (const id of ['bunty', 'gurnoor', 'harpreet']) { const a = this.people.actors[id]; if (a && Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < 1.8) return { label: `Talk to ${ST.voices[id].name}`, run: () => { this.said = this.said || {}; const n = (this.said[id] = (this.said[id] || 0) + 1), a = id === 'harpreet' && n % 2 ? 'home_harpreet_01' : `home_${id}_0${1 + (n % 2)}`; this.talk([a]); } }; } return null;
    }
    async home() { if (this.jobs.list.some((o) => o.got)) this.ui.toast('Your customer can see you going home.'); this.store(true); this.busy = true; await this.ui.wipe('Home', '$900 a month', () => { this.rooms.enter('basement', 'door'); this.missions.putCast([['bunty', 'bunty', 'bunty'], ['gurnoor', 'gurnoor', 'gurnoor'], ['harpreet', 'harpreet', 'harpreet']], true); }, 350); this.busy = false; }
    async goOut() { this.busy = true; this.sound.play('door'); await this.ui.wipe('', '', () => this.outdoors(), 150); this.busy = false; }
    outdoors() { const d = this.map.places.basement.door; for (const id in this.people.actors) this.people.dismiss(id); this.rooms.leave(); this.player.warp(d.x - 5, d.z, -PI / 2); this.rig.behind(true); this.settle(); }
    async nap() { this.busy = true; await this.ui.wipe('Zzz', 'Six other people are also asleep. Loudly.', () => { const h = this.world.hour; if (h > 5) this.save.day++; this.world.setHour(8.5); this.world.setWeather(pick(['clear', 'flurries', 'flurries', 'storm']), true); this.player.health = 100; }, 1200); this.busy = false; this.store(true); this.ui.toast('Good morning. Game saved.'); }
    wardrobe() { const O = this.data.clothing.outfits, p = this.ui.panel('Clothes', `<div class="stack">${this.save.wardrobe.map((id) => `<div class="item ${id === this.save.outfit ? 'hot' : ''}"><div><b>${O[id].name}</b><span>${O[id].about}</span></div>${id === this.save.outfit ? '' : `<button class="small" data-w="${id}">Wear</button>`}</div>`).join('')}</div><p style="margin-top:12px">Shops open in the next milestone. Including one that sells a jacket.</p>`, { thin: true, id: 'wardrobe' }); p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { this.wear(b.dataset.w); this.sound.play('grab'); this.dirty(); this.wardrobe(); })); }

    // ---------------------------------------------------------------- the car and the bike wait at home
    garage() { const R = this.data.settings.rides, out = []; for (const k in this.rides) { const v = this.rides[k]; if (v && !v.gone && this.fleet.list.includes(v) && v !== this.player.car) out.push({ x: v.pos.x, z: v.pos.z, icon: R[k].icon, name: R[k].name }); } return out; }
    owns(k) { const M = this.save.missions; return k === 'car' ? M.includes('m01') : M.includes('m02'); }
    rideCheck(now) {
      if (this.missions.now || this.indoors || !this.playing || this.scene_) return; const R = this.data.settings.rides, P = this.player.pos; for (const k in R) { if (!this.owns(k)) continue; let v = this.rides[k]; if (!v || !this.fleet.list.includes(v)) v = this.rides[k] = this.fleet.list.find((q) => q.mine === k) || null; const [x, z, yaw] = R[k].at; if (v) { v.keep = true; if (v !== this.player.car && (v.sunk || v.hp <= 0 || Math.hypot(v.pos.x - P.x, v.pos.z - P.z) > 420) && !this.sees(v.pos.x, 1, v.pos.z)) { this.strays.delete(v); this.fleet.remove(v); this.rides[k] = null; } } else if (Math.hypot(x - P.x, z - P.z) < 200 && (now || Math.hypot(x - P.x, z - P.z) > 70 || !this.sees(x, 1, z))) { this.clearSpot(x, z, 3); v = this.rides[k] = this.fleet.spawn(R[k].type, { x, z, yaw }); v.keep = true; v.mine = k; v.roads = this.roads; } }
    }
    /** phone someone up */
    async callOut(who) {
      if (this.missions.now) { this.ui.toast('Finish this first.'); return; } this.sound.play('ring'); this.player.arms = this.player.car ? null : 'call'; await this.sleep(1300); if (who === 'mom') { await this.mom(); return; } this.player.arms = null; if (!this.owns('car')) return; if (this.indoors) { this.ui.toast('No signal down here. There never is.'); return; }
      const v = this.rides.car; if (v && this.player.car === v) { this.ui.toast('You are sitting in it.'); return; } if (v && this.fleet.list.includes(v)) { this.strays.delete(v); this.fleet.remove(v); } const P = this.player.pos, q = this.missions.nearCurb([P.x + Math.sin(this.rig.yaw) * -14, P.z + Math.cos(this.rig.yaw) * -14]); this.clearSpot(q.x, q.z, 4); const c = (this.rides.car = this.fleet.spawn('cousin', { x: q.x, z: q.z, yaw: q.yaw })); c.keep = true; c.mine = 'car'; c.roads = this.roads; this.sound.horn(c); this.ui.toast('Your cousin left the car on the street, marked on your map. How? Do not ask.', 4);
    }
    async mom() { this.momN = (this.momN || 0) + 1; await this.talk(this.momN % 2 ? ['mom_01', 'mom_02', 'mom_03', 'mom_04'] : ['mom_05', 'mom_06', 'mom_07', 'mom_08'], { phone: 'mom', tag: '(on the phone)' }); this.sound.play('hangup'); this.player.arms = null; this.save.relations.mom++; }
    async momCalls() { let up = false; const F = this.phone; F.ring('mom', 'Mom').then(() => (up = true)); for (let i = 0; i < 26 && !up; i++) { await this.sleep(500); if (this.missions.now) { F.quiet(); return; } } if (!up) { F.quiet(); F.text('Mom', 'You did not pick up. I will call again. And again.'); return; } await this.mom(); }
    afterMission(m) { this.rideCheck(true); if (m.id === 'm02') { this.save.flags.rydr = true; setTimeout(() => this.playing && this.ui.toast('Go online in the Rydr app whenever you need money.', 6), 4600); setTimeout(() => this.playing && this.ui.toast('That is the end of Milestone 1. The city is yours to wander.', 7), 11500); } }

    // ---------------------------------------------------------------- photo mode
    photoSetup() { $('ph-exit').onclick = () => this.photo(false); $('ph-snap').onclick = () => this.snap(); $('ph-zoom').oninput = () => 0; }
    photo(on) { if (on && (this.busy || !this.playing || (this.dlg && this.dlg.lock))) return; if (this.phone.on) this.phone.shut(); this.photoOn = on; $('photo').hidden = !on; this.ui.hud(!on); this.rig.lens = on ? +$('ph-zoom').value : 0; document.body.classList.toggle('photo', on); if (on) { this.controls.clear(); this.ui.unsub(); this.sound.play('open'); } else this.sound.play('close'); }
    snap() { if (this.sound.limit('snap', 500)) return; this.draw(); const W = 640, H = Math.round((W * innerHeight) / innerWidth), c = document.createElement('canvas'); c.width = Math.min(W, 640); c.height = H; c.getContext('2d').drawImage(this.gl.domElement, 0, 0, c.width, H); this.phone.roll.unshift(c.toDataURL('image/jpeg', 0.8)); if (this.phone.roll.length > 12) this.phone.roll.pop(); this.sound.play('shutter'); this.ui.flash(); this.ui.toast('Saved to Photos on your phone.'); }

    // ---------------------------------------------------------------- the yellow marker
    marker() {
      const g = (this.mark = new T.Group()), G3 = ST.g, col = 0xf3b429, m = (this.markMat = new T.MeshToonMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, gradientMap: ST.ramp })), ink = new T.MeshBasicMaterial({ color: 0x2a170c, side: T.BackSide }), arrow = (this.arrow = new T.Group()); for (const [q, s] of [[m, 1], [ink, 1.16]]) { const c = new T.Mesh(new T.ConeGeometry(0.42 * s, 0.62 * s, 18), q); c.rotation.x = PI; c.position.y = 0.3; const b = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.16 * s, 0.5 * (s > 1 ? 1.06 : 1), 14), q); b.position.y = 0.82; arrow.add(c, b); }
      const r = (this.ring = new T.Mesh(new T.RingGeometry(0.86, 1, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -30, polygonOffsetUnits: -90 }))); r.renderOrder = 4; g.add(arrow, r); g.userData.keep = true; g.visible = false; this.scene.add(g);
    }
    showMarker() { let g = this.goal, M = this.mark; if (!g && this.playing && !this.missions.now && !this.indoors) { const m = this.missions.waiting(); if (m) g = { x: m.x, z: m.z, y: 0, r: 1.6 }; } const P = this.focus; if (!g || this.scene_ || (this.dlg && this.dlg.lock) || this.photoOn || Math.hypot(g.x - P.x, g.z - P.z) > 230) { M.visible = false; return; } M.visible = true; const y = g.car ? g.y : this.indoors ? 0 : this.world.ground(g.x, g.z, g.y || 0), d = Math.hypot(g.x - this.cam.position.x, g.z - this.cam.position.z), k = clamp(d / 16, 1, 5), top = g.car ? g.car.spec.size[2] + 0.6 : 2.15; M.position.set(g.x, y, g.z); this.arrow.position.y = Math.min(top, this.indoors ? 1.15 : 99) + Math.sin(this.time * 4) * 0.14 * k; this.arrow.scale.setScalar(k * (this.indoors ? 0.7 : 1)); this.arrow.rotation.y = this.time * 1.8; this.ring.visible = !g.car; const r = clamp(g.r || 1.5, 0.8, 7); this.ring.scale.setScalar(r * (0.94 + Math.sin(this.time * 4) * 0.05)); this.ring.position.y = 0.07; const c = this.opt.colour ? 0x3b9ce8 : 0xf3b429; if (this.markMat.color.getHex() !== c) { this.markMat.color.set(c); this.markMat.emissive.set(c); this.ring.material.color.set(c); } }

    // ---------------------------------------------------------------- every frame
    loop(t) {
      requestAnimationFrame((q) => this.loop(q)); const real = Math.min(0.4, (t - this.last) / 1000); if (real <= 0) return; this.last = t; try { this.frame(real); } catch (e) { console.error(e); if (++this.bad > 40) throw e; }
      this.fpsT += real; this.fpsN++; if (this.fpsT > 3) { const f = this.fpsN / this.fpsT; this.fps = f; this.fpsT = this.fpsN = 0; if (this.opt.fps) $('fps').textContent = Math.round(f) + ' fps · ' + this.qid; if (this.opt.gfx === 'auto' && this.playing && !this.paused && document.hasFocus()) { this.slow = f < (this.touch ? 25 : 38) ? (this.slow || 0) + 1 : 0; if (this.slow >= 3 && this.auto !== 'low') { this.slow = 0; this.auto = this.auto === 'high' ? 'medium' : 'low'; this.setGfx(); } } }
    }
    frame(real, first) {
      const live = !this.paused && !this.photoOn; if (!this.paused) { for (const s of this.sleeps.slice()) { s.t -= real; if (s.t <= 0) { this.sleeps.splice(this.sleeps.indexOf(s), 1); s.ok(); } } }
      if (live) { const n = Math.min(6, Math.ceil(real / 0.05)), dt = Math.min(0.05, real / Math.max(1, n)); for (let i = 0; i < n; i++) this.step(dt); if (first) this.step(0.016); } else if (this.photoOn) { this.controls.poll(real); this.rig.lens = +$('ph-zoom').value; this.rig.update(real); } else this.controls && this.controls.poll(real); this.draw(); if (this.playing && !this.paused) { this.maps.update(real); this.ui.tick(real); }
    }
    draw() { const c = this.cam.position; this.fleet.draw(c); this.gl.render(this.scene, this.cam); }
    step(dt) {
      this.time += dt; const P = this.player, W = this.world; this.controls.read(dt); if (!this.playing && this.tallTitle !== this.cam.aspect < 0.8) this.titleShot(); for (const f of this.ticks.slice()) if (f(dt)) { const i = this.ticks.indexOf(f); if (i >= 0) this.ticks.splice(i, 1); } P.update(dt, this.I); this.I.jump = false; this.traffic.update(dt); this.people.update(dt); this.dialogue.update(dt); if (this.playing) { this.missions.update(dt); this.jobs.update(dt); this.free(dt); this.count(dt); }
      this.rooms.update(dt); this.rig.update(dt); const c = this.cam.position, F = this.focus; if (!this.indoors) { this.city.update(c, F.x, F.z); this.roads.update(dt, c); } W.update(dt, c, F, this.px); if (this.indoors) W.flakes.visible = false; else W.flakes.visible = true; this.fx.update(dt); this.showMarker(); const a = this.playing ? this.action : null; if (this.playing) this.ui.prompt(this.phone.on ? null : a); this.noise(dt);
    }
    /** what the city does when nobody is telling you what to do */
    free(dt) {
      const S = this.save, W = this.world, M = this.missions, still = this.dlg && this.dlg.lock; if (!still && !this.busy) { let h = W.hour + dt / this.data.settings.clock; if (h >= 24) { h -= 24; S.day++; } this.clockT = (this.clockT || 0) + dt; W.hour = h; if (this.clockT > 0.4) { this.clockT = 0; W.setHour(h); } S.playTime += dt; } if (this.saveIn > 0 && (this.saveIn -= dt) <= 0) this.store(true); if (S.playTime - this.savedAt > 25 && !this.busy) { this.savedAt = S.playTime; this.store(true); } if (this.busy || this.scene_) return; if (M.now) { this.momT = Math.max(this.momT, 90); return; }
      this.freeT -= dt; if (this.freeT <= 0) { this.freeT = 1; this.rideCheck(); const m = M.waiting(); if (m && m.giver && !this.indoors) { const near = Math.hypot(m.x - P2(this).x, m.z - P2(this).z) < 90, a = this.people.actors.giver; if (near && !a) this.people.actor('giver', m.giver, ...m.stand).char.pose.arms = 'phone'; else if (!near && a) this.people.dismiss('giver'); } }
      const j = this.indoors ? null : this.jobs.next(), m = M.waiting(); if (j) this.setGoal({ x: j.x, z: j.z, y: 0, r: 2.4, text: j.text }); else if (m && !this.indoors && !this.jobs.online) this.setGoal({ x: m.x, z: m.z, y: 0, r: 1.6, text: `Talk to your cousin`, title: `Next: ${m.title}` }); else if (this.goal) this.setGoal(null);
      this.weatherT -= dt; if (this.weatherT <= 0) { const w = this.data.settings.weather, r = Math.random(), O = w.odds; this.weatherT = w.every[0] + Math.random() * (w.every[1] - w.every[0]); const n = r < O.clear ? 'clear' : r < O.clear + O.flurries ? 'flurries' : 'storm'; if (n !== W.weather) { W.setWeather(n); if (n === 'storm') this.ui.toast('Snowstorm. Rydr pays double. The road does not care.', 5); } }
      if (this.save.missions.includes('m02') && !still && !this.phone.on && !this.indoors) { this.momT -= dt; if (this.momT <= 0 && !this.dlg && !this.jobs.busy) { const [a, b] = this.data.settings.momEvery; this.momT = a + Math.random() * (b - a); this.momCalls(); } }
    }
    count(dt) { const S = this.stats, P = this.player, v = P.car, d = Math.hypot(P.vel.x, P.vel.z) * dt; if (v) { S.driven = (S.driven || 0) + d; S.top = Math.max(S.top || 0, v.kmh); } else if (!P.air) S.walked = (S.walked || 0) + d; if (P.down > 0 && !this.wasDown) S.falls = (S.falls || 0) + 1; this.wasDown = P.down > 0; if (!this.indoors) S.coldest = Math.min(S.coldest || 0, this.world.temperature); if (Math.hypot(P.vel.x, P.vel.z) > 5 && !v) this.event('run'); if (v && this.I.gas > 0) this.event('gas'); if (v && this.I.brake > 0) this.event('brake'); if (P.stance) this.event('duck'); }
    /** wind, road and room tone, and which music fits */
    noise(dt) {
      this.noiseT = (this.noiseT || 0) - dt; const S = this.sound, v = this.player.car; if (!S.ctx) return; S.engine(this.playing && !this.scene_ ? v : null, this.I.gas - this.I.brake); if (this.noiseT > 0) return; this.noiseT = 0.2; const out = !this.indoors, w = this.world.weather, sp = v ? Math.abs(v.speed) : 0, d = this.map.districtAt(this.focus.x, this.focus.z), rush = this.jobs.list.some((o) => o.time > 0 && o.time < 60); if (!this.scene_ || !this.playing) S.mood = !this.playing ? 'title' : !out ? 'room' : rush ? 'rush' : v ? 'drive' : 'walk';
      S.ambient('wind', out ? { clear: 0.018, flurries: 0.04, storm: 0.13 }[w] * (v && !v.bike ? 0.5 : 1) : 0.004); S.ambient('road', out ? Math.min(0.14, sp * 0.0046) : 0, 200 + sp * 14); S.ambient('city', out ? (d && d.id === 'downtown' ? 0.09 : 0.035) : 0); S.ambient('room', out ? 0 : 0.06);
    }
  }
  const P2 = (G) => G.player.pos;
  const G = (window.G = new Game()); G.bad = 0;
  G.boot().catch((e) => { console.error(e); $('loadsay').textContent = location.protocol === 'file:' ? 'Open this through a web server: python3 -m http.server 8000' : e.message; });
})();

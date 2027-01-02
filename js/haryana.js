/* Going home: the ticket kiosk outside Pearson, the flight, and swapping Toronto for a small town in Haryana while you are there.
   The town has its own little road map. It is put in place of Toronto's while you are away, and Toronto is not drawn.
   The town itself is built in js/sonipat.js, the people and shops are in js/bazaar.js. Words and numbers: data/haryana.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, esc, clamp, lerp } = ST, V3 = T.Vector3, PI = Math.PI, money = (n) => ST.money(n), $ = (id) => document.getElementById(id), hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), STOP = ST.STOP;
  const wrap = (P, k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o, ...a); }; };

  // ================================================================== the kiosk, outside the doors, from the first day
  wrap(ST.City.prototype, 'pearson', function (old) {
    old.call(this); const p = this.map.places.kiosk, R = this.shops.haryana.air; if (!p) return; this.door('kiosk', p.x, p.z, PI, 1.5, 7);
    this.add(p.x, p.z, PI, null, (k) => {
      k.rbox(0, 0, 0, 1.5, 2.3, 0.8, 0.16, 0xf7f2e4); k.rbox(0, 0, 0.04, 1.62, 0.34, 0.86, 0.14, 0x1d8f86); k.box(0, 1.16, 0.4, 1.1, 0.72, 0.06, 0x26232c, { ol: 0.6 }); k.sign(R.checking + '\n...', 0, 1.52, 0.44, 1.02, 0.62, { bg: '#123c3a', fg: '#8ff0d8', border: 0, glow: 1 }); k.put(ST.g.box(1.1, 0.06, 0.34), 0x1d8f86, { p: [0, 1.04, 0.5], r: [0.3, 0, 0] }); k.box(0.3, 0.62, 0.41, 0.5, 0.1, 0.05, 0x26232c, { ol: 0.4 }); k.sign('Tickets\ncome out here. Sometimes', -0.28, 0.72, 0.42, 0.62, 0.3, { bg: '#f7f2e4', fg: '#1d8f86', border: 0 });
      k.box(0, 2.3, 0, 2.5, 0.78, 0.3, 0x1d8f86); k.sign(R.name, 0, 2.8, 0.17, 2.36, 0.42, { bg: '#1d8f86', fg: '#ffffff', border: 0, glow: 1 }); k.sign(R.slogan, 0, 2.48, 0.17, 1.9, 0.24, { bg: '#1d8f86', fg: '#ffd24a', border: 0, glow: 1 }); k.cyl(-0.95, 0, 0.1, 0.05, 0.05, 2.5, 0x9aa1a8, { n: 6 }); k.ball(1.05, 2.38, 0.16, 0.09, 0x50e080, { glow: 2, ol: 0.4 }); this.solid(k, 0, 0, 1.6, 0.9, 2.4);
    });
  });

  class Haryana {
    constructor(G) {
      this.G = G; this.R = G.data.haryana; this.on = false; G.away = false; Object.assign(G.data.dialogue.lines, this.R.lines); this.map = new ST.CityMap(this.R.map); G.world.seasons.haryana = this.R.season; this.nags = [];
      const E = this.R.map.edge, M = this.map, far = 26; M.bounds = { x0: M.X(E[0]) - far, x1: M.X(E[2]) + far, z0: M.Z(E[1]) - far, z1: M.Z(E[3]) + far }; M.foot = -1e9; M.yards = []; for (const e of M.edges) if (e.type === 'ring') e.closedA = true; // one way round the clock
      for (const k of ['rank', 'body', 'loot', 'cheats', 'high', 'throng', 'crowd']) G[k].abroad = true; this.abroad = true;
    }
    get S() { return this.G.save; }
    get mem() { return this.S.hary || (this.S.hary = { visits: 0, meals: 0, trips: 0, review: '', gossip: [] }); }
    get open() { return this.S.mission > this.R.since; }
    X(x) { return this.map.X(x); }
    Z(z) { return this.map.Z(z); }
    enter() {} leave() {} clear() {} drive() { return null; }
    /** what the computer thinks of you */
    status() { const S = this.S, G = this.G; if (G.police.stars) return 'wanted'; if (S.flags.pr) return 'pr'; if (this.open) return 'card'; return S.mission > 7 ? 'banned' : 'student'; }
    door(p) {
      const G = this.G, P = G.player; if (P.car || G.indoors) return null; if (this.on) return this.around ? this.around(p) : null; const k = G.map.places.kiosk; return k && k.door && hop(k.door, p) < 1.9 ? { label: this.R.air.label, run: () => this.kiosk() } : null;
    }
    /** the outside machine, the ones indoors and the desk all open this. say: what the person at the desk says */
    kiosk(say) {
      const G = this.G, R = this.R.air, B = G.term.R.beta, S = this.S, n = this.R.ticket, now = G.missions.now; if (now) { G.sound.play('no'); G.ui.toast(R.mission, 5); return; } const st = this.status(), [a, b] = R.say[st], ok = st === 'card' || st === 'pr', have = !!(S.hary && S.hary.ticket); G.sound.play(ok ? 'chime' : 'no');
      const p = G.ui.panel(R.name, `<p class="lead">${say ? `“${esc(say)}”` : esc(R.slogan)}</p><div class="item ${ok ? 'hot' : ''}"><div><b>${esc(R.checking)} ${esc(a)}</b><span>${esc(b)}</span></div></div><div class="stack">${have ? `<div class="item hot"><div><b>${esc(R.ticket)}</b><span>${esc(B.go)}</span></div></div>` : `<div class="item"><div><b>${esc(R.route)}</b><span>${esc(ok ? R.about : st === 'wanted' ? R.later : `${R.later} ${B.soon}`)}</span></div>${ok ? `<button class="small" data-b ${S.cash < n ? 'disabled' : ''}>${esc(R.buy)}<br>${money(n)}</button>` : ''}</div>`}${G.border.row()}</div>${ok && !have && S.cash < n ? `<p>${esc(R.poor)}</p>` : ''}<p class="purse" style="margin-top:12px">You have ${money(S.cash)}</p>`, { thin: true, id: 'kiosk' });
      G.border.wire(p, () => this.kiosk(say)); const K = p.querySelector('[data-b]'); if (K) K.onclick = () => { if (S.cash < n) return; G.pay(-n); this.mem.ticket = 1; G.sound.play('till'); G.dirty(); G.ui.shut(); G.setPaused(false); G.ui.toast(B.bought, 7); };
    }
    /** gate B2. Nobody flies with a gun, not even by accident */
    boardnow() { const G = this.G, Q = this.R.air.guns, guns = G.border.guns; if (!guns.length) { this.fly([]); return; } G.ui.choice(Q.title, Q.text.replace('%g', guns.map((q) => G.fight.items[q].name).join(', ')), [[Q.yes, () => { G.setPaused(false); this.fly(guns); }], [Q.no, () => {}]]); }

    // ================================================================== there and back
    /** lose the guns, sit for fourteen hours */
    async fly(guns) {
      const G = this.G, S = this.S, R = this.R, A = R.air, E = S.equipped, m = this.mem; if (G.busy || this.on) return; G.busy = true; G.maps.way = S.way = null; m.ticket = 0; m.guns = [...(m.guns || []), ...(S.airlock || []), ...guns]; S.airlock = []; for (const q of guns) { delete E[G.fight.items[q].slot]; if (G.fight.id === q) G.fight.equip('fists', true); } m.day = S.day;
      await G.ui.wipe(A.board[0], A.board[1], () => this.pack(), 1500, false, true); await this.scene(true); if (!G.playing) return; await G.ui.wipe(A.town[0], A.town[1], async () => { S.day++; await this.arrive(); G.world.setHour(9); this.step_off(); }, 900, false, true); await this.bus(); if (!G.playing) return; m.trips++; G.busy = false; G.store(true); setTimeout(() => this.on && G.playing && G.phone.text(...R.texts.landed), 5000);
    }
    /** nobody comes with you */
    pack() { const G = this.G, P = G.player; if (P.car) P.leave(true); G.jobs.clear(); G.stores.gone(); G.surprise.clear(); G.police.clear(); G.fight.clear(); for (const id in G.people.actors) G.people.dismiss(id); G.rooms.leave(); }
    /** the town takes Toronto's place. quick: loading a save */
    async arrive() {
      const G = this.G, M = G.map, H = this.map, W = G.world; if (this.on) return; this.on = G.away = true; G.goal = null; G.traffic.clear(); G.traffic.ghosts(); G.people.clear(); G.maps.nav = G.maps.tv = G.maps.way = null; G.throng.clear(); this.kept = {}; for (const k of ['edges', 'nodes', 'grid', 'districts', 'lake', 'limits', 'bounds', 'yards', 'foot']) { this.kept[k] = M[k]; M[k] = H[k]; } M.left = true;
      this.hid = [...G.canada, ...[...G.city.chunks.values()].map((c) => c.built).filter(Boolean)].filter((o) => o.visible && o.parent); for (const o of this.hid) o.visible = false;
      const C = G.city; this.town = new ST.Town(G, this); this.city = { occ: C.occ, parking: C.parking }; C.occ = this.town.occ; C.parking = this.town.parking; C.update = (...a) => this.town.update(...a); G.traffic.spots = null; if (this.move_in) this.move_in(); this.weather(); G.maps.v = null; await G.sleep(30, true);
    }
    weather() { const G = this.G, W = G.world; G.season('summer'); W.setSeason('haryana'); W.season = 'summer'; W.setWeather('clear', true); W.setFog(); }
    /** out of memory, out of sight, never out of her mind */
    drop() {
      if (!this.on) return; const G = this.G, M = G.map, C = G.city, W = G.world; if (G.rooms.now) G.rooms.leave(); if (G.player.car) G.player.leave(true); G.traffic.clear(); G.traffic.ghosts(); for (const v of G.fleet.list.slice()) if (v.pos.x < -3000) { G.strays.delete(v); G.fleet.remove(v); } G.people.clear(); for (const p of G.people.list.slice()) if (p.pos.x < -3000) { if (p.actor) G.people.dismiss(p.actor); else G.people.remove(p); } if (this.move_out) this.move_out(); this.town.raze(); this.town = null;
      for (const k in this.kept) M[k] = this.kept[k]; M.left = false; delete C.update; C.occ = this.city.occ; C.parking = this.city.parking; G.traffic.spots = null; G.traffic.taken.clear(); for (const o of this.hid) if (o.parent) o.visible = true; this.hid = []; this.on = G.away = false; G.goal = null; G.maps.way = null; G.maps.nav = G.maps.tv = G.maps.v = null; this.nags = [];
      W.setSeason(this.S.season); ST.crowdSeason(this.S.season); W.setWeather('clear', true);
    }
    /** really going home: your things come back, and the calendar waits for you */
    quit() {
      if (!this.on) return; this.drop(); this.S.way = null; const G = this.G, m = this.mem, I = G.fight.items; for (const id of m.guns || []) { const s = I[id] && I[id].slot; if (!s) continue; if (this.S.equipped[s]) { if (!this.S.armoury.includes(id)) this.S.armoury.push(id); } else this.S.equipped[s] = id; } m.guns = []; if (m.day) this.S.day = m.day;
    }
    /** back to the kiosk in one blink, for codes */
    fetch() { const G = this.G, k = G.map.places.kiosk.door; this.pack(); this.quit(); G.player.warp(k.x, k.z - 1.2, 0); G.settle(); }
    /** the way back: the bus, the plane, the officer */
    async home() {
      const G = this.G, R = this.R, A = R.air, S = this.S, m = this.mem; if (G.busy) return; G.busy = true; G.setGoal(null); let D = null; await G.ui.wipe(A.home[0], A.home[1], () => { this.pack(); this.quit(); D = G.map.places.kiosk.door; G.player.warp(-355, 9, PI); }, 1500, false, true); await this.scene(false); if (!G.playing) return;
      await G.ui.wipe(A.back[0], A.back[1], () => { this.unscene(); G.world.setHour(15); const d = G.map.places.airport.door; G.player.warp(d.x + 0.4, d.z - 2.6, PI); G.people.actor('borderguy', 'borderguy', d.x + 0.1, d.z - 4.3, 0, {}).char.pose.arms = 'hold'; G.rig.behind(true); G.settle(); }, 900, false, true); G.ui.uncover(); await G.sleep(600);
      const L = R.officer[S.flags.pr ? 'pr' : 'card'], i = (m.stamps = (m.stamps || 0) + 1) - 1; await G.talk(L[i < L.length ? i : 1 + (i % (L.length - 1))]); const o = G.people.actors.borderguy; if (o) { o.char.pose.arms = 'swing'; o.go(o.pos.x + 9, o.pos.z + 1, { then: () => G.people.dismiss('borderguy') }); G.ticks.push(((t) => (dt) => ((t -= dt) > 0 ? false : (G.people.dismiss('borderguy'), true)))(14)); }
      G.busy = false; G.store(true); setTimeout(() => G.playing && !this.on && G.phone.text(...R.texts.left), 9000); void D; void STOP;
    }
    unscene() { const G = this.G; G.focusAt = null; G.scene_ = false; G.locked = false; document.body.classList.remove('scene'); G.rig.release(true); G.player.root.visible = true; G.skip = null; $('skip').hidden = true; G.ui.hud(true); if (G.air.far) G.air.wide(false); }
    /** two looks out of the window. out: leaving Toronto; otherwise coming back to it */
    scene(out) {
      const G = this.G, W = G.world, A = this.R.air, keep = ST.atlas, sheet = new ST.Atlas(512, 256), h0 = W.hour; let plane, g = new T.Group(); ST.atlas = sheet; try { const k = new Kit(); ST.plane(k, 0x1d8f86, A.name); plane = k.build(); } finally { ST.atlas = keep; } G.scene.add(plane, g); const puff = new T.InstancedMesh(ST.g.blob(1, 2), new T.MeshToonMaterial({ color: 0xffffff, gradientMap: ST.ramp }), 90), M = new T.Matrix4(), q = new T.Quaternion(), r = ST.seeded(7); for (let i = 0; i < 90; i++) { const s = 7 + r() * 16; puff.setMatrixAt(i, M.compose(new V3((r() - 0.5) * 620, 262 + r() * 9 - s * 0.3, (r() - 0.5) * 520), q, new V3(s * 1.7, s * 0.5, s))); } puff.frustumCulled = false; g.add(puff);
      G.scene_ = true; G.locked = true; document.body.classList.add('scene'); G.ui.hud(false); G.player.root.visible = false; $('skip').hidden = false; let t = 0, over = false, said = -1; G.skip = () => (over = true); const len = out ? [5.2, 6.4] : [6, 5.4], eye = new V3(), aim = new V3(), ground = (u) => { /* along the runway at Pearson */ const s = out ? u : len[1] - u, x = out ? -520 + s * 62 : -250 - s * 62, y = Math.max(0, (s - 1.9) * 9.5); plane.position.set(x, y, 129); plane.rotation.set(-clamp((s - 1.5) * 0.12, 0, 0.2) * (out ? 1 : 0.3), PI / 2, 0, 'YXZ'); eye.set(x + (out ? 30 : 24), 3.2 + y * 0.35, 129 + 36); aim.set(x + 2, y + 5, 129); }, sky = (u) => { plane.position.set(-2400 + u * 15, 300 + Math.sin(u * 1.3) * 0.7, 0); plane.rotation.set(0, PI / 2, Math.sin(u * 0.8) * 0.03, 'YXZ'); g.position.set(-2400 - u * 16, 0, 0); eye.set(-2400 + u * 15 + 30 - u * 3, 309, 40 - u * 1.4); aim.copy(plane.position).setY(304); };
      const put = () => { let i = 0, u = t; if (u > len[0]) { u -= len[0]; i = 1; } const up = out ? i === 1 : i === 0; if (i !== said) { said = i; W.setHour(up ? 18.9 : out ? h0 : 15); G.ui.toast(up ? pick(out ? A.over : A.overhome) : out ? A.takeoff : A.landing, 5); if (!up) G.focusAt = new V3(out ? -420 : -330, 0, 129); G.settle(true); } (up ? sky : ground)(u); G.focusAt = new V3(plane.position.x, 0, plane.position.z); };
      put(); G.rig.shot({ from: () => eye, look: () => aim, sec: 1e6, fov: 50, exact: true }); G.ui.uncover(); return new Promise((ok) => G.ticks.push((dt) => { t += dt; if (t < len[0] + len[1]) put(); if (!G.sound.limit('jet', 1300)) G.sound.play('whoosh', { v: 0.35 }); if (!over && t < len[0] + len[1] && G.playing) return false; for (const o of [plane, g]) { o.removeFromParent(); o.traverse((m) => m.isMesh && !m.isInstancedMesh && m.geometry.dispose()); } puff.dispose(); puff.material.dispose(); sheet.tex.dispose(); sheet.mat.dispose(); G.skip = null; $('skip').hidden = true; G.focusAt = null; ok(); return true; }));
    }
    step_off() { const G = this.G, b = this.R.busstand; G.focusAt = null; G.player.root.visible = true; G.player.warp(this.X(b.from[0]), this.Z(b.from[1]), PI * 0.5); G.settle(); }
    /** down the steps of the bus, into the sun */
    async bus() {
      const G = this.G, P = G.player.pos; G.rig.shot({ from: [P.x + 7.5, 1.1, P.z - 3.4], to: [P.x + 6.2, 1.5, P.z - 2.6], look: [P.x - 1.5, 1.9, P.z + 1], sec: 5, fov: 48, exact: true }); G.ui.uncover(); G.sound.play('door'); G.player.look && G.player.look('happy', 4); let over = false; G.skip = () => (over = true); $('skip').hidden = false; G.ui.toast(pick(this.mem.trips ? this.R.again : this.R.arrive), 5); for (let i = 0; i < 9 && !over && G.playing; i++) await G.sleep(500); this.unscene(); if (G.playing) G.rig.behind(true);
    }

    // ================================================================== while you are there
    /** instead of what the city does on its own */
    free(dt) { const G = this.G; if (!this.mem.visits && !G.indoors && !G.goal && this.mum) G.setGoal({ x: this.mum.x, z: this.mum.z, y: 0, r: 1.4, text: this.R.goal.text, title: this.R.goal.title }); void dt; }
    update(dt) {
      if (this.on) { this.live(dt); return; } const G = this.G, S = this.S; if (S.flags.hary || !this.open || G.missions.now || G.dlg || G.busy || G.indoors) return; this.ring = (this.ring || 0) + dt; if (this.ring < 24) return; this.ring = 0; S.flags.hary = 1; G.phone.text(...this.R.texts.open); G.ui.toast(this.R.texts.map, 7);
    }
    marks() { return this.town ? this.town.marks : []; }
    /** your own things are a long way off */
    refuse() { const G = this.G; G.sound.play('no'); if (!G.sound.limit('visa', 1500)) G.ui.toast(this.R.cheat, 4); return false; }
  }

  // ================================================================== everything else, told that you are away
  Object.assign(ST.Traffic.prototype, { /** parked cars that belong to the other place */ ghosts() { for (const [, v] of this.parked) if (v !== this.G.player.car) { this.G.strays.delete(v); this.fleet.remove(v); } this.parked.clear(); } });
  wrap(ST.Cheats.prototype, 'use', function (old, w) { const q = this.R.words[w]; if (q && this.G.away && ['arms', 'tank', 'fighter', 'jet', 'vault', 'nomil', 'snow'].includes(q.do)) return this.G.hary.refuse(); return old.call(this, w); });
  wrap(ST.Phone.prototype, 'show', function (old, app) { const G = this.G; if (G.away && ['rydr', 'people', 'pyaar', 'jobs', 'transit', 'odd', 'hustle', 'bet', 'papers', 'loonie', 'fish'].includes(app)) { this.app = app; const R = G.hary.R.phone; this.frame(R.title, `<p class="lead">${esc(R.text[0])}</p><p>${esc(R.text[1])}</p>`); return; } old.call(this, app); });
  wrap(ST.MapUI.prototype, 'marks', function (old) { const G = this.G, H = G.hary; if (G.away) { const L = H.marks().slice(); if (this.way) L.push({ ...this.way, icon: 'pin', name: 'Your waypoint', about: 'Tap it again to remove it', kind: 'way', top: 1 }); return L; } const L = old.call(this), k = G.map.places.kiosk; if (H && H.open && k && k.door) L.push({ x: k.door.x, z: k.door.z, icon: H.R.icon, name: 'Beta Airways', about: H.R.air.route, kind: 'transit', d: 'pearson' }); return L; });
  ST.Haryana = Haryana; void lerp;
})();

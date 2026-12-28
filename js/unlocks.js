/* What the story opens up in Act 2: Rocky's custom shop, his odd jobs, a man with a van, a small drone, and a conveyor belt that is not a
   ride. Prices, jokes and places are in data/unlocks.json. The odd jobs are in data/odd.json and run like small missions. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, pick, Kit, wrap, damp } = ST, V3 = T.Vector3, PI = Math.PI, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = ST.money, esc = ST.esc, hex = (s) => parseInt(s.slice(1), 16), css = (n) => '#' + n.toString(16).padStart(6, '0');
  const BIG = new Set(['truck', 'bobtruck', 'bus', 'streetcar', 'plow']);

  class Unlocks {
    constructor(G) { this.G = G; this.R = G.data.unlocks; this.air = null; this.t = 0; }
    get S() { return this.G.save; }
    did(m) { return this.S.missions.includes(m); }
    get odd() { return this.did(this.G.data.odd.since); }
    clear() { this.fold(); this.land(true); }

    // ---------------------------------------------------------------- what is here
    door(p) {
      const G = this.G, car = G.player.car, W = this.stall; if (G.missions.now || G.indoors) return null;
      if (car && this.did(this.R.shop.since)) { const q = G.map.places[this.R.shop.place]; if (hop(q.stop || q.door, p) < this.R.shop.reach && Math.abs(car.speed) < 1.5) return { label: this.R.shop.name, run: () => this.shop(car) }; }
      if (!car && W && !W.shut && hop(W.at, p) < 2.6) return { label: `Talk to ${this.R.van.name}`, run: () => this.deal() }; return null;
    }
    marks() { const W = this.stall; return W && !W.gone ? [{ x: W.v.pos.x, z: W.v.pos.z, icon: 'shop', name: this.R.van.name }] : []; }
    update(dt) { if (this.air) this.pilot(dt); this.t -= dt; if (this.t > 0) return; this.t = 0.8; this.van(); }

    // ---------------------------------------------------------------- Rocky's custom shop
    /** the car turns slowly while you spend */
    shop(v) {
      const G = this.G, R = this.R.shop, no = v.bike ? 'bike' : v.id.startsWith('police') ? 'police' : BIG.has(v.id) ? 'big' : G.police.stars ? 'hot' : ''; if (no) { G.sound.play('no'); G.ui.toast(R.no[no], 5); return; }
      v.vel.set(0, 0, 0); v.mods = { ...(v.mods || {}) }; const P = G.player; P.char.root.visible = false; let live = true, a = v.yaw + 0.7, last = performance.now(), tab = this.tab || 'paint'; const keep = [G.cam.position.clone(), G.cam.fov]; G.sound.play('door'); G.ui.hud(false);
      const spin = (t) => { if (!live) return; requestAnimationFrame(spin); a += Math.min(0.05, (t - last) / 1000) * 0.35; last = t; const tall = innerHeight > innerWidth, wide = innerWidth > innerHeight, d = tall ? 8.6 : 6.6, H = v.spec.size[2], side = wide ? 1.5 : 0, y = v.pos.y + H * 0.6 + (tall ? -1.5 : 0), c = G.cam; c.fov = 46; c.position.set(v.pos.x + Math.sin(a) * d, v.pos.y + H * 0.6 + 1.7, v.pos.z + Math.cos(a) * d); c.lookAt(v.pos.x + Math.cos(a) * side, y, v.pos.z - Math.sin(a) * side); c.updateProjectionMatrix(); };
      const m = v.mods, B = G.data.stores.buy; let own = v.color, want; const undo = () => { want = undefined; if (v.color !== own) v.repaint(own); ST.tune(v, m); };
      const done = () => { undo(); live = false; P.char.root.visible = true; G.cam.position.copy(keep[0]); G.cam.fov = keep[1]; G.cam.updateProjectionMatrix(); G.rig.behind(true); G.ui.hud(true); G.setPaused(false); this.save(v); if (!v.mine && !v.garaged && this.spent) G.ui.toast(R.keep, 6); this.spent = false; };
      const buy = (n) => { if (this.S.cash < n) { G.sound.play('no'); return false; } G.pay(-n); this.spent = true; G.stats.custom = (G.stats.custom || 0) + n; G.sound.play('snap'); G.sound.play('coin', { v: 0.6 }); return true; };
      const has = () => (tab === 'paint' ? own : m[tab] || null), val = (c) => (tab === 'paint' ? hex(c) : c);
      const draw = (say) => {
        const now = has(), sel = want === undefined ? now : want, L = (tab === 'horn' ? R.horn.list : (R[tab] || {}).colors) || [], line = `<p class="lead">“${esc(say || pick(R.says))}”</p>`; let body = '';
        if (tab === 'parts') body = `<div class="stack">${R.parts.map((q) => { const n = m[q.id] || 0, max = q.levels.length, c = q.levels[n]; return `<div class="item"><div><b>${q.name}${max > 1 ? ` <em>${'●'.repeat(n)}${'○'.repeat(max - n)}</em>` : ''}</b><span>${esc(q.about)}${q.each ? ' ' + esc(q.each[0].toUpperCase() + q.each.slice(1)) + '.' : ''}</span></div>${n < max ? `<button class="small" data-p="${q.id}" ${this.S.cash < c ? 'disabled' : ''}>Buy<br>${money(c)}</button>` : `<button class="small" data-off="${q.id}">Remove</button>`}</div>`; }).join('')}</div>`;
        else { const i = L.findIndex(([, c]) => val(c) === sel), n = i >= 0 && L[i][1] === null ? 0 : R[tab].price, got = sel === now, poor = this.S.cash < n; body = `<p>${esc(R.each[tab])} ${esc(R.look)}</p><div class="chips">${L.map(([t, c], j) => `<button data-k="${j}" class="${val(c) === sel ? 'on' : ''}" aria-label="${esc(t)}">${c && c[0] === '#' ? `<i style="background:${c}"></i>` : ''}<span>${esc(t)}</span></button>`).join('')}</div><div class="paybar"><div class="cutsum"><b>${esc(i >= 0 ? L[i][0] : R.same)}</b><span>${esc(got ? (i >= 0 ? R.same : '') : poor ? B.poor.replace('%n', money(n - this.S.cash)) : B.have.replace('%n', money(this.S.cash)))}</span></div><div class="acts"><button class="big" data-pay ${got || poor ? 'disabled' : ''}>${n ? `${esc(B.yes)} · ${money(n)}` : 'Take it off'}</button></div></div>`; }
        const p = G.ui.panel(R.name, `${line}${body}<p class="purse">You have ${money(this.S.cash)}</p>`, { thin: true, clear: true, id: 'custom', tabs: [['paint', 'Paint'], ['parts', 'Parts'], ['neon', 'Neon'], ['horn', 'Horn']], tab, go: (t) => { undo(); tab = this.tab = t; draw(); }, onClose: done }); p.classList.add('side');
        p.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const c = val(L[+b.dataset.k][1]); want = c === now ? undefined : c; if (tab === 'paint') { if (v.color !== c) v.repaint(c); } else { const t = { ...m }; if (c) t[tab] = c; else delete t[tab]; ST.tune(v, t); if (tab === 'horn') G.sound.horn(v); } if (tab !== 'horn') G.sound.play('ui'); draw(say); }));
        const pay = p.querySelector('[data-pay]'); if (pay) pay.onclick = () => { if (want === undefined || want === now) return; const c = want; if (c !== null && !buy(R[tab].price)) return; if (tab === 'paint') { own = m.color = c; v.hp = 100; G.fx.burst(v.pos.x, v.pos.y + 1, v.pos.z, 1, { size: 0.01 }); } else if (c) m[tab] = c; else { delete m[tab]; G.sound.play('snap'); } undo(); draw(); };
        p.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { const q = R.parts.find((x) => x.id === b.dataset.p), n = m[q.id] || 0; if (n >= q.levels.length || !buy(q.levels[n])) return; m[q.id] = n + 1; ST.tune(v, m); draw(); })); p.querySelectorAll('[data-off]').forEach((b) => (b.onclick = () => { delete m[b.dataset.off]; ST.tune(v, m); v.tough = 1; G.sound.play('snap'); draw('Bro. I will keep it. For the museum.'); }));
      }; draw(); requestAnimationFrame((t) => { last = t; spin(t); });
    }
    /** a hatchback remembers. So does a driveway. */
    save(v) { const S = this.S, m = { ...v.mods, color: v.color }; if (v.mine === 'car') S.tune = m; const e = v.garaged && S.garage.find((q) => q.bay === v.garaged); if (e) { e.color = v.color; e.mods = m; } this.G.dirty(); this.G.store(true); }

    // ---------------------------------------------------------------- a man with a van
    /** the same van all day; a different street tomorrow */
    van() {
      const G = this.G, R = this.R.van, P = G.player.pos, W = this.stall, day = this.S.day, h = G.world.hour, open = this.did(R.since) && !G.missions.now && !G.indoors && G.playing && !G.scene_; if (W && (!open || W.day !== day || hop(W.v.pos, P) > 190)) { if (!open || !G.sees(W.v.pos.x, 1, W.v.pos.z)) this.fold(); return; } if (!open || W || this.closed === day) return;
      const s = R.spots[day % R.spots.length]; if (Math.hypot(s[0] - P.x, s[1] - P.z) > 150) return; const q = G.missions.nearCurb(s); if (G.sees(q.x, 1, q.z) && hop(q, P) < 60) return; G.clearSpot(q.x, q.z, 5); const v = G.fleet.spawn('van', { x: q.x, z: q.z, yaw: q.yaw, color: 0xf3f1ea }); v.keep = v.hold = v.vendor = true; v.roads = G.roads; const at = v.at(-v.hw - 1.1, -1.6), shut = !(h >= R.hours[0] || h + 24 < R.hours[1]), bad = this.trap === undefined ? ST.hash2(day * 7 + 1, 3) < R.sting : this.trap;
      const o = (this.stall = { v, at: { x: at.x, z: at.z }, day, shut, bad }); if (!shut) { const m = G.people.actor('vanman', R.who, at.x, at.z, q.yaw - PI / 2, {}); m.char.pose.arms = 'cross'; o.m = m; } if (bad && !shut) { const x = q.x + Math.sin(q.yaw) * 15, z = q.z + Math.cos(q.yaw) * 15; G.clearSpot(x, z, 4); const c = (o.car = G.fleet.spawn('sedan', { x, z, yaw: q.yaw, color: 0x26262b })); c.keep = c.hold = c.vendor = true; c.roads = G.roads; const b = c.at(-c.hw - 0.75, 0.2), w = (o.w = G.people.actor('watcher', R.watch, b.x, b.z, q.yaw - PI / 2, {})); w.char.pose.arms = 'phone'; }
    }
    fold() { const W = this.stall, G = this.G; if (!W) return; this.stall = null; for (const c of [W.v, W.car]) if (c && !c.gone && c !== G.player.car) G.fleet.remove(c); for (const [id, a] of [['vanman', W.m], ['watcher', W.w]]) if (a && G.people.actors[id] === a) G.people.dismiss(id); }
    /** four things, chosen by the date */
    deal() {
      const G = this.G, R = this.R.van, W = this.stall, day = this.S.day, L = R.stock.map((k, i) => [ST.hash2(day * 13 + i, i * 31), k]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((q) => q[1]); G.crews.sell('van', { ...R, sells: L }, () => { if (!W.bad) return; W.bad = false; setTimeout(() => { G.ui.shut(); G.setPaused(false); this.closed = day; W.shut = true; if (W.m) G.people.dismiss('vanman'); W.m = null; G.ui.toast(R.caught, 6); G.sound.play('whistle'); if (W.w) W.w.char.pose.arms = 'point'; G.police.atLeast(2); G.police.last.x = G.player.pos.x; G.police.last.z = G.player.pos.z; }, 60); });
    }

    // ---------------------------------------------------------------- a small drone
    fly() {
      const G = this.G, R = this.R.drone, P = G.player, say = (t) => { G.sound.play('no'); G.ui.toast(t, 4); }; if (this.air || !G.playing || G.busy || G.locked || P.down > 0 || P.busy) return; if (P.car) return say(R.car); if (G.indoors) return say(R.inside); if (G.time < (this.rest || 0)) return say(R.flat);
      const g = ST.Arms.loose('drone'); g.scale.setScalar(3); const y = G.rig.yaw, p = new V3(P.pos.x + Math.sin(y) * 1.2, P.pos.y + 1.6, P.pos.z + Math.cos(y) * 1.2); g.position.copy(p); G.scene.add(g); P.vel.set(0, 0, 0); P.arms = 'phone'; G.locked = true; G.canDrive = false; const seen = new Set(), A = (this.air = { g, p, yaw: y, v: 0, t: R.time, seen, look: 0, buzz: 0, act: { label: 'Bring it back', run: () => this.land() } }), eye = new V3(), aim = new V3();
      G.rig.shot({ from: () => eye.set(A.p.x - Math.sin(A.yaw) * 3.4, A.p.y + 1.7, A.p.z - Math.cos(A.yaw) * 3.4), look: () => aim.set(A.p.x + Math.sin(A.yaw) * 9, A.p.y - 4.6, A.p.z + Math.cos(A.yaw) * 9), sec: 1e9, fov: 62, cut: false, exact: true }); G.sound.play('chime');
    }
    pilot(dt) {
      const G = this.G, R = this.R.drone, A = this.air, P = G.player, I = G.I, W = G.world, M2 = G.missions; if (P.down > 0 || P.car || G.indoors || !G.playing || (G.dlg && G.dlg.lock)) { this.land(); return; } A.t -= dt; if (A.t <= 0) { G.ui.toast(R.flat, 4); this.rest = G.time + 20; this.land(); return; }
      A.yaw = wrap(A.yaw - I.x * 1.7 * dt); A.v = damp(A.v, I.y * R.speed * (I.run ? 1.35 : 1), 3, dt); const s = Math.sin(A.yaw), c = Math.cos(A.yaw), x = A.p.x + s * A.v * dt, z = A.p.z + c * A.v * dt, d = Math.hypot(x - P.pos.x, z - P.pos.z); if (d < R.range || d < hop(A.p, P.pos)) { if (!W.blocked(x + s * 0.8 * Math.sign(A.v), A.p.y, z + c * 0.8 * Math.sign(A.v), 0.5)) { A.p.x = x; A.p.z = z; } } else { A.v *= 0.8; if (!G.sound.limit('dronefar', 5000)) G.ui.toast(R.far, 3); }
      let up = W.ground(A.p.x, A.p.z, 0) + R.high; for (const k of [3, 7, 12]) for (let q = 0; q < 12 && W.blocked(A.p.x + s * k * Math.sign(A.v || 1), up, A.p.z + c * k * Math.sign(A.v || 1), 0.7); q++) up += 4; A.p.y = damp(A.p.y, up, 1.6, dt); A.g.position.copy(A.p); A.g.position.y += Math.sin(G.time * 5) * 0.06; A.g.rotation.set(A.v * 0.018, A.yaw - PI / 2, -I.x * 0.16, 'YXZ');
      A.look -= dt; if (A.look <= 0) { A.look = 0.35; for (const q of this.people()) if (!q.gone && hop(q.pos, A.p) < R.sees) { q.tag = G.time + 120; if (!A.seen.has(q)) { A.seen.add(q); G.sound.play('beep', { v: 0.5 }); } } } M2.meter('Drone', `${Math.ceil(A.t)} s · ${A.seen.size} marked`, A.t / R.time, A.t < 8);
    }
    /** everybody who would rather you were not here */
    people() { const G = this.G, L = new Set(G.police.cops); for (const p of G.people.list) if (p.foe || p.crew || p.guard) L.add(p); for (const id in G.people.actors) { const a = G.people.actors[id]; if (a.crew || a.foe || a.cone || a.watch) L.add(a); } return L; }
    land(quiet) { const A = this.air, G = this.G; if (!A) return; this.air = null; A.g.removeFromParent(); G.missions.meter(); G.locked = false; if (G.player.arms === 'phone') G.player.arms = null; if (G.rig.shotData) G.rig.release(true); G.rig.behind(true); if (!quiet) { G.sound.play('close'); if (!A.seen.size && A.t < this.R.drone.time - 6) G.ui.toast(this.R.drone.none, 4); } }

    // ---------------------------------------------------------------- not a ride
    /** lie down, go through the little rubber curtain, and meet the calendar */
    async belt() {
      const G = this.G, N = G.stores.now, P = G.player, R = this.R.belt, Q = G.rooms.now; if (!N || N.state !== 'calm' || G.busy) return; G.locked = true; P.vel.set(0, 0, 0); let t = 0; G.people.bark(N.clerk, [R.clerk], true); P.pos.set(Q.ox + 5.3, 0.62, 2.8); const y0 = P.pos.y; await new Promise((ok) => G.ticks.push((dt) => { t += dt; P.stance = 2; P.pos.set(Q.ox + 5.3, y0, 2.8 - t * 2.3); P.yaw = P.head = PI; P.char.root.position.copy(P.pos); if (!G.sound.limit('belt', 300)) G.sound.play('step', { v: 0.3 }); if (t > 3.1 || G.stores.now !== N) { ok(); return true; } return false; })); P.stance = 0; G.locked = false; if (G.stores.now !== N) return;
      const cash = Math.round((N.q.rob.cash[0] + Math.random() * (N.q.rob.cash[1] - N.q.rob.cash[0])) * (R.share[0] + Math.random() * (R.share[1] - R.share[0])) / 10) * 10, end = (n) => { const d = G.stores.back, S = this.S, id = N.id; G.busy = true; G.ui.wipe('', '', () => { G.stores.gone(); G.rooms.leave(); G.player.warp(d.x, d.z, G.player.yaw); G.rig.behind(true); G.settle(); }, 150).then(() => { G.busy = false; if (!n) { G.ui.toast(R.calm, 4); return; } G.pay(n); G.stats.robbed = (G.stats.robbed || 0) + n; S.robbed[id] = S.day; G.sound.play('coin'); G.ui.banner('', '+' + money(n), R.won, 'done', 3); if (!S.mask) { G.police.last.x = d.x; G.police.last.z = d.z; G.police.atLeast(1); } G.dirty(); }); }; G.sound.play('door'); G.ui.choice(R.title, R.text, [[R.open, () => end(cash)], [R.out, () => end(0)]]);
    }
  }

  // ---------------------------------------------------------------- verbs for odd jobs
  /** props that sit in, on, or next to things: a tiger, a cake */
  const PET = {
    tiger: (k) => ST.cat(k, 0, 0, 0, 1.05, 0xe8862a),
    turtle: (k) => { k.put(ST.g.ball(0.5, 18, 12), 0x5f6b3a, { p: [0, 0.2, 0], s: [1, 0.62, 1.16] }); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i ? 0.34 : 0; k.put(ST.g.ball(0.13, 8, 6), i % 2 ? 0x7f8a4a : 0x4d5930, { p: [Math.sin(a) * r, 0.5 - r * 0.42, Math.cos(a) * r * 1.16], s: [1, 0.5, 1], ol: 0.5 }); } k.put(ST.g.ball(0.5, 16, 8), 0xc9b872, { p: [0, 0.12, 0], s: [0.96, 0.26, 1.12], ol: 0.6 }); k.ball(0, 0.24, 0.74, 0.17, 0x8a9a5a); k.bar([0, 0.16, 0.5], [0, 0.22, 0.7], 0.1, 0x8a9a5a); for (const s of [-1, 1]) { k.ball(s * 0.08, 0.32, 0.86, 0.035, 0x17151b, { ol: 0 }); for (const z of [-0.36, 0.36]) k.put(ST.g.ball(0.17, 10, 8), 0x8a9a5a, { p: [s * 0.46, 0.08, z], s: [1.2, 0.5, 0.8] }); } k.cone(0, 0.06, -0.62, 0.07, 0.24, 0x8a9a5a, { n: 6 }); },
    cake: (k) => { k.cyl(0, 0, 0, 0.62, 0.62, 0.34, 0xf7c9dc, { n: 20 }); k.cyl(0, 0.34, 0, 0.46, 0.46, 0.32, 0xfbf6ea, { n: 20 }); k.ball(0, 0.98, 0, 0.34, 0xc4732f); k.ball(0, 1.12, -0.03, 0.33, 0x1d1512, { ol: 0.6 }); for (const s of [-1, 1]) k.box(s * 0.13, 0.98, 0.31, 0.2, 0.1, 0.06, 0x17151b); k.box(0, 1.0, 0.31, 0.1, 0.03, 0.05, 0x17151b, { ol: 0 }); for (let i = 0; i < 9; i++) { const a = -1 + i * 0.25; k.ball(Math.sin(a) * 0.45, 0.63 - Math.cos(a) * 0.05, Math.cos(a) * 0.45, 0.055, 0xf3c14a, { lo: 1, ol: 0.4 }); } },
  };
  Object.assign(M, {
    async do_pet(s) { const G = this.G, old = this.props[s.id]; if (old) { old.removeFromParent(); delete this.props[s.id]; } if (s.gone) return; const k = new Kit(), g = new T.Group(); PET[s.id](k); g.add(k.build()); g.scale.setScalar(s.size || 1); this.props[s.id] = g; if (s.on) { const v = this.cars[s.on]; v.chassis.add(g); g.position.set(0, s.up, s.back || 0); g.rotation.y = s.turn || 0; } else { const p = this.pos(s.at); G.scene.add(g); g.position.set(p.x, G.world.ground(p.x, p.z, 0), p.z); g.rotation.y = p.yaw; } },
    async do_cast(s) { this.putCast(s.cast); },
    /** something in the back that does not enjoy your driving */
    async do_cargo(s) {
      const G = this.G, P = G.player, v = this.cars[s.car], listen = () => { if (v.onBump && v.onBump.cargo) return; const old = v.onBump, f = (...a) => { if (old) old(...a); if (a[0] > 2.2) hurt(clamp((a[0] - 1.6) * s.per * G.hard.hurt, 3, 46)); }; f.cargo = true; f.old = old || null; v.onBump = f; }; let mad = 0, stage = 0, still = 0; const hurt = (n) => { mad = Math.min(100, mad + n); if (n > 5 && !G.sound.limit('cargo', 3800)) G.ui.toast(pick(s.ouch), 3); };
      try {
        await this.until((dt) => {
          const p = this.pos(s.at), sp = Math.abs(v.speed), d = hop(p, v.pos); if (v.gone) { this.bring(s.car); return false; } if (P.car !== v) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: 'Get back in', car: v }); return false; } listen(); const wild = Math.max(0, Math.abs(v.av) * sp - 9) * 0.9 + (sp > 33 ? (sp - 33) * 0.5 : 0); mad = clamp(mad + (wild > 0 ? wild : -1.6) * dt, 0, 100); if (mad > 34 * (stage + 1) && stage < 2) { stage++; if (s.lines && s.lines[stage - 1]) G.chat([s.lines[stage - 1]], { soft: true }); } G.setGoal({ x: p.x, z: p.z, y: 0, r: s.r, text: s.text, flat: true }); this.meter(s.name, s.moods[Math.min(s.moods.length - 1, Math.floor((mad / 100) * s.moods.length))], mad / 100, mad > 66); if (mad >= 100) return true; still = d < s.r && sp < 1 ? still + dt : 0; if (d < s.r && sp >= 1) G.ui.goal(this.title, 'Stop here. Gently'); return still > 0.3;
        });
      } finally { if (v.onBump && v.onBump.cargo) v.onBump = v.onBump.old; this.meter(); G.setGoal(null); } if (mad >= 100) { const g = this.props[s.pet]; if (g) { g.removeFromParent(); delete this.props[s.pet]; } this.fail(s.fail); throw STOP; } G.sound.play('goal');
    },
    /** any car of the right kind will do. Whose it is will not come up. */
    async do_fetch(s) {
      const G = this.G, P = G.player; await this.until(() => { const c = P.car, ok = c && !c.mine && s.types.includes(c.id), p = this.pos(s.at); if (!ok) { G.setGoal(null); G.ui.goal(this.title, s.find); return false; } if (G.police.stars && hop(p, P.pos) < 120) { G.setGoal(null); G.ui.goal(this.title, 'Not with the police behind you. Lose them first'); return false; } G.setGoal({ x: p.x, z: p.z, y: 0, r: s.r, text: s.text, flat: true }); return hop(p, P.pos) < s.r && Math.abs(c.speed) < 1; }); const c = P.car; G.setGoal(null); G.sound.play('goal'); P.leave(true); c.keep = true; c.vendor = true; c.vel.set(0, 0, 0); this.cars.fetched = c; await this.sleep(0.6);
    },
  });
  ST.Unlocks = Unlocks;
})();

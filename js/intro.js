/* The opening, and the two set pieces in Mission 2: a slow elevator and a man with cold fries. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { smooth, lerp, clamp } = ST, V3 = T.Vector3, PI = Math.PI;
  class Scenes {
    constructor(G) { this.G = G; }
    /** run f every frame until it returns true. Stops the scene if it was skipped. */
    each(f) { return new Promise((ok, no) => this.G.ticks.push((dt) => { if (this.over) { no(ST.STOP); return true; } if (f(dt)) { ok(); return true; } return false; })); }
    wait(sec) { let t = sec; return this.each((dt) => (t -= dt) <= 0); }
    async say(ids, o = {}) { await this.G.talk(ids, { cam: 'none', hold: true, noSkip: true, ...o }); if (this.over) throw ST.STOP; }
    shot(o) { return this.G.rig.shot({ exact: true, ...o }); }

    // ---------------------------------------------------------------- the opening
    async intro() {
      const G = this.G, M = G.map, P = G.player, rig = G.rig, F = G.fleet, junk = []; this.over = false; G.locked = true; G.busy = true; G.scene_ = true; document.body.classList.add('scene'); G.ui.hud(false); G.traffic.off = true; G.traffic.clear(); G.wear('student'); G.world.setWeather('clear', true); G.world.setHour(21.5); G.skip = () => { this.over = true; G.hush(); }; document.getElementById('skip').hidden = false; P.warp(-355, 14.6, PI);
      const cars = (id, x, z, yaw, o) => { const v = F.spawn(id, { x, z, yaw, ...o }); v.on = v.driver = true; v.keep = true; junk.push(v); return v; }, a = M.places.arrivals.door, b = M.places.basement;
      try {
        // down over the lights of the city, and a runway that has been ploughed, mostly
        const k = new ST.Kit(); ST.plane(k, 0x2f7f8f, 'LOONIE AIR'); k.ball(-14, 3.9, -3, 0.22, 0xff4030, { glow: 3, ol: 0 }); k.ball(14, 3.9, -3, 0.22, 0x50e080, { glow: 3, ol: 0 }); k.ball(0, 2, 2, 0.2, 0xffffff, { glow: 3, ol: 0 }); const plane = k.build(); G.scene.add(plane); junk.push(plane);
        const Q = G.world.q; G.world.q = { ...Q, fogNear: 700, fogFar: 2600 }; G.world.setFog(); const from = new V3(1010, 196, 585), to = new V3(-120, 66, 150), dir = to.clone().sub(from).normalize(), yaw = Math.atan2(dir.x, dir.z); let t = 0; const T1 = 9.6, at = (q) => { const p = from.clone().lerp(to, q / T1); p.y += Math.sin(q * 1.7) * 0.8; return p; }; G.sound.ambient('plane', 0.16, 420); G.sound.mood = 'title';
        const fly = () => { const p = at(t); plane.position.copy(p); plane.rotation.set(0.1, yaw, Math.sin(t * 0.9) * 0.035, 'YXZ'); G.focusAt = p.clone().setY(0); }; fly(); const s = Math.sin(yaw), c = Math.cos(yaw); this.shot({ from: () => plane.position.clone().add(new V3(-s * 46 + c * 30, 15, -c * 46 - s * 30)), to: () => plane.position.clone().add(new V3(-s * 30 + c * 21, 7, -c * 30 - s * 21)), look: () => plane.position.clone().add(new V3(s * 16, -5, c * 16)), sec: T1, fov: 52 }); G.settle(true); G.ui.uncover();
        G.chat(['intro_pa_01']); try { await this.each((dt) => { t += dt; fly(); return t > T1 - 0.3; }); } finally { G.world.q = Q; } await G.ui.wipe('', '', () => { if (this.over) return; G.sound.ambient('plane', 0); plane.visible = false; G.focusAt = null; G.world.setHour(17.6); G.world.setWeather('flurries', true); G.world.setFog(); this.arrivals(cars); }, 120); if (this.over) throw ST.STOP;
        // out of the warm doors
        const me = P.char; me.pose.arms = P.arms = P.carry = null; this.shot({ from: [-348.4, 1.45, 5.6], to: [-349.6, 1.4, 6.8], look: [-352.4, 1.35, 12.6], lookTo: [-352.2, 1.3, 11.2], sec: 6, fov: 40 }); G.sound.play('whoosh'); await this.walk(P, [[-353.8, 13], [-351.8, 10.9]], 1.7); P.head = PI * 0.93; P.look('worry', 4); await this.gaze(2); await this.say(['intro_pankaj_01']); await this.gaze(0.9);
        // family
        const cz = G.people.actor('cousin', 'cousin', -343.2, 9.2, -1.4); cz.go(-348.6, 10.4, { speed: 3.6 }); this.shot({ from: [-353.9, 1.95, 13.1], to: [-353.4, 1.85, 12.9], look: [-347.6, 1.15, 10.1], sec: 6, fov: 42 }); P.lookAt = cz.pos; await this.say(['intro_cousin_01']); cz.face(P.pos.x, P.pos.z); this.shot({ from: [-349.4, 1.42, 9.2], to: [-349.6, 1.4, 9.4], look: [-351.8, 1.25, 10.9], sec: 5, fov: 34 }); await this.say(['intro_pankaj_02']); await this.gaze(0.5);
        // the plan, and then the plan
        this.shot({ from: [-351.2, 1.6, 9.1], to: [-350.6, 1.5, 9.4], look: [-348.5, 1.28, 10.5], sec: 6, fov: 36 }); cz.char.pose.arms = 'wide'; await this.say(['intro_cousin_02']); await G.ui.wipe('The plan', '', () => { if (!this.over) this.jam(cars); }, 420); if (this.over) throw ST.STOP; let h = 0; const u = -560; this.shot({ from: [u - 14, 3.1, -126], to: [u - 8, 6.4, -122], look: [u + 6, 1, -139], lookTo: [u + 22, 0.4, -142], sec: 5.2, fov: 50 }); await this.each((dt) => { h += dt; if (!G.sound.limit('jam', 380)) { const v = this.lanes[(Math.random() * this.lanes.length) | 0]; G.sound.horn(v); } return h > 4.4; });
        const d = b.shoes; await G.ui.wipe('', '', () => { if (this.over) return; G.focusAt = new V3(d.x, 0, d.z); G.world.setHour(21); for (const v of this.lanes) v.root.visible = false; P.warp(d.x - 1.9, d.z + 0.5, PI / 2 + 0.1); cz.pos.set(d.x - 1.8, 0, d.z - 0.95); cz.head = cz.yaw = PI / 2 + 0.3; cz.state = 'idle'; cz.char.pose.arms = 'wide'; G.settle(true); }, 160); if (this.over) throw ST.STOP; P.lookAt = d;
        this.shot({ from: [d.x - 4.6, 1.9, d.z - 1.3], to: [d.x - 3.6, 1.6, d.z - 0.9], look: [d.x + 0.4, 1, d.z], lookTo: [d.x + 0.3, 0.5, d.z], sec: 7, fov: 46 }); await this.say(['intro_cousin_03']); this.shot({ from: [d.x - 0.5, 0.55, d.z + 0.1], to: [d.x - 0.6, 0.7, d.z + 0.1], look: [P.pos.x, 1.2, P.pos.z], sec: 4, fov: 44 }); P.look('worry', 4); await this.say(['intro_pankaj_03']); await this.wait(0.35); G.ui.flash(); await G.ui.wipe('STATUS', 'A Toronto Story', () => this.clear(junk), 1900, true);
      } catch (e) { if (e !== ST.STOP) throw e; await G.ui.wipe('STATUS', 'A Toronto Story', () => this.clear(junk), 900, true); }
    }
    /** a little curb life outside the terminal */
    arrivals(cars) { const G = this.G; G.player.warp(-355.4, 14.4, PI); G.settle(true); cars('taxi', -372, 7.6, PI / 2); cars('minivan', -384, 7.6, PI / 2); cars('bus', -330, 7.8, PI / 2); }
    /** the 401, at a quarter to six, as nature intended */
    jam(cars) {
      const G = this.G, M = G.map, e = M.nearest(-560, -140, (q) => q.barrier), E = e.e, ids = ['sedan', 'suv', 'compact', 'minivan', 'truck', 'pickup', 'van', 'taxi', 'sedan']; this.lanes = []; G.focusAt = new V3(-560, 0, -140); let n = 0; for (const dir of [1, -1]) for (let i = 0; i < E.lanes; i++) { let s = e.s - 60 + ST.hash2(i, dir) * 6; while (s < e.s + 74) { const id = ids[Math.floor(ST.hash2(n++, 5) * ids.length)], L = G.data.vehicles.types[id].size[0]; s += L / 2; const q = M.at(E, s, dir * (E.median / 2 + E.lane * (i + 0.5)), {}); const mine = dir > 0 && i === E.lanes - 1 && Math.abs(s - e.s - 4) < L / 2 + 1.2 && !this.star; const v = cars(mine ? 'cousin' : id, q.x, q.z, Math.atan2(q.tx * dir, q.tz * dir), { y: q.y }); if (mine) this.star = v; v.braking = true; this.lanes.push(v); s += L / 2 + 1.5 + ST.hash2(n, 9) * 1.2; } } this.star = null; G.settle(true);
    }
    /** walk the player along points without the player's help */
    async walk(P, pts, speed) { for (const [x, z] of pts) await this.each((dt) => { const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); if (d < 0.08) return true; P.head = Math.atan2(dx, dz); const v = Math.min(speed, d * 3 + 0.3); P.drift = { x: (dx / d) * v, z: (dz / d) * v }; return false; }); P.drift = null; }
    /** look around like the building might move */
    async gaze(sec) { const p = this.G.player.char.pose; let t = 0; await this.each((dt) => { t += dt; p.headYaw = Math.sin(t * 3.1) * 0.55; p.headPitch = Math.sin(t * 2.1) * 0.12; return t > sec; }); p.headYaw = 0; p.headPitch = 0; }
    clear(junk) { const G = this.G, P = G.player; for (const o of junk) { if (o.spec) G.fleet.remove(o); else { o.removeFromParent(); o.traverse((m) => m.isMesh && m.geometry.dispose()); } } this.lanes = []; for (const id in G.people.actors) G.people.dismiss(id); P.drift = null; P.lookAt = null; P.char.pose.headYaw = P.char.pose.headPitch = 0; G.focusAt = null; G.scene_ = false; G.skip = null; document.getElementById('skip').hidden = true; document.body.classList.remove('scene'); G.traffic.off = false; G.sound.ambient('plane', 0); G.rig.release(true); G.locked = false; G.busy = false; G.ui.hud(true); G.save.flags.intro = true; }

    // ---------------------------------------------------------------- mission 2
    /** thirty floors in an elevator that thinks about it */
    async lift(s) { const G = this.G, R = G.rooms.now, l = R.def.spots.lift, P = G.player; this.over = false; G.locked = true; P.warp(R.ox + l[0], l[1] + 0.35, 0, 0); G.busy = true; for (const n of ['38', '37', '36', '... 36']) { await G.ui.wipe(n, 'The elevator is thinking', null, 260); } G.busy = false; G.sound.play('ding'); await G.talk(s.lines, { cam: 'face' }); }
    /** unit 3104 */
    async fries(s) {
      const G = this.G, R = G.rooms.now, P = G.player, D = R.def, L = s.lines; this.over = false; let b = G.people.actors.bro; if (!b) { const h = G.rooms.spot('hidden'); b = G.people.actor('bro', 'bro', h.x, h.z, h.yaw, { y: 0, floor: 0 }); } b.ghost = true; const u = G.rooms.spot('unit'), ox = R.ox; G.locked = true; document.body.classList.add('scene'); P.lookAt = { x: ox - 4, z: -3.3 }; const out = { hold: true, cam: 'none', noSkip: true }, stop = () => { if (!G.missions.now || G.missions.now.dead) throw ST.STOP; };
      await G.sleep(500); D.open = 1; G.sound.play('door'); this.shot({ from: [ox + 0.75, 1.72, -2.35], to: [ox + 0.45, 1.66, -2.6], look: [ox - 3.6, 1.35, -3.6], sec: 7, fov: 50 }); b.go(ox - 2.35, -3.3, { speed: 1.3 }); await G.sleep(900); await G.talk([L[0]], out); stop(); b.char.pose.arms = 'phone'; const bag = new ST.Kit(); bag.rbox(0, 0, 0, 0.2, 0.26, 0.15, 0.03, 0xd9b27a); for (let i = 0; i < 5; i++) bag.box(-0.06 + i * 0.03, 0.24, 0, 0.018, 0.09, 0.018, 0xf3c14a, { ol: 0.3 }); const m = bag.build({ ink: ST.mat.inkThin }); m.position.set(0, -0.2, 0); b.char.hold(m, 'L'); G.sound.play('grab');
      this.shot({ from: [ox - 1.05, 1.62, -2.85], to: [ox - 1.2, 1.6, -2.95], look: [ox - 2.5, 1.42, -3.45], sec: 6, fov: 40 }); await G.talk([L[1]], out); stop(); G.sound.play('star1'); this.shot({ from: [ox - 1.75, 1.5, -3.95], to: [ox - 1.65, 1.5, -3.85], look: [P.pos.x, 1.36, P.pos.z], sec: 5, fov: 40 }); P.look('cold', 4); await G.talk([L[2]], out); stop(); b.char.pose.arms = 'cross'; this.shot({ from: [ox - 1.05, 1.62, -2.85], to: [ox - 1.2, 1.6, -2.95], look: [ox - 2.5, 1.42, -3.45], sec: 5, fov: 40 }); await G.talk([L[3]], out); stop();
      // the window behind him
      this.shot({ from: [ox - 1.5, 1.72, -3.9], to: [ox - 4.6, 1.75, -4.6], look: [ox - 10.4, 2, -4.6], sec: 6.5, fov: 58 }); await G.sleep(1300); await G.talk([L[4]], out); stop(); await G.sleep(700); this.shot({ from: [ox - 1.1, 1.62, -2.85], to: [ox - 1.25, 1.6, -2.95], look: [ox - 2.5, 1.42, -3.45], sec: 5, fov: 38 }); b.char.pose.arms = 'swing'; await G.talk([L[5]], out); stop(); this.shot({ from: [ox + 0.9, 1.5, -1.7], to: [ox + 0.8, 1.5, -1.9], look: [ox - 1.0, 1.2, -3.4], sec: 4, fov: 48 }); D.open = 0; await G.sleep(330); G.sound.play('door'); G.shake = 0.12; P.look('sad', 4); await G.sleep(1300); G.people.dismiss('bro'); P.lookAt = null; G.locked = false; document.body.classList.remove('scene'); G.rig.release(true);
    }
  }
  ST.Scenes = Scenes;
})();

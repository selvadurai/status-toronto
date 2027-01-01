/* Everyone on foot. Passers-by with somewhere to be, people who stand around for missions, and what they shout. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, dampAngle, wrap, pick } = ST, V3 = T.Vector3, PI = Math.PI, _p = {}, _v = new V3(), _p2 = new V3();

  class Person {
    constructor(G, look, x, z, yaw = 0, o = {}) { this.G = G; this.char = new ST.Character(ST.CAST[look]); this.look = look; this.pos = new V3(x, o.y !== undefined ? o.y : G.world.ground(x, z, 0), z); this.yaw = this.head = yaw; this.voice = o.voice || (ST.voices[look] ? look : ST.CAST[look].face && ST.CAST[look].face.lash ? 'woman' : 'man'); this.vel = new V3(); this.state = 'idle'; this.t = 0; this.speed = 0; this.quiet = 0; Object.assign(this, o); this.char.root.position.copy(this.pos); this.char.root.rotation.y = yaw; if (o.arms) this.char.pose.arms = o.arms; G.scene.add(this.char.root); }
    /** walk to a point, then call back */
    go(x, z, o = {}) { if (this.dead) return this; this.state = 'go'; this.goal = [x, z]; this.pace = o.speed || 1.5; this.then = o.then; this.near = o.near || 0.4; this.stuck = 0; return this; }
    face(x, z) { this.head = Math.atan2(x - this.pos.x, z - this.pos.z); }
    /** fall over and see stars */
    fall(vx, vz, sec = 3) { if (this.dead) { this.vel.set(vx, 0, vz); this.deadT = 0; return; } if (this.solidGuy && !this.foe) { this.char.setFace('shock'); return; } this.state = 'down'; this.t = sec; this.vel.set(vx, 0, vz); this.up = Math.min(5, Math.hypot(vx, vz) * 0.5); this.char.pose.down = 1; this.char.talking = 0; this.char.setFace('dizzy'); }
    /** hold a weapon, or nothing */
    arm(id, long) { this.gun = null; this.club = null; const d = id && this.G.fight.items[id], B = this.char.held.B; if (B && B.userData.gun) this.char.hold(null, 'B'); this.long = !!(d && long); if (this.long) { this.char.hold(null, 'R'); this.char.hold(ST.Arms.chest(id), 'B'); } else this.char.hold(d ? ST.Arms.mesh(id, d) : null, 'R'); if (!d) return this; if (ST.Arms.isGun(d)) this.gun = d; else this.club = d; return this; }
    /** decide to fight the player */
    rage(o = {}) { if (this.dead) return this; this.foe = true; this.state = 'fight'; this.hp = o.hp || Math.max(this.hp || 0, 45); this.full = this.hp; this.power = o.power || 8; this.hitT = 0.5 + Math.random() * 0.7; this.wind = 0; this.quitAt = o.quit || 45; Object.assign(this, o.set || {}); this.char.setFace('mean'); return this; }
    /** back to being a person with somewhere to be */
    calmDown() { this.foe = false; this.wind = 0; this.arm(null); this.char.pose.arms = 'swing'; this.state = this.after || 'walk'; this.goalS = null; }
    /** somebody who was only standing here (street: true) got hurt: from now on they are an ordinary person, with ordinary legs */
    rouse() { const P = this.char.pose; this.street = this.solidGuy = this.ghost = false; this.sore = true; this.floor = undefined; P.sit = this.char.sit = P.knee = P.hip = P.bounce = 0; P.arms = 'swing'; this.char.hold(null, 'R'); this.char.hold(null, 'B'); this.char.hold(null, 'L'); }
    /** shot, and not getting up. The pockets are in js/loot.js */
    die() { this.dead = this.stayDown = this.sore = true; this.foe = this.calling = false; this.deadT = 0; this.char.setFace('dead'); this.G.loot.lay(this); }
    /** take a hit. Returns null if it did not count, true if that was the last one. */
    strike(n, o = {}) {
      if (!o.soft && (this.street || this.G.ruckus.fair(this))) this.rouse(); if (this.clerk && o.shot) { const out = this.G.stores.hit(this, n, o); if (out !== undefined) return out; }
      if (this.solidGuy && !this.foe) { this.char.setFace('shock'); this.char.squash = 0.4; if (this.onHit) this.onHit(o); return null; } if (this.ko || this.gone) return null; const wasUp = this.state !== 'down' && this.state !== 'rise'; if (this.hp === undefined) this.hp = this.full = 40; this.hp -= n; this.wind = 0; const C = this.char; C.squash = 0.7; C.setFace(o.soft ? 'shock' : 'dizzy'); if (this.onHit) this.onHit(o);
      if (this.hp <= 0) { this.fall((o.x || 0) * (2 + (o.push || 2) * 0.7), (o.z || 0) * (2 + (o.push || 2) * 0.7), 11); this.up = Math.max(this.up || 0, 1.6 + (o.up || 0)); this.ko = true; this.wasFoe = this.foe; if (o.kill && this.G.loot.mortal(this)) this.die(); if (this.onOut) this.onOut(this); return true; } if (!wasUp) return false;
      if (o.up) { this.fall((o.x || 0) * (o.push || 4), (o.z || 0) * (o.push || 4), 2.4); this.up = o.up; return false; } if (this.state !== 'stagger') this.was = this.state; this.state = 'stagger'; this.t = 0.32 + (o.stun || 0); this.stun = o.stun || 0; this.vel.set((o.x || 0) * (o.push || 2), 0, (o.z || 0) * (o.push || 2)); this.blame = o.by || null; this.soft = o.soft; this.G.people.bark(this, o.id === 'snowball' ? 'snow' : o.id === 'chappal' ? 'chappal' : 'ouch', !!o.soft); return false;
    }
    /** what to do once the ringing stops */
    decide() {
      const G = this.G; if (this.foe) { this.state = 'fight'; return; } if (this.cop) { this.state = this.was && this.was !== 'stagger' ? this.was : 'idle'; return; } if (!this.blame) { this.state = this.was || 'walk'; return; } const brave = this.brave === undefined ? (this.brave = Math.random()) : this.brave; if (this.soft) { this.state = brave > 0.75 ? 'rant' : this.was === 'dance' ? 'walk' : this.was || 'walk'; if (this.state === 'rant') { this.t = 3; this.char.setFace('mean'); } return; } if (brave > 0.62 && G.fight.id === 'fists' && !G.player.car) { this.rage({ hp: Math.max(28, this.hp), power: 6, quit: 22 }); G.people.bark(this, 'punched', true); } else this.scare(G.player.pos, 7);
    }
    /** run from something */
    scare(from, sec = 6) { if (this.solidGuy || this.foe || this.cop || this.ko || this.state === 'down' || this.state === 'rise') return; this.state = 'flee'; this.t = sec; this.goalS = null; this.char.pose.arms = 'flail'; this.char.setFace('shock'); this.from = { x: from.x, z: from.z }; }
    /** the first clear way that is roughly where you want to go */
    steer(a) { const W = this.G.world, y = this.pos.y + 0.6; for (const d of this.lean2 > 0 ? [0, 0.6, 1.1, 1.7, -0.6, -1.1, -1.7] : [0, -0.6, -1.1, -1.7, 0.6, 1.1, 1.7]) { const q = a + d; let ok = true; for (const l of [0.7, 1.4]) if (this.near2(this.pos.x + Math.sin(q) * l, y, this.pos.z + Math.cos(q) * l)) { ok = false; break; } if (ok) { if (d) this.lean2 = Math.sign(d); return q; } } this.lean2 = -(this.lean2 || 1); return a; }
    near2(x, y, z) { const G = this.G; if (G.indoors && !G.indoors.def.cover && !this.sore) return false; for (const o of G.world.near(x, z)) if (!o.off && o.top > y && o.base < y + 0.8 && ST.World.inside(o, x, z, 0.3)) return true; for (const v of G.fleet.list) if (v !== this.ride && Math.abs(v.pos.y - this.pos.y) < 1.5 && v.gap(x, z) < 0.3) return true; return false; }
    /** close in, wind up, swing. Two at a time, so it stays fair. */
    brawl(dt) {
      const G = this.G, P = G.player, A = this.char.pose, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), D = this.club, reach = D ? (D.reach || 1.3) * 0.85 : 1.05, rest = this.long ? 'aim2' : this.gun ? 'aim1' : D ? 'ready' : 'guard'; this.hitT -= dt; this.quitAt -= dt; this.head = to; if (this.poseT > 0) { this.poseT -= dt; if (this.poseT > 0) return 0; } A.arms = d < 9 || this.gun ? rest : 'swing';
      if (this.leash && Math.hypot(this.pos.x - this.leash[0], this.pos.z - this.leash[1]) > this.leash[2]) { this.state = 'go'; this.goal = [this.leash[0], this.leash[1]]; this.pace = 3; this.near = 2; this.then = () => (this.state = 'fight'); return 0; } if (!this.solidGuy && (this.quitAt <= 0 || d > 45 || P.health <= 0) && !this.cop) { this.calmDown(); return 0; } if (P.health <= 0 || G.busy || G.locked) { A.arms = 'swing'; return 0; }
      if (this.gun) { const see = d < this.gun.range * 0.8 && G.fight.open(_v.set(this.pos.x, this.pos.y + 1.4, this.pos.z), _p2.set(P.pos.x, P.pos.y + (P.stance ? 0.7 : 1.3), P.pos.z)) && !G.fight.smoke(this.pos, P.pos); A.aimY = Math.max(-0.6, Math.min(0.6, Math.atan2(P.pos.y - this.pos.y, Math.max(2, d)))); if (see && this.hitT <= 0 && Math.abs(wrap(this.yaw - to)) < 0.3) { this.hitT = 0.7 + Math.random() * 0.9; this.shoot(d); } if (!see || d > 15) { this.head = this.steer(to); return see ? 2.2 : 4.4; } return d < 5 ? 0 : 0.0; }
      if (P.car) { if (d < P.car.hl + 1.3 && Math.abs(P.car.speed) < 2.5 && this.hitT <= 0) { this.hitT = 1.2; A.arms = 'jabR'; this.poseT = 0.25; P.car.hp = Math.max(1, P.car.hp - 5); G.sound.play('crash', { power: 0.15, v: 0.5 }); } this.head = this.steer(to); return d > P.car.hl + 1 ? 4.6 : 0; }
      if (this.wind > 0) { this.wind -= dt; A.arms = D ? 'wind' : 'cock'; if (this.wind <= 0) { A.arms = D ? 'hit' : Math.random() < 0.5 ? 'jabR' : 'jabL'; this.poseT = 0.28; G.sound.play('swing', { v: 0.5 }); this.hitT = (this.slow || 0.9) + Math.random() * 0.9; if (d < reach + 0.5 && P.down <= 0 && Math.abs(this.pos.y - P.pos.y) < 1.9) { G.sound.play(D ? 'whack' : 'punch', { v: 0.8 }); G.fight.hurt(this.power * (D ? 1.25 : 1), this); } } return d > reach ? 1.6 : 0; }
      if (d > reach + 0.15) { const L = G.people.list, crowd = d < 3.4 && L.filter((p) => p !== this && p.state === 'fight' && p.pos.distanceTo(P.pos) < d).length >= 2; if (crowd) { const s = this.lean2 > 0 ? 1 : -1; this.pos.x += Math.cos(to) * s * dt * 0.9; this.pos.z -= Math.sin(to) * s * dt * 0.9; return 0; } this.head = this.steer(to); return d > 3 ? this.pace2 || 4.9 : 2.4; }
      if (this.hitT <= 0 && P.down <= 0) this.wind = 0.42; return 0;
    }
    /** one shot at the player. Running helps. So does distance. */
    shoot(d) {
      const G = this.G, P = G.player, F = G.fight, w = this.gun, from = new V3(this.pos.x + Math.sin(this.yaw) * 0.6, this.pos.y + 1.36, this.pos.z + Math.cos(this.yaw) * 0.6), sp = Math.hypot(P.vel.x, P.vel.z), hit = Math.random() < clamp(0.72 - d * 0.02 - sp * 0.035 - (P.stance ? 0.12 : 0), 0.12, 0.8), to = new V3(P.pos.x + (hit ? 0 : (Math.random() - 0.5) * 2.4), P.pos.y + (hit ? 1.1 : 0.4 + Math.random() * 1.6), P.pos.z + (hit ? 0 : (Math.random() - 0.5) * 2.4)); F.bang(from, w); F.streak(from, to); G.sound.play('shot', { x: from.x, z: from.z, power: 0.7 }); if (!hit) return; if (P.car) { P.car.hp = Math.max(0, P.car.hp - 4 * (P.car.tough || 1)); if (Math.random() < 0.3) F.hurt(this.power * 0.4, this, true); if (!G.sound.limit('ping', 80)) G.sound.play('ping'); } else { const h = P.health; F.hurt(this.power, this, true); if (P.health < h) G.fx.blood(P.pos.x, P.pos.y + 1.1, P.pos.z, Math.sin(this.yaw), Math.cos(this.yaw)); }
    }
    step(dt) {
      if (this.dead && (this.deadT += dt) > 4) return; const P = this.char.pose, G = this.G; this.t -= dt; this.quiet -= dt; let v = 0;
      if (this.state === 'down') {
        this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; this.vel.multiplyScalar(Math.exp(-(this.pos.y > 0.1 ? 0.6 : 3.4) * dt)); G.world.resolve(this.pos, 0.35, this.pos.y); const g = G.world.ground(this.pos.x, this.pos.z, this.pos.y); this.up = (this.up || 0) - 16 * dt; this.pos.y = Math.max(g, this.pos.y + this.up * dt); if (this.pos.y <= g) this.up = 0;
        if (!this.dead && Math.random() < dt * 4 && !G.indoors) { const a = G.time * 5; G.fx.puff(this.pos.x + Math.cos(a) * 0.35, this.pos.y + 0.55, this.pos.z + Math.sin(a) * 0.35, 0, 0.4, 0, 0.05, 0.5, 0xffd24a, 0); } if (this.t <= 0 && !this.stayDown) { P.down = 0; this.state = 'rise'; this.t = 0.9; this.char.setFace(this.ko ? 'dizzy' : 'mean'); }
      } else if (this.state === 'rise') { if (this.t <= 0) { if (this.ko) { this.ko = false; this.foe = false; this.hp = 25; this.brave = 0; this.arm(null); this.state = this.cop ? 'idle' : 'idle'; if (!this.cop && !this.keepUp) { const p = this.solidGuy; this.solidGuy = false; this.scare(G.player.pos, 14); this.solidGuy = p; } } else this.state = this.foe ? 'fight' : this.after || 'idle'; if (this.onRise) this.onRise(); } }
      else if (this.state === 'go') { const dx = this.goal[0] - this.pos.x, dz = this.goal[1] - this.pos.z, d = Math.hypot(dx, dz); if (d < this.near) { this.state = 'idle'; const f = this.then; this.then = null; if (f) f(this); } else { this.head = Math.atan2(dx, dz); if (this.wise) this.head = this.steer(this.head); v = Math.min(this.pace, d * 3 + 0.4); } }
      else if (this.state === 'fight') v = this.brawl(dt); else if (this.state === 'stagger') { this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; this.vel.multiplyScalar(Math.exp(-7 * dt)); G.world.resolve(this.pos, 0.3, this.pos.y); P.arms = this.stun > 2 ? 'flail' : 'hands'; if (this.t <= 0) { P.arms = 'swing'; this.decide(); } } else if (this.state === 'cower') { this.head = Math.atan2(this.pos.x - G.player.pos.x, this.pos.z - G.player.pos.z); P.arms = 'hands'; P.crouch = 1; if (this.t <= 0) { P.crouch = 0; P.arms = 'swing'; this.state = this.after || 'walk'; } } else if (this.state === 'call') { P.arms = 'call'; this.face(G.player.pos.x, G.player.pos.z); if (this.t <= 0) { P.arms = 'swing'; this.state = 'walk'; this.goalS = null; if (this.onCall) this.onCall(); } } else if (this.state === 'dance') { P.arms = 'dance'; P.bounce = 1; if (this.t <= 0) { P.arms = 'swing'; P.bounce = 0; this.state = this.after || 'walk'; } } else if (this.state === 'cop') v = this.beat(dt); else if (this.state === 'walk') v = this.stroll(dt); else if (this.state === 'dodge') { v = 4.6; if (this.t <= 0) { this.state = 'walk'; this.char.setFace('mean'); this.char.pose.arms = 'swing'; } } else if (this.state === 'flee') { v = 4.6; P.arms = 'flail'; if (this.from) this.head = this.steer(Math.atan2(this.pos.x - this.from.x, this.pos.z - this.from.z)); if (this.t <= 0) { P.arms = 'swing'; this.state = 'walk'; this.goalS = null; } } else if (this.state === 'rant') { this.face(G.player.pos.x, G.player.pos.z); P.arms = 'fist'; if (this.t <= 0) { P.arms = 'swing'; this.state = 'walk'; } }
      this.speed = damp(this.speed, v, 9, dt); if (this.state !== 'down' && this.state !== 'rise') { this.yaw = dampAngle(this.yaw, this.head, 9, dt); if (this.speed > 0.05) { this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; if (!this.ghost) G.world.resolve(this.pos, 0.28, this.pos.y); this.pos.y = damp(this.pos.y, this.floor !== undefined ? this.floor : G.world.ground(this.pos.x, this.pos.z, this.pos.y), 14, dt); } }
      P.speed = this.speed; this.char.root.position.copy(this.pos); this.char.root.rotation.y = this.yaw; if (this.mount) { const m = this.mount, r = this.char.root.position; P.speed = 0; P.pedal = (P.pedal || 0) + dt * Math.min(7, this.speed) * 0.85; m.pos.copy(this.pos); m.yaw = this.yaw; m.vel.set(Math.sin(this.yaw) * this.speed, 0, Math.cos(this.yaw) * this.speed); r.y += 0.82; r.x -= Math.sin(this.yaw) * 0.26; r.z -= Math.cos(this.yaw) * 0.26; m.sync(); }
    }
    /** along the sidewalk, round corners, sometimes across */
    stroll(dt) {
      const m = this.G.map; if (!this.goalS) { const n = m.nearest(this.pos.x, this.pos.z, (e) => e.walk && !e.high); if (!n) return 0; this.e = n.e; this.dir = Math.random() < 0.5 ? 1 : -1; this.side = n.side; this.s = n.s; this.off = n.e.half + n.e.walk * (0.38 + Math.random() * 0.4); this.goalS = 1; }
      const e = this.e; m.at(e, this.s + this.dir * 2.5, this.side * this.off, _p); let gx = _p.x, gz = _p.z; const node = this.dir > 0 ? e.b : e.a, end = this.dir > 0 ? e.len - node.gap.get(e) - 1 : node.gap.get(e) + 1;
      if ((this.s - end) * this.dir > 0) { // reached the corner: pick the next sidewalk
        if (!this.turn) { const all = []; for (const o of node.edges) for (const sd of [-1, 1]) { if (!o.walk || (o === e && sd === this.side)) continue; const s = o.a === node ? node.gap.get(o) + 2.5 : o.len - node.gap.get(o) - 2.5; m.at(o, s, sd * (o.half + o.walk * 0.55), _p); all.push([Math.hypot(_p.x - this.pos.x, _p.z - this.pos.z), o, sd, s, _p.x, _p.z]); } if (!all.length) { this.dir *= -1; return 0.5; } all.sort((a, b) => a[0] - b[0]); this.turn = Math.random() < 0.72 ? all[0] : all[Math.min(all.length - 1, 1 + ((Math.random() * 2) | 0))]; }
        const q = this.turn; gx = q[4]; gz = q[5]; if (Math.hypot(gx - this.pos.x, gz - this.pos.z) < 1) { this.e = q[1]; this.side = q[2]; this.s = q[3]; this.dir = q[1].a === node ? 1 : -1; this.off = q[1].half + q[1].walk * (0.38 + Math.random() * 0.4); this.turn = null; }
      } else { const n = e, a = m.at(n, this.s, 0, {}); this.s += ((this.pos.x - a.x) * a.tx + (this.pos.z - a.z) * a.tz) * 0.5 + this.dir * 0.02; }
      this.head = Math.atan2(gx - this.pos.x, gz - this.pos.z); return this.pace || 1.35;
    }
    beat() { return 0; }
    say(text, mood, sec) { this.char.speak(sec || 1.6, mood || 'calm'); }
    dispose() { this.char.dispose(); this.gone = true; }
  }

  class People {
    constructor(G) { this.G = G; this.list = []; this.crowd = []; this.actors = {}; this.scan = 0; this.lastShout = {}; this.puffT = 0; }
    get want() { const G = this.G, h = G.world.hour, d = G.map.districtAt(G.focus.x, G.focus.z), k = !d || !d.build || d.id === 'caledon' || d.id === 'chad' ? 0 : d.id === 'downtown' ? 1 : d.id === 'haryana' ? 1.1 : d.id === 'niagara' && G.fun && G.fun.near ? 1.35 : d.id === 'brampton' || d.id === 'northyork' ? 0.6 : 0.5; return G.indoors ? 0 : Math.round(G.q.people * k * (h < 6 ? 0.25 : h < 8 || h > 22 ? 0.5 : 1) * (G.world.weather === 'storm' ? 0.6 : 1)); }
    /** a named person for a mission */
    actor(id, look, x, z, yaw, o = {}) { this.dismiss(id); if (x || z) for (let i = 0; i < 6 && Object.values(this.actors).some((q) => !q.gone && Math.hypot(q.pos.x - x, q.pos.z - z) < 0.3 && Math.abs(q.pos.y - (o.y === undefined ? q.pos.y : o.y)) < 0.5); i++) { x += 0.55; /* that spot is taken */ } const p = new Person(this.G, look, x, z, yaw, { solidGuy: true, actor: id, ...o }); this.actors[id] = p; this.list.push(p); if (ST.CAST[look] && ST.CAST[look].carry) { p.char.hold(ST.makeCoffee(), 'R'); p.char.hold(ST.makeDonuts(), 'L'); p.char.pose.arms = 'cup'; } return p; }
    dismiss(id) { const p = this.actors[id]; if (!p) return; delete this.actors[id]; this.remove(p); }
    remove(p) { for (const l of [this.list, this.crowd]) { const i = l.indexOf(p); if (i >= 0) l.splice(i, 1); } p.dispose(); }
    clear() { for (const p of this.crowd.slice()) this.remove(p); }
    spawn(near) {
      const G = this.G, m = G.map, P = G.focus; for (let i = 0; i < 12; i++) {
        const e = pick(m.edges); if (!e.walk || e.high) continue; const s = lerp(8, e.len - 8, Math.random()), side = Math.random() < 0.5 ? -1 : 1, off = e.half + e.walk * (0.38 + Math.random() * 0.4); m.at(e, s, side * off, _p); const d = Math.hypot(_p.x - P.x, _p.z - P.z); if (d < (near ? 8 : 24) || d > 78) continue; if (!near && d < 60 && G.sees(_p.x, _p.y + 1, _p.z)) continue;
        const n = (Math.random() * G.data.people.crowd.count) | 0, p = new Person(G, (G.away ? G.hary.walker() : G.crowd.walker(e, _p)) || 'walk' + n, _p.x, _p.z, 0, { state: 'walk' }); p.after = 'walk'; p.e = e; p.s = s; p.side = side; p.off = off; p.dir = Math.random() < 0.5 ? 1 : -1; p.goalS = 1; p.pace = 1.15 + Math.random() * 0.6; if (Math.random() < 0.16) p.char.pose.arms = 'phone'; else if (Math.random() < 0.12) p.char.pose.arms = 'cup'; this.crowd.push(p); this.list.push(p); return p;
      }
    }
    /** the driver you just inconvenienced */
    angry(x, z, v) { const p = new Person(this.G, v.look || 'walk0', x, z, 0, { voice: v.voice }); p.state = 'rant'; p.t = 5; p.after = 'walk'; p.char.setFace('mean'); this.crowd.push(p); this.list.push(p); this.bark(p, 'stolen'); return p; }
    fill() { for (let i = 0; i < 40 && this.crowd.length < this.want; i++) this.spawn(true); }

    /** someone nearby reacts out loud. Three voices at most, and nobody repeats themselves straight away. */
    bark(p, kind, force) {
      const G = this.G, L = (G.away && G.hary.R.street[kind]) || G.data.dialogue.street[kind]; if (!L || p.dead || (p.quiet > 0 && !force) || (G.dlg && G.dlg.lock)) return; const P = p.pos, d = Math.hypot(P.x - G.focus.x, P.z - G.focus.z); if (d > 42) return; let n = (Math.random() * L.length) | 0; if (n === this.lastShout[kind]) n = (n + 1) % L.length; this.lastShout[kind] = n; p.quiet = 5;
      const mood = { hello: 'happy', cold: 'cold', weather: 'tired', laugh: 'laugh', thanks: 'happy', snow: 'laugh', gun: 'shock', witness: 'worry', ouch: 'shock', chappal: 'shock', robbed: 'shock' }[kind] || 'mean', sec = G.voice.bark(p, kind, n, L[n], mood, d); if (sec && p.char) p.char.speak(sec, mood);
    }
    /** from inside a car */
    shout(v, kind) { if ((v.quiet || 0) > this.G.time) return; v.quiet = this.G.time + 6; this.bark({ pos: v.pos, voice: v.voice, quiet: 0, car: v }, kind); }

    update(dt) {
      const G = this.G, P = G.focus, pl = G.player; this.scan -= dt;
      if (this.scan <= 0) { this.scan = 0.4; for (const p of this.crowd.slice()) { const d = Math.hypot(p.pos.x - P.x, p.pos.z - P.z); if (d > 96 || (d > 40 && this.crowd.length > this.want && !G.sees(p.pos.x, 1, p.pos.z))) this.remove(p); } if (this.crowd.length < this.want) this.spawn(); }
      const cars = G.fleet.list, foot = !pl.car && !G.indoors; this.i = (this.i || 0) + 1;
      for (let i = 0; i < this.list.length; i++) {
        const p = this.list[i], d = Math.hypot(p.pos.x - G.cam.position.x, p.pos.z - G.cam.position.z), far = d > 34; p.char.root.visible = d < 110 && (d > (p.nigh || 1.5) || !!G.dlg); const skip = far && (i + this.i) % 2; p.acc = (p.acc || 0) + dt; if (skip) continue; const h = Math.min(0.1, p.acc); p.acc = 0; p.step(h); p.char.detail(d < 40, d < (p.char.fine ? 3 : 2.4)); if (d < 90 && !(p.deadT > 4)) p.char.update(h);
        if (p.state === 'down' || p.state === 'rise') continue; if (d < 30) this.space(p, h, foot); if (p.foe && foot) { const dx = p.pos.x - pl.pos.x, dz = p.pos.z - pl.pos.z, q = Math.hypot(dx, dz); if (q < 0.7) { p.pos.x += (dx / (q || 1)) * (0.7 - q); p.pos.z += (dz / (q || 1)) * (0.7 - q); } for (const o of this.list) if (o !== p && o.foe && o.state === 'fight') { const ex = p.pos.x - o.pos.x, ez = p.pos.z - o.pos.z, w = Math.hypot(ex, ez); if (w < 0.9 && w > 0.01) { p.pos.x += (ex / w) * (0.9 - w) * 0.5; p.pos.z += (ez / w) * (0.9 - w) * 0.5; } } } if (p.solidGuy && !p.foe) continue;
        // the player walks into them
        if (foot && !p.foe) { const dx = p.pos.x - pl.pos.x, dz = p.pos.z - pl.pos.z, q = Math.hypot(dx, dz); if (q < 0.62 && Math.abs(p.pos.y - pl.pos.y) < 1.4) { const v = Math.hypot(pl.vel.x, pl.vel.z), k = (0.62 - q) / (q || 1); p.pos.x += dx * k; p.pos.z += dz * k; if (v > 6) { p.fall(pl.vel.x * 0.5, pl.vel.z * 0.5, 2.2); G.sound.play('thud'); this.bark(p, 'bump', true); } else if (v > 1.5) this.bark(p, 'bump'); } else if (q < 2.4 && Math.random() < 0.0012) this.bark(p, Math.random() < 0.5 ? 'hello' : G.world.season === 'winter' ? 'cold' : G.world.season); }
        // cars
        for (const v of cars) { const s2 = v.vel.x * v.vel.x + v.vel.z * v.vel.z; if (s2 < 2 || Math.abs(v.pos.y - p.pos.y) > 2) continue; const dx = p.pos.x - v.pos.x, dz = p.pos.z - v.pos.z; if (dx * dx + dz * dz > 420) continue; const g = v.gap(p.pos.x, p.pos.z), sp = Math.sqrt(s2);
          if (g < 0.22) { if (sp > 2.6 && v === pl.car) { p.fall(v.vel.x * 0.75, v.vel.z * 0.75, 3.4); p.up = Math.min(6, sp * 0.35); G.onHitPerson(p, v, sp); } else { const n = v.at(Math.sign((dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw)) || 1) * (v.hw + 0.5), 0); p.pos.x = lerp(p.pos.x, n.x, 0.2); p.pos.z = lerp(p.pos.z, n.z, 0.2); } break; }
          if (v === pl.car && !p.foe && !p.cop && ['walk', 'idle', 'rant', 'call'].includes(p.state) && sp > 4) { const f = (dx * v.vel.x + dz * v.vel.z) / sp, l = (dx * v.vel.z - dz * v.vel.x) / sp; if (f > 0 && f < 3 + sp * 0.75 && Math.abs(l) < v.hw + 0.9) { p.state = 'dodge'; p.t = 0.75; p.head = Math.atan2(v.vel.z * Math.sign(l || 1), -v.vel.x * Math.sign(l || 1)); p.char.pose.arms = 'flail'; p.char.setFace('shock'); this.bark(p, 'near'); G.stats.nearMisses = (G.stats.nearMisses || 0) + 1; break; } } }
      }
      // breath in the cold
      this.puffT -= dt; if (this.puffT <= 0 && G.world.temperature < 4 && !G.indoors) { this.puffT = 0.5; for (const c of [foot && pl.char, ...this.list.filter((p) => p.char.root.visible).map((p) => p.char)]) if (c && Math.random() < 0.34) { c.headPos(_v); if (_v.distanceTo(G.cam.position) > 16) continue; const y = c.root.rotation.y; G.fx.puff(_v.x + Math.sin(y) * 0.22, _v.y - 0.2, _v.z + Math.cos(y) * 0.22, Math.sin(y) * 0.4, -0.05, Math.cos(y) * 0.4, 0.04, 0.8, 0xffffff, 0.5); } }
    }
    /** nobody stands inside anybody else. People who can move make room; the ones a mission put somewhere stay, and the player goes round them */
    space(p, h, foot) {
      const G = this.G, P = G.player, fixed = (o) => o.solidGuy && !o.foe, off = (o) => o.gone || o.mount || o.ghost || o.dead || o.state === 'down' || o.state === 'rise' || o.char.sit > 0.4 || o.char.pose.sit; if (off(p)) return; const talk = !!(G.dlg && G.dlg.lock);
      if (fixed(p)) { if (foot && !talk && !G.locked && !P.busy && P.vel.x * P.vel.x + P.vel.z * P.vel.z > 0.3 && Math.abs(P.pos.y - p.pos.y) < 0.9) { const dx = P.pos.x - p.pos.x, dz = P.pos.z - p.pos.z, w = Math.hypot(dx, dz); if (w < 0.5 && w > 0.01) { const m = Math.min(0.5 - w, 1.3 * h); this.ease(P.pos, (dx / w) * m, (dz / w) * m); } } return; }
      let x = 0, z = 0; const from = (o, y, r, k) => { const dx = p.pos.x - o.x, dz = p.pos.z - o.z; if (dx > r || dx < -r || dz > r || dz < -r || Math.abs(y - p.pos.y) > 0.9) return; const w = Math.hypot(dx, dz); if (w >= r) return; const a = w < 0.02 ? this.list.indexOf(p) * 2.4 : 0; x += (w < 0.02 ? Math.sin(a) : dx / w) * (r - w) * k; z += (w < 0.02 ? Math.cos(a) : dz / w) * (r - w) * k; };
      for (const o of this.list) { if (o === p || off(o)) continue; const s = fixed(o); from(o.pos, o.pos.y, talk && s && !p.foe ? 1.1 : 0.5, s ? 1 : 0.6); } if (!G.indoors) G.throng.each((q) => from(q, q.y, 0.47, 1)); if (talk && !p.foe && foot) from(P.pos, P.pos.y, 1.1, 1);
      const l = Math.hypot(x, z); if (l < 1e-4) return; const m = Math.min(l, 2.4 * h) / l; this.ease(p.pos, x * m, z * m);
    }
    ease(at, x, z) { const W = this.G.world; if (!W.blocked(at.x + x, at.y + 0.6, at.z + z, 0.2)) { at.x += x; at.z += z; } }
    /** a horn or a crash: people look, and some of them say so */
    startle(x, z, kind) { for (const p of this.crowd) { const d = Math.hypot(p.pos.x - x, p.pos.z - z); if (d < 13 && p.state === 'walk' && Math.random() < 0.5) { this.bark(p, kind); break; } } }
  }
  ST.Person = Person; ST.People = People;
})();

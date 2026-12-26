/* Everyone on foot. Passers-by with somewhere to be, people who stand around for missions, and what they shout. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, dampAngle, wrap, pick } = ST, V3 = T.Vector3, PI = Math.PI, _p = {}, _v = new V3();

  class Person {
    constructor(G, look, x, z, yaw = 0, o = {}) { this.G = G; this.char = new ST.Character(ST.CAST[look]); this.look = look; this.pos = new V3(x, o.y !== undefined ? o.y : G.world.ground(x, z, 0), z); this.yaw = this.head = yaw; this.voice = o.voice || (ST.voices[look] ? look : ST.CAST[look].face && ST.CAST[look].face.lash ? 'woman' : 'man'); this.vel = new V3(); this.state = 'idle'; this.t = 0; this.speed = 0; this.quiet = 0; Object.assign(this, o); this.char.root.position.copy(this.pos); this.char.root.rotation.y = yaw; if (o.arms) this.char.pose.arms = o.arms; G.scene.add(this.char.root); }
    /** walk to a point, then call back */
    go(x, z, o = {}) { this.state = 'go'; this.goal = [x, z]; this.pace = o.speed || 1.5; this.then = o.then; this.near = o.near || 0.4; this.stuck = 0; return this; }
    face(x, z) { this.head = Math.atan2(x - this.pos.x, z - this.pos.z); }
    /** fall over and see stars */
    fall(vx, vz, sec = 3) { if (this.solidGuy) { this.char.setFace('shock'); return; } this.state = 'down'; this.t = sec; this.vel.set(vx, 0, vz); this.up = Math.min(5, Math.hypot(vx, vz) * 0.5); this.char.pose.down = 1; this.char.talking = 0; this.char.setFace('dizzy'); }
    step(dt) {
      const P = this.char.pose, G = this.G; this.t -= dt; this.quiet -= dt; let v = 0;
      if (this.state === 'down') {
        this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; this.vel.multiplyScalar(Math.exp(-(this.pos.y > 0.1 ? 0.6 : 3.4) * dt)); G.world.resolve(this.pos, 0.35, this.pos.y); const g = G.world.ground(this.pos.x, this.pos.z, this.pos.y); this.up = (this.up || 0) - 16 * dt; this.pos.y = Math.max(g, this.pos.y + this.up * dt); if (this.pos.y <= g) this.up = 0;
        if (this.t <= 0) { P.down = 0; this.state = 'rise'; this.t = 0.9; this.char.setFace('mean'); }
      } else if (this.state === 'rise') { if (this.t <= 0) { this.state = this.after || 'idle'; if (this.onRise) this.onRise(); } }
      else if (this.state === 'go') { const dx = this.goal[0] - this.pos.x, dz = this.goal[1] - this.pos.z, d = Math.hypot(dx, dz); if (d < this.near) { this.state = 'idle'; const f = this.then; this.then = null; if (f) f(this); } else { this.head = Math.atan2(dx, dz); v = Math.min(this.pace, d * 3 + 0.4); } }
      else if (this.state === 'walk') v = this.stroll(dt); else if (this.state === 'dodge') { v = 4.6; if (this.t <= 0) { this.state = 'walk'; this.char.setFace('mean'); this.char.pose.arms = 'swing'; } } else if (this.state === 'flee') { v = 4.4; if (this.t <= 0) { this.state = 'walk'; this.goalS = null; } } else if (this.state === 'rant') { this.face(G.player.pos.x, G.player.pos.z); P.arms = 'fist'; if (this.t <= 0) { P.arms = 'swing'; this.state = 'walk'; } }
      this.speed = damp(this.speed, v, 9, dt); if (this.state !== 'down' && this.state !== 'rise') { this.yaw = dampAngle(this.yaw, this.head, 9, dt); if (this.speed > 0.05) { this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; if (!this.ghost) G.world.resolve(this.pos, 0.28, this.pos.y); this.pos.y = damp(this.pos.y, this.floor !== undefined ? this.floor : G.world.ground(this.pos.x, this.pos.z, this.pos.y), 14, dt); } }
      P.speed = this.speed; this.char.root.position.copy(this.pos); this.char.root.rotation.y = this.yaw;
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
    say(text, mood, sec) { this.char.speak(sec || 1.6, mood || 'calm'); }
    dispose() { this.char.dispose(); this.gone = true; }
  }

  class People {
    constructor(G) { this.G = G; this.list = []; this.crowd = []; this.actors = {}; this.scan = 0; this.lastShout = {}; this.puffT = 0; }
    get want() { const G = this.G, h = G.world.hour, d = G.map.districtAt(G.focus.x, G.focus.z), k = !d || !d.build ? 0 : d.id === 'downtown' ? 1 : d.id === 'brampton' ? 0.6 : 0.5; return G.indoors ? 0 : Math.round(G.q.people * k * (h < 6 ? 0.25 : h < 8 || h > 22 ? 0.5 : 1) * (G.world.weather === 'storm' ? 0.6 : 1)); }
    /** a named person for a mission */
    actor(id, look, x, z, yaw, o = {}) { this.dismiss(id); const p = new Person(this.G, look, x, z, yaw, { solidGuy: true, actor: id, ...o }); this.actors[id] = p; this.list.push(p); return p; }
    dismiss(id) { const p = this.actors[id]; if (!p) return; delete this.actors[id]; this.remove(p); }
    remove(p) { for (const l of [this.list, this.crowd]) { const i = l.indexOf(p); if (i >= 0) l.splice(i, 1); } p.dispose(); }
    clear() { for (const p of this.crowd.slice()) this.remove(p); }
    spawn(near) {
      const G = this.G, m = G.map, P = G.focus; for (let i = 0; i < 12; i++) {
        const e = pick(m.edges); if (!e.walk || e.high) continue; const s = lerp(8, e.len - 8, Math.random()), side = Math.random() < 0.5 ? -1 : 1, off = e.half + e.walk * (0.38 + Math.random() * 0.4); m.at(e, s, side * off, _p); const d = Math.hypot(_p.x - P.x, _p.z - P.z); if (d < (near ? 8 : 24) || d > 78) continue; if (!near && d < 60 && G.sees(_p.x, _p.y + 1, _p.z)) continue;
        const n = (Math.random() * G.data.people.crowd.count) | 0, p = new Person(G, 'walk' + n, _p.x, _p.z, 0, { state: 'walk' }); p.after = 'walk'; p.e = e; p.s = s; p.side = side; p.off = off; p.dir = Math.random() < 0.5 ? 1 : -1; p.goalS = 1; p.pace = 1.15 + Math.random() * 0.6; if (Math.random() < 0.16) p.char.pose.arms = 'phone'; else if (Math.random() < 0.12) p.char.pose.arms = 'cup'; this.crowd.push(p); this.list.push(p); return p;
      }
    }
    /** the driver you just inconvenienced */
    angry(x, z, v) { const p = new Person(this.G, v.look || 'walk0', x, z, 0, { voice: v.voice }); p.state = 'rant'; p.t = 5; p.after = 'walk'; p.char.setFace('mean'); this.crowd.push(p); this.list.push(p); this.bark(p, 'stolen'); return p; }
    fill() { for (let i = 0; i < 40 && this.crowd.length < this.want; i++) this.spawn(true); }

    /** someone nearby reacts out loud. Three voices at most, and nobody repeats themselves straight away. */
    bark(p, kind, force) {
      const G = this.G, L = G.data.dialogue.street[kind]; if (!L || (p.quiet > 0 && !force)) return; const P = p.pos, d = Math.hypot(P.x - G.focus.x, P.z - G.focus.z); if (d > 42) return; let n = (Math.random() * L.length) | 0; if (n === this.lastShout[kind]) n = (n + 1) % L.length; this.lastShout[kind] = n; p.quiet = 5;
      const mood = { hello: 'happy', cold: 'cold', weather: 'tired', laugh: 'laugh', thanks: 'happy' }[kind] || 'mean', sec = G.voice.bark(p, kind, n, L[n], mood, d); if (sec && p.char) p.char.speak(sec, mood);
    }
    /** from inside a car */
    shout(v, kind) { if ((v.quiet || 0) > this.G.time) return; v.quiet = this.G.time + 6; this.bark({ pos: v.pos, voice: v.voice, quiet: 0, car: v }, kind); }

    update(dt) {
      const G = this.G, P = G.focus, pl = G.player; this.scan -= dt;
      if (this.scan <= 0) { this.scan = 0.4; for (const p of this.crowd.slice()) { const d = Math.hypot(p.pos.x - P.x, p.pos.z - P.z); if (d > 96 || (d > 40 && this.crowd.length > this.want && !G.sees(p.pos.x, 1, p.pos.z))) this.remove(p); } if (this.crowd.length < this.want) this.spawn(); }
      const cars = G.fleet.list, foot = !pl.car && !G.indoors; this.i = (this.i || 0) + 1;
      for (let i = 0; i < this.list.length; i++) {
        const p = this.list[i], d = Math.hypot(p.pos.x - G.cam.position.x, p.pos.z - G.cam.position.z), far = d > 34; p.char.root.visible = d < 110 && (d > 1.5 || !!G.dlg); const skip = far && (i + this.i) % 2; p.acc = (p.acc || 0) + dt; if (skip) continue; const h = Math.min(0.1, p.acc); p.acc = 0; p.step(h); p.char.detail(d < 40); if (d < 90) p.char.update(h);
        if (p.solidGuy || p.state === 'down' || p.state === 'rise') continue;
        // the player walks into them
        if (foot) { const dx = p.pos.x - pl.pos.x, dz = p.pos.z - pl.pos.z, q = Math.hypot(dx, dz); if (q < 0.62 && Math.abs(p.pos.y - pl.pos.y) < 1.4) { const v = Math.hypot(pl.vel.x, pl.vel.z), k = (0.62 - q) / (q || 1); p.pos.x += dx * k; p.pos.z += dz * k; if (v > 6) { p.fall(pl.vel.x * 0.5, pl.vel.z * 0.5, 2.2); G.sound.play('thud'); this.bark(p, 'bump', true); } else if (v > 1.5) this.bark(p, 'bump'); } else if (q < 2.4 && Math.random() < 0.0012) this.bark(p, Math.random() < 0.5 ? 'hello' : 'cold'); }
        // cars
        for (const v of cars) { const s2 = v.vel.x * v.vel.x + v.vel.z * v.vel.z; if (s2 < 2 || Math.abs(v.pos.y - p.pos.y) > 2) continue; const dx = p.pos.x - v.pos.x, dz = p.pos.z - v.pos.z; if (dx * dx + dz * dz > 420) continue; const g = v.gap(p.pos.x, p.pos.z), sp = Math.sqrt(s2);
          if (g < 0.22) { if (sp > 2.6 && v === pl.car) { p.fall(v.vel.x * 0.75, v.vel.z * 0.75, 3.4); p.up = Math.min(6, sp * 0.35); G.onHitPerson(p, v, sp); } else { const n = v.at(Math.sign((dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw)) || 1) * (v.hw + 0.5), 0); p.pos.x = lerp(p.pos.x, n.x, 0.2); p.pos.z = lerp(p.pos.z, n.z, 0.2); } break; }
          if (v === pl.car && p.state !== 'dodge' && sp > 4) { const f = (dx * v.vel.x + dz * v.vel.z) / sp, l = (dx * v.vel.z - dz * v.vel.x) / sp; if (f > 0 && f < 3 + sp * 0.75 && Math.abs(l) < v.hw + 0.9) { p.state = 'dodge'; p.t = 0.75; p.head = Math.atan2(v.vel.z * Math.sign(l || 1), -v.vel.x * Math.sign(l || 1)); p.char.pose.arms = 'flail'; p.char.setFace('shock'); this.bark(p, 'near'); G.stats.nearMisses = (G.stats.nearMisses || 0) + 1; break; } } }
      }
      // breath in the cold
      this.puffT -= dt; if (this.puffT <= 0 && G.world.S.snow && !G.indoors) { this.puffT = 0.5; for (const c of [foot && pl.char, ...this.list.filter((p) => p.char.root.visible).map((p) => p.char)]) if (c && Math.random() < 0.34) { c.headPos(_v); if (_v.distanceTo(G.cam.position) > 16) continue; const y = c.root.rotation.y; G.fx.puff(_v.x + Math.sin(y) * 0.22, _v.y - 0.2, _v.z + Math.cos(y) * 0.22, Math.sin(y) * 0.4, -0.05, Math.cos(y) * 0.4, 0.04, 0.8, 0xffffff, 0.5); } }
    }
    /** a horn or a crash: people look, and some of them say so */
    startle(x, z, kind) { for (const p of this.crowd) { const d = Math.hypot(p.pos.x - x, p.pos.z - z); if (d < 13 && p.state === 'walk' && Math.random() < 0.5) { this.bark(p, kind); break; } } }
  }
  ST.Person = Person; ST.People = People;
})();

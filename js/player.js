/* Pankaj: walking, running, climbing, crawling, getting in and out of things. Plus the camera that follows him. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, dampAngle, smooth, wrap } = ST, V3 = T.Vector3, PI = Math.PI;
  const _a = new V3(), _b = new V3(), _c = new V3(), STAND = 1.72, DUCK = 1.12, CRAWL = 0.6;

  class Player {
    constructor(G) {
      this.G = G; this.char = new ST.Character(ST.CAST.pankaj); this.root = this.char.root; this.pos = new V3(); this.vel = new V3(); this.yaw = this.head = 0; this.vy = 0; this.air = false; this.airT = 0; this.want = 0; this.stance = 0; this.stepT = 0; this.health = 100; this.car = null; this.busy = null; this.down = 0; this.faceT = 0; this.wet = 0; this.root.userData.keep = true; G.scene.add(this.root);
    }
    get tall() { return [STAND, DUCK, CRAWL][this.stance]; }
    warp(x, z, yaw = 0, y) { if (this.car) this.leave(true); this.pos.set(x, y === undefined ? this.G.world.ground(x, z, 0) : y, z); this.vel.set(0, 0, 0); this.vy = 0; this.air = false; this.busy = null; this.down = 0; this.char.pose.down = 0; this.head = this.yaw = yaw; this.root.rotation.set(0, yaw, 0); this.root.position.copy(this.pos); this.stance = 0; }
    look(face, sec = 2) { this.char.setFace(face); this.faceT = sec; }
    /** lose some health. Armour goes first. In a scene, never all of it. */
    hurt(n) { const G = this.G, S = G.save; n *= G.hard.hurt * (this.tough > 0 ? 0.55 : 1) * G.body.skin; if (S.armour > 0 && !G.spar) { const a = Math.min(S.armour, n * 0.75); S.armour -= a; n -= a; } this.health = Math.max(G.locked || G.busy || G.scene_ || G.spar || !G.police ? 8 : 0, this.health - n); this.calm = 6; G.ui.hurt(); if (this.health <= 0) G.police.wasted(); }

    /** carry something in one hand. arms: 'bagR' for heavy things. */
    hold(mesh, arms = null) { this.char.hold(mesh, 'R'); this.load = !!mesh; this.carry = mesh ? arms : null; if (mesh && this.char.held.B && this.char.held.B.userData.gun) this.char.hold(null, 'B'); if (this.G.fight) this.G.fight.shown = undefined; }

    // ---------------------------------------------------------------- on foot
    update(dt, I) {
      const G = this.G, P = this.char.pose; this.faceT -= dt; this.calm = Math.max(0, (this.calm || 0) - dt); this.tough = Math.max(0, (this.tough || 0) - dt); this.fuel = Math.max(0, (this.fuel || 0) - dt); { const top = G.data.settings.heal[G.save.difficulty] || 60; if (this.calm <= 0 && this.health < top) this.health = Math.min(top, this.health + dt * 4); } if (this.ridden) { this.ridden(dt); this.char.update(dt); return; }
      if (this.faceT <= 0 && !(this.char.talking > 0)) this.char.setFace(this.health < 30 ? 'worry' : G.cold() ? 'cold' : 'calm');
      if (this.car) this.ride(dt, I); else if (this.busy) this.act(dt); else if (this.swim && G.boats.wet) G.boats.paddle(dt, I); else if (this.down > 0) this.tumble(dt); else this.walk(dt, I);
      P.shiver = !this.car && !this.busy && this.down <= 0 && G.cold() && Math.hypot(this.vel.x, this.vel.z) < 0.4 && Math.sin(G.time * 0.9) > 0.1 ? 1 : 0; this.char.update(dt);
    }
    walk(dt, I) {
      const G = this.G, W = G.world, P = this.char.pose, S = G.sound, cy = G.rig.yaw, l = Math.hypot(I.x, I.y), k = l > 1 ? 1 / l : 1, frozen = G.locked; let wx = (Math.sin(cy) * I.y - Math.cos(cy) * I.x) * k, wz = (Math.cos(cy) * I.y + Math.sin(cy) * I.x) * k; if (frozen) wx = wz = 0; const D = frozen && this.drift;
      if (I.duck && !frozen) this.duck(); I.duck = false;
      const F = this.strafe !== null && this.strafe !== undefined && !frozen, fed = this.full2 > 80 ? 0.86 : 1, top = this.stance === 2 ? 1.15 : this.stance === 1 ? 2.1 : F ? 3.1 : (I.run ? (this.fuel > 0 ? 7.9 : 7) : 4.2) * fed * G.body.feet * G.high.feet * (this.slow || 1), slip = W.S.snow && !W.map.onRoad(this.pos.x, this.pos.z) && !G.indoors ? 0.9 : 1, acc = this.air ? 2.5 : 11; this.vel.x = damp(this.vel.x, wx * top * slip, acc, dt); this.vel.z = damp(this.vel.z, wz * top * slip, acc, dt); if (D) { this.vel.x = D.x; this.vel.z = D.z; }
      const v = Math.hypot(this.vel.x, this.vel.z); if (this.push) { const q = this.push; q.t -= dt; this.pos.x += q.x * dt; this.pos.z += q.z * dt; if (q.t <= 0) this.push = null; } if (F) this.head = this.strafe; else if (l > 0.1 && !frozen) this.head = Math.atan2(wx, wz); else if (D) this.head = Math.atan2(D.x, D.z); else if (this.lookAt) this.head = Math.atan2(this.lookAt.x - this.pos.x, this.lookAt.z - this.pos.z); this.yaw = dampAngle(this.yaw, this.head, this.stance === 2 ? 5 : F ? 24 : 12, dt);
      if (I.jump && !frozen) { this.want = 0.14; I.jump = false; } this.want -= dt; this.airT = this.air ? this.airT + dt : 0;
      if (this.want > 0 && (!this.air || this.airT < 0.12)) { this.want = 0; if (this.stance && !this.rise()) { /* said so */ } else if (!this.over()) { this.vy = 6.1; this.air = true; this.airT = 1; this.char.squash = -1; S.play('jump'); } }
      this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; const x = this.pos.x, z = this.pos.z; W.resolve(this.pos, 0.3, this.pos.y, this.tall); // slide along whatever it is
      if (x !== this.pos.x || z !== this.pos.z) { const dx = this.pos.x - x, dz = this.pos.z - z, L = Math.hypot(dx, dz) || 1, n = (this.vel.x * dx + this.vel.z * dz) / L; if (n < 0) { this.vel.x -= (n * dx) / L; this.vel.z -= (n * dz) / L; } }
      this.cars(dt); G.fence(this.pos); const g = W.ground(this.pos.x, this.pos.z, this.pos.y);
      if (this.air || this.pos.y > g + 0.5) { if (!this.air) { this.air = true; this.airT = 0; } this.vy -= 17 * dt; this.pos.y += this.vy * dt; if (this.pos.y <= g && this.vy <= 0) { this.pos.y = g; this.air = false; if (this.vy < -13) { this.hurt(-this.vy * 1.6); this.fall(this.vel.x, this.vel.z, 1.3); G.sound.play('thud'); } else if (this.vy < -4) { this.char.squash = 1; S.play('land'); G.fx.burst(this.pos.x, g + 0.05, this.pos.z, 7, { size: 0.09, speed: 1.6, up: 0.6 }); } this.vy = 0; } } else this.pos.y = damp(this.pos.y, g, 20, dt);
      if (this.pos.y < -1.2 && !this.swim) { this.swim = true; G.splash(); }
      P.air = this.air ? 1 : 0; P.sit = 0; P.legYaw = 0; P.climb = 0; P.crouch = this.stance === 1 ? 1 : 0; P.crawl = this.stance === 2 ? 1 : 0; P.speed = v; P.lean = 0; P.tilt = 0; P.arms = this.arms || this.carry || this.fight || 'swing'; if (F && l > 0.1) { const m = Math.cos(ST.wrap(Math.atan2(wx, wz) - this.yaw)); P.back = m < -0.3 ? -1 : 1; const a = ST.wrap(Math.atan2(wx, wz) - this.yaw); P.legYaw = clamp(P.back < 0 ? ST.wrap(a + PI) : a, -1.2, 1.2); } else P.back = 1; this.root.position.copy(this.pos); this.root.rotation.set(0, this.yaw, 0);
      if (!this.air && v > 0.8) { this.stepT += v * dt; if (this.stepT > (v > 5 ? 2.1 : this.stance === 2 ? 0.8 : 1.35)) { this.stepT = 0; S.play('step', { snow: !G.indoors && W.S.snow > 0.5 && !W.map.onRoad(this.pos.x, this.pos.z), v: this.stance ? 0.4 : 1 }); if (v > 5.5 && !G.indoors) G.fx.burst(this.pos.x, this.pos.y + 0.05, this.pos.z, 2, { size: 0.07, speed: 0.8, up: 0.8 }); } }
    }
    /** crouch, then crawl, then stand if there is room */
    duck() { if (this.air) return; if (this.stance === 2) this.rise(); else { this.stance++; this.G.sound.play('ui'); } }
    rise() { const c = this.G.world.ceiling(this.pos.x, this.pos.z, this.pos.y); if (c - this.pos.y > STAND) { this.stance = 0; return true; } if (this.stance === 2 && c - this.pos.y > DUCK) { this.stance = 1; this.G.ui.toast('Too low to stand. Crouching.'); return true; } this.G.ui.toast('No room to stand here.'); return false; }
    /** something in front? Vault it if it is low, climb it if it is not too tall. */
    over() {
      const W = this.G.world, s = Math.sin(this.head), c = Math.cos(this.head), y = this.pos.y; let o = null; for (const d of [0.45, 0.75, 1.05]) { const x = this.pos.x + s * d, z = this.pos.z + c * d; for (const q of W.near(x, z)) if (!q.off && q.top < 50 && q.base < y + 1 && q.top - y > 0.42 && q.top - y < 3 && ST.World.inside(q, x, z, 0.1)) if (!o || q.top > o.top) o = q; if (o) break; }
      const car = !o && this.G.fleet.list.find((v) => !v.bike && Math.abs(v.pos.y - y) < 1 && v.gap(this.pos.x + s * 0.8, this.pos.z + c * 0.8) < 0.15); let top, to = null;
      if (car) { top = car.pos.y + Math.min(1.1, car.spec.size[2] * 0.6); if (car.spec.size[2] > 2) return false; for (let d = 1.4; d < 4.4; d += 0.4) if (car.gap(this.pos.x + s * d, this.pos.z + c * d) > 0.5) { to = d; break; } if (!to) return false; } else if (!o) return false; else top = o.top;
      const h = top - y; if (h > 3) return false; if (!to) for (let d = 0.9; d < 2.6; d += 0.2) { const x = this.pos.x + s * d, z = this.pos.z + c * d; _a.set(x, y, z); if (!ST.World.inside(o, x, z, 0.32) && !W.resolve(_a, 0.28, Math.max(W.ground(x, z, y), 0), STAND)) { to = d; break; } }
      if (h < 1.3 && to) { const x = this.pos.x + s * to, z = this.pos.z + c * to; this.busy = { kind: 'vault', t: 0, T: 0.34 + to * 0.12, a: this.pos.clone(), b: new V3(x, W.ground(x, z, y), z), h: top }; }
      else if (o) { const x = this.pos.x + s * 0.95, z = this.pos.z + c * 0.95; if (W.ceiling(x, z, top) - top < STAND) return false; this.busy = { kind: h < 1.3 ? 'vault' : 'climb', t: 0, T: h < 1.3 ? 0.45 : 0.55 + h * 0.2, a: this.pos.clone(), b: new V3(x, top, z), h: top }; } else return false;
      this.yaw = this.head; this.G.sound.play('jump'); return true;
    }
    act(dt) {
      const B = this.busy, P = this.char.pose; B.t += dt / B.T; const k = Math.min(1, B.t), p = this.pos; P.speed = 0; P.crouch = P.crawl = 0; P.lean = 0;
      if (B.kind === 'vault') { p.lerpVectors(B.a, B.b, k); p.y = lerp(B.a.y, B.b.y, k) + Math.sin(k * PI) * Math.max(0.25, B.h - Math.max(B.a.y, B.b.y) + 0.12 - 0.3); P.air = 1; P.arms = 'slam'; }
      else if (B.kind === 'climb') { const u = smooth(0, 0.72, k), f = smooth(0.62, 1, k); p.set(lerp(B.a.x, B.b.x, f), lerp(B.a.y, B.b.y, u), lerp(B.a.z, B.b.z, f)); P.air = 0; P.climb = k < 0.8 ? 1 : 0; P.arms = 'climb'; }
      else if (B.kind === 'enter') { p.lerpVectors(B.a, B.b, k); P.speed = k < 0.8 ? 3 : 0; P.arms = 'swing'; P.air = 0; }
      this.root.position.copy(p); this.root.rotation.set(0, (this.yaw = dampAngle(this.yaw, B.yaw === undefined ? this.head : B.yaw, 12, dt)), 0); if (B.t >= 1) { this.busy = null; this.vel.set(0, 0, 0); P.climb = 0; P.arms = 'swing'; if (B.done) B.done(); }
    }
    fall(vx, vz, sec) { this.down = sec; this.vel.set(vx, 0, vz); this.stance = 0; this.vy = Math.min(5, Math.hypot(vx, vz) * 0.4); this.char.pose.down = 1; this.look('dizzy', sec); }
    tumble(dt) { const W = this.G.world; this.down -= dt; this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; this.vel.multiplyScalar(Math.exp(-2.6 * dt)); W.resolve(this.pos, 0.32, this.pos.y, 0.6); this.vy -= 17 * dt; const g = W.ground(this.pos.x, this.pos.z, this.pos.y); this.pos.y = Math.max(g, this.pos.y + this.vy * dt); if (this.pos.y <= g) this.vy = 0; this.char.pose.speed = 0; this.root.position.copy(this.pos); if (this.down < 0.5) this.char.pose.down = 0; if (this.down <= 0) this.vel.set(0, 0, 0); if (Math.random() < dt * 5) { const a = this.G.time * 5; this.G.fx.puff(this.pos.x + Math.cos(a) * 0.4, this.pos.y + 0.6, this.pos.z + Math.sin(a) * 0.4, 0, 0.5, 0, 0.06, 0.5, 0xffd24a, 0); } if (this.pos.y < -1.2 && !this.swim) { this.swim = true; this.G.splash(); } }
    /** cars are solid, and faster than you */
    cars() {
      for (const v of this.G.fleet.list) { if (Math.abs(v.pos.y - this.pos.y) > 1.6 || v.hold2) continue; const dx = this.pos.x - v.pos.x, dz = this.pos.z - v.pos.z; if (dx * dx + dz * dz > 100) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), u = dx * c - dz * s, w = dx * s + dz * c, pu = v.hw + 0.28 - Math.abs(u), pw = v.hl + 0.28 - Math.abs(w); if (pu <= 0 || pw <= 0) continue; if (this.pos.y > v.pos.y + v.spec.size[2] * 0.55) continue;
        const sp = v.vel.x * v.vel.x + v.vel.z * v.vel.z, toward = v.vel.x * dx + v.vel.z * dz; if (sp > 16 && toward > 0 && !this.G.locked) { const q = Math.sqrt(sp); this.fall(v.vel.x * 0.8, v.vel.z * 0.8, 1.5); this.hurt(q * 2.2); this.G.sound.play('thud'); this.G.shake = 0.5; this.G.people.shout(v, 'hit'); return; }
        let nu = 0, nw = 0; if (pu < pw) nu = Math.sign(u) * pu; else nw = Math.sign(w) * pw; this.pos.x += nu * c + nw * s; this.pos.z += -nu * s + nw * c; }
    }

    // ---------------------------------------------------------------- vehicles
    /** go to the door and get in */
    enter(v, now) {
      if (this.car || (this.busy && !now)) return; const G = this.G, side = v.bike ? 0.4 : v.spec.boat ? v.hw * 0.8 : v.hw + 0.35, L = v.at(side, v.bike ? 0 : 0.25), R = v.at(-side, 0.25), d = Math.hypot(L.x - this.pos.x, L.z - this.pos.z) < Math.hypot(R.x - this.pos.x, R.z - this.pos.z) + 1.2 ? L : R; this.stance = 0; v.hold = true; const go = () => { this.board(v); G.onEnter(v); };
      if (now) { go(); return; } G.traffic.evict(v); this.busy = { kind: 'enter', t: 0, T: clamp(Math.hypot(d.x - this.pos.x, d.z - this.pos.z) / 5.5, 0.18, 0.7), a: this.pos.clone(), b: d.clone(), yaw: Math.atan2(v.pos.x - d.x, v.pos.z - d.z), done: go }; if (!v.open) G.sound.play('door');
    }
    board(v) {
      const P = this.char.pose; this.car = v; v.on = true; v.driver = this; v.hold = true; v.roads = this.G.roads; this.G.strays.add(v); this.vel.set(0, 0, 0); P.speed = 0; P.air = 0; P.crouch = P.crawl = 0; P.lean = 0; this.arms = null;
      this.swim = false; if (v.open) { v.chassis.add(this.root); const [sy, sz] = this.G.bikes.seat(v); this.root.position.set(v.spec.place || 0, sy, sz); this.root.rotation.set(0, 0, 0); this.G.bikes.sit(P, v); this.char.sit = 1; this.G.bikes.lid(true); } else this.root.visible = false;
      v.onBump = (q, what, other) => { this.G.onCrash(v, q, what, other); if ((v.bike || v.spec.ski) && q > (this.steady || 6.5) && !this.G.locked) { const vx = v.vel.x, vz = v.vel.z; this.leave(true); this.fall(vx * 0.9 + Math.sin(v.yaw) * q * 0.35, vz * 0.9 + Math.cos(v.yaw) * q * 0.35, 1.5); this.hurt(this.G.bikes.soft(q * 1.6)); this.G.people.startle(this.pos.x, this.pos.z, 'laugh'); } };
    }
    /** get out, on whichever side has room */
    leave(now) {
      const v = this.car; if (!v) return false; if (!now && v.spec.air && v.aloft && v.height > 2.2) { this.G.air.bail(v); return false; } const G = this.G, W = G.world, P = this.char.pose, sp = Math.abs(v.speed); let spot = null; if (v.spec.boat) { spot = G.boats.landing(v); if (!spot && !now) { G.sound.play('no'); G.ui.toast('That is the lake. Get closer to a dock or the shore first.'); return false; } if (!spot) spot = v.at(v.hw + 0.8, 0, new V3()).setY(-1.5); } else for (const [x, z] of [[1, 0.2], [-1, 0.2], [0, -1], [0, 1]]) { const p = v.at(x * (v.hw + 0.55), z * (Math.abs(z) === 1 ? v.hl + 0.6 : 1), new V3()), q = p.clone(); if (!W.resolve(q, 0.3, v.pos.y, STAND) && W.ground(p.x, p.z, v.pos.y) > v.pos.y - 1.5) { spot = p; break; } } if (!spot) spot = v.at(0, 0, new V3()).setY(v.pos.y + v.spec.size[2]);
      this.car = null; if (v.up) this.G.bikes.land(v); this.G.bikes.lid(false); v.driver = null; v.on = false; v.hold = false; v.onBump = null; G.scene.add(this.root); this.root.visible = true; this.root.scale.setScalar(1); this.pos.set(spot.x, Math.max(spot.y, W.ground(spot.x, spot.z, v.spec.boat ? spot.y : v.pos.y)), spot.z); this.yaw = this.head = v.yaw; this.root.rotation.set(0, this.yaw, 0); this.root.position.copy(this.pos); P.sit = 0; this.char.sit = 0; P.hip = P.pedal = P.spread = undefined; P.knee = 1.15; P.lean = 0; P.twist = 0; P.arms = 'swing'; P.headYaw = 0; this.vel.copy(v.vel).multiplyScalar(0.4);
      if (!now) { if (sp > 7 && !v.spec.boat) { this.fall(v.vel.x * 0.8, v.vel.z * 0.8, 1.3); this.hurt(v.bike ? G.bikes.soft(sp) : sp); } if (!v.open) G.sound.play('door'); G.onLeave(v); } return true;
    }
    ride(dt, I) {
      const G = this.G, v = this.car, P = this.char.pose, stop = G.locked && !G.canDrive; let gas = stop ? 0 : clamp(I.gas - I.brake, -1, 1), turn = stop ? 0 : clamp(I.steer, -1, 1); let hand = stop ? Math.abs(v.speed) > 0.3 : I.hand;
      if (v.stuck) { const j = v.jam || 0, b = I.brake > 0.3; v.jam = !b && Math.abs(v.speed) < 0.7 ? Math.min(2.4, j + dt * 1.5) : Math.max(0, j - dt * (b ? 0.8 : 4)); gas = b ? (v.speed > 0.6 || j > 0.6 ? -0.7 : 0) : v.speed > 25 ? 0.2 : 0.85; } if (v.hp <= 0 || v.dead) gas = 0; v.boost = 1; if (v.spec.air) { v.lift = stop ? 0 : I.lift; v.on = true; const q = stop ? null : G.air.pilot(dt, v, I); if (q) { gas = q.gas; turn = q.turn; v.lift = 0; } } if (v.bike) { hand = G.bikes.ride(dt, v, gas, hand); if (this.car !== v) return; } if (!v.auto) v.drive(dt, gas, turn, hand); if (!v.spec.air || !v.aloft) G.fence(v.pos, v); this.pos.copy(v.pos); this.yaw = this.head = v.yaw; this.vel.copy(v.vel); if (v.sunk && !this.swim && !v.spec.boat) { this.swim = true; G.splash(v); }
      if (v.open) { if (v.bike && !v.spec.motor) P.pedal = (P.pedal || 0) + dt * clamp(v.speed, -4, 7.5) * 0.85 * (gas > 0 ? 1 : 0); P.steer = v.steer; P.headYaw = -v.steer * 0.3; P.speed = 0; if (v.hurt) v.hurt = 0; if (v.bike) { const F = G.fight, up = F.show > 0 && F.now.driveBy && ST.Arms.isGun(F.now), m = up && F.mark; if (up) P.arms = 'aim1'; else if (P.arms === 'aim1') P.arms = 'bars'; P.twist = m ? clamp(wrap(Math.atan2(m.pos.x - v.pos.x, m.pos.z - v.pos.z) - v.yaw), -1.6, 1.6) : 0; } }
      // spray, skids, smoke
      const sp = Math.abs(v.speed), snow = G.world.S.snow > 0.5; if (v.slip > 3.2 || (hand && sp > 6)) { if (!G.sound.limit('skid', 90)) G.sound.play('skid', { v: clamp(v.slip / 9, 0.2, 1) }); } if ((snow && !v.road && sp > 4) || v.slip > 4) for (const s of [-1, 1]) if (Math.random() < 0.55) { v.at(s * v.hw * 0.8, -v.hl * 0.7, _a); G.fx.puff(_a.x, _a.y + 0.1, _a.z, v.vel.x * 0.25 + (Math.random() - 0.5) * 1.5, 0.8 + Math.random() * 1.4, v.vel.z * 0.25 + (Math.random() - 0.5) * 1.5, 0.14 + Math.random() * 0.12, 0.6, 0xf3f6fb, 1.6, 4); }
      if (v.hp < 45 && Math.random() < dt * (v.hp < 20 ? 16 : 7)) { v.at((Math.random() - 0.5) * 0.6, v.hl * 0.75, _a); G.fx.puff(_a.x, _a.y + v.spec.size[2] * 0.6, _a.z, v.vel.x * 0.3, 1.5, v.vel.z * 0.3, 0.2, 1.1, v.hp < 20 ? 0x3b3a3d : 0x9a9da2, 2.2, -0.6); }
    }
  }

  // ---------------------------------------------------------------- camera
  class Rig {
    constructor(G) { this.G = G; this.cam = G.cam; this.yaw = 0; this.pitch = 0.16; this.dist = 4.7; this.p = new V3(); this.l = new V3(); this.look = new V3(); this.op = new V3(); this.ol = new V3(); this.blend = 1; this.mode = ''; this.fov = 58; this.free = 0; this.shotData = null; this.cut = true; }
    turn(dx, dy) { this.free = 1.7; if (this.shotData) return; this.yaw = wrap(this.yaw - dx); this.pitch = clamp(this.pitch + dy, -0.35, 1.2); }
    /** look somewhere on purpose. from/to: camera path, look/lookTo: where it points (points or functions), sec: how long. */
    shot(o) { this.op.copy(this.cam.position); this.ol.copy(this.look); this.shotData = { t: 0, sec: 4, fov: 46, ...o }; if (o.cut !== false) this.cut = true; else this.blend = 0; return new Promise((r) => (this.shotData.done = r)); }
    release(cut) { const s = this.shotData; this.shotData = null; if (s && s.done) { const d = s.done; s.done = null; d(); } this.cut = !!cut; }
    behind(cut) { const P = this.G.player; this.yaw = P.car ? P.car.yaw : P.yaw; this.pitch = 0.16; this.cut = !!cut; }
    get kind() { return this.shotData ? 'shot' : this.own ? 'own' : this.G.player.car ? 'car' : 'walk'; }
    update(dt) {
      const G = this.G, P = G.player, c = this.cam, W = G.world, tall = c.aspect < 0.8, p = this.p, l = this.l, mode = this.kind; this.free = Math.max(0, this.free - dt);
      if (mode !== this.mode) { this.op.copy(c.position); this.ol.copy(this.look); this.blend = this.cut || !this.mode ? 1 : 0; this.mode = mode; if (mode === 'car' && this.cut) this.yaw = P.car.yaw; } let fov = tall ? 70 : 58; const at = (q, out) => (typeof q === 'function' ? out.copy(q(this.shotData.t)) : out.fromArray(q));
      if (mode === 'shot') {
        const s = this.shotData; s.t += dt; const k = s.ease === false ? clamp(s.t / s.sec, 0, 1) : smooth(0, 1, s.t / s.sec); at(s.from, p); if (s.to) p.lerp(at(s.to, _a), k); at(s.look, l); if (s.lookTo) l.lerp(at(s.lookTo, _a), k); fov = tall ? Math.min(84, s.fov * 1.42) : s.fov; if (s.t >= s.sec && s.done) { const d = s.done; s.done = null; d(); }
        if (tall && !s.exact) { _a.copy(p).sub(l); p.copy(l).addScaledVector(_a, 1.12); }
      } else if (mode === 'own') { fov = this.own(p, l, dt); // somebody else holds the camera
      } else if (mode === 'walk') {
        const v = Math.hypot(P.vel.x, P.vel.z), I = G.I; if (this.free <= 0 && v > 0.8 && !G.locked) this.yaw = wrap(this.yaw - I.x * 1.15 * dt); if (this.free <= 0 && v > 2) this.pitch = damp(this.pitch, 0.17, 0.8, dt);
        this.near = damp(this.near || 0, G.fight && (G.fight.aim || G.fight.show > 0) && ST.Arms.isGun(G.fight.now) ? 1 : 0, 9, dt); fov -= this.near * (G.fight && G.fight.now.scope && G.fight.aim ? 38 : 9); const D = (this.dist * (1 - 0.36 * this.near) + (P.stance ? -0.5 : 0)) * (tall ? 1.12 : 1) * (G.indoors ? 0.72 : 1) * (G.air && G.air.chute ? (G.air.chute.open ? 2.5 : 1.5) : 1), h = P.stance === 2 ? 0.62 : P.stance ? 1.05 : 1.5; this.h = damp(this.h || h, h, 8, dt); l.set(P.pos.x, P.pos.y + this.h, P.pos.z); this.back(l, D, dt);
        const side = (tall ? 0.1 * this.near : 0.32 + 0.3 * this.near) + (G.indoors ? clamp(1.9 - this.d, 0, 1) * (tall ? 0.25 : 0.45) : 0); p.x -= Math.cos(this.yaw) * side; p.z += Math.sin(this.yaw) * side; l.x -= Math.cos(this.yaw) * side; l.z += Math.sin(this.yaw) * side; if (G.indoors) { const R = G.indoors; p.x = clamp(p.x, R.x0 + 0.25, R.x1 - 0.25); p.z = clamp(p.z, R.z0 + 0.25, R.z1 - 0.25); p.y = clamp(p.y, R.y + 0.3, R.y + R.h - 0.2); }
      } else {
        const v = P.car, sp = v.speed, H = v.spec.size[2], D = (v.bike ? 4.4 : 3.6 + v.spec.size[0] * 0.62 + H * 0.5) * (tall ? 1.2 : 1) * (v.spec.air ? 1.5 : 1) + clamp(Math.abs(sp) * 0.045, 0, 1.6); if (this.free <= 0) { const to = (sp < -1.5 ? v.yaw + PI : v.yaw) + (this.lead || 0); if (Math.abs(sp) > 1.2 || this.blend < 1) this.yaw = dampAngle(this.yaw, to, sp < -1.5 ? 1.6 : 2.6 + Math.min(2.4, Math.abs(sp) * 0.08), dt); this.pitch = damp(this.pitch, v.spec.air && v.aloft ? 0.2 - clamp(v.vy * 0.018, -0.3, 0.3) + (v.spec.air.heli ? 0.08 : 0) : 0.2 + (H > 2 ? 0.05 : 0), 1.6, dt); }
        l.set(v.pos.x, v.pos.y + H * 0.72 + (v.bike ? 0.85 : 0.5), v.pos.z); this.back(l, D, dt); fov += clamp((Math.abs(sp) - 12) * 0.42, 0, 11) * G.calm;
      }
      if (this.cut) { this.blend = 1; this.cut = false; this.d = undefined; if (mode !== 'shot') { this.d = undefined; } }
      if (this.blend < 1) { this.blend = Math.min(1, this.blend + dt * 2); const k = smooth(0, 1, this.blend); _b.lerpVectors(this.op, p, k); _c.lerpVectors(this.ol, l, k); c.position.copy(_b); this.look.copy(_c); } else { c.position.copy(p); this.look.copy(l); }
      if (G.shake > 0) { const s = G.shake * G.calm; c.position.x += Math.sin(G.time * 61) * s * 0.16; c.position.y += Math.sin(G.time * 73) * s * 0.16; G.shake = Math.max(0, G.shake - dt * 1.1); }
      c.lookAt(this.look); { const s = mode === 'shot' && this.shotData, q = s && s.turn && s.turn(); if (q) c.quaternion.copy(q); } if (this.roll) c.rotateZ(this.roll); if (G.photoOn && this.lens) fov = this.fov = this.lens; this.fov = mode === 'shot' && this.blend >= 1 ? fov : damp(this.fov, fov, 5, dt); if (Math.abs(this.fov - c.fov) > 0.05) { c.fov = this.fov; c.updateProjectionMatrix(); }
    }
    /** pull the camera back from l until something is in the way */
    back(l, D, dt) {
      const G = this.G, W = G.world; let dx, dy, dz; const reach = (pitch) => { const cp = Math.cos(pitch); dx = -Math.sin(this.yaw) * cp; dz = -Math.cos(this.yaw) * cp; dy = Math.sin(pitch); const shut = (d) => { const x = l.x + dx * d, y = l.y + dy * d, z = l.z + dz * d; return y < W.floorAt(x, z, l.y) + 0.22 || W.blocked(x, y, z, 0.22); }, gap = G.indoors ? 0 : 0.45; let d = 0.6; for (; d < D + gap; d += 0.3) if (shut(d)) { /* outside, walls have trim, steps and signs in front of them: stay clear of those too */ if (gap) { while (d > 0.7 && shut(d - 0.1)) d -= 0.1; d -= gap; } break; } return Math.min(Math.max(d, 0.6), D); };
      // low ceilings and ducts: if it is tight up here, look from lower down
      let d = reach(this.pitch), dip = 0; if (G.indoors && d < 1.9) for (const q of [-0.2, -0.4]) if (reach(q) > d + 0.7) { dip = q - this.pitch; break; } this.dip = G.indoors ? (this.cut ? dip : damp(this.dip || 0, dip, 6, dt)) : 0; d = reach(this.pitch + this.dip);
      this.d = this.d === undefined || d < this.d ? d : damp(this.d, d, 4, dt); d = Math.max(0.55, this.d - 0.12); this.p.set(l.x + dx * d, l.y + dy * d, l.z + dz * d);
      // your back is against a wall: look over your head, not into your hair
      const k = G.indoors || G.player.car ? 0 : clamp((1.3 - d) / 0.6, 0, 1), up = 0.8 * k; if (k) for (const q of [d, 0.4, 0.2, 0.08]) { if (q > d) continue; const x = l.x + dx * q, y = l.y + dy * d + up, z = l.z + dz * q; if (W.blocked(x, y, z, 0.12)) continue; this.p.set(x, y, z); l.x -= dx * 2.4 * k; l.z -= dz * 2.4 * k; l.y -= 0.15 * k; break; } }
  }
  Object.assign(ST, { Player, Rig });
})();

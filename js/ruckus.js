/* Shooting inside buildings. Your gun is in your hand in every room, walls stop bullets, and the people in there are ordinary people: they
   duck, run for the door, fight back if that is their job, and can be hurt, like anybody on the street. Then somebody calls the police, who
   wait for you outside. During missions the story decides who can be hurt. Words and numbers: data/ruckus.json. */
(function () {
  'use strict';
  const ST = window.ST, { pick } = ST, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), F0 = ST.Fight.prototype, R0 = ST.Rooms.prototype, C0 = ST.Police.prototype, P0 = ST.Person.prototype;

  class Ruckus {
    constructor(G) { this.G = G; this.R = G.data.ruckus; this.safe = new Set(this.R.safe); this.tough = new RegExp(this.R.tough); this.works = new RegExp(this.R.works); this.room = null; this.loud = false; this.hot = 0; this.dead = 0; this.t = 0; }
    clear() {}
    /** in a room, on your own time, and not at the shooting range */
    get free() { const G = this.G; return !!G.indoors && !G.missions.now && !G.spar && !G.stores.testing; }
    get home() { const G = this.G; return !!G.indoors && !!G.homes.at(G.indoors.id); }
    here(p) { const R = this.G.indoors; return !!R && !p.gone && !p.fled && p.pos.x > R.x0 - 1 && p.pos.x < R.x1 + 1 && Math.abs(p.pos.z) < 60; }
    /** somebody in a room who can be hurt although they are only standing there */
    fair(p) { return this.free && !!p.solidGuy && !p.foe && !p.clerk && !this.safe.has(p.look) && this.here(p); }

    // ---------------------------------------------------------------- the first shot
    /** a gun went off in here */
    bang() {
      const G = this.G, R = this.R, W = R.say; if (!this.free) return; if (this.loud && this.room === G.indoors) return; this.room = G.indoors; this.loud = true; this.t = 0; this.told = false; this.dead = 0; this.wasHome = this.home; const S = G.stores.now;
      for (const p of G.people.list) if (this.safe.has(p.look) && this.here(p)) this.duck(p); if (this.home) { G.ui.toast(pick(W.home), 5); return; } if (S && S.q.rob) { if (S.state === 'calm') G.stores.start(true); return; }
      if (S && S.clerk) { S.clerk.clerk = false; G.ui.toast(S.q.norob, 5); } let n = 0; for (const p of G.people.list.slice()) { if (!this.fair(p) || p.dead) continue; const w = this.tough.test(p.look); this.stir(p); if (w) { if (n++ < 3) G.people.bark(p, 'guard', true); } } const L = G.people.list.filter((p) => p.post && !p.foe && !p.dead); for (const p of L.sort(() => Math.random() - 0.5).slice(0, 3)) this.shout(p, pick(W.panic));
    }
    shout(p, t) { p.char.speak(1.6, 'worry'); const s = p.sore; p.sore = false; this.G.ui.bubble(p, t, 2.6); p.sore = s; }
    duck(p) { p.char.setFace('shock'); p.char.squash = 0.5; if (!this.G.sound.limit('duck', 1500)) this.shout(p, pick(this.R.say.duck)); }
    /** from standing around to having legs */
    stir(p) {
      if (p.post) return; const G = this.G; p.post = { x: p.pos.x, z: p.pos.z }; p.act = p.path = p.onHit = null; p.say2 = null; const T = G.club.crowd; if (T && T.includes(p)) T.splice(T.indexOf(p), 1); p.rouse(); p.keepUp = true; p.char.lookAt = null; p.then = null; if (this.tough.test(p.look)) { p.rage({ hp: 70, power: 8, quit: 1e9 }); p.arm(this.R.gear); return; } p.state = 'idle'; this.choose(p);
    }
    /** the door or the floor */
    choose(p) {
      const G = this.G, D = G.indoors.def.spots, e = D.exit ? G.rooms.spot('exit') : null; p.runT = 0; p.runAt = null; const P = G.player.pos, past = e && hop(P, e) < hop(p.pos, e) - 1 && hop(P, e) < 6; if (e && !past && Math.random() < this.R.run) { p.wise = true; p.go(e.x, e.z, { speed: 4.4 + Math.random(), near: 1.7, then: () => this.hide(p) }); p.char.pose.arms = 'flail'; p.char.setFace('shock'); } else this.cower(p);
    }
    cower(p) { p.state = 'cower'; p.t = 14 + Math.random() * 16; p.char.setFace('shock'); }
    /** out of the door, or carried away: gone from the room, but still on the list, because the room keeps asking after them */
    hide(p) { p.fled = true; p.ghost = true; p.solidGuy = false; p.foe = false; p.state = 'idle'; p.then = null; p.floor = -80; p.pos.y = -80; p.pos.x += 400; p.char.root.visible = false; p.char.root.position.copy(p.pos); if (p.dead) { const L = this.G.loot.list, i = L.indexOf(p); if (i >= 0) L.splice(i, 1); } }

    // ---------------------------------------------------------------- afterwards
    /** nobody serves you in the middle of this. Doors, stairs, trains and pockets still work */
    inside(p) {
      const G = this.G, R = this.R; if (!this.loud || this.room !== G.indoors || !G.indoors || G.missions.now || this.home) return null; const D = G.indoors.def.spots; for (const n of ['exit', 'door', 'out']) if (D[n] && hop(G.rooms.spot(n), p) < 2.4) return null;
      let a = null; for (const e of G.extras) if (e !== this && (a = e.inside && e.inside(p))) break; if (!a || this.works.test(a.label)) return null; return { label: R.say.closedlabel, run: () => { if (G.sound.limit('closed', 900)) return; G.sound.play('no'); G.ui.toast(R.say.closed, 4); } };
    }
    update(dt) {
      const G = this.G, R = this.R; if (this.room && this.room !== G.indoors) this.out(); if (!this.room || G.missions.now) return; this.t += dt; const L = G.people.list.filter((p) => p.post && !p.fled); this.dead = Math.max(this.dead, L.filter((p) => p.dead).length);
      for (const p of L) {
        if (p.dead || p.foe || p.ko || p.state === 'down' || p.state === 'rise' || p.state === 'stagger') continue; if (['walk', 'flee', 'idle', 'dance', 'rant', 'call'].includes(p.state)) { this.choose(p); continue; } if (p.state !== 'go') continue;
        p.runT += dt; if (p.runT > 0.9) { p.runT = 0; if (p.runAt && hop(p.runAt, p.pos) < 0.5) this.cower(p); p.runAt = { x: p.pos.x, z: p.pos.z }; }
      }
      if (!this.loud || this.home || G.stores.now && G.stores.now.q.rob || this.t < R.wait) return; if (R.quiet.includes(this.room.id)) { if (!this.told) { this.told = true; G.ui.toast(pick(R.say.quiet), 5); } return; }
      const n = R.stars[this.dead > 4 ? 2 : this.dead ? 1 : 0]; if (n > this.hot) { this.hot = n; G.police.atLeast(n); if (!this.told) { this.told = true; G.ui.toast(R.say.called, 6); } } }
    /** you left the room. The police have the address. */
    out() { const G = this.G, C = G.police, d = G.outAt || G.player.pos, R = this.R, late = this.loud && !this.hot && this.dead && !R.quiet.includes(this.room.id) && !this.wasHome; this.room = null; this.loud = false; if (late) this.hot = R.stars[this.dead > 4 ? 2 : 1]; if (!this.hot) return; const n = this.hot; this.hot = 0; if (G.indoors || G.busted || G.player.health <= 0 || (!late && !C.stars)) return; C.atLeast(n); C.last = { x: d.x, z: d.z }; C.lost = 0; C.sendT = 0; }
  }
  ST.Ruckus = Ruckus;

  // every shot, blast and blow in a room
  const wrap = (O, k, f) => { const old = O[k]; O[k] = function (...a) { return f.call(this, old, ...a); }; };
  wrap(F0, 'fire', function (old, d) { this.G.ruckus.bang(); return old.call(this, d); });
  wrap(F0, 'explode', function (old, ...a) { this.G.ruckus.bang(); return old.apply(this, a); });
  wrap(P0, 'rouse', function (old) { const k = this.G.ruckus, was = k.fair(this); if (was && Object.prototype.hasOwnProperty.call(this, 'step')) { delete this.step; const r = this.char.root, A = this.char.pose; r.rotation.set(0, this.yaw, 0); r.position.copy(this.pos); A.back = A.lift = A.twist = A.down = A.sit = this.char.sit = 0; } old.call(this); if (was && !this.post) { this.post = { x: this.pos.x, z: this.pos.z }; this.act = null; this.keepUp = true; } });
  wrap(P0, 'strike', function (old, n, o = {}) { const k = this.G.ruckus; if (k.fair(this) && !o.soft) { if (o.gun || o.shot || o.kill) k.bang(); if (k.room !== k.G.indoors) { k.room = k.G.indoors; k.loud = false; k.t = 0; } } else if (k.free && k.safe.has(this.look) && k.here(this)) { k.duck(this); return null; } return old.call(this, n, o); });
  // as long as you stay in there, they stay out there
  wrap(C0, 'update', function (old, dt) { if (this.stars && this.G.indoors && this.G.ruckus.hot && this.G.ruckus.room === this.G.indoors) this.lost = 0; return old.call(this, dt); });
})();

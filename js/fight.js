/* Fighting: what you carry, what happens when you swing, fire or throw it, and things lying about to pick up. Nobody bleeds. They see stars. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, pick, dampAngle } = ST, V3 = T.Vector3, PI = Math.PI, _a = new V3(), _b = new V3(), _c = new V3();
  const SLOTS = ['melee', 'pistol', 'smg', 'shotgun', 'rifle', 'assault', 'sniper', 'heavy', 'throwable', 'gadget'];

  class Fight {
    constructor(G) {
      this.G = G; this.targets = []; this.items = {}; const A = G.data.armoury, W = G.data.weapons; for (const id in W) if (id[0] !== '_') this.items[id] = { id, name: id, ...W[id], ...(A.items[id] || {}) }; this.items.fists = { id: 'fists', slot: 'melee', ...A.fists }; for (const id in A.props) this.items[id] = { id, slot: 'melee', ...A.props[id] }; // things only other people swing
      this.cool = 0; this.swing = null; this.charge = 0; this.reloadT = 0; this.air = []; this.drops = []; this.clouds = []; this.blasts = []; this.tense = 0; this.flip = 0; this.mark = null; this.last = 'fists'; this.found = {}; this.marker = 0;
      const m = new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.9, depthWrite: false }); this.flash = new T.Mesh(ST.g.blob(1, 0), m); this.flash.visible = false; this.flash.userData.keep = true; G.scene.add(this.flash);
      this.lines = Array.from({ length: 10 }, () => { const l = new T.Mesh(ST.g.cyl(1, 1, 1, 5), new T.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.7, depthWrite: false })); l.visible = false; l.userData.keep = true; l.t = 0; G.scene.add(l); return l; });
    }

    // ---------------------------------------------------------------- what you own
    get S() { return this.G.save; }
    get id() { return this.S.hand || 'fists'; }
    get anything() { const S = this.S; return S.armoury.length > 0 || Object.values(S.equipped).some((id) => id && id !== 'chappal'); }
    get now() { return this.items[this.id] || this.items.fists; }
    get mods() { const M = this.G.missions; return M && M.now ? 1 : 0; }
    clip(id) { return this.items[id].clip === null || this.items[id].clip === undefined ? 0 : this.items[id].clip; }
    ammo(id) { const d = this.items[id], S = this.S; if (!this.clip(id)) return null; if (id === 'snowball') return S.ammo[id] || (S.ammo[id] = [0, 0]); return S.ammo[id] || (S.ammo[id] = d.slot === 'throwable' ? [d.clip, 0] : [d.clip, d.reserve || 0]); }
    own(id) { return id === 'fists' || this.S.armoury.includes(id) || Object.values(this.S.equipped).includes(id); }
    /** can this be pulled out right now? */
    can(id) { const G = this.G, d = this.items[id]; if (G.spar && id !== 'fists') return false; if (!d || d.slot === 'gadget') return id === 'drone'; if (G.player.car) return !!d.driveBy; if (d.seasonal && d.seasonal !== this.S.season) return false; return true; }
    /** what the wheel offers in a slice: what you carry, plus fists and snow, which are everywhere */
    options(slot) { const c = this.S.equipped[slot], L = c ? [c] : []; if (slot === 'melee') L.unshift('fists'); if (slot === 'throwable' && this.S.season === 'winter' && c !== 'snowball' && !this.G.indoors) L.push('snowball'); return L.filter((id) => this.can(id)); }
    all() { return SLOTS.filter((s) => s !== 'gadget').flatMap((s) => this.options(s)); }
    /** get a new weapon. The old one in that slot goes home. */
    give(id, o = {}) {
      const S = this.S, d = this.items[id]; if (!d) return false; const had = this.own(id), old = S.equipped[d.slot]; if (id === 'snowball') { this.ammo(id)[0] = d.clip; return true; }
      if (had) { const a = this.ammo(id); if (a) { if (d.slot === 'throwable') a[0] = Math.max(a[0], d.clip); else a[1] += o.rounds || d.clip; } if (d.special === 'breaks_after_15_hits') S.ammo[id] = 15; } else { delete S.ammo[id]; if (d.special === 'breaks_after_15_hits') S.ammo[id] = 15; }
      S.armoury = S.armoury.filter((q) => q !== id); if (old && old !== id) { if (o.home) { S.armoury.push(id); this.G.dirty(); return true; } S.armoury.push(old); if (!o.quiet) this.G.ui.toast(`${d.name} in hand. ${this.items[old].name} sent home.`); } S.equipped[d.slot] = id; if (d.slot === 'gadget') this.G.ui.toast(this.G.data.unlocks.drone.sold, 7); else if (o.hold !== false) this.equip(id); this.G.dirty(); this.tellHow(d); return true;
    }
    drop(id) { const S = this.S, d = this.items[id]; if (S.equipped[d.slot] === id) delete S.equipped[d.slot]; S.armoury = S.armoury.filter((q) => q !== id); delete S.ammo[id]; if (this.id === id) this.equip('fists'); }
    /** everything on you is gone */
    strip() { const S = this.S; for (const k in S.equipped) delete S.ammo[S.equipped[k]]; S.equipped = {}; S.hand = 'fists'; S.ammo.snowball = [0, 0]; this.last = 'fists'; this.shown = undefined; S.armour = 0; }
    keep() { const S = this.S; return JSON.stringify({ e: S.equipped, a: S.ammo, h: S.hand, r: S.armoury, m: S.armour || 0 }); }
    back(t) { const o = JSON.parse(t), S = this.S; S.equipped = o.e; S.ammo = o.a; S.hand = o.h; S.armoury = o.r; S.armour = o.m; this.shown = undefined; }
    equip(id, quiet) { if (id === 'drone') { if (!this.own(id)) return false; this.G.unlocks.fly(); return true; } if (!this.can(id) || !(this.own(id) || id === 'snowball')) return false; if (id === this.id) return true; this.last = this.id; this.S.hand = id; this.reloadT = 0; this.swing = null; this.charge = 0; this.cool = Math.max(this.cool, 0.12); if (!quiet) this.G.sound.play('grab', { v: 0.6 }); this.G.dirty(); return true; }
    swap() { this.equip(this.can(this.last) ? this.last : 'fists'); }
    cycle(d) { const L = this.all(); if (L.length < 2) return; this.equip(L[(L.indexOf(this.id) + d + L.length) % L.length]); }
    slot(i) { const L = this.options(SLOTS[i]); if (!L.length) { this.G.sound.play('close', { v: 0.4 }); return; } this.equip(L[(L.indexOf(this.id) + 1) % L.length]); }
    tellHow(d) { const f = this.S.flags; if (!f.fought && !this.G.missions.now && d) { f.fought = 1; this.G.tip('hit'); } }

    // ---------------------------------------------------------------- who is in front of you
    get free() { const G = this.G, P = G.player; return G.playing && !G.locked && !G.busy && !G.photoOn && !P.busy && P.down <= 0 && !G.scene_ && !P.arms && !P.load && !(G.police && G.police.held); }
    /** is anything solid between two points? */
    open(a, b) { const W = this.G.world, d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.6), R = this.G.indoors; if (R && !R.def.cover) return true; for (let i = 1; i < n; i++) { const k = i / n; if (W.blocked(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k, 0.05)) return false; } return true; }
    /** is this point inside something solid? Rooms have a floor, a ceiling and four walls; furniture only counts where somebody gave it a height */
    wall(x, y, z, pad = 0.02) {
      const G = this.G, W = G.world, R = G.indoors; if (!R) return W.blocked(x, y, z, pad); if (y < 0 || y > (R.h || 4) || x < R.x0 || x > R.x1 || z < R.z0 || z > R.z1) return true; if (R.def.cover) return W.blocked(x, y, z, pad);
      for (const o of W.near(x, z)) if (!o.off && !o.thin && o.top < 60 && y < o.top && y > o.base && ST.World.inside(o, x, z, pad)) return true; return false;
    }
    static ok(p) { return !p.gone && p.state !== 'down' && p.state !== 'rise' && !p.ko; }
    /** the nearest person in front of the camera. Anyone who wants to hurt you counts double. */
    target(range, wide = 0.6) {
      const G = this.G, P = G.player.pos, yaw = G.rig.yaw; let best = null, bs = 1e9; for (const p of this.targets.length ? G.people.list.concat(this.targets) : G.people.list) { if (!Fight.ok(p) || p.shy || (p.solidGuy && !p.foe && !p.clerk && !p.street && !G.ruckus.fair(p))) continue; const dx = p.pos.x - P.x, dz = p.pos.z - P.z, d = Math.hypot(dx, dz); if (d > range || (!p.high && Math.abs(p.pos.y - P.y) > (G.jet.up ? 60 : 6))) continue; const a = Math.abs(wrap(Math.atan2(dx, dz) - yaw)); if (a > (d < 2.4 ? 1.9 : this.wide || wide)) continue; const s = d * (1 + a * 1.4) * (p.foe ? 0.4 : p.cam && a < 0.3 ? 0.2 : 1); if (s < bs && (d < 3 || this.open(_a.set(P.x, P.y + 1.4, P.z), _b.set(p.pos.x, p.pos.y + 1.2, p.pos.z)))) { bs = s; best = p; } } return best;
    }

    // ---------------------------------------------------------------- the buttons
    press() { if (this.G.hoops && this.G.hoops.run) { this.G.hoops.hit(); return; } if (this.G.skate && this.G.skate.run) { this.G.skate.flip(); return; } if ((this.G.chad && this.G.chad.run) || (this.G.fishing && this.G.fishing.on)) return; this.wantHit = 0.18; }
    reload() { const a = this.ammo(this.id), d = this.now; if (this.reloadT > 0) return; if (this.id === 'snowball') { this.scoop(); return; } if (!a || d.slot === 'throwable' || a[0] >= d.clip || a[1] <= 0) return; this.reloadT = d.slot === 'heavy' ? 2 : 1.15; this.G.sound.play('reload'); }
    scoop() { const G = this.G, P = G.player, a = this.ammo('snowball'); if (a[0] >= 10) return; if (G.indoors || G.world.S.snow < 0.5) { G.ui.toast('No snow here.'); return; } this.reloadT = 0.7; P.char.squash = 0.8; G.sound.play('step', { snow: true }); G.fx.burst(P.pos.x + Math.sin(P.yaw) * 0.4, P.pos.y + 0.2, P.pos.z + Math.cos(P.yaw) * 0.4, 6, { size: 0.08, speed: 1.2 }); }

    update(dt) {
      const G = this.G, P = G.player, I = G.I, d = this.now, gun = ST.Arms.isGun(d) && d.id !== 'dhol'; this.cool -= dt; this.tense = Math.max(0, this.tense - dt); this.wantHit = (this.wantHit || 0) - dt; if (this.marker > 0) this.marker -= dt; this.fly(dt); this.effects(dt); this.pickup();
      if (!this.can(this.id) || !(this.own(this.id) || this.id === 'snowball')) { if (this.id !== 'fists') { this.back2 = P.car ? this.id : null; this.S.hand = 'fists'; } } else if (this.back2 && !P.car && this.id === 'fists') { const b = this.back2; this.back2 = null; if (this.can(b) && this.own(b)) this.S.hand = b; }
      this.dress(); if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) { const a = this.ammo(this.id); if (this.id === 'snowball') a[0] = 10; else { const n = Math.min(d.clip - a[0], a[1]); a[0] += n; a[1] -= n; } G.dirty(); } }
      const drive = P.car && d.driveBy; if (!this.free && !drive) { this.aim = false; this.swing = null; this.charge = 0; P.fight = null; this.mark = null; return; } if (P.car && !drive) { this.aim = false; P.fight = null; return; }
      this.aim = !!I.aim; const press = this.wantHit > 0, hold = !!I.fire, S = this.swing; P.strafe = null;
      if (gun) { // look where you shoot
        const up = this.aim || hold || press || this.show > 0; this.show = (this.show || 0) - dt; if (press || hold) this.show = 0.7; const auto = G.opt.autoaim !== false; if (up) { const m = (this.mark = auto ? this.keepMark(d.range || 30) : null); P.strafe = m ? Math.atan2(m.pos.x - P.pos.x, m.pos.z - P.pos.z) : G.rig.yaw; P.char.pose.aimY = clamp(m ? Math.atan2(m.pos.y - P.pos.y, G.jet.up ? Math.max(3, Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z)) : 4) : -G.rig.pitch + 0.12, -0.7, 0.7); } else this.mark = null;
        P.fight = up ? (d.slot === 'pistol' || d.slot === 'smg' ? 'aim1' : 'aim2') : d.slot === 'pistol' || d.slot === 'smg' ? null : 'low2'; if (this.reloadT > 0) { P.fight = 'low2'; return; } if ((press || (hold && this.cool <= 0)) && this.cool <= 0) { this.wantHit = 0; const a = this.ammo(d.id); if (a && a[0] <= 0) { if (a[1] > 0) this.reload(); else { this.cool = 0.4; G.sound.play('click'); G.ui.toast('Empty.'); } } else if (Math.abs(wrap(P.strafe - P.yaw)) < 0.5 || P.car) this.fire(d); else this.wantHit = 0.1; } return;
      }
      if (d.id === 'dhol') { if ((press || hold) && this.cool <= 0) { this.wantHit = 0; this.cool = d.fireRate; this.dance(d); } P.fight = this.cool > 1.4 ? 'talk' : null; return; }
      if (d.slot === 'throwable') {
        this.mark = this.aim || S ? this.keepMark(d.range * 1.1) : null; if (this.aim && !S) { P.strafe = this.mark ? Math.atan2(this.mark.pos.x - P.pos.x, this.mark.pos.z - P.pos.z) : G.rig.yaw; P.fight = 'throw0'; }
        if (!S && this.reloadT <= 0 && (press || (hold && d.id === 'snowball' && this.cool <= 0)) && this.cool <= 0) { this.wantHit = 0; const a = this.ammo(d.id); if (a[0] <= 0) { if (d.id === 'snowball') this.scoop(); else G.ui.toast(d.reusable ? 'You threw them both. Go and get them.' : 'None left.'); return; } this.swing = { t: 0, up: 0.14, end: 0.42, throw: 1 }; this.mark = this.keepMark(d.range * 1.1) || null; }
        if (S) { S.t += dt; const m = this.mark; P.strafe = m && !m.gone ? Math.atan2(m.pos.x - P.pos.x, m.pos.z - P.pos.z) : S.t < S.up || this.aim ? G.rig.yaw : null; P.fight = S.t < S.up ? 'throw0' : 'throw1'; if (S.throw && S.t >= S.up) { S.throw = 0; this.toss(d); } if (S.t > S.end) { this.swing = null; P.fight = null; this.cool = 0.12; } } else if (!this.aim) P.fight = null; return;
      }
      // something to swing
      const two = ST.Arms.two(d.id), fists = d.id === 'fists', rest = this.tense > 0 || this.aim; if (S) {
        S.t += dt; const m = S.m; if (m && !m.gone) P.strafe = Math.atan2(m.pos.x - P.pos.x, m.pos.z - P.pos.z); P.fight = S.t < S.up ? (fists ? 'cock' : two ? 'wind2' : 'wind') : fists ? S.pose : two ? 'hit2' : 'hit'; if (!S.done && S.t >= S.up) { S.done = 1; this.land(d, S); } if (S.t >= S.end) { this.swing = null; this.cool = 0.03; } return;
      }
      if (this.aim) { P.fight = 'block'; const m = this.keepMark(6); P.strafe = m ? Math.atan2(m.pos.x - P.pos.x, m.pos.z - P.pos.z) : G.rig.yaw; } else P.fight = rest ? (fists ? 'guard' : two ? 'ready2' : 'ready') : two ? 'ready2' : null;
      if (d.special === 'six_hit') { // tap to swing, or wind up and let go for a six
        if (hold && this.cool <= 0) { this.wantHit = 0; this.charge += dt; if (this.charge > 0.2) P.fight = 'wind2'; if (this.charge > 0.5 && this.charge - dt <= 0.5) G.sound.play('goal', { v: 0.4 }); return; } if (this.charge > 0) { const six = this.charge > 0.5; this.charge = 0; this.begin(d, six); return; }
      }
      if (press && this.cool <= 0) { this.wantHit = 0; this.begin(d); }
    }
    keepMark(r) { const m = this.mark; if (m && Fight.ok(m) && m.pos.distanceTo(this.G.player.pos) < r && this.markT > this.G.time) return m; this.markT = this.G.time + 0.6; return this.target(r); }
    begin(d, six) {
      const G = this.G, P = G.player, sp = d.speed || 0.5, m = this.target((d.reach || 1.3) + 1.5, 1.7); this.flip ^= 1; this.tense = 4; this.swing = { t: 0, up: sp * 0.4, end: sp, pose: this.flip ? 'jabR' : 'jabL', m, six }; if (m) { const dx = m.pos.x - P.pos.x, dz = m.pos.z - P.pos.z, q = Math.hypot(dx, dz), k = Math.max(0, q - (d.reach || 1.3) * 0.75); P.push = { x: (dx / q) * k * 5, z: (dz / q) * k * 5, t: sp * 0.4 }; } G.sound.play('swing', { v: d.id === 'fists' ? 0.6 : 1 }); G.event('hit');
    }
    /** the swing arrives */
    land(d, S) {
      const G = this.G, P = G.player, y = P.strafe !== null && P.strafe !== undefined ? P.strafe : P.head, reach = (d.reach || 1.3) + 0.3; let n = d.special === 'hits_two' || S.six ? 2 : 1, hit = 0; const L = G.people.list.filter((p) => Fight.ok(p) && Math.abs(p.pos.y - P.pos.y) < 1.4).map((p) => { const dx = p.pos.x - P.pos.x, dz = p.pos.z - P.pos.z; return [Math.hypot(dx, dz), Math.abs(wrap(Math.atan2(dx, dz) - y)), p]; }).filter(([q, a]) => q < reach && a < (d.special === 'hits_two' ? 1.5 : 1.1)).sort((a, b) => a[0] - b[0]);
      for (const [, , p] of L) { if (n-- <= 0) break; const dx = p.pos.x - P.pos.x, dz = p.pos.z - P.pos.z, q = Math.hypot(dx, dz) || 1, dmg = d.damage * G.body.punch * (S.six ? 2.2 : 1); this.hitOn(p, dmg, { x: dx / q, z: dz / q, push: S.six ? 11 : 2.2 + d.damage * 0.06, up: S.six ? 6 : 0, by: P, id: d.id }); hit++; }
      if (hit) { G.sound.play(d.id === 'fists' ? 'punch' : 'whack', { power: S.six ? 1.6 : 1 }); G.shake = Math.max(G.shake, S.six ? 0.45 : 0.16); if (S.six) { G.sound.play('star5'); G.ui.banner('', 'SIX!', 'That one is still going.', 'done', 1.4); G.stats.sixes = (G.stats.sixes || 0) + 1; } if (d.special === 'mom_scold_sfx') this.scold(); if (d.special === 'breaks_after_15_hits') { const k = this.S.ammo[d.id] = (this.S.ammo[d.id] || 15) - 1; if (k <= 0) { G.sound.play('snap'); G.ui.toast('The stick broke. It was a good stick.'); this.drop(d.id); } } return; }
      const v = G.fleet.nearest(P.pos.x + Math.sin(y) * 0.6, P.pos.z + Math.cos(y) * 0.6, P.pos.y, 0.5); if (v) { v.hp = Math.max(1, v.hp - d.damage * 0.35); G.sound.play('crash', { power: 0.18, v: 0.45 }); G.fx.burst(P.pos.x + Math.sin(y) * 0.9, P.pos.y + 1, P.pos.z + Math.cos(y) * 0.9, 5, { size: 0.06, color: 0xffd24a, speed: 2 }); if (v.ai) G.people.shout(v, 'dent'); G.police && G.police.crime('dent', P.pos.x, P.pos.z); return; }
      const x = P.pos.x + Math.sin(y) * reach * 0.8, z = P.pos.z + Math.cos(y) * reach * 0.8; if (this.wall(x, P.pos.y + 1, z, 0.1)) { G.sound.play('thud', { v: 0.5 }); G.fx.burst(x, P.pos.y + 1.1, z, 4, { size: 0.05, speed: 1.4 }); }
    }
    scold() { const L = this.G.data.dialogue.street.scold; if (L && !this.G.sound.limit('scold', 6000)) this.G.ui.toast('Mom, in your head: ' + pick(L)); }
    /** hurt somebody. Everything that hurts people goes through here. */
    hitOn(p, dmg, o = {}) {
      const G = this.G; this.marker = 0.16; if (o.shot) o.kill = 1; const down = p.strike(dmg, o); if (down === null) return; this.tense = Math.max(this.tense, 4); const x = p.pos.x, y = p.pos.y + 1.3, z = p.pos.z; G.fx.burst(x, y, z, 5, { size: 0.07, color: 0xffd24a, speed: 2.4, up: 1.6, g: 3 }); G.fx.burst(x, y, z, 4, { size: 0.09, color: 0xffffff, speed: 1.5 }); if (o.shot) G.fx.blood(x, y - 0.1, z, o.x, o.z, down, p); if (o.by === G.player) { G.police && G.police.crime(p.cop ? 'cop' : p.crew ? 'crew' : o.gun ? 'shoot' : o.soft ? 'prank' : 'fight', x, z, p); if (down) { const k = p.dead ? 'dead' : 'ko'; G.stats[k] = (G.stats[k] || 0) + 1; G.event('ko', p); } }
    }

    // ---------------------------------------------------------------- guns
    /** where the shot leaves from, and where it is going */
    ray(d) { const G = this.G, P = G.player, m = this.mark; if (P.car) { P.car.at(0.9, 0, _a); _a.y += 1.1; } else _a.set(P.pos.x + Math.sin(P.yaw) * 0.55 - Math.cos(P.yaw) * 0.08, P.pos.y + (P.stance ? 0.9 : 1.38), P.pos.z + Math.cos(P.yaw) * 0.55 + Math.sin(P.yaw) * 0.08); if (m) _b.set(m.pos.x, m.pos.y + 1.15, m.pos.z); else { const c = G.cam; _c.set(0, 0, -1).applyQuaternion(c.quaternion); _b.copy(c.position).addScaledVector(_c, Math.max(30, d.range)); const h = this.trace(c.position.clone().addScaledVector(_c, 2.5), _c, d.range + 5, P); if (h) _b.copy(h.at); } return [_a.clone(), _b.clone().sub(_a).normalize()]; }
    /** follow a line until it meets a person, a car, a wall or the ground */
    trace(from, dir, range, not) {
      const G = this.G, W = G.world; let best = range, hit = null; if (not === G.player) G.throng.ray(from, dir, range); for (const p of G.people.list) { if (p === not || p.gone || p.ko) continue; const dx = p.pos.x - from.x, dz = p.pos.z - from.z, l = dir.x * dir.x + dir.z * dir.z || 1e-6, t = (dx * dir.x + dz * dir.z) / l; if (t < 0 || t > best) continue; const cx = from.x + dir.x * t - p.pos.x, cz = from.z + dir.z * t - p.pos.z, y = from.y + dir.y * t - p.pos.y; if (cx * cx + cz * cz < 0.13 && y > 0 && y < (p.state === 'down' ? 0.5 : 1.85)) { best = t; hit = { p, head: y > 1.45 }; } } for (const q of this.targets) { if (q.gone) continue; const x = q.at.x - from.x, y = q.at.y - from.y, z = q.at.z - from.z, t = x * dir.x + y * dir.y + z * dir.z; if (t > 0 && t < best && x * x + y * y + z * z - t * t < q.r * q.r) { best = t; hit = { q }; } }
      if (not !== G.player && !G.player.car) { const p = G.player, dx = p.pos.x - from.x, dz = p.pos.z - from.z, t = dx * dir.x + dz * dir.z; if (t > 0 && t < best) { const cx = from.x + dir.x * t - p.pos.x, cz = from.z + dir.z * t - p.pos.z, y = from.y + dir.y * t - p.pos.y; if (cx * cx + cz * cz < 0.12 && y > 0 && y < p.tall) { best = t; hit = { me: 1 }; } } }
      const on = G.indoors && hit && hit.p && !G.indoors.def.cover && this.wall(hit.p.pos.x, hit.p.pos.y + 0.9, hit.p.pos.z, 0) ? best - 1.9 : 1e9; // somebody standing on a machine is not hidden by it
      const R = G.indoors; let near = !!R && !R.def.cover && from.x > R.x0 && from.x < R.x1 && from.z > R.z0 && from.z < R.z1 && this.wall(from.x, from.y, from.z); // and a gun held over a counter does not shoot the counter
      const cars = G.fleet.list.filter((v) => v !== G.player.car || not !== G.player).filter((v) => v !== (not && not.car) && Math.hypot(v.pos.x - from.x, v.pos.z - from.z) < best + v.hl); for (let t = 0.3; t < best; t += 0.45) { const x = from.x + dir.x * t, y = from.y + dir.y * t, z = from.z + dir.z * t; if (R) { const w = this.wall(x, y, z); if (near && (!w || t > 1.6)) near = false; if (w && !near && t < on) { for (let i = 0; i < 9 && t > 0.1 && this.wall(from.x + dir.x * t, from.y + dir.y * t, from.z + dir.z * t); i++) t -= 0.05; best = t; hit = { wall: 1 }; break; } } else { if (y < W.ground(x, z, y) - 0.02) { best = t; hit = { ground: 1 }; break; } if (W.blocked(x, y, z, 0.02)) { best = t; hit = { wall: 1 }; break; } } const v = cars.find((q) => y > q.pos.y + 0.1 && y < q.pos.y + q.spec.size[2] && q.gap(x, z) < 0.02); if (v) { best = t; hit = { v }; break; } }
      if (!hit) return null; hit.t = best; hit.at = new V3(from.x + dir.x * best, from.y + dir.y * best, from.z + dir.z * best); return hit;
    }
    streak(a, b) { const l = this.lines.find((q) => q.t <= 0) || this.lines[0], d = b.clone().sub(a), n = d.length(); l.position.copy(a).addScaledVector(d, 0.5); l.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); l.scale.set(0.014, n, 0.014); l.visible = true; l.t = 0.07; }
    bang(at, d, big = 1) { const G = this.G; this.flash.position.copy(at); this.flash.scale.setScalar(0.13 * big); this.flash.rotation.set(Math.random() * 6, Math.random() * 6, 0); this.flash.visible = true; this.flashT = 0.05; G.fx.puff(at.x, at.y, at.z, 0, 0.6, 0, 0.06 * big, 0.4, 0xd9d3c4, 2, -0.5); }
    fire(d) {
      const G = this.G, P = G.player, a = this.ammo(d.id); this.cool = d.fireRate; if (a) a[0]--; this.show = 0.8; this.tense = 4; const [from, dir] = this.ray(d), kind = d.special === 'ignite' ? 'flame' : d.silent ? 'bolt' : d.slot === 'shotgun' ? 'shotgun' : d.slot === 'heavy' ? 'rocket' : d.id === 'taser' ? 'zap' : 'shot'; G.sound.play(kind, { power: clamp(d.damage / 40, 0.5, 1.6) }); G.dirty(); G.event('shot', d.id); if (d.wantedOnUse && G.police) G.police.atLeast(d.wantedOnUse);
      if (kind === 'flame') { for (let i = 0; i < 2; i++) { const s = 9 + Math.random() * 3; G.fx.puff(from.x, from.y, from.z, dir.x * s, dir.y * s + 0.3, dir.z * s, 0.12, 0.75, pick([0xff8a2a, 0xffc23a, 0xe0432a]), 4, -1); } if (this.cool2 > G.time) return; this.cool2 = G.time + 0.2; for (const p of G.people.list.slice()) { const dx = p.pos.x - from.x, dz = p.pos.z - from.z, q = Math.hypot(dx, dz); if (q < d.range && Math.abs(wrap(Math.atan2(dx, dz) - Math.atan2(dir.x, dir.z))) < 0.3) this.hitOn(p, 16, { x: dx / q, z: dz / q, push: 1, by: P, gun: 1, kill: 1 }); } return; }
      if (d.id !== 'taser' && kind !== 'bolt') { this.bang(from, d, d.slot === 'shotgun' || d.damage > 60 ? 1.6 : 1); G.shake = Math.max(G.shake, clamp(d.damage * (d.pellets || 1) * 0.0028, 0.06, 0.4)); const s = P.yaw - PI / 2; G.fx.puff(from.x - dir.x * 0.4, from.y, from.z - dir.z * 0.4, Math.sin(s) * 1.6, 1.9, Math.cos(s) * 1.6, 0.025, 0.8, 0xf3b429, 0, 9); G.police && G.police.noise(P.pos.x, P.pos.z, 60); }
      if (d.id === 'rocket_launcher') { this.air.push({ kind: 'rocket', p: from.clone(), v: dir.clone().multiplyScalar(34), g: 0, t: 4, d, mesh: this.prop('grenade') }); return; } if (d.id === 'puck_launcher') { this.air.push({ kind: 'puck', p: from.clone(), v: dir.clone().multiplyScalar(30), g: 3, t: 3, d, mesh: this.prop('grenade'), bounce: 3 }); return; }
      const moving = Math.hypot(P.vel.x, P.vel.z) > 2 && !P.car, base = (d.pellets ? 0.075 : d.slot === 'smg' ? 0.03 : d.slot === 'sniper' ? 0.001 : 0.012) * (this.aim ? 0.6 : 1.3) * (moving ? 1.8 : 1) * (P.stance ? 0.7 : 1) * (this.loose || 1), dmgs = new Map(); for (let i = 0; i < (d.pellets || 1); i++) { const v = dir.clone(); v.x += (Math.random() - 0.5) * 2 * base; v.y += (Math.random() - 0.5) * 2 * base; v.z += (Math.random() - 0.5) * 2 * base; v.normalize(); const h = this.trace(from, v, d.range, P), end = h ? h.at : from.clone().addScaledVector(v, d.range); if (!d.pellets || i % 3 === 0) this.streak(from, end); if (!h) continue; if (h.p) { const o = dmgs.get(h.p) || [0, v]; o[0] += d.damage * (h.head ? 1.6 : 1); dmgs.set(h.p, o); } else if (h.q) h.q.hit(d.damage); else this.spark(h, d); }
      for (const [p, [n, v]] of dmgs) this.hitOn(p, n, { x: v.x, z: v.z, push: d.nonLethal ? 0 : 2 + Math.min(6, n * 0.05), stun: d.id === 'taser' ? 4 : 0, by: P, gun: 1, shot: !d.nonLethal && d.id !== 'taser' });
    }
    spark(h, d) { const G = this.G, a = h.at; if (h.v) { h.v.hp = Math.max(0, h.v.hp - d.damage * 0.45); G.fx.burst(a.x, a.y, a.z, 4, { size: 0.05, color: 0xffd24a, speed: 3 }); if (!G.sound.limit('ping', 60)) G.sound.play('ping'); if (h.v.ai) G.people.shout(h.v, 'dent'); G.police && h.v.id.startsWith('police') && G.police.crime('cop', a.x, a.z); if (h.v.hp <= 0 && !h.v.burnt) this.wreck(h.v); } else G.fx.burst(a.x, a.y, a.z, 3, { size: 0.07, speed: 1.4, up: 1 }); }
    /** a car with nothing left to give */
    wreck(v) { v.burnt = true; const G = this.G; setTimeout(() => { if (!G.fleet.list.includes(v) || !G.playing) return; this.explode(v.pos.x, v.pos.y + 0.7, v.pos.z, 6, 80, v); }, 1600); }
    explode(x, y, z, r, dmg, from, quiet) {
      const G = this.G, P = G.player; G.sound.play('boom', { x, z }); G.shake = Math.max(G.shake, clamp(1.4 - P.pos.distanceTo(_a.set(x, y, z)) / 40, 0.1, 1)); G.fx.burst(x, y, z, 26, { size: 0.5, speed: 7, up: 5, color: 0xff9a2a, life: 0.8, grow: 2 }); G.fx.burst(x, y, z, 18, { size: 0.6, speed: 4, up: 4, color: 0x3b3a3d, life: 1.6, grow: 2.4, g: -0.5 }); G.police && !quiet && (G.police.noise(x, z, 90), G.police.crime('boom', x, z));
      if (from !== 'sky') for (const q of this.targets) if (q.high && !q.gone && q.at.distanceTo(_a.set(x, y, z)) < r + q.r) q.hit(dmg * 2.2);
      G.throng.blast(x, z, r); for (const p of G.people.list.slice()) { const dx = p.pos.x - x, dz = p.pos.z - z, q = Math.hypot(dx, dz); if (q < r && Math.abs(p.pos.y - y) < r + 1) this.hitOn(p, dmg * (1 - (q / r) * 0.7), { x: dx / (q || 1), z: dz / (q || 1), push: 9 * (1 - q / r) + 3, up: 5, by: P, gun: 1, kill: 1 }); } for (const v of G.fleet.list) { const g = v.gap(x, z); if (g < r) { const dx = v.pos.x - x, dz = v.pos.z - z, q = Math.hypot(dx, dz) || 1, k = v.spec.tank ? 0.3 : 5; v.vel.x += (dx / q) * k * (1 - g / r); v.vel.z += (dz / q) * k * (1 - g / r); v.hp = Math.max(0, v.hp - dmg * 0.7 * (1 - g / r)); if (v.ai) G.traffic.shake(v, 6); if (v.hp <= 0 && !v.burnt && v !== from) this.wreck(v); } }
      const q = P.pos.distanceTo(_a.set(x, y, z)); if (q < r) { if (!P.car) { const k = 7 * (1 - q / r) + 2; P.fall(((P.pos.x - x) / (q || 1)) * k, ((P.pos.z - z) / (q || 1)) * k, 1.6); } this.hurt(dmg * 0.6 * (1 - (q / r) * 0.7), { pos: { x, z } }, true); }
    }
    dance(d) { const G = this.G, P = G.player.pos; G.sound.play('dhol'); for (const p of G.people.list) if (Fight.ok(p) && !p.solidGuy && p.pos.distanceTo(P) < d.range) { p.before = p.before || p.state; p.state = 'dance'; p.t = 10; p.foe = false; p.char.setFace('happy'); } }

    // ---------------------------------------------------------------- things that fly
    prop(id) { const m = ST.Arms.loose(id); this.G.scene.add(m); return m; }
    toss(d) {
      const G = this.G, P = G.player, m = this.mark, a = this.ammo(d.id); a[0]--; const from = new V3(P.pos.x + Math.sin(P.yaw) * 0.5 - Math.cos(P.yaw) * 0.1, P.pos.y + 1.6, P.pos.z + Math.cos(P.yaw) * 0.5 + Math.sin(P.yaw) * 0.1), g = 9, v = new V3(); G.sound.play('swing', { v: 0.7 }); G.dirty(); G.event('throw', d.id); this.tense = Math.max(this.tense, 1.5);
      if (d.id === 'remote_car_bomb') { this.lay(d.id, P.pos.x, P.pos.z); return; } if (m && !m.gone) { const q = Math.hypot(m.pos.x - from.x, m.pos.z - from.z), t = Math.max(0.16, q / 17); v.set((m.pos.x + (m.speed || 0) * Math.sin(m.yaw) * t - from.x) / t, (m.pos.y + 1.25 - from.y) / t + 0.5 * g * t, (m.pos.z + (m.speed || 0) * Math.cos(m.yaw) * t - from.z) / t); } else { const y = P.strafe !== null && P.strafe !== undefined ? P.strafe : P.yaw, s = Math.min(15, 5 + d.range * 0.5), up = clamp(0.28 - G.rig.pitch * 0.9, 0.05, 1); v.set(Math.sin(y) * s * Math.cos(up), s * Math.sin(up), Math.cos(y) * s * Math.cos(up)); }
      this.air.push({ kind: d.id, p: from, v, g, t: d.id === 'grenade' ? 2.4 : 5, d, mesh: this.prop(d.id), spin: 8 + Math.random() * 6, bounce: d.id === 'grenade' || d.id === 'smoke_bomb' ? 3 : 0 });
    }
    fly(dt) {
      const G = this.G, W = G.world; for (const o of this.air.slice()) {
        o.t -= dt; o.v.y -= o.g * dt; const step = o.v.length() * dt, n = Math.max(1, Math.ceil(step / 0.3)); let end = null; for (let i = 0; i < n && !end; i++) { o.p.addScaledVector(o.v, dt / n); const p = !o.hitOnce && G.people.list.find((q) => !q.gone && !q.ko && q.state !== 'down' && Math.hypot(q.pos.x - o.p.x, q.pos.z - o.p.z) < 0.42 && o.p.y > q.pos.y && o.p.y < q.pos.y + 1.95); if (p) { end = { p }; break; } const tq = this.targets.find((q) => !q.gone && q.at.distanceTo(o.p) < q.r + 0.15); if (tq) { tq.hit(o.kind === 'rocket' ? 20 : (o.d && o.d.damage) || 20); end = { wall: 1 }; break; } const v = G.fleet.list.find((q) => q !== G.player.car && o.p.y > q.pos.y && o.p.y < q.pos.y + q.spec.size[2] && q.gap(o.p.x, o.p.z) < 0.05); if (v) { end = { v }; break; } const gy = G.indoors ? 0 : W.ground(o.p.x, o.p.z, o.p.y); if (o.p.y <= gy + 0.04) { o.p.y = gy + 0.04; end = { ground: 1 }; break; } if (G.indoors ? this.wall(o.p.x, o.p.y, o.p.z, 0.05) : W.blocked(o.p.x, o.p.y, o.p.z, 0.05)) { if (G.indoors) o.p.addScaledVector(o.v, -dt / n); end = { wall: 1 }; break; } }
        o.mesh.position.copy(o.p); o.mesh.rotation.x += (o.spin || 0) * dt; o.mesh.rotation.z += (o.spin || 0) * 0.7 * dt; if (o.kind === 'rocket' || o.kind === 'diwali_rockets') G.fx.puff(o.p.x, o.p.y, o.p.z, 0, 0.3, 0, 0.14, 0.7, 0xd9d3c4, 2, -0.4); if (!end && o.t > 0) continue;
        if (this.arrive(o, end || {}, dt)) { this.air.splice(this.air.indexOf(o), 1); G.scene.remove(o.mesh); }
      }
    }
    /** it lands. True when it is finished with. */
    arrive(o, e) {
      const G = this.G, p = e.p, dir = { x: Math.sign(o.v.x) * Math.min(1, Math.abs(o.v.x) / 12), z: Math.sign(o.v.z) * Math.min(1, Math.abs(o.v.z) / 12) }, a = o.p; if (o.kind === 'rocket') { this.explode(a.x, a.y, a.z, 8, 500); return true; } if (o.kind === 'grenade') { if (o.t > 0) { o.v.multiplyScalar(-0.35); if (e.ground) { o.v.y = Math.abs(o.v.y); o.v.x *= -1; o.v.z *= -1; } return false; } this.explode(a.x, a.y, a.z, 7, 120); return true; }
      if (o.kind === 'puck') { if (p) this.hitOn(p, o.d.damage, { ...dir, push: 5, by: G.player, gun: 1 }); else if (o.bounce-- > 0 && o.t > 0) { if (e.ground) o.v.y = Math.abs(o.v.y) * 0.4; else { o.v.x *= -0.7; o.v.z *= -0.7; } return false; } return true; } if (o.kind === 'smoke_bomb') { this.clouds.push({ x: a.x, z: a.z, t: 10 }); G.sound.play('hiss'); return true; } if (o.kind === 'molotov') { this.blasts.push({ x: a.x, y: a.y, z: a.z, t: 7, n: 0 }); G.sound.play('glass'); G.police && G.police.crime('boom', a.x, a.z); return true; }
      if (o.kind === 'diwali_rockets') { G.fx.burst(a.x, a.y + 1.5, a.z, 30, { speed: 6, size: 0.12, color: pick([0xf3b429, 0xe0432a, 0x5fe08a, 0x7fb2ff]), life: 1.3, up: 4 }); G.sound.play('boom', { v: 0.4 }); G.people.startle(a.x, a.z, 'laugh'); if (G.police) G.police.distract(a.x, a.z, 8); if (p) this.hitOn(p, 15, { ...dir, push: 3, by: G.player }); return true; }
      if (o.kind === 'snowball') { G.sound.play('splat'); G.fx.burst(a.x, a.y, a.z, 9, { size: 0.08, speed: 2 }); if (p) this.hitOn(p, 1, { ...dir, push: 1.2, stun: 0.5, soft: 1, by: G.player, id: 'snowball' }); G.stats.snowballs = (G.stats.snowballs || 0) + (p ? 1 : 0); return true; }
      // a chappal: slap, tumble, and lie there waiting to be fetched
      if (p) { G.sound.play('slap'); this.hitOn(p, 2, { ...dir, push: 1.5, stun: 1, soft: 1, by: G.player, id: 'chappal' }); o.hitOnce = 1; o.v.set(-o.v.x * 0.15, 2.4, -o.v.z * 0.15); return false; } if (!e.ground) { o.v.x *= -0.2; o.v.z *= -0.2; o.hitOnce = 1; return o.t <= 0; } this.lay(o.d.id, a.x, a.z, { one: 1, y: a.y }); return true;
    }
    effects(dt) {
      const G = this.G; if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.flash.visible = false; } for (const l of this.lines) if (l.t > 0) { l.t -= dt; if (l.t <= 0) l.visible = false; }
      for (const c of this.clouds.slice()) { c.t -= dt; if (c.t <= 0) this.clouds.splice(this.clouds.indexOf(c), 1); else if (Math.random() < dt * 16) G.fx.puff(c.x + (Math.random() - 0.5) * 3, 0.6 + Math.random() * 1.4, c.z + (Math.random() - 0.5) * 3, 0, 0.25, 0, 0.8, 2.6, 0xc9ccd2, 1.4, -0.1); }
      for (const f of this.blasts.slice()) { f.t -= dt; f.n -= dt; if (f.t <= 0) { this.blasts.splice(this.blasts.indexOf(f), 1); continue; } if (Math.random() < dt * 30) { const q = Math.random() * 6.3, r = Math.random() * 1.8; G.fx.puff(f.x + Math.cos(q) * r, f.y + 0.1, f.z + Math.sin(q) * r, 0, 1.8, 0, 0.26, 0.6, pick([0xff8a2a, 0xffc23a, 0xe0432a]), 0.8, -1); } if (f.n <= 0) { f.n = 0.5; for (const p of G.people.list.slice()) if (Math.hypot(p.pos.x - f.x, p.pos.z - f.z) < 2.2) this.hitOn(p, 12, { x: 0, z: 0, push: 1, by: G.player, kill: 1 }); const P = G.player; if (!P.car && Math.hypot(P.pos.x - f.x, P.pos.z - f.z) < 2) this.hurt(8, null, true); } }
    }
    /** does smoke hide one point from another? */
    smoke(a, b) { return this.clouds.some((c) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, t = clamp(((c.x - a.x) * dx + (c.z - a.z) * dz) / l, 0, 1); return Math.hypot(a.x + dx * t - c.x, a.z + dz * t - c.z) < 2.8; }); }

    // ---------------------------------------------------------------- things on the ground
    lay(id, x, z, o = {}) { const g = new T.Group(), m = ST.Arms.loose(id), y = o.y !== undefined ? o.y : this.G.world.ground(x, z, 0); m.rotation.set(0, Math.random() * 6, id === 'chappal' ? 0 : 0.12); g.add(m); g.position.set(x, y + (o.one ? 0.04 : 0.16), z); this.G.scene.add(g); const q = { id, x, z, y, g, m, one: o.one, key: o.key, t: 0 }; this.drops.push(q); return q; }
    unlay(q) { this.drops.splice(this.drops.indexOf(q), 1); this.G.scene.remove(q.g); }
    clear() { this.targets = []; for (const q of this.drops.slice()) this.unlay(q); for (const o of this.air) this.G.scene.remove(o.mesh); this.air = []; this.clouds = []; this.blasts = []; this.swing = null; this.tense = 0; this.mark = null; this.shown = undefined; this.G.player.fight = null; this.G.player.push = null; this.flash.visible = false; }
    pickup() {
      const G = this.G, P = G.player; this.scan = (this.scan || 0) - 1; if (this.scan <= 0 && !G.indoors) { this.scan = 20; G.data.armoury.pickups.forEach((k, i) => { let x = (k.at[0] - 300) * 5, z = (k.at[1] - 180) * 5; if (k.house) { const h = G.missions.pos({ house: [x, z] }); x = h.x + Math.cos(h.yaw) * 1.6 + Math.sin(h.yaw) * 0.8; z = h.z - Math.sin(h.yaw) * 1.6 + Math.cos(h.yaw) * 0.8; } if (G.shut(x, z)) return; const d = Math.hypot(x - P.pos.x, z - P.pos.z), key = k.id + i, q = this.drops.find((o) => o.key === key), day = (this.S.picked || {})[key], ready = day === undefined || G.save.day - day >= (k.again || 1); if (d < 90 && !q && ready) this.lay(k.id, x, z, { key }); else if (q && d > 120) this.unlay(q); }); }
      for (const q of this.drops.slice()) { q.t += 0.016; if (!q.one) { q.m.rotation.y += 0.02; q.g.position.y = q.y + 0.3 + Math.sin(q.t * 3) * 0.05; } const d = Math.hypot(q.x - P.pos.x, q.z - P.pos.z); if (q.one && q.t > 60) { this.unlay(q); const a = this.ammo(q.id); if (this.own(q.id)) a[0] = Math.min(this.clip(q.id), a[0] + 1); continue; } if (d > 0.95 || P.car || P.down > 0 || (G.indoors && !q.one) || (!q.one && this.S.equipped[this.items[q.id].slot] === q.id && this.items[q.id].special !== 'breaks_after_15_hits')) continue; if (q.one) { const a = this.ammo(q.id); if (!this.own(q.id)) { this.unlay(q); continue; } a[0] = Math.min(this.clip(q.id), a[0] + 1); } else { this.S.picked = { ...(this.S.picked || {}), [q.key]: G.save.day }; const d2 = this.items[q.id], old = this.S.equipped[d2.slot]; this.give(q.id); if (!old || old === q.id) G.ui.toast(`${d2.name}. ${d2.about}`); } G.sound.play('grab'); this.unlay(q); }
    }

    // ---------------------------------------------------------------- being on the other end of it
    /** someone hits the player. from: who, or a place. */
    hurt(n, from, raw) {
      const G = this.G, P = G.player; if (G.locked || G.busy || P.health <= 0 || (G.police && G.police.held) || (P.car && P.car.spec.tank)) return; this.tense = 5; if (from && from.pos && !raw && !P.car) { const a = Math.atan2(from.pos.x - P.pos.x, from.pos.z - P.pos.z); if (this.aim && P.fight === 'block' && Math.abs(wrap(a - P.yaw)) < 1.2) { G.sound.play('block'); G.fx.burst(P.pos.x + Math.sin(a) * 0.5, P.pos.y + 1.3, P.pos.z + Math.cos(a) * 0.5, 4, { size: 0.05, color: 0xffd24a, speed: 2 }); n *= 0.22; G.event('block'); } else { P.push = { x: -Math.sin(a) * 1.8, z: -Math.cos(a) * 1.8, t: 0.12 }; P.char.squash = 0.4; } }
      n *= 1 - G.rank.has('hide'); P.hurt(n); G.shake = Math.max(G.shake, 0.18); if (P.char.talking <= 0) P.look(P.health < 35 ? 'dizzy' : 'shock', 0.6);
    }
    /** put the right thing in the hand */
    dress() {
      const G = this.G, P = G.player, id = this.id, want = (P.car && !(P.car.bike && this.show > 0 && this.now.driveBy)) || P.load || G.scene_ || (P.arms && !['call', 'phone'].includes(P.arms)) || P.arms || G.locked || P.busy || id === 'fists' || (id === 'snowball' && this.ammo(id)[0] <= 0) || (id === 'chappal' && this.ammo(id)[0] <= 0) ? null : id; if (want === this.shown) return; const C = P.char, d = this.items[want]; if (C.held.B && C.held.B.userData.gun) C.hold(null, 'B'); if (!P.load) C.hold(null, 'R'); this.shown = want; if (!want) return; const long = ST.Arms.isGun(d) && !['pistol', 'smg'].includes(d.slot) && d.id !== 'dhol'; if (long) C.hold(ST.Arms.chest(want), 'B'); else C.hold(ST.Arms.mesh(want, d), 'R');
    }
  }
  Fight.SLOTS = SLOTS; ST.Fight = Fight;
})();

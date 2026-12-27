/* Parachutes. Leave any plane or helicopter in the air with E and there is one under your seat. Fall, open it, steer it, slow down before the
   ground, land on a target, a roof or somebody's lawn. Steve at Pearson sells jumps to people without a plane. Words and numbers: data/chute.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, pick, Kit, g: G3 } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), A = ST.Air.prototype;
  const RED = 0xd3323a, WHITE = 0xf7f2e4, SETS = [[RED, WHITE], [0xf0792b, 0x24587c], [0xf5c518, 0x2f9bd0], [0x4d9a55, 0xf5e6b0], [0x7a4ac0, 0xf07ab0]];

  // ---------------------------------------------------------------- what it is made of
  /** a square canopy with cells, lines, and a small handle for each hand */
  A.canopy = function (n = 0) {
    const k = new Kit(), C = SETS[n % SETS.length], N = 9, at = (a, w) => [Math.sin(a) * 4.7, Math.cos(a) * 3.3 + 2.7, lerp(-1.35, 1.35, w)]; for (let i = 0; i < N; i++) { const a0 = -1.12 + (i * 2.24) / N, a1 = a0 + 2.24 / N; for (const [lift, c] of [[1, C[i % 2]], [0, C[(i + 1) % 2]]]) k.put(ST.surface((u, w) => { const p = at(lerp(a0, a1, u), w), f = Math.sin(w * PI) * (lift ? 0.42 : 0.06) + (lift ? Math.sin(u * PI) * 0.1 : 0); return [p[0] + Math.sin(lerp(a0, a1, u)) * f, p[1] + f + (lift ? 0.22 * (1 - w) + 0.02 : 0), p[2]]; }, 3, 5, true), c, { ol: lift ? 0.6 : 0 }); }
    for (const s of [-1, 1]) { for (const a of [1.05, 0.72, 0.38]) for (const w of [0.08, 0.5, 0.92]) { const p = at(a, w); k.bar([s * 0.2, 1.55, 0], [s * p[0], p[1], p[2]], 0.011, WHITE, { n: 4, ol: 0 }); } k.bar([s * 0.2, 1.38, 0], [s * 0.22, 1.72, 0], 0.03, 0x2b2b30, { n: 5, ol: 0.4 }); } return k.build();
  };
  /** the bag it came out of */
  A.bag = function (on) {
    const c = this.G.player.char; if (!on) { if (this.sack) this.sack.removeFromParent(); return; } if (!this.sack) { const k = new Kit(); k.rbox(0, -0.2, 0, 0.34, 0.46, 0.18, 0.07, 0x2f6fb0); k.box(0, -0.02, -0.095, 0.24, 0.05, 0.02, 0xf5c518, { ol: 0.3 }); k.box(0, -0.12, -0.095, 0.24, 0.05, 0.02, 0xf5c518, { ol: 0.3 }); for (const s of [-1, 1]) k.box(s * 0.13, -0.12, 0.16, 0.05, 0.42, 0.24, 0x2b2b30, { ol: 0.4 }); this.sack = k.build(); } if (this.sack.parent !== c.b.spine) { c.b.spine.add(this.sack); this.sack.position.set(0, 0.3, -0.24); } this.sack.visible = true;
  };

  // ---------------------------------------------------------------- out of the door
  /** leaving an aircraft that is not on the ground. They all carry a parachute */
  A.bail = function (v) {
    const G = this.G, P = G.player, h = v.height, R = G.data.chute; if (this.chute) return; if (h < R.low) { G.sound.play('no'); G.ui.toast(this.R.say.lowjump, 3); return; }
    v.lift = 0; const vel = v.vel.clone().setY(v.vy || 0), side = v.at(v.hw + 1.6, -0.5, new V3()); P.leave(true); G.onLeave(v); P.pos.copy(side).setY(v.pos.y + 0.5); P.yaw = P.head = v.yaw; v.on = true; v.hold = true; v.keep = true; this.loose.push(v); v.loose = 0; this.dive(vel); if (v.hp > 0 && document.getElementById('teach').hidden) G.ui.toast(pick(R.bye), 4);
  };
  /** what would stop you: the street, a roof, or the lake */
  A.floor_ = function (p) { const G = this.G, g = Math.max(G.world.ground(p.x, p.z, p.y), -1.1), u = G.jet.under(p); return u > -0.19 ? Math.max(u, g) : g; };
  /** the roof you are about to be above */
  A.ahead_ = function (D, t) { const p = this.G.player.pos; return this.floor_({ x: p.x + D.v.x * t, y: p.y, z: p.z + D.v.z * t }); };
  /** vel: how you left. Works from planes, helicopters, towers and bad decisions. */
  A.dive = function (vel) {
    const G = this.G, P = G.player, D = (this.chute = { v: vel ? new V3(vel.x, 0, vel.z).multiplyScalar(0.8) : new V3(), vy: vel ? clamp(vel.y || 0, -20, 4) : 0, open: 0, g: null, t: 0, y0: P.pos.y, fell: 0, hang: 0, roll: 0, pitch: 1.2, held: 0, body: { G, v: null } }); D.body.v = D.v; P.swim = false; P.air = true; P.vy = 0; P.stance = 0; P.vel.set(0, 0, 0); P.arms = null; G.sound.play('whoosh'); this.bag(true); G.rig.behind && !G.scene_ && G.rig.behind(false); if (!G.missions.now || !this.S.flags.dived) { if ((this.S.flags.dived = (this.S.flags.dived || 0) + 1) < 4) G.tip('dive', 9); } P.ridden = (dt) => this.fall_(D, dt);
  };
  A.fall_ = function (D, dt) {
    const G = this.G, P = G.player, I = G.I, p = P.pos, R = G.data.chute, F = R.fall, K = R.air, stop = G.locked, cy = G.rig.yaw, ix = stop ? 0 : I.x, iy = stop ? 0 : I.y, lift = stop ? 0 : I.lift, fast = !stop && (lift < 0 || I.run); D.t += dt; let floor = this.floor_(p), h = (D.h = p.y - floor); const jump = I.jump; I.jump = I.duck = false;
    if (!D.open) {
      if (jump && D.t > 0.45) this.pull(D, false); else if (D.t > 0.6 && p.y - Math.max(floor, this.ahead_(D, 0.7), this.ahead_(D, 1.4)) < Math.max(F.auto, -D.vy * 0.95)) this.pull(D, true); D.fell += dt; const wx = Math.sin(cy) * iy - Math.cos(cy) * ix, wz = Math.cos(cy) * iy + Math.sin(cy) * ix, l = Math.hypot(wx, wz), sp = fast ? F.rush : F.glide; D.v.x = damp(D.v.x, wx * sp, l > 0.1 ? 1.3 : 0.5, dt); D.v.z = damp(D.v.z, wz * sp, l > 0.1 ? 1.3 : 0.5, dt); const most = fast ? F.dive : F.sink; D.vy = D.vy < -most ? damp(D.vy, -most, 1.2, dt) : Math.max(-most, D.vy - 15 * dt); if (l > 0.2) P.head = Math.atan2(wx, wz);
      D.pitch = damp(D.pitch, fast ? 2.3 : 1.35 + (l > 0.2 ? 0.2 : 0), 4, dt); D.roll = damp(D.roll, clamp(wrap(P.head - P.yaw), -1, 1) * -0.8, 5, dt); if (Math.random() < dt * 34) { const a = Math.random() * 6.28, r = 1.2 + Math.random() * 3.4; G.fx.puff(p.x + Math.cos(a) * r, p.y - 7 - Math.random() * 6, p.z + Math.sin(a) * r, D.v.x * 0.9, D.vy * 0.25, D.v.z * 0.9, 0.05, 0.55, 0xffffff, 0.2, 0); }
    } else {
      D.open = Math.min(1, D.open + dt * 1.6); const up = lift > 0 || iy < -0.4, brake = up && !fast; D.held = brake ? D.held + dt : Math.max(0, D.held - dt * 0.7); const flare = brake && D.held < K.flaretime, sp = K.speed + K.push * Math.max(0, iy) + (fast ? 3 : 0) - (brake ? (flare ? 3.4 : 4.6) : 0), sink = brake ? (flare ? K.flare : K.brake) : K.sink + Math.max(0, iy) * 1.2 + (fast ? K.drop : 0);
      P.head = wrap(P.head - ix * K.turn * (fast ? 1.6 : 1) * dt); D.v.x = damp(D.v.x, Math.sin(P.head) * sp, 1.7, dt); D.v.z = damp(D.v.z, Math.cos(P.head) * sp, 1.7, dt); D.vy = damp(D.vy, -sink, D.open < 0.9 ? 4.2 : flare ? 3.4 : 2, dt); D.pitch = damp(D.pitch, brake ? -0.22 : Math.max(0, iy) * 0.16 + (fast ? 0.2 : 0.04), 3, dt); D.roll = damp(D.roll, ix * (fast ? 0.62 : 0.34), 3, dt); D.hang += dt; if (h > 40 && D.hang > 0.6 && !D.told && !G.missions.now) { D.told = 1; if ((this.S.flags.hung = (this.S.flags.hung || 0) + 1) < 4) G.tip('canopy', 10); }
    }
    const n = Math.max(1, Math.ceil((Math.hypot(D.v.x, D.v.z) * dt) / 0.4)), x0 = D.v.x, z0 = D.v.z; for (let i = 0; i < n; i++) { p.x += (D.v.x * dt) / n; p.z += (D.v.z * dt) / n; G.jet.bump.call(D.body, p); } if (D.open && Math.hypot(D.v.x - x0, D.v.z - z0) > 2.4 && Math.hypot(D.v.x, D.v.z) > 0.5) P.head = Math.atan2(D.v.x, D.v.z); G.fence(p); p.y += D.vy * dt; P.yaw = ST.dampAngle(P.yaw, P.head, D.open ? 7 : 4, dt); P.vel.set(D.v.x, 0, D.v.z);
    Object.assign(P.char.pose, { air: D.open ? 0 : 1, sit: 0, legYaw: 0, climb: 0, crouch: 0, crawl: 0, speed: 0, back: 1, tilt: 0, lean: D.open ? 0.05 : 0, arms: D.open ? 'up' : fast ? 'hipsy' : 'wide' }); P.root.position.copy(p); P.root.rotation.set(D.pitch, P.yaw, D.roll, 'YXZ');
    if (D.g) { const k = ST.smooth(0, 1, D.open); D.g.position.copy(p); D.g.rotation.set(D.pitch * 0.8, P.yaw, D.roll * 1.15 + Math.sin(D.t * 1.7) * 0.02, 'YXZ'); D.g.scale.set(0.2 + 0.8 * k, 0.35 + 0.65 * k, 0.25 + 0.75 * k); }
    floor = this.floor_(p); h = D.h = p.y - floor; const far = h > 30 || (this.far && h > 18); if (far !== !!this.far || (far && G.world.q !== this.wq)) this.wide(far); this.over_(p); if (!D.open) G.missions.meter('Height', `${Math.max(0, Math.round(h))} m`, clamp(h / Math.max(40, D.y0), 0, 1), h < 90); if (h <= 0.05) this.down_(D, floor);
  };
  A.pull = function (D, auto) { const G = this.G, P = G.player; D.open = 0.01; D.g = this.canopy(G.stats.jumps || 0); G.scene.add(D.g); G.sound.play('thud'); G.sound.play('whoosh'); G.shake = 0.4; P.head = Math.hypot(D.v.x, D.v.z) > 3 ? Math.atan2(D.v.x, D.v.z) : P.yaw; D.auto = auto; G.missions.meter(); if (!G.missions.now && (auto || document.getElementById('teach').hidden)) G.ui.toast(auto ? G.data.chute.auto : pick(G.data.chute.open), 3.2); G.event('chute'); };
  /** the ground, from above */
  A.down_ = function (D, floor) {
    const G = this.G, P = G.player, p = P.pos, R = G.data.chute, hard = -D.vy, wet = G.map.inLake(p.x, p.z) && floor < -0.9, S = G.stats, high = Math.round(D.y0 - floor), roof = floor > 2.5; this.spare = floor > 8; if (wet) this.settle_(D, 1); else this.settle_(D, 0); this.land_(); if (!G.missions.lessonOn) G.ui.teach(null); p.y = wet ? -1.25 : floor; P.vel.set(D.v.x * 0.5, 0, D.v.z * 0.5); P.vy = 0; P.air = false; P.head = P.yaw; S.jumps = (S.jumps || 0) + 1; S.fell = (S.fell || 0) + high; if (this.far) this.wide(false);
    if (wet) { if (!G.missions.now) G.ui.toast(R.wet, 4); G.event('landed'); return; } G.fx.burst(p.x, p.y + 0.1, p.z, 14, { size: 0.14, speed: 2.4, up: 1.4 }); const crash = hard > R.hard || !D.open;
    if (crash) { P.fall(D.v.x, D.v.z, 1.6); P.hurt((hard - R.hard + 2.4) * 3.4); G.sound.play('thud'); } else { P.char.squash = hard < R.soft ? 0.4 : 1; G.sound.play('land'); } G.event('landed'); if (this.ondown) this.ondown(p); if (G.missions.now) return;
    const hit = G.drops.landed(p, D); if (!hit) G.ui.toast(crash ? pick(R.tumble) : roof ? R.roof : hard < R.soft ? R.tip : R.lost.replace('%m', high).replace('%s', D.fell.toFixed(1)), 5); const q = !roof && G.people.list.find((a) => !a.gone && !a.foe && !a.ko && a !== P && hop(a.pos, p) < 13 && !a.actor); if (q) setTimeout(() => !q.gone && G.playing && G.fx && G.people.say_(q, pick(R.folk)), 700); G.dirty();
  };
  /** the canopy comes down after you, folds up and is gone */
  A.settle_ = function (D, wet) { const g = D.g, G = this.G; if (!g) return; D.g = null; const s = Math.sin(D.v.x || D.v.z ? Math.atan2(D.v.x, D.v.z) : G.player.yaw), c = Math.cos(D.v.x || D.v.z ? Math.atan2(D.v.x, D.v.z) : G.player.yaw), y0 = g.position.y; let t = 0; G.ticks.push((dt) => { t += dt; const k = clamp(t / (wet ? 2.2 : 1.3), 0, 1); g.rotation.x = lerp(0, 1.5, ST.smooth(0, 1, k)); g.position.x += s * dt * 2.4 * (1 - k); g.position.z += c * dt * 2.4 * (1 - k); g.position.y = y0 + 0.1; g.scale.set(1 - k * 0.25, 1 - k * 0.72, 1); if (k < 1 && G.playing) return false; g.removeFromParent(); g.traverse((m) => m.isMesh && m.geometry.dispose()); return true; }); };
  { const old = A.land_; A.land_ = function () { this.bag(false); old.call(this); }; }
  // a quiet word with the crowd: a bubble without a sound
  ST.People.prototype.say_ = function (p, text) { const G = this.G; p.char.speak(1.8, 'shock'); if (G.ui.bubble) G.ui.bubble(p, text); };
  { const old = A.flight; A.flight = function (v, dt) { old.call(this, v, dt); if (v.aloft && v.height > 55 && !this.G.missions.now && !this.S.flags.bailtip) { this.S.flags.bailtip = 1; this.G.tip('bail', 10); } }; }

  // ================================================================== targets on the ground, and Steve
  class Drops {
    constructor(G) { this.G = G; this.R = G.data.chute; this.t = 0; this.made = {}; this.busy = false; this.zones = this.R.zones; }
    get S() { return this.G.save; }
    open(z) { const G = this.G, d = G.map.districtAt(z.at[0], z.at[1]); return this.S.mission >= (z.needs || 1) && !(d && G.maps.closed(d)); }
    clear() { this.G.people.dismiss('steve'); }
    /** painted on the ground, with a light above it that only people in the sky can see */
    paint(z) {
      const G = this.G, y = (z.y = Math.max(0, G.world.ground(z.at[0], z.at[1], 3))), g = new T.Group(); if (!this.tex) { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), ring = (r, f) => { q.fillStyle = f; q.beginPath(); q.arc(256, 256, r, 0, PI * 2); q.fill(); }; ring(254, '#d3323a'); ring(244, '#f7f2e4'); ring(186, '#d3323a'); ring(146, '#f7f2e4'); ring(106, '#2f6fb0'); ring(72, '#f7f2e4'); ring(38, '#f5c518'); q.fillStyle = '#2b2622'; q.font = `700 40px ${ST.FONT || 'sans-serif'}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(this.R.sign[0], 256, 42); q.font = `600 19px ${ST.FONT || 'sans-serif'}`; q.fillText(this.R.sign[1], 256, 476); this.tex = new T.CanvasTexture(c); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4; this.mat = new T.MeshLambertMaterial({ map: this.tex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); this.ray = new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, fog: false }); }
      const m = new T.Mesh(new T.CircleGeometry(this.R.rings[2][0], 40).rotateX(-HALF), this.mat); m.position.y = 0.07; m.renderOrder = 2; g.add(m); const b = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 170, 18, 1, true).translate(0, 85, 0), this.ray); b.visible = false; g.add(b); const k = new Kit(); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.78, r = this.R.rings[2][0] + 0.6; k.cyl(Math.sin(a) * r, 0, Math.cos(a) * r, 0.03, 0.04, 2, WHITE, { n: 6 }); k.box(Math.sin(a) * r + 0.36, 1.45, Math.cos(a) * r, 0.7, 0.5, 0.04, i % 2 ? RED : 0xf5c518, { ol: 0.6 }); } g.add(k.build()); g.position.set(z.at[0], y, z.at[1]); G.scene.add(g); return (this.made[z.id] = { g, b });
    }
    get sky() { const A1 = this.G.air; return !!(A1.chute || A1.up || this.G.jet.high); }
    update(dt) {
      if ((this.t -= dt) > 0) return; this.t = 0.4; const G = this.G, F = G.focus, sky = this.sky && !G.indoors && !G.missions.now; for (const z of this.zones) { const d = Math.hypot(z.at[0] - F.x, z.at[1] - F.z), on = this.open(z) && !G.indoors && d < (sky ? 1100 : 230); let q = this.made[z.id]; if (on && !q) q = this.paint(z); if (q) { q.g.visible = on; q.b.visible = on && sky; } }
      const s = G.map.places.skyschool, a = G.people.actors.steve, d = s ? Math.hypot(s.x - F.x, s.z - F.z) : 1e9, near = !G.indoors && !G.missions.now && d < 120 && !G.busy; if (near && !a && s.stand) G.people.actor('steve', 'steve', s.stand.x, s.stand.z, s.stand.yaw, {}).char.pose.arms = 'hipsy'; else if (a && !near && !G.busy) G.people.dismiss('steve');
    }
    marks() { return this.zones.filter((z) => this.open(z)).map((z) => ({ x: z.at[0], z: z.at[1], icon: 'chute', kind: 'fun', name: this.R.map.replace('%n', z.name), about: `${z.about}. ${this.R.maptext}` })); }
    /** how close was it? */
    landed(p, D) {
      const G = this.G, S = this.S, R = this.R, z = this.zones.find((q) => this.open(q) && Math.hypot(q.at[0] - p.x, q.at[1] - p.z) < R.rings[2][0] && p.y < (q.y || 0) + 1.5); this.school(); if (!z) return false; const d = Math.hypot(z.at[0] - p.x, z.at[1] - p.z), r = R.rings.find((q) => d <= q[0]), L = (S.drops = S.drops || {}), was = L[z.id]; G.stats.dropbest = Math.min(G.stats.dropbest === undefined ? 1e9 : G.stats.dropbest, Math.round(d * 10) / 10); if (was === S.day) { G.sound.play('goal'); G.ui.toast(R.again, 5); return true; }
      L[z.id] = S.day; G.pay(r[1]); G.sound.play('passed'); G.ui.banner(z.name, r[2], `${d.toFixed(1)} m from the middle: ${money(r[1])}. ${r[3]}`, 'done', 5); if (was === undefined) S.respect += 3; G.store(true); return true;
    }
    school() { const G = this.G, S = this.S, R = this.R.steve; if (!this.lesson) return; this.lesson = false; S.flags.steve = (S.flags.steve || 0) + 1; if (S.flags.steve >= R.free && !S.items.chute) { S.items.chute = 1; setTimeout(() => G.playing && G.ui.toast(R.gift, 8), 3500); } G.dirty(); }
    door(p) { const G = this.G, s = G.map.places.skyschool; if (!s || !s.door || G.player.car || G.missions.now || hop(s.door, p) > 2.6) return null; return { label: this.R.steve.label, run: () => this.ask() }; }
    ask() {
      const G = this.G, R = this.R.steve, S = this.S; if (G.busy || G.air.chute) return; if (G.police.stars) { G.sound.play('no'); G.ui.toast(R.stars, 5); return; } const L = this.zones.filter((z) => z.id !== 'pearson' && this.open(z)), z = L[(S.day + (S.flags.steve || 0)) % L.length], go = (q, n) => () => { if (S.cash < n) { G.sound.play('no'); G.ui.toast(R.poor, 4); return; } G.pay(-n); G.sound.play('till'); this.jump(q); };
      G.sound.play('ui'); G.setPaused(true); G.ui.choice(R.title, `${R.text} ${pick(R.lines)}`, [[R.here.replace('%p', money(R.price)), go(this.zones[0], R.price)], [R.there.replace('%n', z.name).replace('%p', money(R.far)), go(z, R.far)], [R.no, () => G.ui.toast(pick(R.bye), 4)]]);
    }
    async jump(z) { const G = this.G, R = this.R.steve, P = G.player; let a = Math.random() * 6.28; for (let i = 0; i < 12; i++, a += 0.52) { const d = G.map.districtAt(z.at[0] - Math.sin(a) * 150, z.at[1] - Math.cos(a) * 150); if (!(d && G.maps.closed(d))) break; } G.busy = true; await G.ui.wipe(R.door[0], R.door[1], () => { const x = z.at[0] - Math.sin(a) * 150, w = z.at[1] - Math.cos(a) * 150; P.warp(x, w, a); G.settle(); P.pos.y = R.high; G.air.dive(new V3(Math.sin(a) * 24, 0, Math.cos(a) * 24)); P.yaw = P.head = a; G.rig.behind(true); this.lesson = true; }, 700); G.busy = false; }
  }
  ST.Drops = Drops;

  /** a folding table, a windsock and a man in an orange suit */
  ST.City.prototype.skyschool = function (p, id) {
    const R = this.shops.chute.steve, yaw = p.yaw || 0; this.take(p.x, p.z, 9, 6, yaw); this.door(id, p.x, p.z, yaw, 2.6, 6); const s = Math.sin(yaw), c = Math.cos(yaw), at = (u, v) => ({ x: p.x + u * c + v * s, z: p.z - u * s + v * c }); p.stand = { ...at(0, 0.1), yaw };
    this.add(p.x, p.z, yaw, (k) => { k.box(0, 0, -2, 7.4, 3, 1.1, 0x24587c); k.box(0, 3, -2, 7.8, 0.16, 1.5, 0xf0792b); this.solid(k, 0, -2, 7.4, 1.1, 3); }, (k) => {
      k.sign(R.sign, -1.5, 1.7, -1.42, 3.9, 1.7, { bg: '#f0792b', fg: '#fff6e0', edge: '#fff6e0' }); k.sign(R.board, 2.2, 1.7, -1.42, 2.3, 1.5, { bg: '#fff6e0', fg: '#24587c' }); k.box(0, 0.05, 1, 2.6, 0.76, 0.7, 0x8a5a34); k.box(0, 0.81, 1, 2.8, 0.05, 0.86, 0xf7f2e4, { ol: 0.7 }); for (let i = 0; i < 3; i++) { k.rbox(-0.85 + i * 0.62, 0.86, 1, 0.36, 0.44, 0.24, 0.07, [0xd3323a, 0x2f6fb0, 0x4d9a55][i]); k.box(-0.85 + i * 0.62, 1.1, 1.13, 0.26, 0.05, 0.02, 0xf5c518, { ol: 0.3 }); } k.cyl(1, 0.86, 1, 0.07, 0.06, 0.16, 0xffffff, { n: 10, ol: 0.5 }); this.solid(k, 0, 1, 2.8, 0.8, 1.1, -1, 1);
      k.cyl(3.8, 0, 1.4, 0.06, 0.09, 5.2, 0xf7f2e4, { n: 8 }); for (let i = 0; i < 5; i++) k.put(G3.cyl(0.4 - i * 0.05, 0.36 - i * 0.05, 0.5, 14), i % 2 ? 0xf7f2e4 : 0xf0792b, { p: [4.2 + i * 0.48, 5 - i * 0.05, 1.4], r: [0, 0, HALF + 0.1], ol: 0.6 }); this.post(k, 3.8, 1.4, 0.16, 5.2); for (const s1 of [-1, 1]) for (let i = 0; i < 2; i++) k.rbox(-3.3 + i * 0.9, 0, 0.2 + s1 * 0.5, 0.6, 0.42, 0.5, 0.08, 0x3a4048, { ol: 0.6 });
    });
  };
})();

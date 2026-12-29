/* Jestermaxxing. Coach Chisel has found out that people only watch when he falls over, so now he is funny. He clowns around Yonge and Dundas
   with Speaker Boy, a man who dances with a speaker on his head and is really good at it. You film the first half. Then they pull you into the
   picture, Bunty holds the phone, and you dance: watch Speaker Boy, then do the same, on the beat.
   It is the same livestream as on King Street (js/stream.js) with a second show in it. Every word is in data/jester.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, esc, clamp, lerp, wrap, damp, dampAngle } = ST, PI = Math.PI, HALF = PI / 2, V3 = T.Vector3, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sin = Math.sin, cos = Math.cos, num = (n) => Math.round(n).toLocaleString('en-CA'), put = (s, o) => s.replace(/%(\w)/g, (_, k) => (o[k] === undefined ? '' : o[k]));
  const BLACK = 0x26232c, SOFT = 0x3b3742, RED = 0xe0403a, GOLD = 0xf5c518, BLUE = 0x4fd8ff, _v = new V3(), _w = new V3();

  // ================================================================== the speaker. It goes on a head
  let box = null, cone = null;
  ST.boomhat = () => {
    if (!box) {
      const k = new Kit(); k.rbox(0, 0, 0, 0.56, 0.34, 0.27, 0.05, BLACK); k.box(0, 0.022, 0.13, 0.5, 0.3, 0.02, SOFT, { ol: 0 }); k.box(0, 0.015, 0.142, 0.52, 0.012, 0.006, RED, { ol: 0 }); k.box(0, 0.315, 0.142, 0.52, 0.012, 0.006, RED, { ol: 0 });
      for (const s of [-1, 1]) k.bar([s * 0.17, 0.34, 0], [s * 0.17, 0.41, 0], 0.014, SOFT); k.bar([-0.18, 0.41, 0], [0.18, 0.41, 0], 0.017, SOFT); k.box(0, 0.26, 0.144, 0.1, 0.03, 0.008, GOLD, { ol: 0 }); for (const q of k.parts) q.snow = 0; box = k.build();
      const c = new Kit(); c.put(Geo.ring(0.105, 0.017, 8, 28), BLUE, { p: [0, 0, 0], ol: 0.4 }); c.put(Geo.cyl(0.098, 0.098, 0.012, 26), 0x17151b, { r: [HALF, 0, 0], ol: 0 }); c.put(Geo.ring(0.066, 0.008, 6, 22), SOFT, { p: [0, 0, 0.008], ol: 0 }); c.put(Geo.ball(1, 14, 8), RED, { p: [0, 0, 0.008], s: [0.036, 0.036, 0.018], ol: 0.4 }); for (const q of c.parts) q.snow = 0; cone = c.build();
    }
    const g = new T.Group(), b = box.clone(); g.add(b); g.cones = [-1, 1].map((s) => { const c = cone.clone(); c.position.set(s * 0.145, 0.155, 0.147); g.add(c); return c; }); return g;
  };
  /** the speaker breathes with the beat */
  const pump = (h, b, k) => { if (!h) return; const p = Math.pow(Math.max(0, cos(b * 2 * PI)), 3) * k; for (const c of h.cones) c.scale.setScalar(1 + p * 0.2); const z = h.big || 1; h.scale.set(z * (1 + p * 0.03), z * (1 - p * 0.05), z * (1 + p * 0.03)); };

  // ================================================================== how people dance. b: beats, k: how much, sh: how wide the shoulders are
  const zero = () => [0, 0, 0, 0];
  const LOOSE = {
    /** one hand up at the speaker, the other out to the side, and the hips do the talking */
    speaker(P, b, k, sh) { const s = sin(b * PI), d = cos(b * 2 * PI) * 0.5 + 0.5; P.hr = [-0.2, 0.44, 0.04]; P.pr = [-1, 0.1, 0]; P.hl = [sh + 0.47, -0.1 + s * 0.13 * k, 0.12 + cos(b * PI) * 0.06]; P.pl = [0.2, -1, -0.2]; P.crouch = d * 0.34 * k; P.tilt = s * 0.15 * k; P.twist = -s * 0.16 * k; P.turn = sin(b * HALF) * 0.3 * k; P.step = s > 0 ? [-0.5 * s * k, 0.75 * s * k, 0, 0] : [0, 0, 0.5 * s * k, -0.75 * s * k]; },
    /** what everybody does who came with a coat on */
    bop(P, b, k, sh) { const s = sin(b * PI), d = cos(b * 2 * PI) * 0.5 + 0.5; P.hl = [sh + 0.1, -0.22 + s * 0.14 * k, 0.26]; P.hr = [-sh - 0.1, -0.22 - s * 0.14 * k, 0.26]; P.pl = [1, -0.8, -0.3]; P.pr = [-1, -0.8, -0.3]; P.crouch = d * 0.28 * k; P.tilt = s * 0.09 * k; P.twist = s * 0.2 * k; P.turn = 0; P.step = zero(); },
    chicken(P, b, k, sh) { const s = Math.abs(sin(b * 2 * PI)), n = sin(b * PI); P.hl = [sh - 0.06, -0.16, 0.12]; P.hr = [-sh + 0.06, -0.16, 0.12]; P.pl = [1, -0.9 + s * 1.7, -0.1]; P.pr = [-1, -0.9 + s * 1.7, -0.1]; P.crouch = 0.4 + s * 0.2; P.tilt = n * 0.1; P.lean = 0.3; P.turn = n * 0.5; P.step = n > 0 ? [-0.7 * n, 0.9 * n, 0, 0] : [0, 0, 0.7 * n, -0.9 * n]; },
    floss(P, b, k, sh) { const s = sin(b * PI * 2 + 0.4), z = cos(b * PI) > 0 ? 0.24 : -0.16; P.hl = [0.16 + s * 0.4, -0.42, z]; P.hr = [-0.16 + s * 0.4, -0.42, z]; P.pl = [1, 0, -0.5]; P.pr = [-1, 0, -0.5]; P.tilt = -s * 0.17 * k; P.crouch = 0.14; P.twist = 0; P.turn = 0; P.step = zero(); P.rate = 34; },
    /** Coach Chisel dances like something that is being delivered. Always a little late */
    fridge(P, b, k, sh) { const n = Math.floor(b - 0.32), q = ((n % 4) + 4) % 4, A = [[0.44, -0.08, 0.08], [0.1, 0.4, 0.06]], up = q % 2; P.hl = [sh + A[up][0], A[up][1], A[up][2]]; P.hr = [-sh - A[1 - up][0], A[1 - up][1], A[1 - up][2]]; P.pl = up ? [1, 0, 0] : [0, -1, 0]; P.pr = up ? [0, -1, 0] : [-1, 0, 0]; P.crouch = 0; P.tilt = (q - 1.5) * 0.055; P.twist = 0; P.turn = [-0.35, 0.35, 0.35, -0.35][q]; P.step = zero(); P.rate = 40; },
    /** he opens. He closes. That is the whole dance */
    door(P, b, k, sh) { const o = Math.floor(b / 2) % 2; P.hl = o ? [sh + 0.42, -0.12, 0.2] : [0.06, -0.12, 0.42]; P.hr = o ? [-sh - 0.42, -0.12, 0.2] : [-0.06, -0.12, 0.42]; P.pl = [0.5, -1, 0]; P.pr = [-0.5, -1, 0]; P.crouch = 0; P.tilt = 0; P.twist = 0; P.turn = 0; P.step = zero(); P.rate = 9; },
    /** thirty-one kilos on top of a very expensive neck */
    wobble(P, b, k, sh) { const s = sin(b * PI * 0.8), t = sin(b * PI * 1.3); P.hl = [0.24, 0.42, 0.02]; P.hr = [-0.24, 0.42, 0.02]; P.pl = [1, 0, 0]; P.pr = [-1, 0, 0]; P.crouch = 0.55 + 0.2 * k * Math.abs(t); P.tilt = s * 0.24 * k; P.lean = t * 0.14 * k; P.twist = 0; P.turn = t * 0.5 * k; P.step = s > 0 ? [-0.5 * s, 0.6 * s, 0, 0] : [0, 0, 0.5 * s, -0.6 * s]; },
    // four moves everybody can learn. Left is the left of the picture: the dancer's own right
    left(P, b, k, sh) { const d = cos(b * 2 * PI) * 0.5 + 0.5; P.hr = [-sh - 0.46, 0.04, 0.1]; P.hl = [-0.06, -0.12, 0.3]; P.pr = [-0.2, -1, -0.2]; P.pl = [1, -0.4, 0]; P.tilt = 0.24; P.crouch = 0.15 + d * 0.2; P.turn = -0.3; P.twist = 0; P.step = [0, 0.1, 0, 0]; P.wide = 0.1; },
    right(P, b, k, sh) { const d = cos(b * 2 * PI) * 0.5 + 0.5; P.hl = [sh + 0.46, 0.04, 0.1]; P.hr = [0.06, -0.12, 0.3]; P.pl = [0.2, -1, -0.2]; P.pr = [-1, -0.4, 0]; P.tilt = -0.24; P.crouch = 0.15 + d * 0.2; P.turn = 0.3; P.twist = 0; P.step = [0, 0, 0, 0.1]; P.wide = 0.1; },
    up(P, b, k, sh, u) { P.hl = [0.24, 0.46, 0.06]; P.hr = [-0.24, 0.46, 0.06]; P.pl = [1, 0, 0]; P.pr = [-1, 0, 0]; P.tilt = 0; P.crouch = 0; P.turn = 0; P.twist = 0; P.lift_ = sin(clamp(u, 0, 1) * PI) * 0.3; P.step = [-0.5, 1, 0.1, 0.5]; },
    down(P, b, k, sh) { const s = sin(b * 4 * PI); P.hl = [sh + 0.04, -0.46, 0.34]; P.hr = [-sh - 0.04, -0.46, 0.34]; P.pl = [1, 0, 0]; P.pr = [-1, 0, 0]; P.tilt = s * 0.08; P.crouch = 1; P.turn = s * 0.24; P.twist = 0; P.lean = 0.1; P.step = zero(); P.wide = 0.2; },
    spin(P, b, k, sh, u) { P.hl = [sh + 0.3, 0.1, 0]; P.hr = [-sh - 0.3, 0.1, 0]; P.pl = [0, -1, 0]; P.pr = [0, -1, 0]; P.tilt = 0; P.crouch = 0.2; P.twist = 0; P.turn = clamp(u, 0, 1) * 2 * PI; P.step = [-0.6, 1.2, 0, 0]; },
    oops(P, b, k, sh) { const s = sin(b * 9); P.hl = [sh + 0.36, 0.14 + s * 0.2, 0.1]; P.hr = [-sh - 0.36, 0.14 - s * 0.2, 0.1]; P.pl = [0, -1, 0]; P.pr = [0, -1, 0]; P.tilt = s * 0.2; P.lean = -0.2; P.crouch = 0.3; P.turn = s * 0.2; P.twist = 0; P.step = [-0.8, 0.3, 0, 0.2]; },
  };
  const STEPS = ['left', 'down', 'up', 'right'], ARROW = ['◀', '▼', '▲', '▶'];
  const groove = (c, how, b, k = 1, u = 0) => { const P = c.pose; P.arms = 'free'; P.lean = 0; P.wide = 0; P.lift_ = 0; P.rate = 20; LOOSE[how](P, b, k, c.spec.shoulder, u); P.up = P.lift_; };
  const still = (c, arms = 'swing') => { const P = c.pose; P.arms = arms; P.crouch = P.tilt = P.twist = P.lean = P.turn = P.up = P.wide = 0; P.step = null; };
  ST.groove = groove; ST.ungroove = still;

  // ================================================================== what goes wrong
  const DO = {
    boomchee(r) { const G = this.G; this.big('spin', 1.2); G.sound.play('chime', { v: 0.6 }); this.hearts(8); r.punch = 1; return 1.1; },
    door(r) { r.how.c = 'door'; return 3.4; },
    /** fourteen eggs a day. One of them was waiting */
    cough(r) {
      const G = this.G, c = r.c, e = ST.streamProp('egg'); still(c.char, 'facepalm'); c.char.setFace('shock'); r.how.c = null; G.sound.play('pour', { v: 0.4 }); r.fx.push(this.later(0.9, () => {
        G.sound.play('jump'); c.char.squash = 1; const a = c.yaw, o = r.acts[r.i].o, x0 = c.pos.x + sin(a) * 0.2, y0 = c.pos.y + 1.5, z0 = c.pos.z + cos(a) * 0.2, x1 = o ? o.pos.x : x0 + 1.4, z1 = o ? o.pos.z + 0.15 : z0, y1 = c.pos.y + (o ? 1.62 : 0.05); G.scene.add(e); r.junk.push(e); e.scale.setScalar(1.25); this.clipOn(4.6); let t = 0;
        r.fx.push((dt) => { t += dt; const u = Math.min(1, t / 0.75); e.position.set(lerp(x0, x1, u), lerp(y0, y1, u) + sin(u * PI) * 0.9, lerp(z0, z1, u)); e.rotation.x += dt * 11; if (u < 1) return false; e.rotation.set(0, 0, 0); G.sound.play('ding'); if (o) { o.char.squash = 0.9; o.char.setFace('shock'); } e.position.y = y1 + 0.1; let q = 0; r.fx.push((d) => { q += d; if (q < 1.6) return false; const k = q - 1.6; e.position.y = Math.max(c.pos.y + 0.05, y1 + 0.1 - k * k * 6); e.position.z = z1 + k * 0.5; if (e.position.y > c.pos.y + 0.06) return false; G.sound.play('splat'); return true; }); return true; });
      })); return 2.6;
    },
    /** it finds the nearest phone. The nearest phone is Todd's */
    link(r) { const G = this.G; this.mute(true); G.sound.play('beep'); r.fx.push(this.later(0.45, () => G.sound.play('chime'))); r.how.s = r.how.c = null; still(r.b.char, 'hands'); r.b.char.setFace('shock'); return 1; },
    panic(r) { const G = this.G, c = r.c; still(c.char, 'flail'); c.char.setFace('shock'); this.clipOn(5.2); G.sound.play('alarm', { v: 0.12 }); let t = 0; const x = c.pos.x; r.fx.push((dt) => { t += dt; if (r.mode !== 'act' || t > 3.4) { c.char.pose.arms = 'facepalm'; c.char.setFace('sad'); return true; } c.pos.x = x + sin(t * 7) * 0.2; return false; }); return 0.2; },
    unlink(r) { this.mute(false); this.G.sound.play('chime'); r.how.s = 'speaker'; r.b.char.setFace('happy'); return 0.7; },
    kneel(r, a) { const o = a.o; if (!o) return 0; still(o.char, 'cheer'); o.char.pose.step = [0.04, 1.5, 0.04, 1.5]; o.char.pose.up = -0.49 * o.char.spec.leg; o.char.setFace('shock'); this.G.sound.play('thud'); return 0.3; },
    // ---------------------------------------------------------------- the goose works here
    goose(r, a) { const q = this.spot(a, 5.5, -1), e = this.spot(a, 0.05, 0.8), g = this.bird(q.x, q.z, Math.atan2(e.x - q.x, e.z - q.z)), G = this.G; let t = 0; G.sound.play('goose', { n: 2 }); r.main = g.g; r.mainH = 0.6; g.fx = (dt) => { t += dt; const dx = e.x - g.pos.x, dz = e.z - g.pos.z; if (Math.hypot(dx, dz) > 0.25 && t < 5) g.go(dt, Math.atan2(dx, dz), 2.2); else { g.look(dt, r.c.pos); if (!a.met) { a.met = 1; r.main = null; } } }; return 2.6; },
    goosedance(r, a) { const g = r.goose; if (!g) return 0; r.main = g.g; r.mainH = 0.6; let n = 0; g.fx = (dt) => { const b = r.b_, k = Math.abs(sin(b * PI)); g.speed = 0; g.up = k * 0.2; g.open = 0.45 + 0.55 * (cos(b * PI) * 0.5 + 0.5); g.yaw += dt * (sin(b * HALF) > 0.6 ? 7 : 0); if (sin(b * HALF) <= 0.6) g.yaw = dampAngle(g.yaw, a.yaw + sin(b * PI) * 0.7, 9, dt); g.sync(); if ((n -= dt) <= 0) { n = 2.3; this.G.sound.play('goose', { n: 1 }); } }; this.clipOn(4.6); return 0.3; },
    goosechase(r, a) {
      const G = this.G, g = r.goose, c = r.c; if (!g) return 0; r.main = null; r.how.c = null; still(c.char, 'flail'); c.char.setFace('shock'); G.sound.play('goose', { n: 3 }); this.clipOn(5.4); const { x: cx, z: cz } = this.spot(a, 0, -0.2), away = this.spot(a, 9, -3); let w = Math.atan2(c.pos.x - cx, c.pos.z - cz), t = 0, bit = 0; r.hold = true;
      g.fx = (dt) => { g.open = 1; g.up = 0; g.go(dt, Math.atan2(c.pos.x - g.pos.x, c.pos.z - g.pos.z), 3.3); if (hop(g.pos, c.pos) < 0.95 && (bit -= dt) <= 0) { bit = 1.5; G.sound.play('slap'); c.char.squash = -1; this.hearts(3); c.char.speak(0.4, 'shock'); } };
      r.fx.push((dt) => { t += dt; w += dt * 1.75; const x = cx + sin(w) * 1.9, z = cz + cos(w) * 1.75; if (c.state !== 'down') { c.state = 'chased'; c.head = Math.atan2(x - c.pos.x, z - c.pos.z); c.pos.x = damp(c.pos.x, x, 7, dt); c.pos.z = damp(c.pos.z, z, 7, dt); c.char.pose.speed = c.speed = 4; } if (t < 5.6) return false; c.state = 'idle'; still(c.char, 'cross'); r.hold = false; g.up = 0; let q = 0; g.fx = (d) => { q += d; g.open = damp(g.open, 0, 3, d); g.go(d, Math.atan2(away.x - g.pos.x, away.z - g.pos.z), 1.5); if (q > 9) this.shoo(); }; return true; }); return 0.2;
    },
    // ---------------------------------------------------------------- one speaker, wrong neck
    swap(r) { const G = this.G, h = this.hat(r.b, null); r.hat = h; const from = r.b, to = r.c; r.how.s = r.how.c = null; still(from.char, 'cheer'); still(to.char, 'cheer'); G.scene.add(h); G.sound.play('grab'); let t = 0; const top = (p) => p.pos.y + p.char.height + 0.04; r.fx.push((dt) => { t += dt; const u = clamp(t / 0.8, 0, 1); h.position.set(lerp(from.pos.x, to.pos.x, u), lerp(top(from), top(to), u) + sin(u * PI) * 0.3, lerp(from.pos.z, to.pos.z, u)); h.rotation.y = lerp(from.yaw, to.yaw, u); if (u < 1) return false; h.rotation.y = 0; this.hat(to, h); to.char.squash = 1.6; to.char.setFace('grit'); G.sound.play('thud'); G.shake = Math.max(G.shake, 0.12); r.how.c = 'wobble'; r.power = 0.35; r.how.s = 'bop'; return true; }); return 1.3; },
    bassup(r) {
      const G = this.G, c = r.c, h = c.char.boom; r.power = 1; this.clipOn(6.4); c.char.setFace('shock'); G.sound.play('dhol'); let t = 0, y = h ? h.position.y : 0, in_ = false, x = c.pos.x; r.hold = true; r.fx.push((dt) => {
        t += dt; if (h && !G.sound.limit('jm_bass', 420)) { G.sound.play('dhol', { v: 0.7 }); G.shake = Math.max(G.shake, 0.09); } if (t < 2.4) { c.pos.x = x + sin(t * 3.4) * 0.35; return false; } if (h && t < 2.75) { h.position.y = y - (0.40 * (t - 2.4)) / 0.35; return false; } if (!in_) { in_ = true; if (h) { const k = 0.5; c.char.b.head.scale.setScalar(k); c.char.faceMesh.visible = false; h.big = 1.3 / k; h.scale.setScalar(h.big); h.position.set(0, -0.06, 0.02); } G.sound.play('till'); G.sound.play('thud'); c.char.squash = 1.8; this.hearts(10); this.flash(); r.how.c = 'fridge'; } if (t < 3.4) return false; r.hold = false; return true;
      }); return 0.2;
    },
    unplug(r) { const G = this.G, c = r.c, b = r.b, h = c.char.boom; if (!h) return 0; r.how.c = r.how.s = null; still(b.char, 'cheer'); still(c.char, 'up'); G.sound.play('ratchet'); let t = 0; const y0 = h.position.y; r.fx.push((dt) => { t += dt; if (t < 0.9) { h.position.y = y0 + Math.abs(sin(t * 20)) * 0.05; return false; } if (h.parent === c.char.b.head) { this.hat(c, null); G.scene.add(h); G.sound.play('open'); c.char.squash = -1.7; c.char.setFace('dizzy'); } const u = clamp((t - 0.9) / 0.6, 0, 1); h.position.set(lerp(c.pos.x, b.pos.x, u), c.pos.y + 1.75 + sin(u * PI) * 0.5, lerp(c.pos.z, b.pos.z, u)); if (u < 1) return false; this.hat(b, h); r.hat = null; b.char.squash = 0.6; G.sound.play('land'); r.how.s = 'speaker'; still(c.char, 'facepalm'); return true; }); return 2; },
    // ---------------------------------------------------------------- when you are the one in the picture
    thumboff(r) { this.thumb(0); r.bun = 'selfie'; this.G.sound.play('swish'); return 0.9; },
    turn(r) { r.bun = null; this.G.sound.play('clack'); this.flash(); return 0.8; },
    everybody(r) { r.all = true; this.G.sound.play('clap'); for (const p of r.fans) p.char.setFace('happy'); return 0.3; },
    worm(r) { const G = this.G, c = r.c; r.how.c = null; still(c.char); c.char.setFace('smug'); r.fx.push(this.later(0.5, () => { c.fall(0, 0.6, 9); G.sound.play('thud'); this.hearts(6); let t = 0; r.fx.push((dt) => { t += dt; c.char.b.root.position.y = Math.abs(sin(t * 6)) * 0.1 * Math.max(0, 1 - t / 2.6); return t > 2.6; }); })); return 2.8; },
    getup(r) { const c = r.c; c.t = 0; r.how.c = 'fridge'; return 1.4; },
    confetti(r) { const G = this.G, C = [0xf5c518, 0xe0403a, 0x4fd8ff, 0x8ff07a, 0xff7ac0, 0xffffff], q = this.floor; G.sound.play('clap'); G.sound.play('passed', { v: 0.7 }); let t = 0; r.fx.push((dt) => { t += dt; if (Math.random() < dt * 40) G.fx.burst(q.x + (Math.random() - 0.5) * 5, q.y + 3.4, q.z + (Math.random() - 0.5) * 2, 3, { speed: 1.4, size: 0.075, life: 2.2, up: 0.6, g: 1.7, grow: 0, color: pick(C) }); return t > 5; }); this.hearts(12); return 1; },
    wow() { this.wow(); return 0; },
  };

  // ================================================================== the show
  ST.Jester = class extends ST.Stream {
    constructor(G) {
      super(G); const a = G.data.stream, b = G.data.jester; this.R = { ...a, ...b, ui: { ...a.ui, ...b.ui }, chat: { ...a.chat, ...b.chat } }; this.shows = { jester: this, night: G.stream }; this.night_ = G.stream;
      // whoever is live has the phone
      Object.defineProperty(G, 'stream', { configurable: true, get: () => (this.run ? this : this.night_) });
    }
    get rec() { const S = this.S; return (S.jester = S.jester || { n: 0, best: 0, clips: 0, last: [], moves: 0 }); }
    get day() { const h = this.G.world.hour, [a, b] = this.R.hours; return h >= a && h < b; }
    get floor() { const [x, z] = this.R.floor; return { x, z, y: this.G.world.ground(x, z, 0) }; }
    clear() { if (this.run) this.end(); this.off(); }
    off() { this.solo = null; if (this.front.length && this.G.radio.stage === this.R.music) { this.G.radio.stage = null; this.G.radio.song = null; } super.off(); }

    // ---------------------------------------------------------------- the beat comes out of his head
    music(on) { const Q = this.G.radio; if (on) { Q.stage = this.R.music; Q.cue(); } else if (Q.stage === this.R.music) { Q.stage = null; Q.song = null; $('radio').hidden = true; } }
    mute(on) { this.run.muted = on; this.music(!on); }
    get live() { const A = this.G.sound.ctx; return !!(this.G.radio.song && A && A.state === 'running'); }
    /** our own count, held in step with the music, so it never jumps when the sound does */
    count(dt) { const r = this.run, s = this.G.radio.song, v = this.live ? s.bpm / 60 : 1.9, q = this.G.club.beat(); if (r.b_ === undefined) r.b_ = q % 64; r.b_ += dt * v; if (r.muted) return; const e = q - r.b_, d = e - Math.round(e); r.b_ += Math.abs(d) > 0.3 ? d * Math.min(1, dt * 2) : d * Math.min(1, dt * 7); r.bps = v; }
    hat(p, h) { const c = p.char, was = c.boom; if (h) { c.b.head.add(h); h.position.set(0, c.built.top - c.built.headY + (c.built.headY - c.built.hipY - c.spec.torsoH) + 0.045, 0); h.rotation.set(0, 0, 0); c.boom = h; return h; } if (was) { was.removeFromParent(); was.big = 1; was.scale.setScalar(1); c.b.head.scale.setScalar(1); c.faceMesh.visible = true; } c.boom = null; return was; }
    big(how, sec) { const r = this.run; r.move = { how, t: 0, sec }; }

    // ---------------------------------------------------------------- go live
    begin(s, now) { return s.part === 'dance' ? this.beginDance(s, now) : this.beginFilm(s, now); }
    open_(s, now) { const G = this.G, P = G.player; if (this.run) this.end(); this.off(); if (P.car) P.leave(true); const r = (this.run = { s, t: 0, acts: [], i: -1, mode: 'intro', q: [], wait: 0.7, V: 11, peak: 0, out: 0, fx: [], junk: [], clips: 0, chances: 0, chat: [], chatT: 1, heartT: 0, said: [], walkT: 2.5, over: false, dead: false, job: !!s.job, hard: { easy: 14, normal: 10, hard: 7.5 }[G.save.difficulty] || 10, tries: now && now.soft, how: { c: null, s: null }, fans: [], power: 1, combo: 0, late: 0 }); G.fight.equip('fists', true); P.stance = 0; P.char.hold(null, 'R'); G.fight.shown = undefined; return r; }
    overlay(on) { if (!this.e) { if (!this.night_.e) this.night_.overlay(false); this.e = this.night_.e; } super.overlay(on); }
    air(first) { const G = this.G; G.rig.free = 0; G.rig.own = (p, l, dt) => this.lens(p, l, dt); G.rig.cut = true; this.overlay(true); this.beatring(true); document.body.classList.add('filming'); this.script(first); this.music(true); }
    beginFilm(s, now) {
      const G = this.G, P = G.player, R = this.R, r = this.open_(s, now), [x, z] = s.start; P.warp(s.from[0], s.from[1], Math.atan2(x + 0.7 - s.from[0], z - s.from[1])); r.V = 11; r.peak = r.V; r.y = G.world.ground(x, z, 0); r.lift = 0.02;
      r.c = this.actor('chisel', 'chisel', x, z, 0, 'jaw'); r.b = this.actor('sb', 'speakerboy', x + 1.7, z + 0.1, 0, 'swing'); r.d = this.actor('dustin', 'dustin', x - 1.6, z - 1.2, 0.5, 'hold'); r.d.char.hold(ST.streamLamp(), 'R'); r.bu = this.actor('bunty', 'bunty', P.pos.x - 1.4, P.pos.z + 0.8, PI, 'hold'); r.how.s = 'speaker';
      s.acts.forEach((id, i) => { const A = R.acts[id], [ax, az] = R.slots[i], ay = G.world.ground(ax, az, 0), a = { id, A, sx: ax, sz: az, x: ax, z: az, y: ay, props: {} }; if (A.look) { a.o = this.actor('o' + i, A.look, ax + 0.1, az - 1.75, 0, A.arms); if (A.sign) { a.sign = this.sign(A.sign); a.sign.position.set(ax + 1.75, ay, az - 1.9); G.scene.add(a.sign); r.junk.push(a.sign); } } r.acts.push(a); });
      G.rig.yaw = Math.atan2(x + 0.8 - P.pos.x, z - P.pos.z); G.rig.pitch = 0.02; this.air(R.intro); this.hint(R.ui.start, 6); return r;
    }
    sign(text) { const k = new Kit(); k.box(0, 0, 0, 0.07, 1.9, 0.05, 0xb98a53, { ol: 0.5 }); k.cyl(0, 0, 0, 0.24, 0.28, 0.14, 0x4a4f57, { n: 10 }); k.box(0, 1.3, 0.04, 1.05, 0.85, 0.05, 0xf7f2e4, { ol: 0.7 }); k.sign(text, 0, 1.725, 0.07, 1, 0.8, { bg: '#fbf1d8', fg: '#c9302c', edge: '#fbf1d8' }); return k.build(); }
    end() {
      const r = this.run; if (!r) return; const G = this.G, P = G.player; if (r.keys) r.keys(); if (r.dancing) { P.ridden = null; still(P.char); P.char.root.rotation.y = P.yaw; G.locked = false; } this.shoo(); for (const p of G.people.list) if (p.was_ !== undefined) { p.nigh = p.was_; delete p.was_; } this.music(false); this.beatring(false); if (r.hat) r.hat.removeFromParent(); if (r.dancing || !r.won) this.thumb(0, true); G.rig.roll = 0; document.body.classList.remove('jesting'); const m = P.vel; m.set(0, 0, 0); super.end();
    }

    // ---------------------------------------------------------------- the square is open on all sides, so the show turns to face the phone
    /** a place in the picture: so far to the right, so far towards the phone */
    spot(a, right, near) { return { x: a.sx + a.f.z * right + a.f.x * near, z: a.sz - a.f.x * right + a.f.z * near }; }
    stage(a, dt) { const P = this.G.player.pos, dx = P.x - a.sx, dz = P.z - a.sz, d = Math.hypot(dx, dz); if (d > 1.2) { const y = Math.atan2(dx, dz); a.yaw = a.yaw === undefined ? y : dampAngle(a.yaw, y, 5, dt); a.f = { x: sin(a.yaw), z: cos(a.yaw) }; } const c = this.spot(a, -0.85, 0); a.x = c.x + 0.85; a.z = c.z; }
    /** the ones who were there first make room */
    settle(a) { const o = a.o, q = this.spot(a, 0.1, -1.75), W = this.G.world; if (o) { if (hop(o.pos, q) > 0.5) o.go(q.x, q.z, { speed: 2.4, near: 0.15, then: () => o.face(this.G.player.pos.x, this.G.player.pos.z) }); else o.head = a.yaw; } if (a.sign) { const s = this.spot(a, 1.75, -1.9); a.sign.position.set(s.x, W.ground(s.x, s.z, 0), s.z); a.sign.rotation.y = a.yaw - 0.12; a.sign.visible = true; } }
    /** Dustin stays out of the picture. That is most of the job */
    crew(r) { const G = this.G, c = r.c, d = r.d, y = G.rig.yaw; if (!d || d.state === 'down' || d.state === 'rise') return; const vx = sin(y), vz = cos(y), k = r.mode === 'act' ? 1.75 : 1.55, tx = c.pos.x + vz * k + vx * 0.35, tz = c.pos.z - vx * k + vz * 0.35, D = Math.hypot(tx - d.pos.x, tz - d.pos.z); if (D > 0.75) { if (d.state !== 'go' || !G.sound.limit('st_dust', 400)) d.go(tx, tz, { speed: Math.max(1.8, Math.min(4, D * 1.5)), near: 0.3 }); } else if (d.state === 'idle') d.face(c.pos.x, c.pos.z); d.char.pose.arms = 'hold'; }

    // ---------------------------------------------------------------- both of them, in one picture
    rival() { const r = this.run; return r.b ? r.b.pos : null; }
    lens(p, l, dt) { const r = this.run; if (r.dancing) return this.bunty(p, l, dt); const f = super.lens(p, l, dt) - (this.G.cam.aspect < 0.8 ? 4 : 9); r.punch = Math.max(0, (r.punch || 0) - dt * 2.6); return f - r.punch * 9 * this.G.calm; }
    tick(dt) {
      const r = this.run, G = this.G; if (!r || r.over || G.busy || G.paused) return; this.count(dt); if (r.dancing) return this.floorTick(dt); { const a = r.acts[r.i]; if (r.mode === 'walk' && a) this.stage(a, dt); else if (a && !a.met_) { a.met_ = 1; if (!a.f) this.stage(a, 1); this.settle(a); } } super.tick(dt); if (this.run !== r || r.over) return;
      const c = r.c, s = r.b, P = G.player.pos, a = r.acts[r.i], up = (p) => p.state !== 'down' && p.state !== 'rise', b = r.b_;
      // Speaker Boy, one step ahead, dancing all the way there
      if (up(s)) { const y = G.rig.yaw, rx = -cos(y), rz = sin(y); const gap = G.cam.aspect < 0.8 ? 1.2 : 1.65; let tx = c.pos.x + rx * gap, tz = c.pos.z + rz * gap; if (r.mode === 'act' && a && a.f) { const q = this.spot(a, 0.85, 0); tx = q.x; tz = q.z; } else if (r.mode === 'walk') { tx += sin(c.yaw) * 0.5; tz += cos(c.yaw) * 0.5; } const d = Math.hypot(tx - s.pos.x, tz - s.pos.z); if (d > (s.state === 'go' ? 0.25 : 0.55)) { if (s.state !== 'go' || !G.sound.limit('jm_sb', 300)) s.go(tx, tz, { speed: Math.max(1.7, Math.min(3.8, d * 1.7)), near: 0.2 }); } else if (s.state === 'idle') s.head = Math.atan2(c.pos.x - s.pos.x, c.pos.z - s.pos.z) + wrap(Math.atan2(P.x - s.pos.x, P.z - s.pos.z) - Math.atan2(c.pos.x - s.pos.x, c.pos.z - s.pos.z)) * 0.72; }
      this.moves(dt, b);
      // Bunty is behind you, somewhere, with his eyes closed
      const u = r.bu; if (u && r.mode !== 'hand' && up(u)) { const y = G.rig.yaw, tx = P.x - sin(y) * 1.5 + cos(y) * 0.9, tz = P.z - cos(y) * 1.5 - sin(y) * 0.9, d = Math.hypot(tx - u.pos.x, tz - u.pos.z); if (d > 1.7) { if (u.state !== 'go' || !G.sound.limit('jm_bu', 500)) u.go(tx, tz, { speed: Math.max(1.4, Math.min(4.2, d * 1.2)), near: 0.5 }); } else if (u.state === 'idle') u.head = y; u.char.pose.arms = 'cup'; }
      this.ring(dt); if (r.goose && r.goose.fx) r.goose.fx(dt); this.room(dt, c.pos);
    }
    /** what their arms and legs are doing */
    moves(dt, b) {
      const r = this.run, m = r.move; if (m && (m.t += dt) > m.sec) r.move = null; for (const [p, k] of [[r.c, 'c'], [r.b, 's']]) { if (!p) continue; const how = r.how[k], ch = p.char; if (p.state === 'down' || p.state === 'rise') { ch.pose.turn = 0; ch.pose.step = null; continue; } if (!how) { if (ch.pose.arms === 'free') still(ch); continue; } if (p.state === 'go' && k === 'c') { if (ch.pose.arms === 'free') still(ch, 'wide'); continue; } if (k === 's' && r.move) groove(ch, r.move.how, b, 1, r.move.t / r.move.sec); else groove(ch, how, b, k === 'c' ? r.power : 1 + Math.min(0.5, r.combo * 0.1)); if (p.state === 'go') { ch.pose.step = null; ch.pose.crouch *= 0.4; } } pump(r.b && r.b.char.boom, b, r.muted ? 0 : 1); pump(r.c && r.c.char.boom, b, r.power + 0.4);
    }
    /** nobody stands between the phone and the show, and nobody walks through it */
    room(dt, c) { const G = this.G, r = this.run, e = G.cam.position; if ((r.roomT = (r.roomT || 0) - dt) > 0) return; r.roomT = 0.12; for (const p of G.people.list) { if (p.actor || p.dead) continue; const x = p.pos.x - e.x, z = p.pos.z - e.z, L = Math.hypot(c.x - e.x, c.z - e.z) || 1, ux = (c.x - e.x) / L, uz = (c.z - e.z) / L, t = x * ux + z * uz; p.nigh = t > -0.5 && t < L + 1.4 && Math.abs(x * uz - z * ux) < 1.5 ? 60 : 1.5; } }

    // ---------------------------------------------------------------- on the beat
    beatring(on) { if (!this.e) return; if (!this.e.beat) { const d = document.createElement('div'); d.className = 'beat'; d.hidden = true; d.innerHTML = '<i></i><u></u><b></b>'; this.e.d.append(d); const t = document.createElement('div'); t.className = 'thumb'; t.hidden = true; this.e.d.after(t); Object.assign(this.e, { beat: d, bi: d.children[0], bw: d.children[2], thumb: t }); } this.e.beat.hidden = true; void on; }
    ring() {
      const r = this.run, e = this.e, on = r.dance && !r.muted && !(r.clipT > 0) && !r.main; if (e.beat.hidden === !!on) e.beat.hidden = !on; if (!on) return; const b = r.b_, f = b / 2 - Math.floor(b / 2), near = Math.min(f, 1 - f); e.bi.style.transform = `scale(${(1 + (1 - f) * 1.5).toFixed(3)})`; const cls = 'beat' + (near < 0.13 ? ' now' : '') + (r.word > r.t ? ' said' : ''); if (e.beat.className !== cls) e.beat.className = cls;
      const n = Math.floor(b / 2 + 0.5); if (r.beatN !== n) { if (r.beatN !== undefined && r.hitN !== n - 1 && r.combo) { r.combo = 0; } r.beatN = n; }
    }
    act() { const r = this.run; if (!r || r.over || r.dancing) return null; if (r.mode === 'hand') return { label: this.R.ui.give, run: () => this.give() }; if (r.clipT > 0) return { label: this.R.ui.clip, run: () => this.clip() }; return r.dance && !r.main ? { label: this.R.ui.beat, run: () => this.clip() } : null; }
    clip() {
      const r = this.run, G = this.G, R = this.R; if (!r || r.over || r.dancing) return; if (r.mode === 'hand') { this.give(); return; } if (r.clipT > 0) { super.clip(); r.punch = 1; return; } if (!r.dance || r.muted || r.main) return; const f = r.b_ / 2 - Math.floor(r.b_ / 2), near = (Math.min(f, 1 - f) * 2) / (r.bps || 1.9), n = Math.floor(r.b_ / 2 + 0.5); if (r.hitN === n) return; r.hitN = n;
      if (near < 0.2) { r.combo++; r.hits = (r.hits || 0) + 1; const ace = near < 0.09; r.V = this.more(r.V, (ace ? 0.055 : 0.035) * (1 + Math.min(1, r.combo * 0.12)), 14); r.punch = 0.7; this.word(r.combo > 2 ? put(R.ui.row, { n: r.combo }) : pick(ace ? R.ui.ace : R.ui.good)); this.hearts(2); G.sound.play(r.combo % 4 ? 'clap' : 'ding', { v: 0.5 }); if (r.combo % 4 === 0) this.big('spin', 1); if (!r.taught) { r.taught = 1; this.e.hint.hidden = true; } } else { r.combo = 0; this.word(pick(R.ui.off)); G.sound.play('no', { v: 0.5 }); }
    }
    word(t) { const r = this.run; this.e.bw.textContent = t; this.e.bw.className = ''; void this.e.bw.offsetWidth; this.e.bw.className = 'in'; r.word = r.t + 0.7; }

    // ---------------------------------------------------------------- words
    beat(b, a, r) {
      const [k, ...L] = b; if (k === 's' || k === 'me' || k === 'b') return this.say(k, L[0]); if (k === 'dance') { r.dance = true; r.how.c = L[0]; r.how.s = L[1] || 'speaker'; if (!r.taught) { const G = this.G; this.hint(put(this.R.ui.onbeat, { k: G.touch ? this.R.ui.beatpad : G.controls.name('act') }), 7); } return 0.3; } if (k === 'stop') { r.dance = false; r.how.c = null; r.combo = 0; still(r.c.char, 'cross'); return 0.2; } if (k === 'spose') { r.how.s = null; still(r.b.char, L[0]); if (L[1]) r.b.char.setFace(L[1]); return 0.3; } if (k === 'opose') { if (a && a.o) { still(a.o.char, L[0]); if (L[1]) a.o.char.setFace(L[1]); } return 0.2; } if (k === 'pose') { r.how.c = null; still(r.c.char); return super.beat(b, a, r); } if (k === 'do') return (DO[L[0]] || (() => 0)).call(this, r, a) || 0; if (k === 'hand') { this.offerPhone(); return 0; } if (k === 'round') { this.round(L[0], L[1]); return 0; } if (k === 'teach') { const G = this.G; this.hint(this.R.ui[G.controls.pad ? 'danceflick' : !G.touch ? 'dancekeys' : 'dancepad'], 6.5); return 0; } if (k === 'bun') { this.trouble(L[0]); return 0; } if (k === 'box') return this.say('box', L[0]); return super.beat(b, a, r);
    }
    say(k, text, extra) {
      const r = this.run, N = this.R.who; if (k === 's') return super.say('sb', text, extra, N.s); if (k === 'b') return super.say('bunty', text, extra, N.b); if (k === 'box') return super.say('box', text, (extra || 0) + 0.5, N.box); if (k === 'o') { const p = r.dancing ? r.fans[0] : null; if (p) { const sec = super.say('fan', text, extra, N.o); p.char.speak(sec - 0.3, null); return sec; } return super.say('o', text, extra, (r.acts[r.i] && r.acts[r.i].A.name) || undefined); } if (k === 'me') { const sec = super.say('nobody', text, extra, N.me); if (r.dancing) this.G.player.char.speak(sec - 0.3, null); return sec; } return super.say(k, text, extra);
    }

    // ---------------------------------------------------------------- the goose is the manager
    bird(x, z, yaw) { this.shoo(); const g = new ST.Beast(this.G, 'goose', x, z, yaw); this.run.goose = g; return g; }
    shoo() { const r = this.run; if (r && r.goose) { r.goose.g.removeFromParent(); r.goose = null; if (r.main) r.main = null; } }

    // ---------------------------------------------------------------- "who holds the phone?"
    offerPhone() { const r = this.run, u = r.bu, G = this.G; r.mode = 'hand'; r.main = u.char.root; r.mainH = 1.45; r.hold = true; const P = G.player.pos, y = G.rig.yaw; u.go(P.x + sin(y) * 1.4 + cos(y) * 0.5, P.z + cos(y) * 1.4 - sin(y) * 0.5, { speed: 3, near: 0.25, then: () => { u.face(P.x, P.z); u.char.pose.arms = 'offer'; u.char.setFace('tired'); } }); r.fx.push(this.later(1.3, () => { u.face(P.x, P.z); u.char.pose.arms = 'offer'; })); this.hint(this.R.ui.givehint, 60); }
    give() { const r = this.run, G = this.G; if (r.given) return; r.given = 1; this.e.hint.hidden = true; G.sound.play('grab'); this.thumb(2); r.main = null; r.fx.push(this.later(0.55, () => { r.over = r.won = true; this.carry = r.V; })); }
    /** 0: gone, 1: half the picture, 2: all of it */
    thumb(n, now) { const e = this.e; if (!e || !e.thumb) return; const t = e.thumb; if (n) { t.hidden = false; void t.offsetWidth; } t.className = 'thumb' + (now ? ' now' : '') + (n ? ' t' + n : ''); clearTimeout(this.thT); if (!n) { if (now) t.hidden = true; else this.thT = setTimeout(() => (t.hidden = true), 500); } }

    // ================================================================== now you
    beginDance(s, now) {
      const G = this.G, P = G.player, R = this.R, r = this.open_(s, now), f = this.floor; r.dancing = true; r.solo = !!s.job; r.V = s.job ? 40 + Math.min(300, this.rec.best * 0.004) : Math.max(4000, this.carry || 0); this.carry = 0; r.peak = r.V; r.q_ = 3; r.good = 0; r.all_ = 0; r.missRow = 0; const gap = (r.gap = G.cam.aspect < 0.8 ? 1.12 : 1.5);
      P.warp(f.x, f.z, 0); G.locked = true; P.root.visible = true; P.arms = null; if (P.stance) P.stance = 0; this.steps = [];
      r.b = this.actor('sb', 'speakerboy', f.x - gap, f.z, 0, 'swing'); r.how.s = 'speaker'; if (!r.solo) { r.c = this.actor('chisel', 'chisel', f.x + gap, f.z, 0, 'jaw'); r.how.c = 'fridge'; r.d = this.actor('dustin', 'dustin', f.x + gap + 1.15, f.z + 0.7, -1.9, 'hold'); r.d.char.hold(ST.streamLamp(), 'R'); r.bu = this.actor('bunty', 'bunty', f.x, f.z + this.back_ + 0.5, PI, 'phone'); }
      // people who came to look, in a half circle behind you. The serious man came too
      const n = G.q.people < 9 ? 6 : 9; for (let i = 0; i < n; i++) { const a = lerp(-1.18, 1.18, n > 1 ? i / (n - 1) : 0) + PI, d = 3.6 + (i % 2) * 0.75, first = i === (n >> 1), x = f.x + sin(a) * d * 1.25, z = f.z + cos(a) * d + 0.5, p = this.actor('fan' + i, first && !r.solo ? 'jhmm' : 'walk' + ((i * 5 + 2) % G.data.people.crowd.count), first ? f.x + gap * 0.5 : x, first ? f.z - 2.6 : z, a - PI, first && !r.solo ? 'think' : pick(['cheer', 'phone', 'cross', 'up'])); if (first && !r.solo) r.fans.unshift(p); else r.fans.push(p); p.beatOff = i * 0.07; }
      P.ridden = (dt) => { const q = P.char.pose, m = r.mine; if (m && (m.t += dt) > m.sec) r.mine = null; q.speed = 0; q.air = q.sit = q.crawl = q.climb = 0; q.legYaw = 0; groove(P.char, r.mine ? r.mine.how : 'bop', r.b_ || 0, r.all ? 1.25 : 0.8, r.mine ? r.mine.t / r.mine.sec : 0); P.root.position.copy(P.pos); P.root.rotation.set(0, (P.yaw = P.head = 0), 0); };
      this.air(r.solo ? pick(R.solo.scripts) : R.dance.script); this.beatring(true); if (!r.solo) this.thumb(2, true); r.bun = null; document.body.classList.add('jesting'); this.pad(true); r.b_ = undefined; return r;
    }
    get back_() { return this.G.cam.aspect < 0.8 ? 5.4 : 4.7; }
    pad(on) {
      const r = this.run, U = this.R.ui; if (!on) return; const e = document.createElement('div'); e.id = 'jdance'; e.innerHTML = `<div class="jt"><b></b><span></span></div><div class="js"></div><div class="jk">${ARROW.map((t, i) => `<button data-l="${i}" aria-label="${esc(U.keys[i])}">${t}</button>`).join('')}</div>`; document.body.append(e); r.j = { e, t: e.querySelector('.jt b'), n: e.querySelector('.jt span'), s: e.querySelector('.js') }; r.j.e.classList.add('idle');
      const K = { ArrowLeft: 0, KeyA: 0, ArrowDown: 1, KeyS: 1, ArrowUp: 2, KeyW: 2, ArrowRight: 3, KeyD: 3 }, key = (ev) => { const G = this.G; if (G.paused || G.ui.panelOn || G.busy) return; const l = K[ev.code]; if (l === undefined) return; ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) this.step(l); }; addEventListener('keydown', key, true); e.querySelectorAll('[data-l]').forEach((b) => (b.onpointerdown = (ev) => { ev.preventDefault(); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 130); this.step(+b.dataset.l); })); r.keys = () => { removeEventListener('keydown', key, true); e.remove(); };
    }
    /** one turn: he shows it, then you do it */
    round(n, extra) { const r = this.run, L = []; for (let i = 0; i < n; i++) { let l; do l = (Math.random() * 4) | 0; while (i && l === L[i - 1] && Math.random() < 0.75); L.push(l); } const b0 = Math.ceil((r.b_ + 0.9) / 4) * 4; r.seq = { L, n, b0, got: [], shown: -1, extra: (extra || []).slice(), done: false }; r.j.s.innerHTML = L.map(() => '<i></i>').join(''); r.j.e.classList.remove('idle'); r.j.t.textContent = this.R.ui.ready; r.j.e.className = 'watch'; }
    step(l) {
      const r = this.run, G = this.G, R = this.R; if (!r || r.over || !r.dancing) return; r.mine = { how: STEPS[l], t: 0, sec: 0.52 / (r.bps / 1.9) }; const q = r.seq; if (!q) return; const b = r.b_ - q.b0 - 4; if (b < -0.6) return; let i = Math.round(b); if (i < 0) i = 0; if (i >= q.n) return; if (q.got[i] !== undefined) { if (i + 1 < q.n && b - i > 0.18 && q.got[i + 1] === undefined) i++; else return; } const e = Math.abs(b - i) / (r.bps || 1.9), ok = l === q.L[i]; this.mark(i, ok, e);
      if (ok) { const ace = e < 0.13; r.good++; r.missRow = 0; r.combo++; r.V = this.more(r.V, ace ? 0.13 : 0.085, 60); this.word2(r.combo > 3 ? put(R.ui.row, { n: r.combo }) : pick(ace ? R.ui.ace : R.ui.good)); this.hearts(ace ? 4 : 2); G.sound.play(ace ? 'ding' : 'clap', { v: 0.55 }); G.player.look('happy', 1); } else this.flub(q.L[i]);
    }
    flub() { const r = this.run, G = this.G; r.combo = 0; r.missRow++; r.V *= 0.95; r.mine = { how: 'oops', t: 0, sec: 0.5 }; this.word2(pick(this.R.ui.off)); G.sound.play('no', { v: 0.5 }); G.player.look('shock', 0.8); if (Math.random() < 0.5) this.crowd(this.R.chat.flub, 1, true); }
    mark(i, ok) { const r = this.run, q = r.seq; q.got[i] = ok; const e = r.j.s.children[i]; e.textContent = ARROW[q.L[i]]; e.className = ok ? 'ok' : 'no'; }
    word2(t) { const r = this.run, e = r.j.n; e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'in'; }
    floorTick(dt) {
      const G = this.G, r = this.run, R = this.R, f = this.floor; r.t += dt; G.player.root.visible = true; for (const p of G.people.list) if (!p.actor && p.was_ === undefined) { p.was_ = p.nigh || 0; p.nigh = 3.8; } for (const q of r.fx.slice()) if (q(dt)) { const i = r.fx.indexOf(q); if (i >= 0) r.fx.splice(i, 1); if (this.run !== r) return; }
      r.V = this.more(r.V, 0.012 * dt, 3 * dt); r.peak = Math.max(r.peak, r.V); const q = r.seq, b = r.b_; if (q) {
        const k = b - q.b0; while (q.extra.length && k >= q.extra[0][0]) { const [, it] = q.extra.shift(); this.beat(it, null, r); }
        if (k < 0) { /* wait for the bar */ } else if (k < 4) { if (r.j.e.className !== 'watch') r.j.e.className = 'watch'; if (r.j.t.textContent !== R.ui.watch_) r.j.t.textContent = R.ui.watch_; const i = Math.floor(k); if (i > q.shown && i < q.n) { q.shown = i; const l = q.L[i], e = r.j.s.children[i]; e.textContent = ARROW[l]; e.className = 'show'; this.big(STEPS[l], 0.5 / (r.bps / 1.9)); G.sound.play('beep', { v: 0.4 }); } }
        else { const m = k - 4; if (r.j.e.className !== 'go') { r.j.e.className = 'go'; r.j.t.textContent = R.ui.go_; for (const e of r.j.s.children) e.className = 'wait'; } const i = Math.round(m); for (let j = 0; j < q.n; j++) { const e = r.j.s.children[j]; if (q.got[j] === undefined) { if (m > j + 0.62) { this.mark(j, false); this.flub(); } else { const now = j === i && Math.abs(m - j) < 0.5; if (e.classList.contains('now') !== now) e.className = 'wait' + (now ? ' now' : ''); } } } if (m > q.n - 0.3 && q.got.filter((x) => x !== undefined).length === q.n) this.scored(q); }
        if (r.missRow >= ({ easy: 14, normal: 10, hard: 7 }[G.save.difficulty] || 10)) { r.dead = r.over = true; return; }
      }
      r.wait -= dt; if (!r.seq && r.wait <= 0 && !r.hold) { const it = r.q.shift(); if (!it) { if (r.mode === 'end') { r.over = r.won = true; return; } r.mode = 'end'; this.script(r.solo ? R.solo.end : R.dance.end); } else r.wait = this.beat(it, null, r) || 0; }
      this.moves(dt, b); if (r.goose && r.goose.fx) r.goose.fx(dt); for (const p of r.fans) { if (p.state !== 'idle') continue; if (r.all) groove(p.char, 'bop', b + p.beatOff, p === r.fans[0] && !r.solo ? 0.7 : 1.2); else if (p === r.fans[0] && !r.solo) { p.char.pose.crouch = r.good > 5 ? (cos(b * 2 * PI) * 0.5 + 0.5) * 0.12 : 0; } }
      if (r.d && r.d.state === 'idle') r.d.face(f.x, f.z); this.room(dt, _w.set(f.x, 0, f.z)); this.paint(dt, 3);
    }
    /** the end of a turn */
    scored(q) { const r = this.run, R = this.R, n = q.got.filter(Boolean).length; r.all_ += q.n; r.seq = null; r.j.e.classList.add('idle'); r.wait = 0.5; if (n === q.n) { r.V = this.more(r.V, 0.2, 200); this.crowd(R.chat.clean, 2, true); this.hearts(6); this.G.sound.play('clap'); r.clean = (r.clean || 0) + 1; } else if (!n) this.crowd(R.chat.flub, 2, true); if (r.solo && this.wow) this.wow(); }

    // ---------------------------------------------------------------- Bunty holds the phone
    trouble(k) { const r = this.run, G = this.G; r.bunT = 0; if (k === 'thumb') { this.thumb(1); this.crowd(this.R.chat.thumb, 2, true); return; } this.thumb(0); if (k === 'fix') { r.bun = null; r.main = null; return; } r.bun = k; if (k === 'selfie') { G.sound.play('clack'); this.crowd(this.R.chat.selfie, 3, true); } if (k === 'sleep') this.crowd(this.R.chat.sleep, 2); if (k === 'goose') { const f = this.floor, g = this.bird(f.x + 5.4, f.z - 0.9, -HALF); G.sound.play('goose', { n: 2 }); this.crowd(this.R.chat.goose, 2, true); let t = 0; g.fx = (dt) => { t += dt; g.open = Math.min(1, t * 0.6); if (t < 3.4) g.go(dt, -HALF, 1.35); else { const c = this.run && this.run.c; if (c && t < 4.9) { g.go(dt, Math.atan2(c.pos.x - g.pos.x, c.pos.z - g.pos.z), 3); if (hop(c.pos, g.pos) < 1 && !g.bit) { g.bit = 1; G.sound.play('slap'); c.char.squash = -1; c.char.setFace('shock'); this.hearts(4); } } else { g.go(dt, HALF, 1.7); if (t > 11) this.shoo(); } } }; } }
    bunty(p, l, dt) {
      const G = this.G, r = this.run, f = this.floor, t = G.time, D = this.back_, tall = G.cam.aspect < 0.8, k = G.calm, u = r.bu; r.bunT = (r.bunT || 0) + dt; const s = r.bun; let px = f.x + sin(t * 0.7) * 0.07 * k, py = f.y + 1.5 + sin(t * 1.1) * 0.03 * k, pz = f.z + D, lx = f.x + sin(t * 0.9) * 0.06 * k, ly = f.y + (tall ? 1.02 : 1.12), lz = f.z, roll = 0, fov = tall ? 78 : 54, v = 5; r.punch = Math.max(0, (r.punch || 0) - dt * 2.6);
      if (u) u.nigh = s === 'selfie' ? 0.15 : 1.9; if (r.solo) { roll = 0; } else if (s === 'selfie') { px = f.x + 0.16; py = f.y + 1.5; pz = f.z + D - 0.12; lx = f.x + 0.02; ly = f.y + 1.6; lz = f.z + D + 0.6; fov = tall ? 74 : 62; roll = 0.13; v = 40; } else if (s === 'sleep') { const q = clamp((r.bunT - 0.4) / 2.2, 0, 1), e = q * q; py -= e * 0.75; ly -= e * 1.35; lz += e * 1.1; roll = e * 0.62; v = 9; } else if (s === 'goose' && r.goose) { lx = r.goose.pos.x; ly = f.y + 0.75; lz = r.goose.pos.z; fov = tall ? 58 : 34; v = 4; }
      if (r.last_ !== s) { if (r.last_ === 'selfie' || s === 'selfie') r.lk = null; r.last_ = s; } const L = r.lk || (r.lk = { p: new V3(px, py, pz), l: new V3(lx, ly, lz), roll, fov }); const a = 1 - Math.exp(-v * dt); L.p.lerp(_v.set(px, py, pz), a); L.l.lerp(_v.set(lx, ly, lz), a); L.roll += (roll - L.roll) * a; L.fov += (fov - L.fov) * a; p.copy(L.p); l.copy(L.l); G.rig.roll = L.roll * (G.opt.still ? 0.4 : 1); return L.fov - r.punch * 7 * k;
    }

    // ---------------------------------------------------------------- afterwards
    get pay() { const r = this.last, R = this.R.pay; return r ? Math.round(clamp(R.low + r.peak * R.per, R.low, R.high) / 5) * 5 : R.low; }
    /** he is there every day from noon. With you, if you want */
    get out() { const G = this.G; return this.open && this.day && !G.missions.now && !G.indoors && !G.police.stars; }
    update(dt) {
      const G = this.G; if (this.run) return; const a = G.people.actors.st_day; if (a && this.front.length) { const b = this.live && G.radio.stage === this.R.music ? G.club.beat() : G.time * 1.9; if (a.state === 'idle' && !a.sore && !a.ko) { groove(a.char, 'speaker', b); pump(a.char.boom, b, 1); } }
      if (!G.playing || (this.t -= dt) > 0) return; this.t = 0.5; if (!G.missions.now && this.e && this.e.thumb && !this.e.thumb.hidden) this.thumb(0, true); const [x, z] = this.R.solo.at, d = Math.hypot(x - G.focus.x, z - G.focus.z), want = this.out && !G.busy && d < 60 && !(a && a.dead); if (this.front.length && !want) this.off(); else if (want && !this.front.length && !(this.gone > G.time)) { const p = G.people.actor('st_day', 'speakerboy', x, z, 0, {}); p.act = { look: 'speakerboy', say: this.R.solo.say }; p.room = 1.9; this.front = ['st_day']; } if (a && a.dead) this.gone = G.time + 600;
      const near = this.front.length && d < 15 && !G.player.car; if (near && !G.radio.stage) this.music(true); else if (!near && G.radio.stage === this.R.music && !this.run) this.music(false);
    }
    door(p) { const G = this.G, a = G.people.actors.st_day; if (!this.front.length || !a || G.player.car || G.missions.now || a.state !== 'idle' || a.ko || a.sore || hop(a.pos, p) > 1.9) return null; return { label: this.R.solo.label, run: () => this.offer() }; }
    offer() { const G = this.G, S = this.R.solo, P = this.R.pay; G.setPaused(true); G.ui.choice(S.title, put(this.rec.best ? S.lead : S.first, { a: ST.money(P.low), b: ST.money(P.high), n: num(this.rec.best) }), [[S.go, () => G.missions.start(this.R.jobs[0].id)], [S.talk, () => { const a = G.people.actors.st_day; this.sayN = ((this.sayN === undefined ? -1 : this.sayN) + 1) % S.say.length; if (a) a.char.speak(1.6, 'happy'); G.ui.toast(`“${S.say[this.sayN]}”`, 6); }], [S.no, () => {}]]); }
    inside() { return null; }
    enter() {}
  };
  const $ = (id) => document.getElementById(id);
  void M; void num; void _w; void wrap;
})();

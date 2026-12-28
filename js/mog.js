/* The mog-off. After dark, on King Street, a young man with a plan for his jaw is waiting. Stand next to him and look better, or hit him.
   Either way the whole street makes a circle. If you win, somebody nice walks with you for the rest of the night. By day there is only a
   sign. What your face scores comes from your weight, your arms, your clothes and the face audit. Words and numbers: data/mog.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, lerp, clamp, esc } = ST, PI = Math.PI, HALF = PI / 2, DEG = PI / 180, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), one = (n) => n.toFixed(1), NEON = 0xff4fa0, LIME = 0xc6ff4f;

  /** by day: a sign, a chalk line, and one shoe */
  ST.City.prototype.mogspot = function (p, id) {
    const R = this.shops.mog; this.door(id, p.x, p.z, 0, 1.3, 3); this.add(p.x - 2.7, p.z - 0.5, 0.2, null, (k) => {
      for (const s of [-1, 1]) k.at(0, 0, s * 0.18, 0, (q) => q.put(Geo.box(1.15, 1.5, 0.06), 0x26232c, { p: [0, 0.76, 0], r: [-s * 0.2, 0, 0] })); k.sign(R.sign, 0, 1.16, 0.2, 1.02, 0.36, { bg: '#26232c', fg: '#ff7ac0', rx: -0.2, border: 0, glow: 1 }); k.sign(R.sub, 0, 0.8, 0.27, 1.02, 0.2, { bg: '#26232c', fg: '#c6ff4f', rx: -0.2, border: 0, glow: 0.8 }); k.sign(R.rules, 0, 0.44, 0.34, 1, 0.34, { bg: '#fbf1d8', fg: '#2a170c', rx: -0.2 }); this.solid(k, 0, 0, 1.1, 0.7, 1.4);
    });
  };

  ST.Mog = class {
    constructor(G) { this.G = G; this.R = G.data.mog; this.run = null; this.pal = null; this.t = 0; this.cool = 0; this.cast = []; this.chalk = null; this.edge = null; }
    get S() { return this.G.save; }
    get night() { const h = this.G.world.hour, [a, b] = this.R.hours; return h >= a || h < b - 24; }
    get rung() { return this.S.flags.mog || 0; }
    get rival() { const L = this.R.rivals, n = this.rung; return n < L.length ? L[n] : L[(n + this.S.day) % L.length]; }
    get C() { return { x: this.R.at[0], z: this.R.at[1] }; }
    // ---------------------------------------------------------------- what your face is worth today
    stats() {
      const G = this.G, S = this.S, Q = this.R.stats, b = G.body.b, st = String(G.body.step), out = G.data.clothing.outfits[S.outfit] || {}, c = (v) => clamp(v, 1, 9.9);
      return { jaw: c(Q.jaw.base + ((S.flags.face || 62) - 62) * Q.jaw.face + b.mus * Q.jaw.arm + (Q.jaw.step[st] || 0)), frame: c(Q.frame.base + b.mus * Q.frame.arm + (Q.frame.step[st] || 0)), eyes: c(Q.eyes.base + (b.food > 30 ? Q.eyes.fed : 0) + (G.player.health > 60 ? Q.eyes.well : 0) + Math.min(Q.eyes.most, Math.max(0, S.respect) * Q.eyes.name)), fit: c(Q.fit.base + Math.min(Q.fit.most, (out.price || 0) / Q.fit.price) + (S.ice || []).length * Q.fit.ice) };
    }
    card() { const s = this.stats(), N = this.R.names; return Object.keys(N).map((k) => `${N[k].toLowerCase()} ${one(s[k])}`).join(', '); }
    // ---------------------------------------------------------------- the street before it starts
    actor(id, look, x, z, yaw, arms) { const a = this.G.people.actor('mg_' + id, look, x, z, yaw, {}); this.cast.push('mg_' + id); a.char.pose.arms = arms || 'swing'; a.rest = arms || 'swing'; return a; }
    off() { for (const id of this.cast) this.G.people.dismiss(id); this.cast = []; }
    update(dt) {
      const G = this.G; if (this.run) this.tick(dt); this.walk(dt); if (this.cool > 0) this.cool -= dt; if (this.run || (this.t -= dt) > 0) return; this.t = 0.6; const [x, z] = this.R.spot, f = G.focus, want = this.night && this.cool <= 0 && !G.indoors && !G.missions.now && !G.busy && !G.shut(x, z) && Math.hypot(f.x - x, f.z - z) < 75, L = this.rival, on = G.people.actors.mg_wait; if (on && (!want || this.up !== L.id)) { this.off(); return; } if (want && !on) { this.up = L.id; this.actor('wait', L.look, x, z, 0, 'cross').act = { say: L.hi }; const a = this.actor('pal', L.id === 'jaxon' ? 'maxx1' : 'maxx3', x + 1.5, z - 0.5, -0.5, 'phone'); a.act = { say: [L.about] }; }
    }
    door(p) {
      const G = this.G, R = this.R, r = this.run; if (r) return r.mode === 'fight' && !r.over ? { label: R.leave, run: () => this.quit() } : null; if (G.player.car || G.missions.now || G.busy) return null; const a = G.people.actors.mg_wait; if (a && a.state === 'idle' && hop(a.pos, p) < 2.3) return { label: R.ask.replace('%n', this.rival.name), run: () => this.challenge() };
      const q = G.map.places.mogoff; if (q && q.door && Math.hypot(q.x - 2.7 - p.x, q.z - p.z) < 2.3) return { label: R.day.label, run: () => { if (G.sound.limit('mogsign', 900)) return; G.sound.play('ui'); this.n = ((this.n || 0) + 1) % R.day.say.length; G.ui.toast(this.night && this.cool > 0 ? R.next : R.day.say[this.n], 6); } };
      const f = this.pal; if (f && f.a && !f.snapped && hop(f.a.pos, p) < 2 && Math.hypot(G.player.vel.x, G.player.vel.z) < 0.4) return { label: R.together.selfie.replace('%n', f.g.name), run: () => this.selfie() }; return null;
    }
    challenge(again) {
      const G = this.G, R = this.R, L = this.rival, s = this.stats(), low = Object.keys(R.names).sort((a, b) => s[a] - s[b])[0]; if (G.police.stars) { G.sound.play('no'); G.ui.toast(R.stars, 5); return; } G.setPaused(true); G.ui.choice((again ? R.again : R.title).replace('%n', L.name), `${L.about} “${pick(L.hi)}” ${R.lead.replace('%s', this.card())} ${R.tips[low]}`.replace(/“\((.*?)\)”/, '$1'), [[R.mog, () => this.go('mog')], [R.beat, () => this.go('fight')], [R.leave, () => { if (this.run) this.quit(); else G.ui.toast(R.left, 5); }]]);
    }

    // ---------------------------------------------------------------- everybody makes a circle
    stage() {
      const G = this.G, P = G.player, R = this.R, C = this.C, L = this.rival; this.off(); if (this.pal) this.part(null); const K = (this.K = G.throng.at('king')); K.mob({ x: C.x, z: C.z, R: 9.6, rows: [5.5, 6.4, 7.3] }); G.people.clear(); const m = G.map.nearest(C.x, C.z, (e) => e.name === 'King Street'); this.edge = m && !m.e.shut ? m.e : null; if (this.edge) this.edge.shut = true; G.traffic.off = true; this.sweep(48); let n = 0; for (const v of G.fleet.list) if (!v.ai && hop(v.pos, C) < 10.5) { v.pos.x = C.x + (v.pos.x < C.x ? -1 : 1) * (14 + 6 * ((n++ / 2) | 0)); v.pos.z = C.z + 5; v.yaw = HALF; v.vel.set(0, 0, 0); v.speed = 0; v.sync(); }
      const y = G.world.ground(C.x, C.z, 0), r = this.actor('rival', L.look, C.x + 1.25, C.z, -HALF, 'cross'), F = R.folk; r.floor = y; F.forEach(([look, arms], i) => { const a = (i < F.length / 2 ? 72 + i * 27 : 201 + (i - F.length / 2) * 27) * DEG, q = this.actor('f' + i, look, C.x + Math.sin(a) * 4.65, C.z + Math.cos(a) * 4.65, a + PI, arms); q.floor = undefined; }); const g = (this.girl = this.belle()); this.actor('girl', g.look, C.x + 0.05, C.z - 4.4, 0, 'hipsy');
      if (!this.chalk) { const k = new Kit(); k.put(new T.TorusGeometry(4.15, 0.05, 6, 72), LIME, { r: [HALF, 0, 0], glow: 1.4, ol: 0, snow: 0 }); k.put(new T.TorusGeometry(4.35, 0.035, 6, 72), NEON, { r: [HALF, 0, 0], glow: 1.4, ol: 0, snow: 0 }); k.box(0, 0, 0, 0.06, 0.012, 3, 0xf7f2e4, { ol: 0, glow: 0.5, snow: 0 }); this.chalk = new T.Group(); this.chalk.add(k.build()); const d = new T.Mesh(new T.CircleGeometry(4.1, 48), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending })); d.rotation.x = -HALF; d.position.y = 0.01; d.renderOrder = 1; this.chalk.add(d); } this.chalk.position.set(C.x, y + 0.035, C.z); G.scene.add(this.chalk);
      P.warp(C.x - 1.25, C.z, HALF); P.char.hold(null, 'R'); G.fight.shown = undefined; G.locked = true; G.ui.hud(false); this.run = { L, r, y, i: -1, meter: R.start + (this.S.flags.perk_bianca ? R.front : 0), t: 0, st: 'open', sub: 3.2 }; P.ridden = (dt) => this.hold(dt);
      const w = G.cam.aspect < 0.8 ? 1.35 : 1; G.rig.shot({ from: [C.x - 6 * w, y + 8.4 * w, C.z + 11 * w], to: [C.x + 3.5, y + 5.4 * w, C.z + 8.6 * w], look: [C.x, y + 0.6, C.z - 0.6], sec: 3.4, fov: 52, exact: true }); this.shout(2);
    }
    /** AI cars out of the way. The streetcar too: it can wait, it is good at it */
    sweep(r) { const G = this.G, C = this.C; for (const v of G.traffic.cars.slice()) if (v !== G.player.car && hop(v.pos, C) < r) G.traffic.drop(v); }
    shout(n = 1) { const G = this.G, L = this.cast.filter((k) => /^mg_f/.test(k)).map((k) => G.people.actors[k]).filter(Boolean); for (let i = 0; i < n && L.length; i++) G.ui.bubble(L.splice((Math.random() * L.length) | 0, 1)[0], pick(this.R.crowd), 2.6); }
    /** how the crowd feels: 0 is on their phones, 1 is jumping */
    mood(v, sec = 1.4) { const K = this.K; if (K) for (const q of K.slots) if (q.mob) q.dance = v ? Math.min(1, v * (0.5 + (q.ph % 1) * 0.7)) : 0.12; for (const id of this.cast) if (/^mg_(f|girl)/.test(id)) { const a = this.G.people.actors[id]; if (!a) continue; a.char.pose.arms = v > 0.5 ? (a.rest === 'phone' ? 'phone' : 'cheer') : a.rest; a.char.pose.bounce = v > 0.5 ? 0.7 : 0; a.char.setFace(v > 0.5 ? 'happy' : 'calm'); } this.calm = v ? sec : 0; }
    eye(up = 0) { const G = this.G, C = this.C, y = this.run.y, s = 900; if (G.cam.aspect < 0.8) G.rig.shot({ from: [C.x - 3.3, y + 2.15, C.z + 3.1], to: [C.x - 3.3, y + 2.1, C.z + 3.1], look: [C.x + 0.15, y + 0.72 + up * 1.2, C.z - 0.35], sec: s, fov: 62, exact: true }); else G.rig.shot({ from: [C.x, y + 1.75, C.z + 4.25], to: [C.x, y + 1.72, C.z + 4.2], look: [C.x, y + 0.98 + up, C.z], sec: s, fov: 50, exact: true }); }
    close(me) { const G = this.G, C = this.C, y = this.run.y, x = C.x + (me ? -1.25 : 1.25), s = me ? 1 : -1; G.rig.shot({ from: [x + s * 0.7, y + 1.62, C.z + 1.75], to: [x + s * 0.55, y + 1.6, C.z + 1.5], look: [x, y + 1.42, C.z], sec: 900, fov: 44, exact: true }); }

    // ---------------------------------------------------------------- face to face
    async go(mode) {
      const G = this.G; if (G.busy) return; if (!this.run) { G.busy = true; await G.ui.wipe('', '', () => this.stage(), 160); G.busy = false; G.sound.play('whistle'); } else { this.run.over = 0; this.run.st = 'open'; this.run.sub = 0.2; this.run.i = -1; this.run.meter = this.R.start + (this.S.flags.perk_bianca ? this.R.front : 0); G.locked = true; G.ui.hud(false); G.player.ridden = (dt) => this.hold(dt); } this.run.mode = mode;
    }
    /** you stand where the chalk says, and do what the word says */
    hold(dt) { const P = this.G.player, r = this.run, C = this.C, A = P.char.pose; if (!r) return; P.pos.set(C.x - 1.25, r.y, C.z); P.yaw = ST.dampAngle(P.yaw, r.pose ? 0.72 : HALF, 9, dt || 0.016); P.root.position.copy(P.pos); P.root.rotation.set(0, P.yaw, 0); A.speed = 0; A.sit = 0; A.lean = 0; A.arms = r.pose || 'swing'; A.bounce = r.pose === 'cheer' ? 0.8 : 0; }
    begin() {
      const G = this.G, R = this.R, r = this.run; this.sum = this.stats(); r.drill = new ST.Drill(G, { kind: 'time', title: `${R.sign}: ${r.L.name}`, help: R.help, touch: R.touch, btn: R.btn, hit: () => this.press(), quit: () => this.quit(), over: `<div class="mogm"><b>You</b><i><u></u></i><b>${esc(r.L.name)}</b></div>` }); r.bar = r.drill.e.querySelector('.mogm u'); this.eye(); this.beat();
    }
    beat() {
      const R = this.R, r = this.run, L = r.L; r.i++; const k = (r.cat = R.order[r.i % R.order.length]), w = clamp(L.zone * (0.72 + 0.075 * this.sum[k]), 0.1, 0.42); r.w = w; r.c = w / 2 + 0.06 + Math.random() * (0.88 - w); r.ph = 0; r.u = 0; r.st = 'call'; r.sub = 0.75; r.pose = null; r.drill.target(r.c, w); r.drill.at(0); r.drill.say(R.names[k], true); this.G.sound.play('swing', { v: 0.6 }); r.r.head = -HALF; r.r.char.pose.arms = 'cross'; this.G.player.char.setFace('stone');
    }
    press() { const r = this.run; if (!r || r.st !== 'aim') return; const d = Math.abs(r.u - r.c), k = r.cat, R = this.R; if (d > r.w / 2 + 0.012) { this.score(2.4 + Math.random() * 1.6, pick(R.bad[k]), 0); return; } const top = d < r.w * 0.2; this.score(top ? 9.4 + Math.random() * 0.5 : lerp(8.6, 7, d / (r.w / 2)) + (this.sum[k] - 5) * 0.15, pick(R[top ? 'best' : 'good'][k]), top ? 2 : 1); }
    score(mine, text, how) {
      const G = this.G, r = this.run, R = this.R, k = r.cat, his = lerp(r.L.his[0], r.L.his[1], Math.random()); r.st = 'show'; r.sub = how === 2 ? 1.5 : 1.25; r.pose = R.poses[k]; r.r.char.pose.arms = R.poses[k]; r.r.head = -0.72; r.meter = clamp(r.meter + (mine - his) * R.pull, 0, 100); r.drill.say(text, how > 0); r.drill.top.textContent = `${one(mine)} vs ${one(his)}`; r.mine = (r.mine || 0) + mine; const C = G.player.char; C.setFace(how ? (k === 'eyes' ? 'stone' : 'smug') : 'worry'); r.r.char.setFace(mine > his ? 'shock' : 'smug');
      if (how === 2) { G.sound.play('goal'); G.sound.play('snap'); G.ui.flash(); this.mood(1); this.close(true); } else if (how) { G.sound.play('ding'); this.mood(0.45); } else { G.sound.play('no', { v: 0.6 }); this.mood(0); this.close(false); } if (Math.random() < 0.55) this.shout();
    }
    tick(dt) {
      const G = this.G, r = this.run, R = this.R; if (G.paused) return; if (!G.sound.limit('mogsweep', 900)) this.sweep(30); for (const id of this.cast) if (/^mg_(f|girl)/.test(id)) { const a = G.people.actors[id]; if (a) a.char.root.visible = !(r.st === 'fight' && G.between(a.pos.x, a.pos.z)); } if (this.calm > 0 && (this.calm -= dt) <= 0) this.mood(0); if (r.drill) { r.drill.update(dt); if (this.run !== r || !r.drill) return; const w = Math.round(r.meter) + '%'; if (r.bar.style.width !== w) r.bar.style.width = w; } if (r.mode === 'fight' && r.st === 'fight') { this.brawl(dt); return; } r.sub -= dt;
      if (r.st === 'open') { if (r.sub <= 0 && r.mode && !G.busy) { if (r.mode === 'mog') this.begin(); else this.rumble(); } }
      else if (r.st === 'call') { if (r.sub <= 0) { r.st = 'aim'; r.t = 0; } }
      else if (r.st === 'aim') { r.ph += dt * r.L.v * PI * 1.15; r.u = 0.5 - 0.5 * Math.cos(r.ph); r.drill.at(r.u); if (r.ph > PI * 4) this.score(3, R.slow, 0); }
      else if (r.st === 'show') { if (r.sub <= 0) { this.eye(); if (r.meter >= 100 || r.meter <= 0 || (r.i + 1 >= R.beats && Math.abs(r.meter - 50) > 0.5)) this.verdict(r.meter > 50); else this.beat(); } }
    }
    verdict(won) { const r = this.run; r.st = 'done'; r.drill.close(); r.drill = null; if (won) this.triumph('won'); else this.loss('lost'); }

    // ---------------------------------------------------------------- or: hands
    rumble() {
      const G = this.G, P = G.player, R = this.R, r = this.run, C = this.C, L = r.L, m = r.r; P.ridden = null; r.pose = null; G.locked = false; G.ui.hud(true); G.rig.release(true); P.arms = null; P.yaw = P.head = HALF; G.rig.behind(true); G.rig.yaw += 0.55; r.st = 'fight'; r.hp = P.health; r.hand = this.S.hand; this.S.hand = 'fists'; G.fight.shown = undefined; P.health = Math.max(80, P.health); G.spar = { kind: 'mog' }; ST.versus('You', L.name); G.sound.play('bell'); G.ui.banner('', G.data.gym.spar.go, L.about, '', 1.5); G.ui.toast(G.data.gym.spar.tip[G.controls.pad ? 'pad' : G.touch ? 'touch' : 'key'].replace(/\{(\w+)\}/g, (_, k) => G.controls.name(k, true)), 6);
      m.floor = undefined; m.char.pose.arms = 'guard'; m.rage({ hp: L.hp, power: L.power, quit: 9999, set: { keepUp: true, slow: L.slow, leash: [C.x, C.z, 3.7], onOut: () => { if (this.run === r && !r.over) { this.unspar(); this.triumph('ko'); } } } }); m.hitT = 1.1; this.mood(0.7, 3);
    }
    brawl() {
      const G = this.G, P = G.player, r = this.run, C = this.C, m = r.r, dx = P.pos.x - C.x, dz = P.pos.z - C.z, d = Math.hypot(dx, dz); if (r.over) return; ST.versus.set(P.health / 100, m.hp / r.L.hp); if (d > 4.1) { P.pos.x = C.x + (dx / d) * 4.05; P.pos.z = C.z + (dz / d) * 4.05; if (!G.sound.limit('mogpush', 4500)) { G.ui.toast(pick(this.R.push), 3); G.sound.play('thud', { v: 0.4 }); this.shout(); } } if (!G.sound.limit('mogcrowd', 3600)) { this.shout(); this.mood(0.6, 1.6); G.sound.play('snap', { v: 0.4 }); } if (P.health <= 12) { this.unspar(); this.loss('down'); }
    }
    unspar() { const G = this.G, P = G.player, r = this.run; G.spar = null; ST.versus(); if (r && r.hand !== undefined) { P.health = Math.max(r.hp, 35); this.S.hand = r.hand; r.hand = undefined; G.fight.shown = undefined; } }

    /** who is watching. The first five wins have their own story, after that everybody gets a turn */
    belle() { const L = this.R.girls, n = this.R.rivals.length; if (this.rung < n) return L[this.rung]; const rest = [...L.slice(n), ...L.slice(0, n).filter((g) => !g.king)]; return rest[(this.rung - n) % rest.length]; }
    // ---------------------------------------------------------------- what the crowd says
    async triumph(how) {
      const G = this.G, P = G.player, S = this.S, R = this.R, r = this.run, C = this.C, L = r.L, g = this.girl, W = R[how], a = r.r, first = this.rung < R.rivals.length; r.over = 1; r.st = 'done'; G.locked = true; P.ridden = (dt) => this.hold(dt); r.pose = 'cheer'; P.char.setFace('laugh'); G.ui.hud(false); this.eye(0.55); this.mood(1, 9); G.sound.play('passed'); G.sound.play('clap'); G.ui.flash(); this.shout(2);
      if (how === 'won') { a.char.pose.arms = 'facepalm'; a.char.setFace('worry'); } S.flags.mog = this.rung + 1; S.respect += first ? L.respect : 1; G.pay(first ? L.pay : R.again_); G.stats.mogs = (G.stats.mogs || 0) + 1; G.ui.banner(W.small, W.big, W.text.replace('%n', L.name) + ' +' + money(first ? L.pay : R.again_), 'done', 3.6); G.ui.bubble(a, how === 'won' ? L.lose : L.out, 3.4); await G.sleep(3000); if (this.run !== r) return;
      // she has been watching the whole time. It is her idea
      const q = G.people.actors.mg_girl; if (how === 'won') { a.ghost = true; a.char.pose.arms = 'swing'; a.go(C.x + 9, C.z - 7, { speed: 1.9, near: 0.6 }); } r.pose = 'swing'; if (q) { q.ghost = true; q.char.pose.bounce = 0; q.char.pose.arms = 'swing'; q.rest = 'hipsy'; q.go(C.x - 0.42, C.z - 0.15, { speed: 2.2, near: 0.25, then: () => { q.head = -0.95; q.char.pose.arms = 'hipsy'; } }); } G.rig.shot({ from: [C.x - 0.85, r.y + 1.8, C.z + 3.3], to: [C.x - 0.85, r.y + 1.65, C.z + (innerHeight < 520 ? 3.2 : 2.5)], look: [C.x - 0.85, r.y + (innerHeight < 520 ? 1.75 : 1.3), C.z - 0.1], sec: 900, fov: G.cam.aspect < 0.8 ? 56 : 44, exact: true }); await G.sleep(2100); if (this.run !== r) return;
      for (const s of g[how]) { G.ui.toast(`${g.name}: “${s}”`, 3.2); if (q && !q.gone) { q.char.pose.arms = 'talk'; q.char.speak(2.4, 'happy'); } P.char.setFace('happy'); await G.sleep(3300); if (this.run !== r) return; } if (q && !q.gone) q.char.pose.arms = 'hipsy';
      { const b = G.dating.book[g.id], had = b && b.m !== undefined, love = had ? Math.min(100, b.m + 6) : g.love; if (had) G.ui.toast(`${g.name}: “${pick(R.still)}”`, 5); else { G.sound.play('goal'); G.ui.banner(G.data.match.text.new, `${g.name}’s number`, g.number, 'done', 5.5); await G.sleep(3400); if (this.run !== r) return; } G.match.give(g.id, love, true); } const crowned = this.rung === R.rivals.length && first; await this.leave(() => { this.pal = { g, t: 26, a: null, save: S }; }); if (crowned) { S.flags.mogking = 1; S.respect += 10; G.sound.play('passed'); G.ui.banner(R.king.small, R.king.big, R.king.text, 'done', 6); } this.cool = 14; G.store(true);
    }
    async loss(how) {
      const G = this.G, P = G.player, R = this.R, r = this.run, L = r.L, W = R[how], a = r.r; r.over = 1; r.st = 'done'; this.S.respect = Math.max(0, this.S.respect - R.respect.lost); a.calmDown(); a.state = 'idle'; a.char.pose.arms = 'flex'; a.char.setFace('smug'); G.sound.play('failed'); G.ui.banner(W.small, W.big, W.text, '', 3.6); G.ui.bubble(a, L.win, 3.4); this.shout(2); if (how === 'down') P.fall(0, 0, 2.4); else { r.pose = 'facepalm'; P.char.setFace('worry'); } await G.sleep(3400); if (this.run !== r) return; G.locked = true; P.down = 0; P.char.pose.down = 0; r.pose = null; a.pos.set(this.C.x + 1.25, r.y, this.C.z); a.head = -HALF; a.char.pose.arms = 'cross'; G.ui.hud(false); P.ridden = (dt) => this.hold(dt); this.eye(); this.challenge(true);
    }
    quit() { const G = this.G, r = this.run; if (!r || (r.st === 'done' && r.gone)) return; r.gone = 1; if (r.drill) { r.drill.close(); r.drill = null; } r.st = 'done'; r.over = 1; this.unspar(); G.ui.toast(this.R.left, 5); this.leave(); this.cool = 6; }
    /** the circle opens, and King Street is a street again */
    async leave(fn) { const G = this.G, P = G.player; if (!this.run) return; G.busy = true; await G.ui.wipe('', '', () => { this.end(); P.warp(this.R.spot[0] + 4.5, this.R.spot[1] + 0.9, HALF); G.rig.behind(true); if (fn) fn(); G.settle(); }, 200); G.busy = false; }
    end() {
      const G = this.G, P = G.player, r = this.run; if (!r) return; if (r.drill) r.drill.close(); this.unspar(); this.run = null; this.off(); if (this.K) this.K.mob(null); this.K = null; if (this.chalk) this.chalk.removeFromParent(); if (this.edge) this.edge.shut = false; this.edge = null; G.traffic.off = false; P.ridden = null; P.down = 0; const A = P.char.pose; A.down = 0; A.arms = 'swing'; A.bounce = 0; P.root.rotation.set(0, P.yaw, 0); G.locked = false; G.ui.hud(true); G.rig.release(true); G.rig.behind(true);
    }
    clear() { this.end(); this.off(); if (this.pal && this.pal.a) { this.G.people.dismiss('mogpal'); this.pal.a = null; } }

    // ================================================================== the rest of the night
    /** she walks with you, rides with you, and has opinions */
    walk(dt) {
      const f = this.pal, G = this.G, P = G.player, R = this.R.together; if (!f || !G.playing || G.busy || G.paused) return; if (f.save && f.save !== G.save) { this.pal = null; return; } const put = (t) => t.replace('%n', f.g.name), h = G.world.hour; if (G.missions.now) { this.part(null); return; } if (h > 5 && h < 19) { this.part(put(R.dawn)); return; } if (G.indoors) { if (f.a) { G.people.dismiss('mogpal'); f.a = null; } return; }
      if (P.car) { if (f.a) { const v = P.car; if (v.open || v.bike) { this.part(put(R.bike)); return; } G.people.dismiss('mogpal'); f.a = null; f.rode = 1; if (!f.said) { f.said = 1; G.ui.toast(put(R.car), 5); } } return; }
      if (!f.a || f.a.gone) { if (P.swim || P.air) return; const s = Math.sin(P.yaw + 1.9), c = Math.cos(P.yaw + 1.9); f.a = G.people.actor('mogpal', f.g.look, P.pos.x + s * 1.2, P.pos.z + c * 1.2, P.yaw, { y: P.pos.y }); f.a.wise = true; f.a.act = { say: f.g.walk }; }
      const a = f.a, d = hop(a.pos, P.pos); if (a.ko || a.state === 'down' || a.state === 'flee') { this.part(put(R.lost)); return; } if (d > 45) { this.part(put(R.lost)); return; } if ((f.k = (f.k || 0) - dt) <= 0) { f.k = 0.25; const x = P.pos.x - Math.sin(P.yaw) * 0.5 + Math.cos(P.yaw) * 0.95, z = P.pos.z - Math.cos(P.yaw) * 0.5 - Math.sin(P.yaw) * 0.95, q = Math.hypot(a.pos.x - x, a.pos.z - z); if (q > 1.1) a.go(x, z, { speed: clamp(q * 1.5, 1.4, 7.4), near: 0.45 }); else if (a.state === 'idle') { a.char.pose.arms = 'hipsy'; if (Math.hypot(P.vel.x, P.vel.z) < 0.3) a.face(P.pos.x, P.pos.z); } if (a.state === 'go') a.char.pose.arms = 'swing'; }
      if ((f.t -= dt) <= 0) { f.t = 24 + Math.random() * 14; f.i = ((f.i === undefined ? -1 : f.i) + 1) % f.g.walk.length; G.ui.bubble(a, f.g.walk[f.i], 5); a.char.speak(2, 'happy'); }
    }
    async selfie() { const G = this.G, P = G.player, f = this.pal, a = f && f.a; if (!a || G.busy) return; f.snapped = 1; G.busy = true; G.locked = true; const y = P.yaw = P.head = G.rig.yaw + PI, sx = Math.cos(y), sz = -Math.sin(y); a.state = 'idle'; a.ghost = true; a.pos.set(P.pos.x + sx * 0.62, P.pos.y, P.pos.z + sz * 0.62); a.yaw = a.head = y; P.arms = 'jaw'; a.char.pose.arms = 'wave'; a.char.setFace('happy'); P.char.setFace('smug'); const mx = P.pos.x + sx * 0.31, mz = P.pos.z + sz * 0.31, w = G.cam.aspect < 0.8 ? 1.5 : 1; G.ui.hud(false); G.rig.shot({ from: [mx + Math.sin(y) * 2 * w, P.pos.y + 1.75, mz + Math.cos(y) * 2 * w], to: [mx + Math.sin(y) * 1.8 * w, P.pos.y + 1.7, mz + Math.cos(y) * 1.8 * w], look: [mx, P.pos.y + 1.25, mz], sec: 900, fov: 46, exact: true }); await G.sleep(1100); G.ui.flash(); G.sound.play('snap'); await G.sleep(900); a.ghost = false; P.arms = null; G.locked = false; G.busy = false; G.ui.hud(true); G.rig.release(true); G.rig.behind(true); this.S.respect += 2; G.ui.toast(pick(this.R.together.snap), 6); G.dirty(); }
    /** good night. She texts when she is home, because she is a grown-up */
    part(why, mute) { const f = this.pal, G = this.G; if (!f) return; this.pal = null; const a = f.a; if (a && !a.gone) { if (why && a.state !== 'down') { a.go(a.pos.x + 24, a.pos.z + 1, { speed: 1.7 }); a.wise = true; const t0 = G.time; G.ticks.push(() => { if (G.time - t0 < 8 && !a.gone) return false; if (G.people.actors.mogpal === a) G.people.dismiss('mogpal'); return true; }); } else G.people.dismiss('mogpal'); } if (why) G.ui.toast(why, 5); if (!mute) G.sleep(9000).then(() => G.playing && G.phone.text(f.g.name, f.g.text)); }
    /** a code: tonight, somebody is always waiting */
    gift() { this.cool = 0; }
  };
})();

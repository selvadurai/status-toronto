/* Street basketball, one on one. Two caged courts (js/court.js), five regulars on each, and you. Half a court, one point inside the
   line, two outside it. Everybody plays in court axes: a runs across, b runs along, the basket is at b = -12.85. Heading 0 looks along +b.
   Rivals, words and every number you can feel: data/hoops.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, smooth, pick, esc } = ST, PI = Math.PI, HALF = PI / 2, C = ST.COURT, money = (n) => ST.money(n), RAD = PI / 180, rnd = (a, b) => a + Math.random() * (b - a), hyp = Math.hypot;
  const MARK = { off: [0, -4.9], def: [0, -7.6] }, far = (e) => hyp(e.a, e.b - C.hoop), gapOf = (p, q) => hyp(p.a - q.a, p.b - q.b), head = (e, a, b) => Math.atan2(a - e.a, b - e.b);

  /** somebody on the court: you or the other one */
  const body = (who, char, root, size = 1) => ({ who, C: char, root, size, a: 0, b: 0, va: 0, vb: 0, h: PI, y: 0, vy: 0, en: 100, side: -1, dr: 0, x: 0, z: 0, run: false, s: null, stun: 0, cool: 0, cross: 0, after: 0, reach: 0, rest: 0, burst: 0 });

  ST.Hoops = class {
    constructor(G) { this.G = G; this.R = G.data.hoops; this.run = null; this.live = null; this.box = null; }
    get S() { return this.G.save; }
    get mem() { const F = this.S.flags; return F.hoop || (F.hoop = { r: {}, day: {}, champ: {}, best: 0, n: 0 }); }
    get courts() { return this.G.map.courts || []; }
    get open() { const h = this.G.world.hour, [a, b] = this.R.hours; return h >= a || h < b - 24; }
    rec(q) { const M = this.mem; return M.r[q.id] || (M.r[q.id] = { w: 0, l: 0, row: 0 }); }
    out(Y, a, b, o = {}) { o.x = Y.x + a * Y.c + b * Y.s; o.z = Y.z - a * Y.s + b * Y.c; return o; }

    // ---------------------------------------------------------------- who is here before you play
    /** jerseys in June, sweatpants in January */
    look(k) { if (this.G.world.season !== 'winter') return ST.CAST[k]; const id = k + '~cold'; if (!ST.CAST[id]) { const q = ST.CAST[k], c = q.top.color; ST.CAST[id] = { ...q, key: id, top: { color: c, sleeves: c, cuff: q.top.trim || c }, bottom: { color: q.bottom.color }, extras: { ...q.extras, hood: 1, tie: undefined, band: undefined, ...(q.extras.cap || q.extras.turban ? {} : { toque: q.top.trim || 0xf7f2e4 }) } }; } return ST.CAST[id]; }
    fill(Y) {
      const L = (this.live = { Y, id: Y.id, g: new T.Group(), folk: [], fans: [], queue: [], t: 0, pools: [] }); this.G.scene.add(L.g); const few = this.G.q.people < 8; for (const q of this.R.rivals[Y.id]) L.queue.push({ q, at: q.at }); if (!few) for (const [look, ...at] of this.R.watch[Y.id]) L.queue.push({ look, at });
      const F = new T.Group(), k = new ST.Kit(), piv = new T.Group(); F.position.set(Y.x, C.Y0, Y.z); F.rotation.y = Y.yaw; ST.City.net(k); const n = k.build(); n.position.y = -C.rim; piv.position.y = C.rim; piv.add(n); F.add(piv); L.g.add(F); L.net = piv; L.swish = 0;
      L.ball = ST.City.ball(); L.g.add(L.ball); this.spot(L); if (this.G.roads && this.G.roads.pool) for (const b of [-7, 7]) { const m = new T.Mesh(new T.PlaneGeometry(19, 17).rotateX(-HALF), this.G.roads.pool.material), q = this.out(Y, 0, b); m.position.set(q.x, 0.1, q.z); m.renderOrder = 2; L.g.add(m); L.pools.push(m); }
    }
    /** where the ball waits when nobody holds it */
    spot(L) { const q = this.out(L.Y, 1.6, 2.4); L.ball.position.set(q.x, C.Y0 + C.ball, q.z); L.ball.visible = true; L.at = q; }
    /** one body a frame, so walking up to the court does not stutter */
    enter(L) { const e = L.queue.shift(), Y = L.Y, [a, b, yaw, arms] = e.at, ch = new ST.Character(this.look(e.q ? e.q.look : e.look)), f = { ...e, C: ch, a, b, yaw: yaw * RAD, arms, t: 0, pos: null }; ch.root.scale.setScalar((e.q && e.q.size) || 1); L.g.add(ch.root); f.pos = ch.root.position; this.home(L, f); (e.q ? L.folk : L.fans).push(f); void Y; }
    home(L, f) { const q = this.out(L.Y, f.a, f.b); f.C.root.position.set(q.x, C.Y0, q.z); f.C.root.rotation.set(0, f.yaw + L.Y.yaw, 0); Object.assign(f.C.pose, { arms: f.arms, speed: 0, crouch: 0, air: 0, legYaw: 0, back: 1, lean: 0, headYaw: 0, wide: 0, twist: 0 }); f.C.setFace(f.q && f.q.boss ? 'smug' : 'calm'); }
    empty() { const L = this.live; if (!L) return; L.g.removeFromParent(); for (const f of [...L.folk, ...L.fans]) f.C.dispose && f.C.dispose(); this.live = null; }

    // ---------------------------------------------------------------- the action key
    door(p) {
      const G = this.G, L = this.live, W = this.R.say; if (!L || this.run || G.player.car || G.missions.now || G.player.air || G.busy) return null; let best = null, d = 1.9; for (const f of L.folk) { const q = hyp(f.pos.x - p.x, f.pos.z - p.z); if (q < d) { d = q; best = f; } } if (best) return { label: W.talk.replace('%n', best.q.name), run: () => this.ask(best) };
      return L.ball.visible && hyp(L.at.x - p.x, L.at.z - p.z) < 1.8 ? { label: W.alone, run: () => this.start(null, 0) } : null;
    }
    ask(f) {
      const G = this.G, W = this.R.say, q = f.q, r = this.rec(q), L = this.live, no = (t) => { G.sound.play('no'); G.ui.toast(t, 5); }; f.C.root.rotation.y = Math.atan2(G.player.pos.x - f.pos.x, G.player.pos.z - f.pos.z); if (G.police.stars) return no(W.wanted); if (q.boss && !this.R.rivals[L.id].every((z) => z.boss || this.rec(z).w)) return no(q.locked);
      const D = this.mem.day[q.id] || [0, 0], full = D[0] === this.S.day && D[1] >= this.R.rules.perday, poor = this.S.cash < q.bet, nm = q.short; G.sound.play('ui'); G.setPaused(true);
      const p = G.ui.panel(q.name, `<p class="lead">${esc(pick(q.hi).replace(/^(?!“)/, '“').replace(/([^”])$/, '$1”'))}</p><p>${esc(q.about)}</p><p>${esc(W.lead.replace('%t', q.to))}</p><p style="font-weight:800">${esc(r.w + r.l ? W.record.replace('%w', r.w).replace('%n', nm).replace('%l', r.l) : W.new)}</p><div class="acts stay"><button class="big" data-g="0">${esc(W.fun)}</button><button class="big alt" data-g="1" ${full || poor ? 'disabled' : ''}>${esc(W.bet.replace('%p', money(q.bet)))}</button><button class="big alt" data-g="x">${esc(W.never)}</button></div>${full ? `<p>${esc(W.full)}</p>` : poor ? `<p>${esc(W.poor.replace('%p', money(q.bet - this.S.cash)))}</p>` : ''}`, { thin: true, id: 'hoopask', onClose: () => G.setPaused(false) });
      p.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { if (b.dataset.g === 'x') { G.ui.close(); return; } G.ui.shut(); G.setPaused(false); this.start(f, b.dataset.g === '1' ? q.bet : 0); }));
    }

    // ---------------------------------------------------------------- on and off the court
    async start(f, bet) {
      const G = this.G, P = G.player, L = this.live, W = this.R.say; if (!L || this.run || G.busy) return; if (G.police.stars) { G.sound.play('no'); G.ui.toast(W.wanted, 5); return; } G.busy = true; G.fight.put && G.fight.put(); G.jet.up && G.jet.stop(); if (G.phone.on) G.phone.close(); G.ui.teach(null);
      await G.ui.wipe('', '', () => {
        if (this.live !== L) return; const ch = P.char; ch.hold(null, 'R'); ch.hold(null, 'L'); G.fight.shown = undefined; P.vel.set(0, 0, 0); P.stance = 0; P.air = false; P.arms = null; P.lookAt = null; const q = f && f.q, r = q && this.rec(q), hard = this.S.difficulty;
        const M = (this.run = { Y: L.Y, L, f, q, K: q ? { ...q.skill } : null, solo: !q, bet, to: q ? q.to : 0, us: 0, them: 0, off: 'me', ph: 'set', t: 0, T: 0, clock: 0, clear: false, me: body('me', ch, P.root), he: q ? body('he', f.C, f.C.root, q.size || 1) : null, B: { st: 'held', by: null, a: 0, b: 0, y: 1, va: 0, vb: 0, vy: 0, spin: 0 }, inp: { hold: false, was: false }, row: 0, seen: [], ease: (q ? Math.min(3, r.row) : 0) * 0.16 + (hard === 'easy' ? 0.28 : 0), tough: hard === 'hard' ? 1 : 0 });
        if (bet) { G.pay(-bet); const D = this.mem.day[q.id] || [0, 0]; this.mem.day[q.id] = [this.S.day, D[0] === this.S.day ? D[1] + 1 : 1]; } this.mem.n++; Object.assign(M.me, { a: 0, b: MARK.off[1] }); if (M.he) Object.assign(M.he, { a: 0.4, b: MARK.def[1], h: 0 }); M.B.by = M.me; L.ball.visible = true;
        const shade = (M.shade = new T.Mesh(new T.CircleGeometry(0.17, 18).rotateX(-HALF), new T.MeshBasicMaterial({ color: 0x1a1420, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -30 }))); shade.renderOrder = 2; G.scene.add(shade);
        G.locked = true; document.body.classList.add('riding', 'hooping'); this.hud(); this.cam = null; G.rig.own = (p, l, dt) => this.eye(p, l, dt); P.ridden = (dt) => this.tick(dt); G.rig.cut = true; G.controls.clear(); G.dress(); this.lessonN = this.mem.n > 2 ? 9 : 0; this.lessonT = 0.5; this.tick(0);
      }, 200); G.busy = false; const M = this.run; if (!M) return; G.sound.play('whistle'); this.word(M.solo ? W.solo : W.check, '', M.solo ? '' : W.firstto.replace('%t', M.to)); if (M.q) this.say(pick(M.q.hi), 3.5);
    }
    /** back to being a pedestrian */
    off(quiet) {
      const G = this.G, P = G.player, M = this.run; if (!M) return; this.run = null; const A = P.char.pose; if (this.box) { this.box.remove(); this.box = null; } M.shade.removeFromParent(); M.shade.geometry.dispose(); P.ridden = null; Object.assign(A, { crouch: 0, down: 0, air: 0, speed: 0, lean: 0, tilt: 0, twist: 0, headYaw: 0, headPitch: 0, legYaw: 0, back: 1, wide: 0, up: 0, arms: 'swing', bounce: 0 }); P.char.setFace('calm');
      const q = this.out(M.Y, clamp(M.me.a, -6.6, 6.6), clamp(M.me.b, -13.6, 13)), yaw = wrap(M.me.h + M.Y.yaw); P.root.rotation.set(0, yaw, 0, 'XYZ'); P.warp(q.x, q.z, yaw, C.Y0); G.rig.own = null; G.rig.release(true); G.rig.behind(true); G.fight.shown = undefined; G.locked = false; document.body.classList.remove('riding', 'hooping', 'hoopd'); G.ui.teach(null); G.controls.clear(); G.dress();
      if (this.live === M.L) { if (M.f) this.home(M.L, M.f); this.spot(M.L); M.L.net.scale.set(1, 1, 1); } G.dirty(); if (!quiet) G.sound.play('grab');
    }
    clear() { this.off(true); }
    /** the action key while you play: do you mean it? */
    act() {
      const G = this.G, M = this.run, W = this.R.say; if (!M || G.busy || G.ui.panelOn || M.ph === 'over') return; if (M.solo) { this.off(); return; } G.ui.choice(W.leave, '', [[W.stay, () => {}], [M.bet ? W.quitbet.replace('%p', money(M.bet)) : W.quit, () => { const r = this.rec(M.q); r.l++; this.off(); }]]); G.setPaused(true);
    }

    // ---------------------------------------------------------------- your thumbs
    /** the hit button: a crossover with the ball, a steal without it */
    hit() {
      const M = this.run; if (!M || M.ph !== 'live') return; const e = M.me, W = this.R.say, G = this.G; if (e.cool > 0 || e.stun > 0 || e.y > 0.02) return; if (M.B.by === e && !e.s) { this.crossover(M, e, Math.abs(G.I.x) > 0.3 ? Math.sign(G.I.x) : -e.side); return; } if (M.B.by !== M.he || !M.he) return;
      const h = M.he; e.cool = 0.6; e.reach = 0.26; G.sound.play('swing', { v: 0.4 }); if (gapOf(e, h) > this.R.rules.stealreach || h.y > 0.15) return; const u = h.dr % 1, p = 0.15 + (h.cross > 0 ? 0.4 : 0) + (h.s && h.s.t < 0.24 ? 0.16 : 0) + (u > 0.3 && u < 0.7 ? 0.05 : 0.12) - M.K.handle * 0.08 + M.ease * 0.3; if (Math.random() < p) { this.word(W.steal, 'gold'); this.take(M, e, true); } else e.stun = 0.26;
    }
    crossover(M, e, s) {
      const o = e === M.me ? M.he : M.me, G = this.G, W = this.R.say; if (e.en < 8) { if (e === M.me && !G.sound.limit('hooptired', 1500)) this.word(W.tired, 'bad'); return; } e.en -= 9; e.cool = 0.55; e.cross = 0.32; e.side = s; e.burst = 0.3; e.bx = s; G.sound.play('dribble'); if (!o || gapOf(e, o) > 1.9 || o.y > 0.05) { if (e === M.me) this.word(W.cross); return; }
      if (e === M.me) { const wrong = o.va * s < -0.6 ? 0.3 : 0, p = 0.13 + wrong + M.ease * 0.3; if (Math.random() < p) { o.stun = 1; this.word(W.ankles, 'gold'); G.sound.play('goal', { v: 0.5 }); this.cheer(M); } else { o.stun = Math.max(o.stun, 0.16 + M.K.react * 0.35); this.word(W.cross); } }
    }
    hands(M, dt) {
      const G = this.G, I = G.I, key = !G.touch && !G.controls.pad, e = M.me, n = M.inp; let hold = I.lift > 0 || (key && G.controls.is('jump')); if (I.jump) hold = true; I.jump = I.duck = false; if (M.ph !== 'live') { n.was = hold; n.lock = hold; return; } if (n.lock) { if (!hold) n.lock = false; else return; }
      const l = hyp(I.x, I.y), k = l > 1 ? 1 / l : 1; e.x = I.x * k; e.z = -I.y * k; e.run = I.run && l > 0.3; const down = hold && !n.was; n.was = hold;
      if (M.B.by === e) { if (e.s) { if (!hold && !e.s.auto) this.let(M, e); } else if (down && e.stun <= 0) this.rise(M, e); } else if (down && e.y <= 0 && e.stun <= 0 && e.rest <= 0) { e.vy = 3.75; e.y = 0.01; e.rest = 0.5; G.sound.play('jump', { v: 0.5 }); }
      /* nobody touching the stick: your feet know what to do */
      if (l < 0.15 && M.B.by !== e && !M.solo) { const t = M.B.by === M.he ? this.guard(M.he, 1.15) : [M.B.a, M.B.b]; this.go(e, t[0], t[1], 0.3); e.x *= 0.82; e.z *= 0.82; } else if (l < 0.15 && M.solo && M.B.st !== 'held' && M.B.touched) { this.go(e, M.B.a, M.B.b, 0.3); e.run = true; }
    }
    go(e, a, b, slow = 0.5) { const da = a - e.a, db = b - e.b, d = hyp(da, db); if (d < 0.08) { e.x = e.z = 0; return d; } const k = Math.min(1, d / slow) / d; e.x = da * k; e.z = db * k; return d; }
    /** the place between somebody and the basket */
    guard(o, g) { const d = far(o) || 1; g = Math.min(g, d * 0.7); return [o.a - (o.a / d) * g, o.b + ((C.hoop - o.b) / d) * g]; }

    // ---------------------------------------------------------------- shooting
    /** the ball leaves the floor for the last time */
    rise(M, e, kind) {
      const W = this.R.say, Q = this.R.rules, o = e === M.me ? M.he : M.me, d = far(e); if (M.clear) { if (e === M.me && !this.G.sound.limit('hoopclear', 1200)) { this.word(W.mustclear, 'bad'); this.G.sound.play('no'); } return false; }
      const v = hyp(e.va, e.vb), to = d > 0.01 ? (-e.a * e.va + (C.hoop - e.b) * e.vb) / d : 0; if (!kind) { const shut = o && gapOf(e, o) < 1.05 && far(o) < d - 0.25 && o.stun <= 0; kind = d < 4 && to > 3.4 && e.run && e.en > 26 && !shut ? 'dunk' : (d < 3.7 && to > 1.6) || d < 1.6 ? 'lay' : 'jump'; }
      e.s = { k: kind, t: 0, T: kind === 'lay' ? Q.layup : kind === 'dunk' ? 0.62 : Q.meter, a0: e.a, b0: e.b, d, up: false, auto: kind === 'dunk' }; if (kind === 'dunk') e.en -= 22; if (kind === 'jump') { e.va *= 0.3; e.vb *= 0.3; } e.h = head(e, 0, C.hoop); return true;
    }
    /** let go of the button */
    let(M, e) {
      const s = e.s, W = this.R.say; if (s.k === 'jump' && s.t < 0.2) { e.s = null; e.cool = Math.max(e.cool, 0.12); e.faked = 0.45; if (e === M.me) { s.fake = true; M.fake = { t: 0 }; } void W; return; } if (!s.up && s.t < s.T * 0.36) { s.soon = true; return; } this.shoot(M, e, s.t / s.T);
    }
    shoot(M, e, m) {
      const G = this.G, W = this.R.say, Q = this.R.rules, B = M.B, s = e.s, o = e === M.me ? M.he : M.me, me = e === M.me, d = far(e), deep = s.k === 'jump' && s.d > C.arc, D = o ? gapOf(e, o) : 9, between = o && far(o) < d + 0.35, cont = o && between ? clamp((2 - D) / 1.1, 0, 1) * (o.y > 0.12 ? 1 : o.stun > 0 ? 0.1 : 0.5) : 0; e.s = null; e.after = 0.45; e.rest = Math.max(e.rest, 0.4); const hit = o && between && o.y > 0.13 && D < Q.blockreach;
      if (hit) { const p = me ? clamp(M.K.block * 0.62 - M.ease * 0.5, 0.05, 0.7) : s.k === 'lay' ? 0.8 : 0.74; if (Math.random() < p) { this.block(M, e, o); return; } }
      let p, kind = '', why = 0; if (me) {
        const g = s.k === 'lay' ? 0.72 : Q.green, w = (s.k === 'lay' ? 0.15 : Q.wide * (1.3 - 0.55 * cont) * (d > 7.8 ? 0.75 : 1) * (e.en < 12 ? 0.7 : 1)) * (1 + M.ease * 1.6) * (M.tough ? 0.8 : 1), x = m - g; why = x < -w ? -1 : x > w ? 1 : 0; const base = s.k === 'lay' ? 0.8 : d < 3.4 ? 0.62 : deep ? 0.42 : 0.52; p = why ? base * clamp(1 - (Math.abs(x) - w) / 0.26, 0, 1) * (1 - 0.55 * cont) : cont > 0.8 ? 0.84 : 0.97;
        this.word(why < 0 ? W.early : why > 0 ? W.late : W.green, why ? 'bad' : 'gold', cont > 0.55 ? W.hand : ''); if (!why) G.sound.play('ding', { v: 0.4 }); M.last = { m, why, cont, p };
      } else { p = (s.k === 'lay' ? M.K.lay : deep ? M.K.three : M.K.mid) * (1 - 0.6 * cont) * (1 - M.ease * 0.55) * (M.tough ? 1.12 : 1) * (d > 8.2 ? 0.7 : 1); why = Math.random() < 0.5 ? -1 : 1; }
      const make = Math.random() < p; let ta = 0, tb = C.hoop; if (!make) { const r = rnd(0.2, 0.31), w = me && why ? (why < 0 ? 0 : PI) + rnd(-0.7, 0.7) : rnd(0, PI * 2); ta = Math.sin(w) * r; tb = C.hoop + Math.cos(w) * r; if (p < 0.06 && me) { tb += 0.45 * (why < 0 ? 1 : -0.4); kind = 'brick'; } } else { ta = rnd(-0.03, 0.03); tb += rnd(-0.03, 0.03); }
      const sn = Math.sin(e.h), cs = Math.cos(e.h), k = s.k === 'lay' ? 0.3 : 0.2; B.a = e.a + sn * k; B.b = e.b + cs * k; B.y = Math.max(1.9, e.y + 2.02 * e.size); const L = hyp(ta - B.a, tb - B.b), t = s.k === 'lay' ? 0.5 + L * 0.05 : 0.66 + L * 0.062, g = Q.gravity; B.va = (ta - B.a) / t; B.vb = (tb - B.b) / t; B.vy = (C.rim + 0.02 - B.y + 0.5 * g * t * t) / t; Object.assign(B, { st: 'air', by: null, last: e, touched: false, free: 0, shot: { by: e.who, pts: deep ? 2 : 1, k: s.k, d, make, kind }, glass: false, iron: false }); G.sound.play('whoosh', { v: 0.25 });
    }
    block(M, e, o) { const B = M.B, G = this.G, W = this.R.say, r = o.h + rnd(-0.8, 0.8); Object.assign(B, { st: 'air', by: null, last: o, touched: true, free: -0.12, shot: null, a: e.a, b: e.b, y: e.y + 2.1, va: Math.sin(r) * 3.2, vb: Math.cos(r) * 3.2 + 1.2, vy: 1.6 }); e.s = null; e.stun = 0.2; G.sound.play('thud', { v: 0.7 }); G.shake = 0.25; this.word(o === M.me ? W.block : W.blocked, o === M.me ? 'gold' : 'bad'); if (o === M.me) { this.cheer(M); M.blocks = (M.blocks || 0) + 1; } }
    /** both feet, one hand, no regrets */
    jam(M, e) {
      const G = this.G, W = this.R.say, B = M.B, o = e === M.me ? M.he : M.me; if (o && gapOf(e, o) < 1.2 && o.y > 0.16 && Math.random() < (e === M.me ? M.K.block * 0.6 - M.ease * 0.3 : 0.62)) { this.block(M, e, o); return; } e.s = null; e.after = 0.4; e.hang = 0.3; Object.assign(B, { st: 'air', by: null, last: e, touched: false, free: 0, a: 0, b: C.hoop, y: C.rim + 0.12, va: 0, vb: 0, vy: -4.5, shot: { by: e.who, pts: 1, k: 'dunk', d: 1, make: true } }); G.sound.play('rim', { v: 1 }); G.shake = 0.45 * G.calm; if (e === M.me) this.cheer(M); void W;
    }

    // ---------------------------------------------------------------- the ball
    roll(M, dt) {
      const B = M.B, g = this.R.rules.gravity, Q = C.ball; if (B.st === 'held') return; B.free += dt; const y0 = B.y, b0 = B.b; B.vy -= (B.st === 'net' ? 2 : g) * dt; B.a += B.va * dt; B.b += B.vb * dt; B.y += B.vy * dt; B.spin += hyp(B.va, B.vb) * dt * 5; if (B.st === 'net') { if (B.y < C.rim - 0.5) { B.st = 'air'; B.vy = -2.4; } return; }
      const fall = B.vy < 0, da = B.a, db = B.b - C.hoop, r = hyp(da, db); if (y0 >= C.rim && B.y < C.rim && fall && r < C.r - 0.03) { B.y = C.rim - 0.02; B.va *= 0.1; B.vb *= 0.1; B.vy = B.shot && B.shot.k === 'dunk' ? -5 : -2.4; B.st = B.shot && B.shot.k === 'dunk' ? 'air' : 'net'; this.scored(M); return; }
      if (r > 0.02) { const pa = (da / r) * C.r, pb = (db / r) * C.r, na = da - pa, nb = db - pb, ny = B.y - C.rim, n = hyp(na, nb, ny), R = Q + 0.02; if (n < R && n > 1e-4) { const ua = na / n, ub = nb / n, uy = ny / n, v = B.va * ua + B.vb * ub + B.vy * uy; B.a += ua * (R - n); B.b += ub * (R - n); B.y += uy * (R - n); if (v < 0) { const e = 1.52; B.va -= ua * v * e; B.vb -= ub * v * e; B.vy -= uy * v * e; if (v < -0.8) this.G.sound.play('rim', { v: clamp(-v / 6, 0.2, 0.9) }); B.touched = B.iron = true; } } }
      const f = C.board + 0.03, k = C.board - 0.03; if (Math.abs(B.a) < C.bw + Q && B.y > C.b0 - Q && B.y < C.b1 + Q) { if (B.b - Q < f && b0 - Q >= f - 0.02 && B.vb < 0) { B.b = f + Q; B.vb *= -0.62; B.va *= 0.9; B.touched = B.glass = true; this.G.sound.play('thud', { v: 0.35 }); } else if (B.b + Q > k && b0 + Q <= k + 0.02 && B.vb > 0) { B.b = k - Q; B.vb *= -0.6; B.touched = true; } }
      if (B.y < Q) { B.y = Q; if (B.vy < -0.7) this.G.sound.play('dribble', { v: clamp(-B.vy / 7, 0.15, 0.8) }); B.vy = B.vy < -0.7 ? -B.vy * 0.68 : 0; B.va *= 0.94; B.vb *= 0.94; B.touched = B.down = true; } if (Math.abs(B.a) > 7.2) { B.a = Math.sign(B.a) * 7.2; B.va *= -0.6; } if (B.b < -14.55) { B.b = -14.55; B.vb = Math.abs(B.vb) * 0.6; } if (B.b > 14.5) { B.b = 14.5; B.vb = -Math.abs(B.vb) * 0.6; }
      /* who gets there first */
      if (!B.touched || B.free < 0.22 || M.ph !== 'live') return; let best = null, bd = 9; for (const e of [M.me, M.he]) { if (!e || e.stun > 0.3) continue; const d = hyp(e.a - B.a, e.b - B.b), up = e.y + 2.2 * e.size; if (d < 0.72 && B.y < up && (B.vy < 1.5 || B.down)) { const q = d - (e === M.he ? M.K.reb * 0.16 : 0.12) - (e.y > 0.1 ? 0.2 : 0); if (q < bd) { bd = q; best = e; } } } if (best) this.take(M, best);
    }
    take(M, e, stole) {
      const B = M.B, W = this.R.say, G = this.G, shot = B.shot, was = M.off; if (M.he && B.by && B.by !== e) { B.by.s = null; B.by.stun = 0.35; } Object.assign(B, { st: 'held', by: e, shot: null, down: false }); e.dr = 0.5; e.s = null; M.off = e.who; G.sound.play('grab', { v: 0.5 }); if (M.solo) { if (shot) M.row = 0; M.clear = false; return; } M.clock = this.R.rules.clock; M.plan = null; M.clear = was !== e.who || (M.clear && was === e.who); if (e === M.me) { if (!stole) this.word(W.board); } else if (stole) { this.word(W.stolen, 'bad'); this.G.sound.play('no'); } if (M.clear && e === M.me) this.word(W.clear); this.show(true);
    }
    scored(M) {
      const G = this.G, W = this.R.say, B = M.B, s = B.shot; M.L.swish = 1; G.sound.play('swish'); if (!s || M.ph !== 'live') return; B.shot = null; const me = s.by === 'me', nice = s.k === 'dunk' ? W.dunk : !s.make ? W.lucky : B.glass ? W.bank : s.pts > 1 ? W.two : s.k === 'lay' ? W.lay : !B.iron ? W.swish : W.one;
      if (M.solo) { M.row++; const best = M.row > this.mem.best; if (best) this.mem.best = M.row; this.word(nice, 'gold', M.row > 1 ? W.streak.replace('%n', M.row) : ''); M.us += s.pts; B.touched = true; this.show(true); return; }
      if (me) M.us += s.pts; else M.them += s.pts; this.word(nice, me ? 'gold' : 'bad', `+${s.pts}`); if (me) { G.sound.play('star', { v: 0.6 }); this.cheer(M); } M.lastBy = s.by; const end = Math.max(M.us, M.them) >= M.to; M.ph = end ? 'over' : 'dead'; M.t = 0; M.me.s = M.he.s = null; if (!end) { M.off = me ? 'he' : 'me'; if (Math.random() < 0.6 || s.pts > 1) this.say(pick(me ? M.q.out : M.q.in), 2.6); } this.show(true); if (end) setTimeout(() => this.run === M && this.result(M), 1700);
    }

    // ---------------------------------------------------------------- the other one's head
    /** when you have the ball */
    defend(M, dt) {
      const h = M.he, e = M.me, K = M.K, S = M.seen; let q = S[0]; for (const z of S) if (M.T - z[0] >= K.react) q = z; const o = q ? { a: q[1] + q[3] * K.react * 0.5, b: q[2] + q[4] * K.react * 0.5 } : e, d = far(o), g = M.clear ? 1.9 : clamp(0.95 + (d - 6) * 0.3, 0.8, 2.4), t = this.guard(o, g), w = this.go(h, t[0], t[1], 0.35); h.run = w > 0.75 && h.en > 5; const D = gapOf(h, e);
      if (M.fake) { M.fake.t += dt; if (M.fake.t > K.react * 0.5) { M.fake = null; if (D < 2.6 && h.y <= 0 && h.stun <= 0 && Math.random() < K.bite + M.ease * 0.3) { h.vy = 3.3; h.y = 0.01; h.rest = 0.75; this.word(this.R.say.fake, 'gold'); } } }
      const s = e.s; if (s && s !== h.saw) { h.saw = s; h.jump = Math.random() < 0.45 + K.block * 0.5 - M.ease * 0.6 ? Math.max(K.react * 0.9, s.k === 'jump' ? s.T * 0.42 + rnd(-0.06, 0.12) : 0.2 + rnd(0, 0.14)) : 99; } if (s && D < 2.3) { const c = this.guard(e, 0.75); this.go(h, c[0], c[1], 0.2); h.run = true; if (s.t > h.jump && h.y <= 0 && h.stun <= 0 && h.rest <= 0) { h.vy = 2.9 + K.block * 0.8; h.y = 0.01; h.rest = 0.5; h.jump = 99; } }
      if (!s && D < 1.15 && h.cool <= 0 && h.y <= 0 && h.stun <= 0 && Math.random() < K.steal * 0.75 * dt * (1 - M.ease)) { h.cool = 1.1; h.reach = 0.26; const p = 0.3 + (e.run ? 0.08 : 0) - (e.cross > 0 ? 0.2 : 0) - M.ease * 0.2; if (Math.random() < p) this.take(M, h, true); else h.stun = 0.42; }
    }
    /** when they have it */
    attack(M, dt) {
      const h = M.he, e = M.me, K = M.K, d = far(h), D = gapOf(h, e), ahead = far(e) < d && D < 1.5, X = M.plan || (M.plan = { k: 'size', t: rnd(0.6, 1.7), s: Math.random() < 0.5 ? -1 : 1 }); X.t -= dt; const s = h.s;
      if (s) { if (s.k === 'dunk') return; if (s.fake && s.t > 0.2) { h.s = null; h.cool = 0.2; h.faked = 0.4; M.plan = e.y > 0.02 || Math.random() < 0.5 ? { k: D < 2 && e.y > 0.02 ? 'drive' : 'shoot', t: 1.2, s: -Math.sign(e.a - h.a) || 1 } : { k: 'drive', t: 2.4, s: -Math.sign(e.a - h.a) || 1 }; return; } h.x = s.k === 'lay' ? h.x : 0; h.z = s.k === 'lay' ? h.z : 0; if (s.t >= s.T * (s.k === 'lay' ? 0.7 : 0.77)) this.shoot(M, h, 0.77); return; }
      if (M.clear) { X.k = 'size'; X.t = rnd(0.5, 1.1); this.go(h, h.a > 0 ? 2.2 : -2.2, -4.9); h.run = D < 2.5; return; } const late = M.clock < 3.2, put = (k, t) => { M.plan = { k, t, s: Math.sign(h.a - e.a) || (Math.random() < 0.5 ? 1 : -1) }; }, up = (fake) => { if (this.rise(M, h, d < 1.9 ? 'lay' : 'jump')) h.s.fake = fake; };
      if (X.k === 'size') { h.run = false; this.go(h, X.s * 1.9, -5.3, 1.4); h.x *= 0.7; h.z *= 0.7; if (hyp(h.a - X.s * 1.9, h.b + 5.3) < 0.4) X.s *= -1; if (D > 2.6 && d < 8.6 && K.three > 0.25 && Math.random() < dt * 2.4) { put('shoot', 1); return; } if (X.t <= 0 || late) { const w = { shoot: K.three * (D > 1.9 ? 2.6 : 1) * (d < 8.8 ? 1 : 0.2), drive: 0.75 + K.lay * 0.5 + (D < 1.6 ? 0.4 : 0), mid: K.mid * 0.95 }; let r = Math.random() * (w.shoot + w.drive + w.mid); put((r -= w.shoot) < 0 ? 'shoot' : (r -= w.drive) < 0 ? 'drive' : 'mid', 3); } return; }
      if (X.k === 'shoot') { h.x = h.z = 0; if (h.y <= 0 && h.rest <= 0 && h.stun <= 0) up(D < 2 && !late && Math.random() < K.fake); return; }
      const mid = X.k === 'mid', ga = mid ? X.s * 2.6 : X.s * clamp(Math.abs(h.a) * 0.6, 0.5, 1.7), gb = mid ? -9.6 : C.hoop + 0.7, near = this.go(h, d < 3 && !mid ? 0 : ga, gb, 0.3); h.run = h.en > 12; X.stuck = hyp(h.va, h.vb) < 1.3 ? (X.stuck || 0) + dt : 0;
      if (ahead && h.cool <= 0 && Math.random() < K.handle * dt * 3.2) { this.crossover(M, h, Math.sign(h.a - e.a) || 1); X.s = h.side; return; } if (mid && (near < 0.5 || X.t < 0)) { up(D < 1.8 && Math.random() < K.fake); return; }
      if (!mid) { const v = hyp(h.va, h.vb), clear = !ahead || D > 1.2 || e.stun > 0; if (K.dunk && d < 3.5 && v > 3.2 && clear && h.en > 26) { this.rise(M, h, 'dunk'); return; } if (d < 2.5) { if (!ahead || D > 1.1 || Math.random() < dt * 5) { this.rise(M, h, 'lay'); } return; } } if (X.stuck > 0.55 || X.t < 0 || late) { up(!late && Math.random() < K.fake * 0.8); X.stuck = 0; }
    }
    think(M, dt) {
      const h = M.he, B = M.B; if (!h) return; M.seen.push([M.T, M.me.a, M.me.b, M.me.va, M.me.vb]); while (M.seen.length > 60) M.seen.shift(); h.x = h.z = 0; h.run = false; if (B.by === h) this.attack(M, dt); else if (B.by === M.me) this.defend(M, dt);
      else { const t = B.vy < 0 || B.touched ? 0.3 : 0.55, k = B.touched ? 1 : 0.7, d = this.go(h, lerp(h.a, B.touched ? B.a + B.va * t : 0, k), lerp(h.b, B.touched ? B.b + B.vb * t : C.hoop + 1.5, k), 0.3); h.run = d > 0.6 && B.touched && Math.random() < 0.6 + M.K.reb * 0.4; h.x *= 0.72 + M.K.reb * 0.28; h.z *= 0.72 + M.K.reb * 0.28; if (B.touched && d < 1.1 && B.y > 2.3 && B.y < 3 && B.vy < 0 && h.y <= 0 && h.rest <= 0 && Math.random() < M.K.reb * dt * 7) { h.vy = 3.1; h.y = 0.01; h.rest = 0.5; } }
    }

    // ---------------------------------------------------------------- feet
    walk(M, e, dt) {
      const Q = this.R.rules, me = e === M.me, ball = M.B.by === e, K = M.K, s = e.s; for (const k of ['stun', 'cool', 'cross', 'after', 'reach', 'rest', 'burst', 'faked', 'hang']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt); if (e.en < 4) e.gas = true; else if (e.en > 22) e.gas = false; const run = e.run && !e.gas && !s, sp = me ? (run ? (ball ? Q.ballsprint : Q.sprint) : ball ? Q.ballwalk : Q.walk) : K.speed * (run ? 1.33 : 1) * (ball ? 0.95 : 1) * (1 - M.ease * 0.22); e.en = clamp(e.en + (run && hyp(e.x, e.z) > 0.3 ? -Q.drain : Q.rest) * dt, 0, 100);
      let ta = e.x * sp, tb = e.z * sp, k = 9; if (e.stun > 0) { ta *= 0.12; tb *= 0.12; k = 7; } if (e.y > 0) { k = 1.2; } if (s && s.k === 'jump') { ta = tb = 0; k = 7; } if (e.burst > 0) { ta = e.bx * 5.4; tb = tb * 0.8; k = 16; }
      if (s && s.k === 'dunk') { const u = clamp(s.t / s.T, 0, 1), q = smooth(0, 0.92, u); e.a = lerp(s.a0, 0, q); e.b = lerp(s.b0, C.hoop + 0.52, q); e.y = Math.sin(clamp(u / 1.12, 0, 1) * HALF) * (C.rim - 1.84 * e.size); e.va = e.vb = 0; e.vy = 0; e.h = head(e, 0, C.hoop - 0.2); s.t += dt; if (s.t >= s.T) this.jam(M, e); return; } if (e.hang > 0) { e.va = e.vb = 0; e.vy = 0; return; }
      if (s && s.k === 'lay') { const d = far(e), side = s.a0 >= 0 ? 0.42 : -0.42, ga = side - e.a, gb = C.hoop + 0.5 - e.b, l = hyp(ga, gb) || 1, v = Math.min(l / 0.22, 4.6); ta = (ga / l) * v; tb = (gb / l) * v; k = 8; void d; }
      e.va = damp(e.va, ta, k, dt); e.vb = damp(e.vb, tb, k, dt); e.a += e.va * dt; e.b += e.vb * dt; if (e.y > 0 || e.vy > 0) { e.vy -= 11.5 * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; e.C.squash = 0.4; if (me) this.G.sound.play('land', { v: 0.35 }); } }
      if (s) { s.t += dt; if (!s.up && s.t > s.T * (s.k === 'lay' ? 0.34 : 0.42)) { s.up = true; e.vy = s.k === 'lay' ? 3.7 : 3.05; e.y = Math.max(e.y, 0.01); } if (s.soon && s.up) this.shoot(M, e, s.t / s.T); else if (s.t >= s.T && me) this.shoot(M, e, 1); }
      e.a = clamp(e.a, -6.6, 6.6); e.b = clamp(e.b, -14.1, 13.9); if (hyp(e.a, e.b + 14.3) < 0.5) { const w = Math.atan2(e.a || 0.01, e.b + 14.3); e.a = Math.sin(w) * 0.5; e.b = -14.3 + Math.cos(w) * 0.5; }
      const v = hyp(e.va, e.vb), o = me ? M.he : M.me; let to = e.h; if (s) to = head(e, 0, C.hoop); else if (ball) to = v > 1 && !(o && gapOf(e, o) < 1.6 && v < 2) ? Math.atan2(e.va, e.vb) : head(e, 0, C.hoop); else if (M.B.by && M.ph === 'live') to = head(e, M.B.by.a, M.B.by.b); else if (v > 0.8) to = Math.atan2(e.va, e.vb); else to = head(e, M.B.a, M.B.b); e.h = ST.dampAngle(e.h, to, s ? 16 : 11, dt); if (ball && !s) { const b0 = e.dr; e.dr += dt * (1.75 + v * 0.13 + (e.cross > 0 ? 1 : 0)); if (Math.floor(b0) !== Math.floor(e.dr)) this.G.sound.play('dribble', { v: me ? 0.55 : 0.4 }); }
    }
    /** nobody walks through anybody */
    bump(M) {
      const p = M.me, q = M.he; if (!q || p.hang > 0 || q.hang > 0) return; const da = q.a - p.a, db = q.b - p.b, d = hyp(da, db) || 0.01, R = 0.74; if (d >= R || Math.abs(p.y - q.y) > 1.2) return; const u = da / d, w = db / d, over = R - d, hb = M.B.by, soft = (e) => (e.stun > 0 || e.y > 0.1 ? 0.8 : e === hb ? 0.62 : 0.38), a = soft(p), b = soft(q), k = a / (a + b); p.a -= u * over * k; p.b -= w * over * k; q.a += u * over * (1 - k); q.b += w * over * (1 - k); const vp = p.va * u + p.vb * w, vq = q.va * u + q.vb * w; if (vp > 0) { p.va -= u * vp * 0.75 * k * 1.4; p.vb -= w * vp * 0.75 * k * 1.4; } if (vq < 0) { q.va -= u * vq * 0.75 * (1 - k) * 1.4; q.vb -= w * vq * 0.75 * (1 - k) * 1.4; }
    }

    // ---------------------------------------------------------------- one frame of it
    tick(dt) {
      const G = this.G, M = this.run, W = this.R.say; if (!M) return; const P = G.player, me = M.me, he = M.he, B = M.B; if (G.police.stars && dt) { G.ui.toast(W.wanted, 5); this.off(true); return; }
      if (dt) {
        M.T += dt; M.t += dt; this.hands(M, dt); if (M.ph !== 'live') { me.x = me.z = 0; me.run = false; if (he) { he.x = he.z = 0; he.run = false; } }
        if (M.ph === 'dead' && M.t > 1.35) { M.ph = 'set'; M.t = 0; const e = M.off === 'me' ? me : he; Object.assign(B, { st: 'held', by: e, shot: null, down: false }); me.s = he.s = null; }
        if (M.ph === 'set') { let ok = true; for (const e of [me, he]) { if (!e) continue; const m = M.off === e.who ? MARK.off : MARK.def, d = this.go(e, m[0], m[1], 0.4); if (d > 0.3) ok = false; e.x *= 1.5; e.z *= 1.5; } if (ok || M.t > 1.5) { for (const e of [me, he]) if (e && !ok) { const m = M.off === e.who ? MARK.off : MARK.def; e.a = m[0]; e.b = m[1]; } M.ph = 'live'; M.t = 0; M.clock = this.R.rules.clock; M.clear = false; M.plan = null; M.fake = null; if (M.us + M.them || !M.solo) this.word(M.off === 'me' ? W.yours : W.theirs.replace('%n', M.q.short), '', Math.max(M.us, M.them) === M.to - 1 ? W.point : ''); this.show(true); } }
        if (M.ph === 'live') { this.think(M, dt); if (!M.solo && B.st === 'held') { if ((M.clock -= dt) <= 0 && !B.by.s) { const mine = B.by === me; this.word(mine ? W.clock : W.clockme, mine ? 'bad' : ''); G.sound.play('whistle'); M.off = mine ? 'he' : 'me'; M.ph = 'dead'; M.t = 0.7; me.s = he.s = null; } } if (M.clear && B.by && far(B.by) > C.arc + 0.1) { M.clear = false; if (B.by === me) this.word(W.cleared, 'gold'); this.show(true); } }
        this.walk(M, me, dt); if (this.run !== M) return; if (he) { this.walk(M, he, dt); this.bump(M); } const n = Math.max(1, Math.ceil(dt * 150)); for (let i = 0; i < n; i++) this.roll(M, dt / n); if (M.solo && B.st !== 'held' && B.free > 9) this.take(M, me);
      }
      this.draw(M, me, dt); if (he) { this.draw(M, he, dt); he.C.update(dt); } const w = this.out(M.Y, me.a, me.b); P.pos.set(w.x, C.Y0 + me.y, w.z); P.yaw = P.head = wrap(me.h + M.Y.yaw); this.ball(M, dt); this.show(); if (dt && this.lessonN < 4 && (this.lessonT -= dt) <= 0) this.teach(M);
    }
    teach(M) { const G = this.G, W = this.R.say, L = G.controls.pad ? W.teachP : G.touch ? W.teachT : W.teach; if (M.solo && this.lessonN > 2) { this.lessonN = 9; G.ui.teach(null); return; } G.ui.teach(L[this.lessonN].replace(/\{(\w+)\}/g, (_, k) => G.controls.name(k, true))); this.lessonN++; this.lessonT = 7; if (this.lessonN === 4) setTimeout(() => this.run === M && G.ui.teach(null), 7000); }
    draw(M, e, dt) {
      const A = e.C.pose, r = e.root, w = this.out(M.Y, e.a, e.b), v = hyp(e.va, e.vb), rel = v > 0.3 ? wrap(Math.atan2(e.va, e.vb) - e.h) : 0, back = Math.abs(rel) > HALF * 1.15, live = M.ph === 'live', ball = M.B.by === e, s = e.s, o = e === M.me ? M.he : M.me; r.position.set(w.x, C.Y0 + e.y, w.z); r.rotation.set(0, e.h + M.Y.yaw, 0, 'XYZ'); A.sit = A.down = A.crawl = A.climb = 0; A.speed = e.y > 0.05 ? 0 : v; A.back = back ? -1 : 1; A.legYaw = clamp(back ? wrap(rel + PI) : rel, -1.1, 1.1); A.air = e.y > 0.06 ? 1 : 0; A.tilt = 0; A.wide = 0; A.twist = 0; A.headPitch = 0; A.headYaw = 0; A.bounce = 0; A.lean = 0; A.crouch = 0;
      if (M.ph === 'over') { const won = (M.us > M.them) === (e === M.me); A.arms = M.solo ? 'swing' : won ? 'cheer' : 'facepalm'; A.bounce = won && !M.solo ? 0.8 : 0; return; } if (M.ph === 'dead' && !e.after && !(e.hang > 0)) { A.arms = M.lastBy === e.who && M.t < 1.2 ? 'cheer' : 'swing'; return; }
      if (s) { const m = s.t / s.T; if (s.k === 'dunk') { A.arms = 'dunk'; A.lean = 0.1; } else { A.arms = s.k === 'lay' ? (m > 0.4 ? 'follow' : 'shoot') : 'shoot'; A.lift = smooth(0.05, 0.5, m); A.crouch = s.up ? 0 : 0.55 * Math.sin(clamp(m / 0.42, 0, 1) * PI); } } else if (e.hang > 0) A.arms = 'dunk'; else if (e.after > 0) A.arms = 'follow'; else if (e.reach > 0) { A.arms = 'reach'; A.lean = 0.28; A.crouch = 0.3; } else if (ball) { const u = e.dr % 1; A.arms = 'drib'; A.side = e.side; A.lift = 4 * u * (1 - u); A.crouch = o && gapOf(e, o) < 2 ? 0.42 : 0.2; A.lean = e.cross > 0 ? 0.2 : 0.08; A.tilt = e.cross > 0 ? -e.side * 0.12 : 0; } else if (e.y > 0.06) A.arms = 'up'; else if (live && M.B.by && !M.solo) { A.arms = 'wide'; A.crouch = 0.5; } else A.arms = 'swing'; if (e.stun > 0.6) { A.arms = 'flail'; A.lean = -0.2; }
      const f = e.stun > 0.4 ? 'shock' : s || e.y > 0.1 ? 'happy' : 'calm'; if (dt && f !== e.face) e.C.setFace((e.face = f));
    }
    /** in a hand, on the floor, or somewhere honest */
    ball(M, dt) {
      const B = M.B, m = M.L.ball, e = B.by; if (B.st === 'held' && e) { const s = e.s, sn = Math.sin(e.h), cs = Math.cos(e.h), z = e.size; let r, f, y; if (s && s.k === 'dunk') { const u = clamp(s.t / s.T, 0, 1); r = 0.08; f = 0.22; y = lerp(1.1, 1.98 * z, smooth(0, 0.5, u)); } else if (s) { const u = s.t / s.T, l = smooth(0.05, 0.5, u); r = s.k === 'lay' ? 0.08 : 0.03; f = lerp(0.36, 0.24, l); y = lerp(1.08, 1.94 * z, l); } else { const u = e.dr % 1, v = hyp(e.va, e.vb), c = e.cross > 0 ? e.cross / 0.32 : 0; r = -e.side * lerp(0.33, -0.33, c); f = 0.32 + v * 0.035; y = C.ball + (0.74 * z) * 4 * u * (1 - u); }
        /* right of the body is minus a quarter turn */ B.a = e.a + sn * f - cs * r; B.b = e.b + cs * f + sn * r; B.y = e.y + y; B.spin += dt * 4; }
      const w = this.out(M.Y, B.a, B.b); m.position.set(w.x, C.Y0 + B.y, w.z); m.rotation.set(B.spin, e ? e.h : 0, 0); m.visible = true; M.shade.position.set(w.x, C.Y0 + 0.03, w.z); const k = clamp(1 - B.y / 6, 0.4, 1); M.shade.scale.set(k, 1, k); M.shade.material.opacity = 0.42 * k; const L = M.L; if (L.swish > 0) { L.swish = Math.max(0, L.swish - dt * 1.8); const u = Math.sin(L.swish * PI * 3) * L.swish; L.net.scale.set(1 + u * 0.12, 1 + u * 0.3, 1 + u * 0.12); }
    }

    // ---------------------------------------------------------------- the camera, and the numbers
    /** always looks at the basket, so up is always up */
    eye(p, l, dt) {
      const M = this.run, G = this.G; if (!M) return 58; const tall = G.cam.aspect < 0.8, e = M.me, o = M.he, B = M.B, b = Math.max(e.b, o && !tall ? Math.min(o.b, e.b + 2.6) : -99); let E = this.cam; const side = tall ? 0.55 : 1.25, ta = e.a * 0.66 + (o ? o.a * 0.14 : 0) + side, tb = clamp(b, -12.5, -2) + (tall ? 5.6 : 4.3); if (!E) E = this.cam = { a: ta, b: tb, y: 1.75, t: 0 }; const win = M.ph === 'over' && !M.solo ? (M.us > M.them ? e : o) : null; E.a = damp(E.a, win ? win.a * 0.9 : ta, 4.5, dt); E.b = damp(E.b, tb, 4, dt); E.y = damp(E.y, B.st === 'air' && B.y > 2.4 ? 2.3 : 1.75, 3, dt); if (M.ph === 'over' && !M.solo) { E.t += dt; }
      const sw = Math.sin(E.t * 0.5) * 2.6, w = this.out(M.Y, E.a + sw, E.b), q = this.out(M.Y, lerp(E.a, 0, 0.25) + (B.a - e.a) * 0.08, lerp(E.b, C.hoop, tall ? 0.72 : 0.66)); p.set(w.x, C.Y0 + (tall ? 3.5 : 3.05), w.z); l.set(q.x, C.Y0 + E.y, q.z); return tall ? 66 : 56;
    }
    hud() {
      const M = this.run, W = this.R.say, G = this.G; if (this.box) this.box.remove(); const e = (this.box = document.createElement('div')); e.id = 'slope'; e.className = 'hoops'; const n = M.q ? M.q.short : ''; e.innerHTML = `<div class="rt">${M.solo ? '<b class="n1">0</b>' : `<div class="pts"><span>${esc(W.you)}</span><b class="n1">0</b><i>–</i><b class="n2">0</b><span>${esc(n.toUpperCase())}</span></div>`}<small></small><div class="en"><u></u></div></div><div class="sm"><u></u><i></i></div><div class="word"></div><button class="quit" type="button">${esc(M.solo ? W.enough : W.quit)}${G.touch ? '' : ` <kbd>${esc(G.controls.name(G.controls.pad ? 'duck' : 'act'))}</kbd>`}</button>`; document.body.append(e); const q = (s) => e.querySelector(s); this.d = { a: q('.n1'), b: q('.n2'), t: q('.rt small'), en: q('.en u'), sm: q('.sm'), g: q('.sm u'), m: q('.sm i'), w: q('.word') }; q('.quit').onclick = () => this.act(); this.v = new T.Vector3(); this.show(true);
    }
    show() {
      const M = this.run, d = this.d, W = this.R.say, G = this.G; if (!this.box || !M) return; const set = (e, t) => e && e.textContent !== t && (e.textContent = t), mine = M.off === 'me'; if (M.solo) { set(d.a, String(M.row)); set(d.t, W.best.replace('%n', this.mem.best)); } else { set(d.a, String(M.us)); set(d.b, String(M.them)); set(d.t, M.ph === 'live' && M.clock < 6 && M.B.by ? `${Math.ceil(M.clock)}…` : W.firstto.replace('%t', M.to)); } d.en.style.width = M.me.en + '%'; d.en.classList.toggle('low', !!M.me.gas); document.body.classList.toggle('hoopd', !mine);
      const s = M.me.s, on = !!s && !s.auto; d.sm.classList.toggle('on', on); if (on) { const o = M.he, D = o ? gapOf(M.me, o) : 9, cont = o ? clamp((2 - D) / 1.1, 0, 1) * (o.y > 0.12 ? 1 : 0.5) : 0, lay = s.k === 'lay', g = lay ? 0.72 : this.R.rules.green, w = (lay ? 0.15 : this.R.rules.wide * (1.3 - 0.55 * cont)) * (1 + M.ease * 1.6) * (M.tough ? 0.8 : 1), m = clamp(s.t / s.T, 0, 1); d.g.style.bottom = (g - w) * 100 + '%'; d.g.style.height = w * 200 + '%'; d.m.style.bottom = m * 100 + '%'; d.sm.classList.toggle('hot', Math.abs(m - g) < w); const v = this.v.set(M.me.root.position.x, M.me.root.position.y + 1.2, M.me.root.position.z).project(G.cam); d.sm.style.left = clamp(((v.x + 1) / 2) * innerWidth + Math.min(90, innerWidth * 0.12), 30, innerWidth - 40) + 'px'; d.sm.style.top = clamp(((1 - v.y) / 2) * innerHeight - 60, 90, innerHeight - 220) + 'px'; }
    }
    word(t, kind = '', sub = '') { const w = this.box && this.d.w; if (!w || !t) return; const e = document.createElement('p'); e.className = kind; e.innerHTML = `<b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`; w.append(e); while (w.children.length > 2) w.firstChild.remove(); setTimeout(() => e.remove(), 1500); }
    say(t, sec) { const M = this.run; if (M && M.f) this.G.ui.bubble({ pos: M.f.C.root.position }, t.replace(/[“”]/g, ''), sec); }
    cheer(M) { for (const f of M.L.fans) f.t = 2.2; for (const f of M.L.folk) if (f !== M.f) f.t = 1.6; }

    // ---------------------------------------------------------------- the end
    result(M) {
      const G = this.G, W = this.R.say, q = M.q, r = this.rec(q), won = M.us > M.them, id = M.Y.id, L = []; if (won) { const first = !r.w; r.w++; r.row = 0; if (M.bet) { G.pay(M.bet * 2); L.push(W.paid.replace('%p', money(M.bet))); } if (first) { this.S.respect += q.respect; L.push(W.first.replace('%r', q.respect)); } if (q.boss && !this.mem.champ[id]) { this.mem.champ[id] = 1; L.push(W.boss); if (!this.S.wardrobe.includes('jersey')) { this.S.wardrobe.push('jersey'); L.push(W.jersey); G.wear('jersey'); } } } else { r.l++; r.row++; if (M.bet) L.push(W.lostbet.replace('%p', money(M.bet))); }
      G.body.train({ kg: -0.12, mus: 0.25, food: -6 }); G.sound.play(won ? 'passed' : 'failed'); G.event('hoops', q.id); G.store(true); G.setPaused(true);
      const p = G.ui.panel((won ? W.win : W.lose).replace('%a', M.us).replace('%b', M.them), `<p class="lead">${esc(won ? q.lost : q.won)}</p>${L.length ? `<p style="font-weight:800">${esc(L.join(' '))}</p>` : ''}<p>${esc(W.record.replace('%w', r.w).replace('%n', q.name).replace('%l', r.l))}</p><div class="acts"><button class="big" data-a="again">${esc(W.again)}</button><button class="big alt" data-a="off">${esc(W.enough)}</button></div>`, { thin: true, noClose: true, id: 'hoopend' }); p.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { const f = M.f; G.ui.shut(); G.setPaused(false); this.off(); if (b.dataset.a === 'again') this.ask(f); })); const f = p.querySelector('[data-a]'); if (f && !G.touch) f.focus();
    }

    /** the cousin mentions it once, some time after Mission 2 */
    news(dt) { const G = this.G, S = this.S, X = this.R.news; if (S.flags.hoopnews || !S.missions.includes(X.since) || G.missions.now || G.indoors || G.busy || G.scene_ || (G.dlg && G.dlg.lock) || G.phone.on || this.run || G.police.stars) return; if ((this.newsT = (this.newsT || 0) + dt) < X.after) return; S.flags.hoopnews = 1; if (!this.mem.n) { G.phone.text(X.from, X.words); G.ui.toast(X.toast, 6); } G.maps.know(['hoopsT']); G.store(true); }

    update(dt) {
      const G = this.G, F = G.focus, P = G.player; if (this.run && !P.ridden) this.off(true); if (!G.playing || !this.courts.length) return; if (dt) this.news(dt); let Y = null, d = 1e9; for (const y of this.courts) { const q = hyp(y.x - F.x, y.z - F.z); if (q < d) { d = q; Y = y; } } let L = this.live; if (L && !this.run && (L.Y !== Y || d > 150 || G.indoors)) { this.empty(); L = null; } if (!L && d < 105 && !G.indoors) { this.fill(Y); L = this.live; } if (!L || !dt) return; L.t += dt; for (const m of L.pools) m.visible = ST.night.value > 0.05;
      const here = this.open; if (here !== L.here) { L.here = here; for (const f of [...L.folk, ...L.fans]) f.C.root.visible = here; if (!here && !this.run) { L.gone = L.folk; L.folk = []; } else if (here && L.gone) { L.folk = L.gone; L.gone = null; } } if (L.queue.length) { this.enter(L); return; } if (d < 80) for (const f of [...L.folk, ...L.fans]) { if (this.run && this.run.f === f) continue; f.t = Math.max(0, f.t - dt); f.C.pose.arms = f.t > 0 ? 'cheer' : f.arms; f.C.pose.bounce = f.t > 0 ? 0.6 : 0; f.C.pose.headYaw = clamp(wrap(Math.atan2(P.pos.x - f.pos.x, P.pos.z - f.pos.z) - f.C.root.rotation.y), -1, 1) * (this.run || hyp(P.pos.x - f.pos.x, P.pos.z - f.pos.z) < 9 ? 1 : 0); f.C.update(dt); }
      if (d < 70 && !this.S.flags['know' + Y.id]) { this.S.flags['know' + Y.id] = 1; G.maps.know([Y.id]); }
    }
  };
})();

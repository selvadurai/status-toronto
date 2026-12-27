/* The last act's verbs: pictures through a fence, a gate with questions, a keypad, a truck or a helicopter, a highway full of people who
   want your barrels, a street to hold, and a man in a gold helicopter. data/missions.json says who, where and how many. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, pick, damp } = ST, esc = ST.esc, PI = Math.PI, V3 = T.Vector3, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const wrapM = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };

  // ---------------------------------------------------------------- the door that wants a year
  ST.PUZZLES.keypad = (G, D, hard) => ST.puzzle(G, D.title, D.help, `<div class="keypad"><p class="kshow" aria-live="polite">_ _ _ _</p><div class="kkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '×', 0, '✓'].map((k) => `<button data-n="${k}">${k}</button>`).join('')}</div></div><p class="qsay" aria-live="polite">${esc(D.start)}</p>`, (A) => {
    const show = A.p.querySelector('.kshow'), say = A.p.querySelector('.qsay'); let t = '', n = 0, wait = 0; const draw = () => { show.textContent = (t + '____').slice(0, 4).split('').join(' '); }, press = (k) => {
      if (wait > 0) return; if (k === '×') { t = t.slice(0, -1); G.sound.play('ui'); draw(); return; } if (k !== '✓') { if (t.length < 4) { t += k; G.sound.play('beep', { v: 0.6 }); draw(); } if (t.length < 4) return; } if (t.length < 4) return;
      if (t === D.code) { show.classList.add('ok'); say.textContent = D.right; G.sound.play('star5'); wait = 9; A.end(1300); } else { n++; wait = 0.7; G.sound.play('no'); say.textContent = D.near[t] || D.miss[Math.min(n - 1, D.miss.length - 1)]; t = ''; show.classList.add('bad'); } };
    A.p.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => press(b.dataset.n))); A.on(window, 'keydown', (e) => { if (G.ui.panelOn !== 'puzzle' || e.repeat) return; const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '×' : e.key === 'Enter' ? '✓' : ''; if (k) { e.preventDefault(); e.stopPropagation(); press(k); } }, true); A.press = press;
    return (dt) => { if (wait > 0 && wait < 5) { wait -= dt; if (wait <= 0) { show.classList.remove('bad'); draw(); } } };
  });

  wrapM('do_give', async function (old, s) { const S = this.G.save, a = s.weapon && s.rounds === 0; await old.call(this, a ? { ...s, banner: null } : s); if (s.armour) S.armour = Math.max(S.armour || 0, s.armour); if (s.own) { S.hangar = [...new Set([...(S.hangar || []), ...s.own])]; S.flags.wings = S.flags.wings || 1; } if (a) { const q = this.G.fight.ammo(s.weapon); if (q) q[0] = q[1] = 0; if (s.banner) await old.call(this, { banner: s.banner }); } });

  Object.assign(M, {
    /** things to photograph from where you are allowed to stand. The drone's camera counts too. */
    async do_scout(s) {
      const G = this.G, P = G.player, L = s.list.map((q) => ({ ...q, p: this.pos(q.at) })); let busy = 0, cur = null; const eye = () => { const A = G.unlocks.air; return A ? { x: A.p.x, z: A.p.z, yaw: A.yaw } : { x: P.pos.x, z: P.pos.z, yaw: G.rig.yaw }; }, off = (q, e) => Math.abs(wrap(Math.atan2(q.p.x - e.x, q.p.z - e.z) - e.yaw)), done = () => L.filter((q) => q.got).length;
      G.offerAct = () => { if (busy > 0 || P.car || P.busy || G.north.at(P.pos)) return null; const e = eye(), q = L.filter((o) => !o.got && hop(o.p, e) < (G.unlocks.air ? 70 : s.range) && off(o, e) < 0.42).sort((a, b) => off(a, e) - off(b, e))[0]; if (!q) return null;
        return { label: `Take a picture: ${q.name}`, run: () => { busy = 2.6; cur = q; q.got = true; P.arms = 'phone'; P.look && P.look('calm', 2); const d = hop(q.p, P.pos), y = q.y || 3, a = Math.atan2(q.p.x - P.pos.x, q.p.z - P.pos.z), from = new V3(P.pos.x + Math.sin(a) * 0.7, P.pos.y + 1.7, P.pos.z + Math.cos(a) * 0.7); G.sound.play('shutter'); G.ui.flash(); if (!G.unlocks.air) G.rig.shot({ from: () => from, look: [q.p.x, y, q.p.z], sec: 9, fov: clamp((2 * Math.atan((q.size || 14) / d) * 180) / PI, 6, 46), exact: true }); G.ui.toast(q.say, 6); G.sound.play('grab'); } }; };
      try { await this.until((dt) => { if (busy > 0) { busy -= dt; P.vel.x = P.vel.z = 0; if (busy <= 0) { P.arms = null; if (G.rig.shotData && !G.unlocks.air) G.rig.release(true); } return false; } if (done() === L.length) return true; const g = this.pos(s.at); if (G.north.at(P.pos)) { G.setGoal({ x: g.x, z: g.z, y: 0, r: 3, text: s.inside, flat: true }); return false; } if (hop(P.pos, g) < s.r && !P.car) { G.setGoal(null); G.ui.goal(this.title, `${s.look} (${done()} of ${L.length})`); } else G.setGoal({ x: g.x, z: g.z, y: 0, r: s.r * 0.4, text: P.car ? s.walk : s.text, flat: true }); return false; }); } finally { G.offerAct = null; P.arms = null; if (G.rig.shotData && !G.unlocks.air) G.rig.release(true); }
      G.setGoal(null); G.sound.play('goal');
    },
    /** a person with a clipboard. Two wrong answers and the plan changes. */
    async do_quiz(s) {
      const G = this.G; let bad = 0; for (const q of s.list) { await G.talk([q.line]); if (!this.now || this.now.dead) throw STOP; let got = null; G.ui.choice(q.title || s.title, '', q.options.map((o) => [o.label, () => (got = o)])); await this.until(() => got); if (!got.ok) bad++; if (got.line) await G.talk(Array.isArray(got.line) ? got.line : [got.line]); if (!this.now || this.now.dead) throw STOP; }
      const ok = bad < s.max; await G.talk(ok ? s.pass : s.nope); if (!this.now || this.now.dead) throw STOP; if (ok) { G.north.arm(true); G.sound.play('goal'); } else { G.save.flags[s.flag] = s.bad; G.sound.play('alarm'); G.dirty(); }
    },
    /** lift or drop the barrier at the base */
    async do_arm(s) { this.G.north.arm(!!s.up); },
    /** the truck, or whatever else is standing there with its keys in */
    async do_getaway(s) {
      const G = this.G, P = G.player, v = this.cars[s.car]; let told = false, t = 0; await this.until((dt) => { t += dt; const c = P.car; if (c === v || (c && c.spec.air)) return true; if (t > 3 && !told) { told = true; G.ui.toast(s.hint, 8); } G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: s.text, car: v }); return false; });
      G.setGoal(null); const fly = P.car !== v; G.save.flags[s.flag] = fly ? 1 : 0; if (fly) { P.car.mission = 'fly'; P.car.keep = true; G.chat(s.fly); const run = this.now; G.ticks.push(() => { if (this.now !== run && (!this.now || this.now.id !== run.id || this.now.dead)) return true; if (hop(v.pos, P.pos) < 130) return false; if (this.cars[s.car] === v) { delete this.cars[s.car]; G.fleet.remove(v); } return true; }); } else if (s.lines) G.chat(s.lines); G.sound.play('goal');
    },
    /** if you came in a helicopter, it is yours now. Nobody has the form to ask for it back. */
    async do_stash(s) {
      const G = this.G, S = G.save, c = G.player.car; if (!(c && c.id === 'milheli') && !S.flags[s.flag]) return; if (c && c.id === 'milheli') { await this.until(() => { G.ui.goal(this.title, s.exit); return G.player.car !== c; }); G.fleet.remove(c); } S.flags[s.flag] = 0; S.flags.milheli = 1; S.hangar = [...new Set([...(S.hangar || []), 'milheli'])]; if (!S.flags.wings) { S.flags.wings = 1; S.flags.school = Math.max(S.flags.school || 0, 6); S.items.chute = 1; setTimeout(() => G.playing && G.phone.text(s.school[0], s.school[1]), 9000); } G.sound.play('passed'); G.ui.banner(...s.banner, 'done', 4); G.dirty(); await this.sleep(3); document.getElementById('banner').hidden = true;
    },

    // ---------------------------------------------------------------- standing on a truck, on purpose
    /** somebody else drives; you ride on the roof with everything you own. Crates of soup are also a weapon. */
    async do_escort(s) {
      const kind = this.tries && this.tries.s === s ? this.tries : (this.tries = { s, n: 0 }), harm = this.level * Math.pow(0.8, Math.min(4, kind.n)); // every lost try, the barrels get a little tougher
      const G = this.G, P = G.player, v = this.cars[s.car], u = {}, H = v.spec.size[2], L = s.path.map((q) => this.pos(q)), say = (s.say || []).map((q) => ({ k: q[0], l: q[1] })), waves = s.waves.map((w) => ({ ...w })); let hp = 100, i = 0, up = false, left = s.crates, cool = 0, pk = [], marks = [], boxes = [], bump = 0, t = 0, on = { x: 0, z: -1, y: 0 }, yaw = v.yaw;
      const len = L.reduce((a, q, k) => a + hop(q, k ? L[k - 1] : v.pos), 0), went = () => { let r = hop(v.pos, L[Math.min(i, L.length - 1)]); for (let k = i; k < L.length - 1; k++) r += hop(L[k], L[k + 1]); return clamp(1 - r / len, 0, 1); };
      v.hold = v.driver = v.on = true; v.roads = G.roads; if (P.car) P.leave(true); const old = v.onBump; v.onBump = (n, what, o) => { if (up && bump <= 0 && o && pk.some((k) => k.L.some((q) => q.v === o))) { bump = 0.6; hp -= clamp(n * 1.5, 2, 9) * harm; G.shake = Math.max(G.shake, 0.3); G.sound.play('thud'); } };
      const hold = () => { P.ridden = (dt) => { // a person on a roof that is doing a hundred
        const I = G.I, dy = wrap(v.yaw - yaw), sp = 3.4, l = Math.hypot(I.x, I.y), k = l > 1 ? 1 / l : 1; yaw = v.yaw; G.rig.yaw += dy; P.head += dy; P.yaw += dy; P.down = 0; P.busy = null; P.stance = 0; P.push = null; const cy = G.rig.yaw, wx = (Math.sin(cy) * I.y - Math.cos(cy) * I.x) * k * sp, wz = (Math.cos(cy) * I.y + Math.sin(cy) * I.x) * k * sp, sn = Math.sin(v.yaw), cs = Math.cos(v.yaw); on.x = clamp(on.x + (wx * cs - wz * sn) * dt, -v.hw + 0.35, v.hw - 0.35); on.z = clamp(on.z + (wx * sn + wz * cs) * dt, -v.hl + 0.4, v.hl - 2.6);
        if (I.jump && on.y <= 0) { on.v = 5.2; I.jump = false; G.sound.play('jump'); } on.v = (on.v || 0) - 17 * dt; on.y = Math.max(0, on.y + on.v * dt); if (on.y <= 0) on.v = 0; I.jump = I.duck = false; P.pos.set(v.pos.x + on.x * cs + on.z * sn, v.pos.y + H + on.y, v.pos.z - on.x * sn + on.z * cs); P.vel.set(0, 0, 0); const F = P.strafe !== null && P.strafe !== undefined; if (F) P.head = P.strafe; else if (l > 0.1) P.head = Math.atan2(wx, wz); P.yaw = ST.dampAngle(P.yaw, P.head, F ? 24 : 10, dt); const C = P.char.pose; C.sit = 0; C.speed = l * k * sp; C.arms = P.fight || 'wide'; C.air = on.y > 0 ? 1 : 0; C.crouch = C.crawl = 0; P.root.position.copy(P.pos); P.root.rotation.set(0, P.yaw, 0); P.air = false; P.vy = 0; }; };
      const undo = this.later(() => { P.ridden = null; P.strafe = null; P.air = false; P.vy = 0; v.onBump = old || null; G.fight.targets = G.fight.targets.filter((q) => !marks.includes(q)); for (const b of boxes) G.scene.remove(b.m); G.traffic.off = false; this.tails = []; });
      const kick = () => { cool = 2.6; left--; const m = ST.box_('SOUP'), b = v.at(on.x, -v.hl - 0.3, new V3()); m.position.set(b.x, v.pos.y + H, b.z); G.scene.add(m); boxes.push({ m, v: new V3(v.vel.x * 0.35, 2.2, v.vel.z * 0.35), t: 0 }); P.char.squash = 0.6; G.sound.play('swing'); };
      G.offerAct = () => { if (!up) return hop(P.pos, v.pos) < v.hl + 2.4 ? { label: s.climb, run: () => { up = true; G.sound.play('jump'); yaw = v.yaw; hold(); G.rig.yaw = v.yaw + PI; G.rig.pitch = 0.2; G.traffic.off = true; G.traffic.clear(); if (s.lines) G.chat(s.lines); G.tip('shoot', 6); } } : null; return left > 0 ? { label: cool > 0 ? s.wait : `${s.kick} (${left})`, run: () => cool <= 0 && kick() } : { label: s.none, run() {} }; };
      try {
        await this.until((dt) => {
          if (!up) { if (P.car === v) P.leave(true); G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: s.text0, car: v }); return false; } t += dt; cool -= dt; bump -= dt; const k = went();
          G.setGoal(null); if (this.steerTo(v, u, L[i], dt, t < 4 ? 7 : s.speed) < 14 && i < L.length - 1) { i++; u.path = null; }
          for (const w of waves) if (!w.on && k >= w.at) { w.on = true; const p = this.pack({ ...w, from: v }); pk.push(p); for (const q of p.L) { const m = { pos: q.v.pos, at: new V3(), r: 1.1, yaw: 0, foe: true, state: '', q, hit() { q.c.hp -= 8; } }; marks.push(m); G.fight.targets.push(m); } if (w.name) G.ui.banner('', w.name, w.sub || '', '', 2.4); }
          for (const p of pk) p.step(dt); for (const m of marks) { m.gone = m.q.out || m.q.v.gone; m.at.set(m.pos.x, m.pos.y + 1, m.pos.z); if (!m.gone && v.gap(m.pos.x, m.pos.z) < 4.4) { hp -= dt * 1.1 * harm; if (!G.sound.limit('pull', 900)) G.fx.burst(m.pos.x, 1.6, m.pos.z, 4, { size: 0.1, color: 0xffd24a, speed: 3 }); } }
          for (const b of boxes.slice()) { b.t += dt; b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt); const g = G.world.ground(b.m.position.x, b.m.position.z, b.m.position.y); if (b.m.position.y < g) { b.m.position.y = g; b.v.y *= -0.3; b.v.x *= 0.7; b.v.z *= 0.7; } b.m.rotation.x += dt * 5; const m = marks.find((q) => !q.gone && q.q.v.gap(b.m.position.x, b.m.position.z) < 0.7); if (m || b.t > 5) { if (m) { m.q.c.hp -= 48; m.q.v.vel.multiplyScalar(0.45); G.fx.burst(b.m.position.x, b.m.position.y + 0.6, b.m.position.z, 22, { size: 0.24, color: 0xd8432a, speed: 5, up: 4 }); G.sound.play('crash', { power: 5 }); if (!G.sound.limit('soup', 2600)) G.ui.toast(pick(s.soup), 2.6); } G.scene.remove(b.m); boxes.splice(boxes.indexOf(b), 1); } }
          while (say.length && k >= say[0].k) G.chat(say.shift().l, { soft: true }); const n = marks.filter((m) => !m.gone).length; this.meter(s.name, `${Math.max(0, Math.ceil(hp))}%`, hp / 100, hp < 35); G.ui.goal(this.title, n ? `${s.text} (${n})` : s.calm); if (hp <= 0) { kind.n++; this.fail(s.fail); return false; } return i >= L.length - 1 && hop(v.pos, L[L.length - 1]) < 16;
        });
      } finally { G.offerAct = null; undo(); this.meter(); }
      for (const p of pk) for (const q of p.L) if (!q.out) { q.out = true; q.v.driver = q.v.on = q.v.hold = false; q.v.onBump = null; q.v.keep = false; } v.vel.set(0, 0, 0); v.driver = v.hold = false; this.now.cut = Math.min(0.4, (100 - hp) / 250); G.setGoal(null); G.ui.goal(); const q = v.at(v.hw + 1, 0, new V3()); P.warp(q.x, q.z, v.yaw); G.rig.behind(true); G.sound.play('goal'); G.ui.toast(hp > 90 ? s.good : s.bad.replace('%n', Math.round(this.now.cut * 100)), 5);
    },
  });
})();

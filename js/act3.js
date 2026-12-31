/* Act 3's verbs: cargo that must not be scratched, crates and a clock, grapes, a rap battle, a fire, and boats with bad intentions.
   data/missions.json says who, where and how many. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, wrap, pick, Kit, damp } = ST, PI = Math.PI, V3 = T.Vector3, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), $ = (id) => document.getElementById(id), _a = new V3(), clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const wrapV = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };
  /** things that need putting back however the step ends */
  wrapV('halt', function (old) { for (const f of (this.undo || []).splice(0)) f(); this.G.player.slow = 0; old.call(this); });

  /** a wooden crate you can carry */
  ST.box_ = (name = 'SOUP', c = 0xb98a53) => { const k = new Kit(); k.box(0, 0, 0, 0.74, 0.52, 0.52, c); for (const y of [0.02, 0.4]) for (const s of [-1, 1]) k.box(0, y, s * 0.265, 0.76, 0.09, 0.03, 0x8a5f34, { ol: 0.3 }); for (const s of [0, 1]) k.sign(name, 0, 0.26, s ? -0.285 : 0.285, 0.5, 0.2, { bg: '#fbf1d8', fg: '#2a170c', border: 0, ry: s ? PI : 0 }); return k.build(); };

  wrapV('pos', function (old, r) { if (r && r.actor) { const p = this.G.people.actors[r.actor]; if (p) return { x: p.pos.x, z: p.pos.z, yaw: p.yaw, y: 0 }; } return old.call(this, r); });
  /** a checkpoint can leave a boat at a dock */
  wrapV('restore', function (old, s, all) { old.call(this, s, all); if (s.boat && (all || !this.cars[s.boat[0]] || this.cars[s.boat[0]].gone)) { const [id, type, x, z, yaw] = s.boat, v = this.boat_(id, type, x, z, yaw); v.hold = true; if (all) { const P = this.G.player; P.warp(x, z, yaw); P.enter(v, true); this.G.rig.behind(true); this.G.settle(); } } });

  Object.assign(M, {
    /** remember something to undo, and get back the function that does it now */
    later(f) { const L = (this.undo = this.undo || []), g = () => { const i = L.indexOf(g); if (i >= 0) L.splice(i, 1); f(); }; L.push(g); return g; },
    /** cars that follow you until they are wrecked, lost or bored. call step(dt) every frame; it says how many are left. */
    pack(s) {
      const G = this.G, P = G.player, L = s.cars.map((c) => { if (s.color) (this.hues = this.hues || {})[(this.now ? this.now.id : '') + c[0]] = parseInt(s.color.slice(1), 16); const v = this.putCar([c[0], c[1], ...(c.length > 4 ? c.slice(2) : this.behind_(c[2], s.from))], true); v.hold = v.driver = v.on = true; v.roads = G.roads; (this.tails = this.tails || []).push(v); const q = { v, u: {}, c: { hp: c[3] && c.length === 4 && c[3].hp ? c[3].hp : s.hp || 70 }, far: 0 }; this.target_(v, q.c, 4); return q; }); let t = 0; if (s.lines) G.chat(s.lines);
      const drop = (q, why) => { q.out = true; const v = q.v; v.driver = v.on = v.hold = false; v.onBump = null; if (why === 'wreck') v.hp = 10; G.sound.play('goal'); const m = why === 'wreck' ? s.wrecked : s.gone; if (m) G.ui.toast(m, 3.5); v.keep = false; };
      return { L, drop, get left() { return L.filter((q) => !q.out).length; }, step: (dt) => {
        t += dt; for (const q of L) { if (q.out) { if (Math.random() < dt * 5 && !q.v.gone) this.smoke_(q.v); continue; } const v = q.v; if (v.gone) { q.out = true; continue; } const me = s.from || P.car || { speed: 4 }, d = this.steerTo(v, q.u, s.from ? s.from.pos : P.pos, dt, clamp(Math.abs(me.speed) * 1.03 + 2.4, 8, s.top || 25) * (t > (s.tired || 1e9) ? 0.55 : 1) * Math.sqrt(this.level)); this.drained(v, q.c, 0.6, dt); if (q.c.hp <= 0) { drop(q, 'wreck'); continue; } if (q.c.hp < 40 && Math.random() < dt * 8) this.smoke_(v); q.far = d > (s.far || 120) ? q.far + dt : 0; if (q.far > 1.4 || (t > (s.tired || 1e9) + 25 && d > 30)) { drop(q, 'far'); continue; } if (d < 34 && !G.sound.limit('packyell', 5600)) G.people.bark({ pos: v.pos, voice: s.voice || 'grape1', quiet: 0, car: v }, s.bark || 'grapemad', true); }
        return L.filter((q) => !q.out).length;
      } };
    },

    // ---------------------------------------------------------------- do not scratch it
    /** drive somewhere with a cargo that minds. Bumps, hard corners and hard braking all count. chase: who else wants it. */
    async do_haul(s) {
      const G = this.G, run = this.now; let hp = run.cargo === undefined || s.fresh ? 100 : run.cargo, t = 0, pk = null, v0 = null, last = 0, said = 0; const spoil = (n) => { hp -= n * this.level; if (n > 1.5 && !G.sound.limit('cargo', 260)) { G.sound.play('glass', { v: 0.4 }); if (hp < s.say[said]?.[0]) G.chat(s.say[said++][1], { soft: true }); } };
      const f = (dt) => { if (this.now !== run && (!this.now || this.now.dead || this.now.id !== run.id)) return true; if (run.dead || f.off) return true; const v = this.cars[s.car]; if (!v || v.gone) return false; if (v !== v0) { v0 = v; last = v.speed; const old = v.onBump; v.onBump = (n, ...z) => { if (old) old.call(v, n, ...z); if (n > 1.2 && !f.off) spoil(clamp((n - 0.8) * (s.weak || 1.6), 0.6, 20)); }; } t += dt; if (G.player.car === v) { const a = Math.abs(v.speed - last) / Math.max(dt, 0.001), side = Math.abs(v.av * v.speed); if (a > 13 && a < 90) hp -= dt * (a - 13) * 0.35 * this.level; if (side > 8.5) { hp -= dt * (side - 8.5) * 1.1 * this.level; if (!G.sound.limit('slosh', 900)) G.sound.play('splash', { v: 0.1 }); } } last = v.speed; if (s.chase) { if (!pk && t > s.chase.after && G.player.car === v) pk = this.pack(s.chase); if (pk && pk.step(dt) === 0 && !pk.told) { pk.told = 1; if (s.chase.lost) G.chat(s.chase.lost); } } this.meter(s.name, `${Math.max(0, Math.ceil(hp))}%`, hp / 100, hp < 35); if (hp <= 0) { f.off = true; this.fail(s.fail); return true; } return false; };
      const end = this.later(() => { f.off = true; this.meter(); if (v0) v0.onBump = null; }); G.ticks.push(f); try { await this.do_goto({ ...s, in: s.car }); } finally { end(); } if (pk) for (const q of pk.L) if (!q.out) { q.out = true; q.v.driver = q.v.on = q.v.hold = false; q.v.onBump = null; } this.now.cargo = hp; this.now.cut = Math.min(0.5, (100 - hp) / 200); G.sound.play('goal'); G.ui.toast(hp > 92 ? s.good : s.bad.replace('%n', Math.round(this.now.cut * 100)), 5);
    },

    // ---------------------------------------------------------------- crates and a clock
    /** carry things to a car, one at a time. When the clock runs out it does not stop you; it brings company. */
    async do_load(s) {
      const G = this.G, P = G.player, v = this.cars[s.car], L = s.items.map((q, i) => { const p = this.pos(q), m = ST.box_(s.box); m.position.set(p.x, G.world.ground(p.x, p.z, 0), p.z); m.rotation.y = i * 1.3; m.userData.keep = true; G.scene.add(m); this.props['box' + i] = m; return { p, m, i }; }); v.hold = true; let left = L.length, has = null, t = s.time * G.hard.time, late = false, foes = [], waveT = s.wave || 0; const back = () => v.at(0, -v.hl - 0.7, new V3()), near = () => v.gap(P.pos.x, P.pos.z) < 1.5;
      G.offerAct = () => { if (P.busy) return null; if (P.car === v) return null; if (has) return near() ? { label: s.put, run: () => { P.hold(null); P.slow = 0; has = null; left--; G.sound.play('trunk'); if (left && s.more) G.ui.toast(s.more[(L.length - left - 1) % s.more.length], 4); } } : null; const q = L.find((o) => !o.got && hop(o.p, P.pos) < 1.8); return q ? { label: s.label, run: () => { q.got = true; has = q; q.m.removeFromParent(); delete this.props['box' + q.i]; P.hold(ST.box_(s.box), 'bagR'); P.slow = 0.72; G.sound.play('grab'); } } : null; };
      try {
        await this.until((dt) => {
          if (P.car && P.car === v) P.leave(true); if (s.crew && waveT > -1 && (waveT -= dt) <= 0) { waveT = -1; if (s.lines) G.chat(s.lines); for (const [id, look, gear, at] of s.crew) { const q = this.pos(at), p = G.people.actor(id, look, q.x, q.z, 0, { voice: ST.voices[look] ? look : 'shift1' }); p.crew = p.keepUp = true; p.solidGuy = p.wise = false; p.beaten = false; p.arm(gear); p.rage({ hp: s.hp || 42, power: s.power || 6, quit: 1e9 }); p.onOut = () => (p.beaten = true); foes.push(p); } }
          for (const p of foes) if (!p.beaten && !p.gone && !p.ko && p.state === 'idle') p.rage({ hp: p.hp, power: s.power || 6, quit: 1e9 }); if (s.time && !late) { t -= dt; this.meter(s.clock, clock(Math.max(0, t)), t / (s.time * G.hard.time), t < 15); if (t <= 0) { late = true; this.meter(); G.ui.toast(s.late, 5); G.police.atLeast(s.stars || 2); } }
          if (!left) return true; const g = has ? back() : L.filter((o) => !o.got).sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0].p; G.setGoal({ x: g.x, z: g.z, y: 0, r: 1.2, text: has ? s.carry : `${s.text} (${left} left)`, flat: true }); return false;
        });
      } finally { G.offerAct = null; P.slow = 0; if (has) P.hold(null); v.hold = false; for (const p of foes) p.onOut = null; } this.meter(); G.setGoal(null); G.sound.play('goal');
    },

    // ---------------------------------------------------------------- grapes
    /** drive through somebody's vineyard until nobody can follow you */
    async do_vines(s) {
      const G = this.G, P = G.player, base = G.stats.vines || 0, pk = this.pack({ ...s.chase, tired: undefined, far: 1e9 }), n0 = pk.L.length; let f = 0, stuck = 0; if (s.lines) G.chat(s.lines);
      await this.until((dt) => {
        const n = Math.min(s.need, (G.stats.vines || 0) - base), left = pk.step(dt); while (f < n0 && n >= ((f + 1) / n0) * s.need) { const q = pk.L[f++]; if (!q.out) { pk.drop(q, 'grape'); G.ui.toast(s.jokes[(f - 1) % s.jokes.length], 4.5); G.fx.burst(q.v.pos.x, 1, q.v.pos.z, 20, { speed: 4, size: 0.22, up: 3, color: 0x6b3f8f }); q.v.vel.multiplyScalar(0.2); } } if (!left || n >= s.need) return true; const F = s.fields.map((q) => ({ x: q[0], z: q[1] })).sort((a, b) => hop(a, P.pos) - hop(b, P.pos)), g = F.find((q) => hop(q, P.pos) > 22) || F[0];
        if (!P.car) { const c = this.cars[s.car]; if (c && !c.gone) G.setGoal({ x: c.pos.x, z: c.pos.z, y: 0, r: 2, text: 'Get back in the car', car: c }); stuck += dt; } else { stuck = Math.abs(P.car.speed) < 1.5 && pk.L.some((q) => !q.out && hop(q.v.pos, P.pos) < 7) ? stuck + dt : 0; G.setGoal({ x: g.x, z: g.z, y: 0, r: 9, text: s.text, flat: true }); } this.meter(s.name, `${n} of ${s.need}`, n / s.need); if (stuck > 9) { this.fail(s.fail); throw STOP; } return false;
      }); for (const q of pk.L) if (!q.out) pk.drop(q, 'grape'); this.meter(); G.setGoal(null); G.sound.play('goal'); if (s.done) G.chat(s.done);
    },
    /** it was like that when you got here */
    async do_burn(s) { const G = this.G, L = s.at.map((q) => this.pos(q)); G.sound.play('flame'); G.sound.play('boom', { v: 0.4 }); let t = 0; const run = this.now.id, f = (dt) => { t += dt; if (!this.now || this.now.id !== run || t > 90) return true; for (const q of L) if (hop(q, G.player.pos) < 260 && Math.random() < dt * 16) { const x = q.x + (Math.random() - 0.5) * (q.w || 7), y = Math.random() * 5; G.fx.puff(x, y + 0.6, q.z + (Math.random() - 0.5) * (q.w || 7), 0, 3.4, 0, 0.8, 0.8, pick([0xff8a2a, 0xffc23a, 0xf0592b]), 2.6, 0.6); if (Math.random() < 0.4) G.fx.puff(x, y + 6, q.z, 0.8, 3.6, 0.3, 1.2, 2.6, 0x4a4648, 3, 0.4); if (!G.sound.limit('crackle', 700)) G.sound.play('flame', { x: q.x, z: q.z, v: 0.5 }); } return false; }; G.ticks.push(f); if (s.toast) G.ui.toast(s.toast, 5); await this.sleep(1.2); },

    // ---------------------------------------------------------------- four rounds
    /** he says something. You say something. The crowd decides. */
    async do_battle(s) {
      const G = this.G; let hype = s.start; const show = () => this.meter(s.name, hype > 80 ? s.words[3] : hype > 55 ? s.words[2] : hype > 30 ? s.words[1] : s.words[0], hype / 100, hype < 30), crowd = Object.values(G.people.actors).filter((p) => p.char && s.crowd.some((c) => p === G.people.actors[c])); show();
      for (const r of s.rounds) {
        await G.talk(r.his, { cam: s.cam }); if (!this.now || this.now.dead) throw STOP; for (const p of crowd) p.char.pose.arms = 'cheer'; G.sound.play('clap'); await this.sleep(0.5); for (const p of crowd) p.char.pose.arms = 'swing'; let got = null; const O = r.mine.slice().sort(() => Math.random() - 0.5); G.ui.choice(r.title, s.ask, O.map((o) => [o[0], () => (got = o)])); await this.until(() => got); await G.talk([got[1]], { cam: s.cam }); if (!this.now || this.now.dead) throw STOP; const n = got[2]; hype = clamp(hype + n, 0, 100); show(); G.sound.play(n > 15 ? 'clap' : n > 0 ? 'ding' : 'no'); for (const p of crowd) { p.char.pose.arms = n > 15 ? 'cheer' : n > 0 ? 'talk' : 'cross'; p.char.pose.bounce = n > 15 ? 1 : 0; if (n > 15) p.char.setFace && p.char.setFace('happy'); } G.ui.toast(pick(n > 15 ? s.wild : n > 0 ? s.fine : s.quiet), 3.4); if (n > 15) { G.shake = 0.15; for (const p of crowd) if (Math.random() < 0.6) G.fx.burst(p.pos.x, p.pos.y + 2, p.pos.z, 5, { size: 0.09, color: pick([0xf3b429, 0xe5402c, 0x4fd0ff]), speed: 1.8, up: 2.4 }); } await this.sleep(1.5); for (const p of crowd) { p.char.pose.arms = 'swing'; p.char.pose.bounce = 0; }
      } this.meter(); if (hype < s.need) { this.fail(s.fail); throw STOP; } G.sound.play('star5'); G.ui.banner('', ...s.won, 'done', 3); await this.sleep(2.4);
    },

    // ---------------------------------------------------------------- on the river
    /** steer a boat at a point. No roads out here, so no excuses either. */
    sailTo(v, X, dt, want) { const a = wrap(Math.atan2(X.x - v.pos.x, X.z - v.pos.z) - v.yaw), sp = v.speed, w = want * (Math.abs(a) > 1 ? 0.4 : 1); v.auto = true; v.sail(dt, sp < w ? 1 : sp > w + 2 ? -0.4 : 0, clamp(-a * 2, -1, 1), false); return hop(v.pos, X); },
    boat_(id, type, x, z, yaw) { const G = this.G, v = this.putCar([id, type, x, z, yaw], true); v.pos.y = -1.1; v.keep = v.hold = v.on = true; return v; },
    /** pick things up in the dark while a boat with a very bright lamp goes round and round */
    async do_mist(s) {
      const G = this.G, P = G.player, v = this.cars[s.car], W = 0.4, R = s.range, hard = { easy: 0.72, normal: 1, hard: 1.3 }[G.save.difficulty] || 1, K = this.kept && this.kept.id === this.now.id ? this.kept : (this.kept = { id: this.now.id, i: 0 }); let i = K.i, seen = 0, off = 0; const L = s.boats.map(([id, path], n) => { const b = this.boat_(id, 'patrolboat', path[0][0], path[0][1], Math.atan2(path[1][0] - path[0][0], path[1][1] - path[0][1])), geo = new T.CircleGeometry(1, 20, PI / 2 - W, W * 2).rotateX(-PI / 2).rotateY(PI), f = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })); f.renderOrder = 3; f.userData.keep = true; G.scene.add(f); return { b, path, k: 1, f, sweep: n * 2 }; });
      const marks = s.stops.map((q, n) => { if (!q.box || n < i) return null; const k = new Kit(); k.box(0, 0.1, 0, 2, 0.3, 2, 0x8a5f34); k.box(0, 0.4, 0, 1.3, 0.9, 1.3, 0xb98a53); k.sign(q.box, 0, 0.85, 0.67, 1.1, 0.4, { bg: '#fbf1d8', fg: '#2a170c' }); k.cyl(0.8, 0.4, 0.8, 0.04, 0.04, 1.6, 0x26262b, { n: 6 }); k.ball(0.8, 2.1, 0.8, 0.16, 0x7dff5a, { glow: 2.4, lo: 1 }); const g = k.build(); g.position.set(q.at[0], -1.2, q.at[1]); g.userData.keep = true; G.scene.add(g); return g; }), end = this.later(() => { for (const q of L) q.f.removeFromParent(); for (const g of marks) if (g) g.removeFromParent(); this.eye(0); G.boats.calm = 1; }); G.boats.calm = 0.4; G.ui.toast(s.hint, 8); if (s.lines && !i) G.chat(s.lines); let won = false;
      try {
        await this.until((dt) => {
          const on = P.car === v, sp = on ? Math.abs(v.speed) : 0, k = sp < 1.6 ? 0.42 : sp > 7.5 ? 1.35 : 1; let top = 0, hot = false; for (const g of marks) if (g) { g.position.y = -1.2 + Math.sin(G.time * 1.3 + g.position.x) * 0.07; g.rotation.z = Math.sin(G.time + g.position.z) * 0.05; }
          for (const q of L) { const b = q.b; if (b.gone) continue; const X = q.path[q.k]; if (this.sailTo(b, { x: X[0], z: X[1] }, dt, s.speed) < 12) q.k = (q.k + 1) % q.path.length; b.hp = 100; const a0 = b.yaw + Math.sin(G.time * 0.7 + q.sweep) * 0.42, d = hop(b.pos, v.pos), a = Math.abs(wrap(Math.atan2(v.pos.x - b.pos.x, v.pos.z - b.pos.z) - a0)), far = R * k, sees = on && ((d < far && a < W) || d < 13); if (sees) { hot = true; top = Math.max(top, 1.5 - 1.05 * (d / far)); if (!G.sound.limit('hail', 6000)) G.people.bark({ pos: b.pos, voice: 'cop1', quiet: 0, car: b }, 'river', true); } q.f.position.set(b.pos.x + Math.sin(a0) * 3, -0.86, b.pos.z + Math.cos(a0) * 3); q.f.rotation.y = a0; q.f.scale.setScalar(far); q.f.material.color.set(sees ? 0xff5a3a : 0xffe08a); if (!G.sound.limit('patrol' + q.sweep, 5200) && d < 120) G.sound.play('bell', { x: b.pos.x, z: b.pos.z, v: 0.25 }); }
          seen = clamp(seen + (top ? top * dt * hard * 0.8 : -dt * 0.34), 0, 1.02); this.eye(seen, hot); if (seen >= 1) return true; if (!on) { off += dt; G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 3, text: 'Get back on the boat', car: v }); return false; }
          const q = s.stops[i], d = Math.hypot(v.pos.x - q.at[0], v.pos.z - q.at[1]); G.setGoal({ x: q.at[0], z: q.at[1], y: -1, r: q.r, text: hot ? 'The lamp is on you. Get out of it' : k < 0.5 ? `${q.text} (engine off: they see half as far)` : q.text, flat: true }); if (d < q.r) { if (marks[i]) { marks[i].removeFromParent(); marks[i] = null; G.sound.play('grab'); G.fx.burst(q.at[0], -0.8, q.at[1], 14, { speed: 3, size: 0.2, up: 3, color: 0xcfe6f2 }); } if (q.toast) G.ui.toast(q.toast, 4); if (q.lines) G.chat(q.lines); i++; K.i = Math.min(i, s.stops.length - 1); if (i >= s.stops.length) { won = true; return true; } G.sound.play('goal'); } return false;
        });
      } finally { end(); } G.setGoal(null); if (!won) { G.sound.play('whistle'); this.fail(pick(s.fail)); throw STOP; } G.sound.play('goal'); for (const q of L) { const b = q.b; b.keep = false; G.fleet.remove(b); }
    },
    /** something small and fast, and everybody behind it */
    async do_outrun(s) {
      const G = this.G, P = G.player, v = this.cars[s.car], X = this.pos(s.at), L = s.boats.map(([id, x, z, yaw]) => ({ b: this.boat_(id, 'patrolboat', x, z, yaw), slow: 0 })); let near = 1e9, caught = 0, t = 0, wet = 0; G.boats.calm = 0.5; const end = this.later(() => (G.boats.calm = 1)); if (s.lines) G.chat(s.lines); let out = '';
      try { await this.until((dt) => {
        t += dt; near = 1e9; for (const q of L) { const b = q.b; if (b.gone) continue; const d = this.sailTo(b, { x: P.pos.x + (P.car ? P.car.vel.x * 0.5 : 0), z: P.pos.z + (P.car ? P.car.vel.z * 0.5 : 0) }, dt, t < 3.5 ? 3 : clamp((P.car ? Math.abs(P.car.speed) : 2) * 0.98 + 1.4, 9, s.top) * Math.sqrt(this.level)); b.hp = 100; near = Math.min(near, d); if (d < 60 && !G.sound.limit('hail', 5200)) G.people.bark({ pos: b.pos, voice: 'cop1', quiet: 0, car: b }, 'river', true); if (d < 90 && !G.sound.limit('siren' + b.mission, 1100)) G.sound.play('siren', { x: b.pos.x, z: b.pos.z }); }
        const on = P.car === v; caught = near < 9 && (!on || Math.abs(v.speed) < 3) ? caught + dt : Math.max(0, caught - dt); if (caught > 2.4) { out = 1; return true; } if (!on) { G.setGoal({ x: v.pos.x, z: v.pos.z, y: -1, r: 2, text: 'Back on the jet ski', car: v }); wet += dt; if (v.gone || wet > 25) { out = 1; return true; } return false; } G.setGoal({ x: X.x, z: X.z, y: -1, r: s.r, text: s.text, flat: true }); return hop(v.pos, X) < s.r;
      }); } finally { end(); } G.setGoal(null); if (out) { this.fail(s.fail); throw STOP; } for (const q of L) { q.b.keep = false; G.fleet.remove(q.b); } G.sound.play('goal'); if (s.lost) G.chat(s.lost);
    },
    /** clothes for one mission: your own come back at the end */
    async do_dress(s) { const G = this.G, S = G.save; if (!s.id) { const w = S.wore || (S.outfit === 'robe' && S.wardrobe.find((o) => o !== 'robe')); if (w) G.wear(w); delete S.wore; return; } if (S.outfit !== s.id) S.wore = S.outfit; if (!S.wardrobe.includes(s.id)) S.wardrobe.push(s.id); G.wear(s.id); if (s.keep) delete S.wore; },
/** a car pulled over, somebody sitting on the curb beside it, and you standing next to them */
    async do_curb(s) {
      const G = this.G, P = G.player, v = this.cars[s.car], m = G.map; G.busy = true; await this.wipe(s.title || '', s.sub || '', () => {
        const n = m.nearest(v.pos.x, v.pos.z, (e) => !e.high && !e.barrier && e.len > 40), at = (a, out) => m.at(n.e, clamp(n.s, 16, n.e.len - 16) + a * n.side, n.side * (n.e.half + out), {}), q = at(0, -1.05), yaw = Math.atan2(q.tx * n.side, q.tz * n.side), put = (c, p) => { G.clearSpot(p.x, p.z, 5); c.place(p.x, p.z, yaw); }; if (P.car) P.leave(true); put(v, q); const mine = this.cars[s.mine]; if (mine && !mine.gone) put(mine, at(-8, -1.05));
        const a = at(4.6, 0.75), b = at(5.9, 1.35), r = at(4.6, -4), p = G.people.actor(s.id, s.look, a.x, a.z, Math.atan2(r.x - a.x, r.z - a.z)), A = p.char.pose; p.wise = true; A.sit = p.char.sit = 1; A.hip = -1.3; A.knee = 1.5; A.lean = 0.16; A.arms = 'lap'; P.warp(b.x, b.z, Math.atan2(a.x - b.x, a.z - b.z)); G.rig.behind(true); G.settle();
      }, 700); G.busy = false; if (!this.now || this.now.dead) throw STOP;
    },
    /** onto a boat that belongs to the story */
    async do_boat(s) { const G = this.G, v = this.boat_(s.id, s.type, ...s.at); v.roads = G.roads; if (s.in) { if (G.player.car) G.player.leave(true); G.player.enter(v, true); G.rig.behind(true); } },
  });
  void damp; void $;
})();

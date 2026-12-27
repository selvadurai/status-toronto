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

  wrapM('do_give', async function (old, s) { const S = this.G.save, a = s.weapon && s.rounds === 0; await old.call(this, a ? { ...s, banner: null } : s); if (s.armour) S.armour = Math.max(S.armour || 0, s.armour); if (a) { const q = this.G.fight.ammo(s.weapon); if (q) q[0] = q[1] = 0; if (s.banner) await old.call(this, { banner: s.banner }); } });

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
  });
})();

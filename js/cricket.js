/* Three small games of summer, and one of them does not wait for summer. Cricket: six balls, one line, hit it on time. Volleyball: the same idea, with sand. The samosa contest: eat fast,
   but not that fast. Words, prices and prizes are in data/summer.json. */
(function () {
  'use strict';
  const ST = window.ST, { pick, clamp, lerp, Kit, esc, money } = ST, PI = Math.PI, HALF = PI / 2;
  const LINE = 0.78;

  /** the strip along the bottom: a ball rolls towards a white line, and any key, click or tap is the bat */
  class Strip {
    constructor(G, o) {
      this.G = G; this.wt = 0; const e = (this.e = document.createElement('div')); e.id = 'strip'; e.className = o.fill ? 'fill' : ''; e.innerHTML = `<div class="dtop"><b>${esc(o.title)}</b><span data-s></span></div><div class="word"></div><div class="track"><i class="zone"></i><i class="ok"></i><i class="ball"></i></div><p>${esc(G.controls.pad || !G.touch ? G.controls.help(o.keys) : o.touch)}</p><div class="sbtn"><button class="hit" type="button">${esc(o.btn)}</button><button class="quit" type="button" data-x>Stop</button></div>`; document.body.appendChild(e); this.ball = e.querySelector('.ball'); this.word = e.querySelector('.word'); this.top = e.querySelector('[data-s]'); this.fill = !!o.fill; this.t0 = performance.now();
      const press = () => { if (performance.now() - this.t0 > 350) o.hit(); }, key = (ev) => { if (ev.code === 'Escape') { ev.preventDefault(); ev.stopPropagation(); o.quit(); } else if (['Space', 'Enter', 'KeyE', 'KeyF'].includes(ev.code)) { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) press(); } }, tap = (ev) => { ev.preventDefault(); ev.stopPropagation(); if (ev.target.closest && ev.target.closest('[data-x]')) o.quit(); else press(); };
      addEventListener('keydown', key, true); addEventListener('pointerdown', tap, true); this.off = () => { removeEventListener('keydown', key, true); removeEventListener('pointerdown', tap, true); };
    }
    /** 0: just thrown. 1: on the line */
    at(u, hot) { if (this.fill) { this.ball.style.width = clamp(u, 0, 1) * 100 + '%'; this.ball.classList.toggle('hot', !!hot); return; } this.ball.style.opacity = u === null ? 0 : 1; if (u !== null) this.ball.style.left = clamp(u * LINE, 0, 1) * 100 + '%'; }
    say(t, good) { this.word.textContent = t; this.word.className = 'word in' + (good ? ' good' : ''); this.wt = 1.9; }
    update(dt) { if (this.wt > 0 && (this.wt -= dt) <= 0) this.word.className = 'word'; }
    close() { this.off(); this.e.remove(); }
  }

  class SunGames {
    constructor(G, R) { this.G = G; this.R = R; this.now = null; }
    get S() { return this.G.save; }
    update(dt) { const g = this.now; if (!g) return; if (this.G.paused) return; g.strip.update(dt); g.tick(dt); this.stamp = performance.now(); }
    /** seconds since the last picture, so a slow phone does not blame your hands */
    get late() { return Math.min(0.12, (performance.now() - (this.stamp || 0)) / 1000); }
    /** everything that has to be true while a game is on, and undone after */
    begin(o, x, z, yaw) { const G = this.G, P = G.player; G.locked = true; G.fight.put && G.fight.put(); P.vel.set(0, 0, 0); P.warp(x, z, yaw); P.ridden = null; G.ui.hud(false); this.now = { cast: [], ...o }; return this.now; }
    end() { const g = this.now, G = this.G, P = G.player; if (!g) return; this.now = null; g.strip.close(); for (const id of g.cast) G.people.dismiss(id); if (g.ball) g.ball.removeFromParent(); P.char.hold(null, 'R'); P.char.pose.arms = 'swing'; G.locked = false; G.ui.hud(true); G.rig.release(true); G.rig.behind(true); if (g.after) g.after(); }
    clear() { if (this.now) this.end(); }
    actor(id, look, x, z, yaw, pose) { const a = this.G.people.actor(id, look, x, z, yaw); a.char.pose.arms = pose || 'swing'; this.now.cast.push(id); return a; }
    round(r, color) { const k = new Kit(); k.ball(0, 0, 0, r, color); const m = k.build(); this.G.scene.add(m); return m; }
    wide() { return this.G.cam.aspect < 0.8 ? 1.45 : 1; }

    // ================================================================ cricket
    pads(sum) {
      const G = this.G, C = this.R.cricket, best = this.S.flags.ckBest || 0, p = G.ui.panel(C.title, `<p class="lead">${esc(C.lead)}</p><div class="stack">${C.levels.map((l, i) => `<div class="item"><div><b>${esc(l.name)}</b><span>${esc(l.about)}</span></div><button class="small" data-l="${i}">Chase ${l.target} · win ${money(l.pay)}</button></div>`).join('')}</div>${best ? `<p style="margin-top:10px">Your best over: ${best} runs</p>` : ''}`, { thin: true, id: 'choice' }); p.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { G.ui.close(); this.over(C.levels[+b.dataset.l], sum); }));
    }
    async over(L, sum) {
      const G = this.G, C = this.R.cricket, p = G.map.places.park, W = (u, v) => [p.x + u, p.z + v], P = G.player; if (G.busy || this.now) return; G.busy = true; await G.ui.wipe('', '', () => {
        const g = this.begin({ kind: 'cricket', L, n: 0, runs: 0, state: 'wait', t: 1.4, tick: (dt) => this.bowl(dt), after: () => { const q = W(1.6, 6.4); G.player.warp(q[0], q[1], PI); sum.scan = 0; } }, ...W(-0.5, 8.3), 2.2); sum.empty('park'); g.W = W; g.strip = new Strip(G, { ...C, hit: () => this.swing(), quit: () => this.end() }); g.ball = this.round(0.1, 0xc9302c); g.ball.visible = false; P.char.hold(ST.Arms.mesh('cricket_bat', { slot: 'melee' }), 'R'); P.char.pose.arms = 'ready2';
        g.bowler = this.actor('ck_b', sum.dressed(L.look), ...W(0.7, -19), 0, 'swing'); this.actor('ck_u', sum.dressed('ckump'), ...W(1.9, -11), 0, 'hipsy'); this.actor('ck_p', sum.dressed('ckfield1'), ...W(-2.4, -8.4), 0.4, 'lap'); g.men = [[-17, -7, 'ckfield2'], [15, -10, 'guest1'], [-8, -24, 'beachuncle'], [13, 6, 'walk3']].map(([u, v, l], i) => this.actor('ck_f' + i, sum.dressed(l), ...W(u, v), Math.atan2(-u, 8 - v), 'hipsy')); this.eye(); this.board();
      }, 160); G.busy = false;
    }
    eye() { const G = this.G, g = this.now, [x, z] = g.W(1.5, 8.3 + 5.4 * this.wide()), [a, b] = g.W(0, -3); G.rig.shot({ from: [x, 2.5, z], to: [x, 2.45, z - 0.3], look: [a, 0.9, b], sec: 30, fov: 50, exact: true }); }
    board() { const g = this.now, C = this.R.cricket, left = Math.max(0, g.L.target - g.runs); g.strip.top.textContent = `${C.ball.replace('%n', Math.min(6, g.n + 1))} · ${left ? C.need.replace('%r', g.runs).replace('%t', left) : g.runs + ' runs'}`; }
    /** run up, let go, bounce, arrive */
    bowl(dt) {
      const G = this.G, g = this.now, P = G.player, L = g.L, b = g.ball, B = g.bowler; g.t -= dt; P.root.rotation.y = P.yaw + (g.hitT > 0 ? -0.9 * Math.min(1, (0.45 - g.hitT) * 6) : 0); if (g.hitT > 0 && (g.hitT -= dt) <= 0) P.char.pose.arms = 'ready2';
      if (g.state === 'wait') { if (g.t > 0) return; const [x, z] = g.W(0.7, -19); B.pos.x = x; B.pos.z = z; const [a, c] = g.W(0.6, -9.6); B.go(a, c, { speed: 5.6, near: 0.4 }); g.state = 'run'; g.t = 1.75; g.strip.at(0); }
      else if (g.state === 'run') { if (g.t < 0.35) B.char.pose.arms = 'throw0'; if (g.t > 0) return; g.state = 'ball'; g.T = lerp(L.T[0], L.T[1], Math.random()); g.b = 0; g.swung = null; g.straight = Math.random() < 0.6; B.char.pose.arms = 'throw1'; P.char.pose.arms = 'wind2'; b.visible = true; G.sound.play('swing', { v: 0.3 }); }
      else if (g.state === 'ball') {
        g.b += dt; const u = g.b / g.T, k = 0.74, [x0, z0] = g.W(0.5, -9), [x1, z1] = g.W(g.straight ? 0.02 : 0.34, 8.1), y = u < k ? lerp(2.1, 0.1, u / k) + Math.sin((u / k) * PI) * 0.25 : 0.1 + Math.sin(Math.min(1, (u - k) / (1 - k)) * HALF) * 0.55; b.position.set(lerp(x0, x1, u), y, lerp(z0, z1, u)); g.strip.at(u); if (u > k && !g.bounced) { g.bounced = 1; G.fx.burst(b.position.x, 0.05, b.position.z, 5, { speed: 1, size: 0.08, color: 0xd8c08a }); G.sound.play('clack', { v: 0.35 }); } if (g.b > 0.3) B.char.pose.arms = 'swing';
        const e = g.swung; if (e !== null && Math.abs(e) < 0.27 * (L.power || 1) && g.b >= g.T) this.struck(e); else if (g.b > g.T + (e === null ? 0.27 : 0.02)) this.beaten();
      } else if (g.state === 'fly') {
        const q = g.fly; q.t += dt; const u = Math.min(1, q.t / q.sec), y = q.roll ? Math.max(0.1, 0.6 * (1 - u) + Math.abs(Math.sin(u * 14)) * 1.1 * (1 - u)) : lerp(q.a[1], q.b[1], u) + 4 * q.h * u * (1 - u); b.position.set(lerp(q.a[0], q.b[0], u), y, lerp(q.a[2], q.b[2], u)); if (!q.roll && Math.random() < dt * 30) G.fx.puff(b.position.x, y, b.position.z, 0, 0, 0, 0.12, 0.5, 0xffffff, 0.5); if (q.look) { const s = Math.min(1, dt * 3); G.rig.shotData && (G.rig.shotData.look = [lerp(G.rig.shotData.look[0], b.position.x * 0.5 + q.a[0] * 0.5, s), lerp(G.rig.shotData.look[1], 0.9 + y * 0.4, s), lerp(G.rig.shotData.look[2], b.position.z * 0.5 + q.a[2] * 0.5, s)]); }
        if (u >= 1 && !q.done) { q.done = 1; if (q.crash) { G.sound.play('glass', { v: 0.4 }); G.sound.play('alarm', { v: 0.25 }); } if (!q.keep) b.visible = false; } if (g.t <= 0) this.next();
      } else if (g.state === 'dead') { if (g.fall) { g.vy = (g.vy || 0) - 9 * dt; b.position.y = Math.max(0.1, b.position.y + g.vy * dt); b.position.z += dt * 9 * Math.max(0, g.t - 0.8); } if (g.t <= 0) this.next(); }
    }
    swing() { const g = this.now, P = this.G.player; if (!g || g.state !== 'ball' || g.swung !== null || g.b < g.T * 0.35) return; g.swung = g.b + this.late - g.T; g.hitT = 0.45; P.char.pose.arms = 'hit2'; this.G.sound.play('swing', { v: 0.6 }); }
    /** how late you were decides everything */
    struck(e) {
      const G = this.G, g = this.now, C = this.R.cricket, L = g.L, k = Math.abs(e) / (L.power || 1), b = g.ball.position, a = [b.x, b.y, b.z], run = k < 0.055 ? 6 : k < 0.105 ? 4 : k < 0.155 ? 2 : k < 0.205 ? 1 : Math.random() < 0.5 ? 'caught' : 'dot', way = clamp(e * 6, -1.1, 1.1) + (Math.random() - 0.5) * 0.7, to = (d, y) => [a[0] + Math.sin(way) * d, y, a[2] - Math.cos(way) * d]; G.sound.play('whack', { v: run === 6 ? 1 : 0.7 }); G.fx.burst(b.x, b.y, b.z, 6, { speed: 3, size: 0.09, color: 0xffffff }); g.state = 'fly'; g.t = 2.5; let q;
      if (run === 6) { q = { b: to(68, 3), h: 15, sec: 2.3, look: 1, crash: Math.random() < 0.6 }; g.t = 3; } else if (run === 4) q = { b: to(41, 0.1), roll: 1, sec: 1.9, look: 1 }; else if (run === 2) q = { b: to(20, 0.1), roll: 1, sec: 1.8, keep: 1 }; else if (run === 1) q = { b: to(11, 0.1), roll: 1, sec: 1.5, keep: 1 }; else if (run === 'dot') q = { b: [a[0] + 2.6, 0.1, a[2] + 3], roll: 1, sec: 0.9, keep: 1 }; else { const m = g.men.reduce((x, y) => (Math.abs(Math.atan2(y.pos.x - a[0], a[2] - y.pos.z) - way) < Math.abs(Math.atan2(x.pos.x - a[0], a[2] - x.pos.z) - way) ? y : x)); m.char.pose.arms = 'up'; q = { b: [m.pos.x, 1.7, m.pos.z], h: 8, sec: 1.8, look: 1, keep: 1 }; g.out = 'caught'; g.t = 3.2; }
      g.fly = { t: 0, a, ...q }; const good = typeof run === 'number', n = good ? run : 0; g.runs += n; if (good) { g.strip.say(pick(C.say[run]), run > 1); if (run > 3) { G.sound.play('whistle', { v: 0.4 }); G.player.char.setFace('happy'); G.player.faceT = 2; for (const m of g.men) m.char.pose.arms = run === 6 ? 'facepalm' : 'point'; } } else if (run === 'dot') g.strip.say(pick(C.say.dot)); else setTimeout(() => this.now === g && g.strip.say(pick(C.say.caught)), 1700); g.strip.at(null); this.board();
    }
    beaten() { const G = this.G, g = this.now, C = this.R.cricket; g.strip.at(null); g.state = 'dead'; g.t = 2.3; g.vy = 0; if (g.straight && Math.random() < 0.7) { g.out = 'bowled'; g.fall = 0; g.ball.visible = false; const [x, z] = g.W(0, 9.6); G.sound.play('crash', { v: 0.4 }); G.sound.play('clack'); G.fx.burst(x, 0.5, z, 16, { speed: 3.4, size: 0.12, up: 3, color: 0xe9d9b4 }); g.strip.say(pick(C.say.bowled)); G.player.char.setFace('shock'); G.player.faceT = 2; } else { g.fall = 1; g.strip.say(pick(C.say.dot)); } }
    next() { const g = this.now; g.n++; g.bounced = 0; g.fall = 0; g.ball.visible = false; for (const m of g.men) m.char.pose.arms = 'hipsy'; if (g.out || g.n >= 6) { this.stumps(); return; } g.state = 'wait'; g.t = 0.7; this.eye(); this.board(); }
    stumps() {
      const G = this.G, g = this.now, C = this.R.cricket, S = this.S, L = g.L, won = g.runs >= L.target, all = g.runs === 36, i = C.levels.indexOf(L), key = 'ck' + i, first = won && !S.flags[key]; this.end(); S.flags.ckBest = Math.max(S.flags.ckBest || 0, g.runs); if (won) { S.flags[key] = 1; G.pay(L.pay + (all ? C.perfectCash : 0)); if (first) S.respect += L.respect; } const [a, b] = all ? C.perfect : won ? C.won : g.out ? C.out : (G.world.season !== 'summer' && C.lostCold) || C.lost; G.sound.play(won ? 'passed' : 'failed', { v: 0.7 }); G.ui.banner(a, `${g.runs} off ${g.n}`, b + (won ? ` ${money(L.pay + (all ? C.perfectCash : 0))}.` : '') + (first ? ` Respect +${L.respect}.` : ''), won ? 'done' : '', 6); G.event('cricket', g.runs); G.store(true);
    }

    // ================================================================ volleyball
    async volley(o, a, b, sum) {
      const G = this.G, V = this.R.volley, P = G.player; if (G.busy || this.now) return; G.busy = true; await G.ui.wipe('', '', () => {
        const g = this.begin({ kind: 'volley', n: 0, tick: (dt) => this.rally(dt), after: () => { sum.empty('beach'); sum.scan = 0; } }, o.x, o.z, HALF); for (const q of (sum.live.beach || []).slice()) { const w = G.people.actors[q]; if (w && /^spiker/.test(w.act.look)) G.people.dismiss(q); } g.strip = new Strip(G, { ...V, hit: () => this.bump(), quit: () => this.sandOver() }); g.ball = this.round(0.19, 0xfff3c4); g.A = this.actor('vb_a', 'spiker1', a.x, a.z, -HALF, 'guard'); g.B = this.actor('vb_b', 'spiker2', b.x, b.z, -HALF, 'guard'); P.char.pose.arms = 'guard'; const w = this.wide(); G.rig.shot({ from: [o.x - 5.6 * w, 3 * w, o.z + 3.4 * w], to: [o.x - 5.4 * w, 2.9 * w, o.z + 3.2 * w], look: [o.x + 4.6, 1.9, o.z], sec: 60, fov: 52, exact: true }); this.leg(g.A, null, 2); this.tally();
      }, 160); G.busy = false;
    }
    tally() { const g = this.now; g.strip.top.textContent = this.R.volley.line.replace('%n', g.n); }
    /** who has it, who wants it. null is you */
    leg(from, to, T) { const g = this.now, P = this.G.player, at = (w) => (w ? [w.pos.x, 2.05, w.pos.z] : [P.pos.x + 0.35, 2.05, P.pos.z]); g.from = from; g.to = to; g.t = 0; g.T = T; g.swung = null; g.a = at(from); g.b = at(to); g.h = 2 + T * 0.9; g.strip.at(to ? null : 0); }
    rally(dt) {
      const G = this.G, g = this.now, P = G.player, V = this.R.volley, b = g.ball.position; g.t += dt; const u = g.t / g.T, w = Math.min(u, 1.12); b.set(lerp(g.a[0], g.b[0], w), lerp(g.a[1], g.b[1], w) + 4 * g.h * w * (1 - w), lerp(g.a[2], g.b[2], w)); g.ball.rotation.x += dt * 5; if (g.pose > 0 && (g.pose -= dt) <= 0) { P.char.pose.arms = 'guard'; g.A.char.pose.arms = 'guard'; g.B.char.pose.arms = 'guard'; }
      if (g.miss) { if ((g.miss -= dt) <= 0) this.sandOver(); return; } if (g.to) { if (u >= 1) { const m = g.to; m.char.pose.arms = 'up'; g.pose = 0.3; G.sound.play('thud', { v: 0.35 }); const mate = m === g.A ? g.B : g.A; if (Math.random() < 0.25 && g.from !== mate) this.leg(m, mate, 0.95); else this.leg(m, null, Math.max(0.8, 1.6 - g.n * 0.035)); } return; }
      g.strip.at(u); const e = g.swung; if (e !== null && g.t >= g.T) { if (Math.abs(e) < 0.24) { g.n++; const ace = Math.abs(e) < 0.09; g.strip.say(ace ? pick(V.ace) : pick(V.ok), ace); G.sound.play('thud', { v: 0.5 }); this.tally(); this.leg(null, Math.random() < 0.5 ? g.A : g.B, 1.15); return; } } if (g.t > g.T + (e === null ? 0.24 : 0.02)) { g.miss = 1.7; g.strip.say(pick(V.miss)); G.sound.play('splat', { v: 0.4 }); G.fx.burst(g.b[0], 0.2, g.b[2], 14, { speed: 2, size: 0.14, color: 0xead49c }); P.char.setFace('shock'); P.faceT = 1.5; g.strip.at(null); g.ball.visible = false; }
    }
    bump() { const g = this.now, P = this.G.player; if (!g || g.to || g.miss || g.swung !== null || g.t < g.T * 0.4) return; g.swung = g.t + this.late - g.T; P.char.pose.arms = 'up'; g.pose = 0.35; }
    sandOver() { const G = this.G, g = this.now, V = this.R.volley, S = this.S; if (!g) return; const n = g.n; this.end(); const e = V.ends.find((q) => n >= q.at), rec = n > (S.flags.vbBest || 0), once = e.at && !(S.flags.vbAt >= e.at); if (rec) S.flags.vbBest = n; if (once) { S.flags.vbAt = e.at; S.respect += e.respect || 0; } if (e.cash) G.pay(e.cash); G.sound.play(n >= 5 ? 'passed' : 'failed', { v: 0.6 }); G.ui.banner(e.title, `${n} in a row${rec && n ? ' · your best' : ''}`, e.say + (e.cash ? ` ${money(e.cash)}.` : '') + (once && e.respect ? ` Respect +${e.respect}.` : ''), n >= 5 ? 'done' : '', 5); G.event('volley', n); G.store(true); }

    // ================================================================ samosas
    async table(me, him, sum) {
      const G = this.G, E = this.R.eat, P = G.player, S = this.S; if (G.busy || this.now) return; if (S.cash < E.price) { G.sound.play('no'); G.ui.toast(this.R.poor, 4); return; } G.pay(-E.price); G.sound.play('coin'); G.busy = true; const lv = Math.min(E.rivals.length - 1, S.flags.eatLv || 0), R = E.rivals[lv]; await G.ui.wipe('', '', () => { const g = this.begin({ kind: 'eat', R, lv, n: 0, m: 0, belly: 0, stop: 0, time: 12, wait: 1.2, tick: (dt) => this.chew(dt), after: () => { P.warp(me.x - 0.9, me.z + 2.9, PI); } }, me.x, me.z, 0); g.strip = new Strip(G, { ...E, fill: 1, hit: () => this.bite(), quit: () => this.wipeMouth() }); g.rival = this.actor('eat_r', R.look, him.x, him.z, 0, 'lap'); const w = this.wide(), x = (me.x + him.x) / 2; G.rig.shot({ from: [x + 0.5, 2, me.z + 5.4 * w], to: [x + 0.2, 1.9, me.z + 4.9 * w], look: [x, 1.15, me.z], sec: 16, fov: 46, exact: true }); P.char.pose.arms = 'lap'; this.count(); g.strip.say(`${R.name}!`); }, 160); G.busy = false;
    }
    count() { const g = this.now; g.strip.top.textContent = this.R.eat.line.replace('%a', g.n).replace('%n', g.R.name).replace('%b', Math.floor(g.m)) + ` · ${Math.ceil(g.time)}s`; }
    chew(dt) { const G = this.G, g = this.now, P = G.player; if (g.wait > 0) { g.wait -= dt; return; } g.time -= dt; g.m = Math.min(g.R.n, g.m + (g.R.n / 12) * dt * (0.7 + Math.random() * 0.6)); g.belly = Math.max(0, g.belly - dt * 0.42); if (g.stop > 0) g.stop -= dt; g.strip.at(g.belly, g.stop > 0 || g.belly > 0.82); if (g.bitT > 0 && (g.bitT -= dt) <= 0) P.char.pose.arms = 'lap'; g.rival.char.pose.arms = Math.sin(G.time * 9) > 0 ? 'facepalm' : 'lap'; this.count(); if (g.time <= 0) this.wipeMouth(); }
    bite() { const G = this.G, g = this.now, P = G.player, E = this.R.eat; if (!g || g.wait > 0 || g.stop > 0) return; g.n++; g.belly += 0.13; P.char.pose.arms = 'facepalm'; g.bitT = 0.12; if (!G.sound.limit('munch', 140)) G.sound.play('eat', { v: 0.4 }); if (g.belly > 1) { g.stop = 1.4; g.belly = 0.62; g.strip.say(pick(E.choke)); P.char.setFace('shock'); P.faceT = 1.2; G.sound.play('splat', { v: 0.3 }); } }
    wipeMouth() { const G = this.G, g = this.now, E = this.R.eat, S = this.S; if (!g) return; const quit = g.time > 0.05, m = quit ? g.R.n : Math.max(1, Math.round(g.m)), won = !quit && g.n > m, [a, b] = won ? E.won : E.lost, f = (t) => t.replace(/%n/g, g.R.name).replace('%a', g.n).replace('%b', m); this.end(); if (won) { G.pay(g.R.pay); S.flags.eatLv = Math.max(S.flags.eatLv || 0, g.lv + 1); S.respect += E.respect; } G.player.health = Math.min(100, G.player.health + g.n * 2); G.body.fill(g.n * 5); G.sound.play(won ? 'passed' : 'failed', { v: 0.7 }); G.ui.banner(E.title, f(a), f(b) + (won ? ` ${money(g.R.pay)}. Respect +${E.respect}.` : ''), won ? 'done' : '', 6); G.event('ate', g.n); G.store(true); }
  }
  ST.SunGames = SunGames; ST.Strip = Strip;
})();

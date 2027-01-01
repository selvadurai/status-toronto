/* Real papers, the long way: fifty lost student cards, five absurd exams, one application, one very long wait, one letter.
   Cards, questions and everything the ministry says are in data/papers.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, clamp } = ST, PI = Math.PI, money = ST.money, esc = ST.esc, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), say = (t, o) => t.replace(/%([a-z])/g, (m, k) => (o[k] === undefined ? m : o[k])), mix = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ================================================================== the exams
  /** a panel with a clock in it. make(A) builds the game and returns a step(dt). A.end(won) finishes it */
  const sit = (G, X, html, make) => new Promise((res) => {
    let live = true, raf = 0, last = performance.now(), won = null; const off = []; const p = G.ui.panel(X.title, `<p class="qlead">${esc(X.lead)}</p>${html}`, { id: 'exam', onClose: () => { live = false; cancelAnimationFrame(raf); off.forEach((f) => f()); G.setPaused(false); res(won); } });
    const A = { p, q: (s) => p.querySelector(s), on: (t, e, f) => { t.addEventListener(e, f, true); off.push(() => t.removeEventListener(e, f, true)); }, end: (v) => { if (won !== null) return; won = v; G.sound.play(v ? 'passed' : 'failed'); const g = G.data.papers.grade[v ? 'pass' : 'fail']; p.querySelector('.body').innerHTML = `<div class="grade ${v ? 'yes' : ''}"><b>${esc(g[0])}</b><p>${esc(g[1])}</p></div><div class="acts"><button class="big" data-ok>${v ? 'Take the paper' : 'Leave quietly'}</button></div>`; const b = p.querySelector('[data-ok]'); b.onclick = () => G.ui.close(); b.focus({ preventScroll: true }); }, over: () => won !== null }; const step = make(A); this_ = A;
    const tick = (t) => { if (!live) return; raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (won === null) step(dt); }; raf = requestAnimationFrame(tick);
  });
  let this_ = null;

  const EXAMS = {
    /** questions with a clock. The first answer in the data is the right one */
    quiz: (G, X) => sit(G, X, '<div class="exam"><div class="clock"><u></u></div><b class="ask"></b><div class="answers"></div><p class="qsay" aria-live="polite"></p></div>', (A) => {
      const D = G.data.papers, n = X.count || 5, L = mix(X.questions).slice(0, n); let i = -1, t = 0, right = 0, hold = 0; const show = () => { if (++i >= L.length) { A.end(right >= X.pass); return; } t = X.sec; const q = L[i]; A.q('.ask').textContent = `${i + 1}. ${q.q}`; A.q('.qsay').textContent = `${right} right · ${X.pass} to pass`; const O = mix(q.a.map((a, j) => [a, j === 0])); A.right = O.findIndex((o) => o[1]); A.q('.answers').innerHTML = O.map((o, j) => `<button data-n="${j}"><kbd>${j + 1}</kbd>${esc(o[0])}</button>`).join(''); A.q('.answers').querySelectorAll('button').forEach((b, j) => (b.onclick = () => answer(j))); };
      const answer = (j) => { if (hold > 0 || A.over()) return; const ok = j === A.right; if (ok) right++; const B = A.q('.answers').children; if (B[A.right]) B[A.right].classList.add('ok'); if (!ok && B[j]) B[j].classList.add('no'); G.sound.play(ok ? 'goal' : 'no'); A.q('.qsay').textContent = pick(ok ? D.thumbs : D.wrong); hold = 1.05; }; A.answer = answer; A.on(window, 'keydown', (e) => { const k = +e.key; if (k >= 1 && k <= 3 && !A.over()) { e.preventDefault(); answer(k - 1); } }); show();
      return (dt) => { if (hold > 0) { if ((hold -= dt) <= 0) show(); return; } t -= dt; A.q('.clock u').style.width = clamp(t / X.sec, 0, 1) * 100 + '%'; if (t <= 0) answer(-1); };
    }),
    /** hear the order once, then say it back */
    order: (G, X) => sit(G, X, `<div class="exam"><b class="ask"></b><div class="answers menu">${X.items.map((s, i) => `<button data-n="${i}">${esc(s)}</button>`).join('')}</div><p class="qsay" aria-live="polite"></p></div>`, (A) => {
      const B = [...A.q('.menu').children]; let r = -1, L = [], at = 0, t = 0, mode = 'say', lives = X.lives; const begin = (same) => { if (!same) { r++; if (r >= X.rounds.length) { A.end(true); return; } L = []; while (L.length < X.rounds[r]) { const n = (Math.random() * X.items.length) | 0; if (n !== L[L.length - 1]) L.push(n); } } A.list = L; at = 0; t = 1.1; mode = 'say'; A.q('.ask').textContent = X.say[r % X.say.length]; A.q('.qsay').textContent = `Order ${r + 1} of ${X.rounds.length} · ${lives} ${lives === 1 ? 'try' : 'tries'} left`; }; begin();
      A.tap = (i) => { if (mode !== 'you') return; if (L[at] === i) { B[i].classList.add('ok'); setTimeout(() => B[i].classList.remove('ok'), 260); G.sound.play('beep'); at++; A.q('.ask').textContent = `“${at} of ${L.length}...”`; if (at >= L.length) { G.sound.play('goal'); mode = 'wait'; t = 0.9; } } else { G.sound.play('no'); if (--lives <= 0) { A.end(false); return; } A.q('.ask').textContent = X.again; mode = 'redo'; t = 1.5; } }; B.forEach((b, i) => (b.onclick = () => A.tap(i))); A.mode = () => mode;
      return (dt) => { t -= dt; if (mode === 'say' && t <= 0) { B.forEach((b) => b.classList.remove('hot')); if (at >= L.length) { mode = 'you'; at = 0; A.q('.ask').textContent = '“That is it.” Your turn.'; return; } A.q('.ask').textContent = `“${X.items[L[at]]}...”`; B[L[at]].classList.add('hot'); G.sound.play('order', { v: 0.4 }); at++; t = X.show - r * 0.08; } else if (mode === 'wait' && t <= 0) begin(); else if (mode === 'redo' && t <= 0) begin(true); };
    }),
    /** eyelids. Tap to lift them; tap too much and you shout */
    awake: (G, X) => sit(G, X, '<div class="exam awake"><div class="eye"><b class="slide"></b><i class="lid up"></i><i class="lid down"></i></div><div class="mood"><em></em><u></u></div><button class="big" data-tap>Stay awake</button><p class="qsay" aria-live="polite"></p></div>', (A) => {
      let y = 0.6, v = 0, t = X.sec, bad = 0, n = -1, snd = 0; const lids = A.p.querySelectorAll('.lid'), tap = () => { if (A.over()) return; v += 0.42; G.sound.play('slap', { v: 0.3 }); }; A.tap = tap; A.level = () => [y, v]; A.q('[data-tap]').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); }); A.on(window, 'keydown', (e) => { if ((e.code === 'Space' || e.code === 'Enter') && !A.over()) { e.preventDefault(); if (!e.repeat) tap(); } });
      return (dt) => { t -= dt; const k = 1 - t / X.sec; v -= dt * (0.75 + k * 0.85); v = clamp(v, -0.55, 0.9); y = clamp(y + v * dt, 0, 1); if (y <= 0) v = Math.max(v, 0); const low = y < 0.26, high = y > 0.82; if (low || high) { bad += dt; snd -= dt; if (snd <= 0) { snd = 1.5; A.q('.qsay').textContent = low ? X.low : X.high; G.sound.play(low ? 'step' : 'beep', { v: 0.4 }); } } else A.q('.qsay').textContent = `Noticed: ${Math.round((bad / X.grace) * 100)}%`; const s = Math.min(X.slides.length - 1, Math.floor(k * X.slides.length)); if (s !== n) { n = s; A.q('.slide').textContent = X.slides[s]; } const open = clamp((y - 0.08) / 0.5, 0, 1); lids[0].style.height = lids[1].style.height = (1 - open) * 52 + '%'; A.q('.mood u').style.left = y * 100 + '%'; A.q('.mood').classList.toggle('off', low || high); if (bad >= X.grace) A.end(false); else if (t <= 0) A.end(true); };
    }),
    /** you do everything. The others are typing */
    group: (G, X) => sit(G, X, `<div class="exam group"><div class="team">${X.team.map((m) => `<span><b>${esc(m[0])}</b>${esc(m[1])}</span>`).join('')}</div><div class="board"></div><p class="qsay" aria-live="polite"></p></div>`, (A) => {
      const board = A.q('.board'), J = []; let t = X.sec, next = 0.3, done = 0, miss = 0, last = ''; A.jobs = J; for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.className = 'job'; board.append(b); const s = { b, t: 0, full: 1, on: false }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); A.tap(i); }); b.onclick = () => A.tap(i); J.push(s); }
      A.tap = (i) => { const s = J[i]; if (!s.on || A.over()) return; s.on = false; s.b.className = 'job done'; s.b.textContent = '✓'; done++; G.sound.play('beep', { v: 0.5 }); if (done >= X.need) A.end(true); }; const line = () => (A.q('.qsay').textContent = `${done} of ${X.need} done · ${miss} of ${X.miss} missed · ${Math.ceil(t)} s`);
      return (dt) => { t -= dt; next -= dt; const k = 1 - t / X.sec; if (next <= 0) { next = 1.35 - k * 0.55; const F = J.filter((s) => !s.on); if (F.length) { const s = pick(F); let w; do w = pick(X.jobs); while (w === last); last = w; s.on = true; s.full = s.t = 3.6 - k * 1.2; s.b.className = 'job on'; s.b.innerHTML = `${esc(w)}<u></u>`; } } for (const s of J) if (s.on) { s.t -= dt; const u = s.b.lastChild; u.style.width = clamp(s.t / s.full, 0, 1) * 100 + '%'; s.b.classList.toggle('late', s.t < 1.1); if (s.t <= 0) { s.on = false; s.b.className = 'job no'; s.b.textContent = 'Dave said he did it'; miss++; G.sound.play('no', { v: 0.5 }); if (miss >= X.miss) { A.end(false); return; } } } line(); if (t <= 0) A.end(done >= X.need); };
    }),
  };

  // ================================================================== the cards, the school, the ministry
  class Papers {
    constructor(G) { this.G = G; this.R = G.data.papers; this.out = {}; this.t = 0; }
    get S() { return this.G.save; }
    get got() { const S = this.S; return (S.collectibles = S.collectibles || []); }
    get rec() { const S = this.S; return (S.papers = S.papers || { exams: [], sent: 0, told: 0 }); }
    get now() { return this.S.day * 24 + this.G.world.hour; }
    get open() { return this.S.missions.includes(this.R.since); }
    get marked() { return Math.min(this.R.exams.length, Math.floor(this.got.length / this.R.every)); }
    get next() { return this.R.exams.findIndex((x) => !this.rec.exams.includes(x.id)); }
    get waited() { return this.rec.sent ? this.now - this.rec.sent : 0; }
    clear() { for (const k in this.out) this.out[k].removeFromParent(); this.out = {}; }
    model() { if (!this.geo) { const k = new Kit(), g = ST.g; k.put(g.rbox(0.62, 0.86, 0.06, 0.06), 0xfbf1d8, { p: [0, 0, 0] }); k.put(g.box(0.62, 0.2, 0.07), 0x8f2c3a, { p: [0, 0.3, 0], ink: false }); k.put(g.box(0.24, 0.28, 0.08), 0x9fc7e8, { p: [-0.13, 0.02, 0], ink: false }); k.put(g.ball(0.085, 8), 0xa8683c, { p: [-0.13, 0.05, 0.02], ink: false }); k.put(g.box(0.2, 0.05, 0.08), 0x2a170c, { p: [0.15, 0.08, 0], ink: false }); k.put(g.box(0.2, 0.05, 0.08), 0x2a170c, { p: [0.15, -0.03, 0], ink: false }); k.put(g.box(0.46, 0.06, 0.08), 0xf3b429, { p: [0, -0.26, 0], ink: false }); k.put(g.ring(0.2, 0.035, 5, 14), 0x2f6fb0, { p: [0, 0.62, 0] }); this.geo = true; this.kit = k; } return this.kit.build(); }
    update(dt) {
      const G = this.G; if (!this.open || G.indoors || G.tower.up) { if (Object.keys(this.out).length) this.clear(); return; } const P = G.player.pos, reach = G.player.car ? 2.6 : 1.7; this.t -= dt;
      if (this.t <= 0) { this.t = 0.5; const have = this.got; for (const c of this.R.cards) { const d = Math.hypot(c.at[0] - P.x, c.at[1] - P.z), m = this.out[c.id]; if (have.includes(c.id) || d > 150 || G.shut(c.at[0], c.at[1])) { if (m) { m.removeFromParent(); delete this.out[c.id]; } } else if (!m && d < 130) { const g = this.model(); g.position.set(c.at[0], 1.15 + G.world.floorAt(c.at[0], c.at[1], 3), c.at[1]); g.userData.y = g.position.y; g.userData.c = c; G.scene.add(g); this.out[c.id] = g; } } this.wait(); }
      for (const k in this.out) { const g = this.out[k]; g.rotation.y += dt * 2; g.position.y = g.userData.y + Math.sin(G.time * 2.3 + g.position.x) * 0.12; if (!G.busy && !G.locked && !G.player.pos.off && Math.hypot(g.position.x - P.x, g.position.z - P.z) < reach && Math.abs(P.y - g.userData.y) < 4) this.take(g.userData.c, g); }
    }
    take(c, g) {
      const G = this.G, R = this.R, L = this.got; g.removeFromParent(); delete this.out[c.id]; L.push(c.id); const n = L.length; G.sound.play('goal'); G.fx.burst(g.position.x, g.position.y, g.position.z, 12, { size: 0.12, speed: 2.6, up: 2, color: 0xffd24a }); this.pop(c, n); this.S.respect += 1; G.dirty(); G.store(true);
      if (n === R.cards.length) { setTimeout(() => G.playing && G.phone.text(...R.all), 5000); } else if (n % R.every === 0) setTimeout(() => G.playing && G.phone.text(R.ten[0], say(R.ten[1], { n: n / R.every })), 4200);
    }
    /** the card itself, for a few seconds */
    pop(c, n) { let e = document.getElementById('idcard'); if (!e) { e = document.createElement('div'); e.id = 'idcard'; e.setAttribute('aria-live', 'polite'); document.getElementById('hud').append(e); } e.innerHTML = `<small>${esc(say(this.R.pick, { n }))}</small><b>${esc(c.name)}</b><span>${esc(c.program)}</span><em>${esc(c.line)}</em>`; e.className = 'on'; clearTimeout(this.pt); this.pt = setTimeout(() => (e.className = ''), 5200); }
    marks() { const P = this.G.player.pos; if (!this.open || !this.got.length) return []; return Object.values(this.out).filter((g) => Math.hypot(g.position.x - P.x, g.position.z - P.z) < 110).map((g) => ({ x: g.position.x, z: g.position.z, icon: 'idcard', name: 'A lost student card', kind: 'more' })); }

    // ---------------------------------------------------------------- doors
    door(p) {
      const G = this.G, R = this.R, W = G.map.places; if (!this.open || G.missions.now || G.player.car) return null; const at = (id) => hop(W[id].door, p) < 2.6;
      if (at(R.school) && this.gown) return { label: R.door.gown, run: () => this.graduate() };
      if (this.next < 0 && !this.S.flags.pr && at(R.office)) return { label: R.apply.label, run: () => this.apply() }; return null;
    }
    get gown() { return this.open && this.got.length >= this.R.cards.length && !this.S.flags.graduated; }
    /** the exam room, at the back of the classroom */
    desk() {
      const G = this.G, R = this.R, D = R.door, n = this.next, no = (t) => ({ label: D.shut, run: () => { G.sound.play('no'); G.ui.toast(t, 5.5); } }); if (!this.open) return no(D.early); if (this.gown) return { label: D.gown, run: () => G.campus.out(() => this.graduate()) }; if (n < 0) return no(D.done);
      if (n < this.marked) return { label: say(D.exam, { n: n + 1, t: R.exams[n].title }), run: () => this.exam(n) }; return no(say(D.shuttext, { n: (n + 1) * R.every - this.got.length }));
    }
    async exam(n) { const G = this.G, X = this.R.exams[n]; if (G.police.stars) { G.ui.toast('The Dean does not let police into the exam room. Lose them first.'); return; } const ok = await EXAMS[X.kind](G, X); if (!ok) return; if (!this.rec.exams.includes(X.id)) this.rec.exams.push(X.id); this.S.respect += 5; G.dirty(); G.store(true); G.phone.note('papers'); if (this.next < 0) { await G.sleep(700); G.ui.toast('Five out of five. The Ministry of Status is waiting for you downtown. It has always been waiting.', 7); } }
    apply() {
      const G = this.G, A = this.R.apply, f = money(this.R.fee), no = (t) => { G.sound.play('no'); G.ui.toast(t, 5); }; if (this.rec.sent) return no(say(A.early, { h: Math.max(1, Math.ceil(this.R.wait - this.waited)) })); const p = G.ui.panel(A.title, `<p class="lead">${esc(say(A.lead, { f }))}</p><b>${esc(A.ask[0])}</b><div class="answers">${A.ask[1].map((t, i) => `<button data-n="${i}">${esc(t)}</button>`).join('')}</div><div class="acts"><button class="big" data-go disabled>${esc(say(A.yes, { f }))}</button></div>`, { thin: true, id: 'apply', onClose: () => G.setPaused(false) }), go = p.querySelector('[data-go]');
      p.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { p.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('hot', x === b)); G.sound.play('ui'); go.disabled = false; })); go.onclick = () => { if (this.S.cash < this.R.fee) { no(say(A.poor, { f })); return; } G.pay(-this.R.fee); this.rec.sent = this.now; this.rec.told = 0; G.ui.close(); G.sound.play('star5'); G.ui.toast(A.sent, 7); G.store(true); };
    }
    /** the ministry writes when it feels like it */
    wait() { const r = this.S.papers, G = this.G, R = this.R; if (!r || !r.sent || this.S.flags.pr || G.missions.now || G.busy) return; const h = this.waited; if (r.told < R.news.length && h >= R.news[r.told][0] && h < R.wait) { const N = R.news[r.told]; r.told++; G.phone.text(N[1], N[2]); G.dirty(); } else if (h >= R.wait && !r.ready) { r.ready = 1; G.phone.text(...R.ready); G.phone.note('papers'); G.sound.play('goal'); G.dirty(); } }
    /** page one of one */
    letter() {
      const G = this.G, L = this.R.letter, p = G.ui.panel(L.title, `<div class="letter"><i></i><b>${esc(L.to)}</b>${L.text.map((t) => `<p>${esc(t)}</p>`).join('')}<p>${esc(L.sign)}</p><small>${esc(L.ps)}</small></div><div class="acts"><button class="big" data-ok>${esc(L.go)}</button></div>`, { thin: true, noClose: true, id: 'letter' }); G.sound.play('star5');
      p.querySelector('[data-ok]').onclick = () => { G.ui.shut(); G.setPaused(false); this.grant(); };
    }
    grant() { const G = this.G, S = this.S, first = !S.flags.pr; S.flags.pr = 1; S.status = 'pr'; if (first) { S.respect += 25; G.ui.banner(...this.R.won, 'done', 6); G.sound.play('passed'); setTimeout(() => G.playing && G.phone.text(...this.R.cousin), 9000); setTimeout(() => G.playing && G.phone.text(...this.R.mom), 15000); if (!G.player.car && !G.indoors) { G.player.arms = 'cheer'; setTimeout(() => G.player.arms === 'cheer' && (G.player.arms = null), 3200); } } G.dirty(); G.store(true); }
    /** the code: Janet owes you one */
    gift() { const S = this.S; S.flags.pr = 1; S.status = 'pr'; S.usedCheats = true; this.G.sound.play('passed'); this.G.dirty(); this.G.store(true); }
    async graduate() { const G = this.G; if (G.finale) await G.finale.graduate(); }

    // ---------------------------------------------------------------- the app
    page(F) {
      const R = this.R, A = R.app, n = this.got.length, N = R.cards.length, S = this.S, r = this.rec, x = r.exams.length, pr = !!S.flags.pr, done = [n >= N, x >= R.exams.length, !!r.sent || pr, !!r.ready || pr, pr], areas = {}; for (const c of R.cards) { const a = (areas[c.area] = areas[c.area] || [0, 0]); a[1]++; if (this.got.includes(c.id)) a[0]++; } const bar = (v) => `<div class="meter"><u style="width:${clamp(v, 0, 1) * 100}%"></u></div>`, D = this.G.map.districts;
      const body = `<p class="lead">${esc(A.lead)}</p>${n || pr ? '' : `<p>${esc(A.none)}</p>`}<ol class="steps">${A.steps.map((t, i) => `<li class="${done[i] ? 'ok' : ''}"><b>${esc(t)}</b>${i === 0 ? `<span>${esc(say(A.found, { n }))}. ${esc(A.hint)}</span>${bar(n / N)}` : i === 1 ? `<span>${R.exams.map((e, j) => (r.exams.includes(e.id) ? '✓ ' : j < this.marked ? '○ ' : '· ') + esc(e.title)).join('<br>')}</span>` : i === 3 && r.sent && !pr ? `<span>${this.waited >= R.wait ? 'Done.' : `About ${Math.max(1, Math.ceil(R.wait - this.waited))} hours to go. You can sleep through it. Everyone does.`}</span>${bar(this.waited / R.wait)}` : i === 4 && r.ready && !pr ? `<button class="small" data-letter>${esc(R.letter.open)}</button>` : ''}</li>`).join('')}</ol>${n && n < N ? `<div class="areas">${D.filter((d) => areas[d.id]).map((d) => `<span class="${areas[d.id][0] === areas[d.id][1] ? 'ok' : ''}">${esc(d.name)} <b>${areas[d.id][0]}/${areas[d.id][1]}</b></span>`).join('')}</div>` : ''}<p><b>${esc(this.G.border.R.visa.name)}:</b> ${esc(this.G.border.R.visa[this.G.border.visa ? 'have' : pr ? 'nopr' : 'app'].replace('%a', money(this.G.border.R.visa.price.air)).replace('%b', money(this.G.border.R.visa.price.bridge)))}</p>`; const e = F.frame(A.name, body, 'papers'), b = e.querySelector('[data-letter]'); if (b) b.onclick = () => { F.close(); this.letter(); };
    }
  }
  ST.Papers = Papers; ST.exams = { EXAMS, get now() { return this_; } };
})();

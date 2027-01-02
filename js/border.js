/* The border: two rows of booths on the Rainbow Bridge, two countries, one very tired officer in each. The United States wants a visa and nothing
   else: bought once, at the airport or at the booth. Canada lets you come home. What they say and what it costs is in data/border.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, pick, Kit, g: G3 } = ST, PI = Math.PI, HALF = PI / 2, esc = ST.esc, money = ST.money, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const shuffle = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  class Border {
    constructor(G) {
      this.G = G; this.R = G.data.border; const m = G.map, b = this.R.bridge; this.L = { z: m.Z(b.z), mid: m.X(b.mid), us: m.X(b.us), ca: m.X(b.ca), top: m.Z(b.top) }; this.gates = { us: m.places.borderUS, ca: m.places.borderCA }; this.arms = []; this.scan = 0;
      for (const id of ['us', 'ca']) { const g = this.gates[id].gate, s = g.dir; for (const z of [5.55, 11.4]) this.arms.push(this.arm(id, g.x, this.gates[id].z + s * z, s)); this.arms.push(this.arm(id, g.x, this.gates[id].z - s * 10.5, s, 9.3)); }
    }
    get S() { return this.G.save; }
    get papers() { return !!this.S.flags.pr; }
    /** a US visa: bought at the airport or at the bridge, good both ways, for good */
    get visa() { return !!this.S.flags.visa; }
    /** may the player go in on this side? One country wants a visa. The other one is home. */
    may(side) { return side !== 'us' || this.visa; }
    /** which country the player last arrived in, as far as anybody official knows */
    get land() { return this.S.land || 'ca'; }
    set land(v) { this.S.land = v; }
    /** is this spot over there? */
    abroad(x, z) { return z > this.L.top && x > this.L.us; }
    /** a striped arm. out: the long one over the other half of the road, for people who are leaving */
    arm(side, x, z, s, out) {
      const k = new Kit(), W = out || 4.3, n = out ? 13 : 7, q = out ? -s : s; for (let i = 0; i < n; i++) k.box(0, -0.07, -q * (i + 0.5) * (W / n), 0.12, 0.14, W / n, i % 2 ? 0xf7f2e4 : 0xd0342c, { ol: 0.6, snow: 0 }); k.box(0, -0.2, 0.05 * q, 0.34, 0.4, 0.5, 0xf3b429); const g = k.build(), h = new T.Group(); g.position.set(0, 0, 0); h.add(g); if (out) { const b = new Kit(); b.rbox(0, -1.05, 0.05 * q, 0.5, 0.95, 0.6, 0.1, 0xf3b429); h.add(b.build()); } h.position.set(x, 1.05, z); h.visible = false; this.G.scene.add(h);
      return { side, x, z, s, q, out: !!out, g: h, bar: g, a: 0, want: 0, from: Math.min(z, z - q * W) - 0.6, to: Math.max(z, z - q * W) + 0.6 };
    }
    /** nobody checks anything while a mission says so */
    get off() { const m = this.G.missions.now; return !!(m && m.def.border === false); }

    // ---------------------------------------------------------------- every frame
    update(dt) {
      const G = this.G, P = G.player, p = P.pos, L = this.L, close = !G.indoors && Math.abs(p.z - L.z) < 330 && p.x > L.ca - 260 && p.x < L.us + 330; this.near = close; for (const a of this.arms) { a.g.visible = close; }
      const staff = close && !G.indoors && G.playing; if (staff !== !!this.staffed) { this.staffed = staff; for (const side of ['us', 'ca']) this.gates[side].booths.forEach((b, i) => { const id = 'booth_' + side + i; if (staff) G.people.actor(id, (side === 'us' ? ['duane', 'trooper'] : ['tremblay', 'cop1'])[i], b.x, b.z, b.yaw, { floor: 0.3 }); else G.people.dismiss(id); }); }
      if (G.indoors || G.busy) return; if (close) this.lift(dt);
      const bridge = Math.abs(p.z - L.z) < 16, was = this.last, jump = !was || Math.hypot(was.x - p.x, was.z - p.z) > 30; this.last = { x: p.x, z: p.z }; if (jump) this.pending = null;
      // halfway over the river the question changes
      const phys = bridge && p.x > L.ca && p.x < L.us ? (p.x > L.mid ? 'us' : 'ca') : this.abroad(p.x, p.z) ? 'us' : p.x < L.ca || p.z < L.top ? 'ca' : null; if (!phys) return;
      if (this.off) { this.pending = null; this.land = phys; return; }
      if (phys === this.land) { if (this.pending) { this.pending = null; this.ok = false; } return; }
      const v = P.car, D = this.gates[phys], g = D.gate, dz = Math.abs(p.z - D.z), before = (g.x - p.x) * g.dir, may = this.may(phys); if (!may && (P.swim || (v && v.spec.boat))) return;
      if (!this.pending) {
        if (dz < 45 && before > -2 && before < 220) { this.pending = phys; this.ok = this.asked = false; if (!this.S.flags.midway) { this.S.flags.midway = 1; G.ui.toast(this.R.mid, 5); } }
        else if (may || (jump && G.missions.now)) { this.land = phys; this.S.flags.sneaks = (this.S.flags.sneaks || 0) + 1; G.dirty(); if (!this.quiet) G.ui.toast(this.R.sneak[phys], 5); return; }
        else { this.turnback(); return; }
      }
      if (!this.ok && this.smooth && before < 45) { this.ok = true; if (before > 0) { G.sound.play('goal'); G.ui.toast(pick(this.R[phys].wave), 4); } }
      if (this.ok) { if (before < -2.5) this.arrive(phys); return; }
      if (dz < 16) { this.hold(g, v, before); return; }
      // over the grass, past the booths
      if (before < -1.2 || dz > 60) { if (!may) this.turnback(); else if (this.dirty && before < -1.2) this.run(phys); else this.arrive(phys, true); }
    }
    /** nothing to look at, nothing to ask: the arm goes up by itself */
    get smooth() { return this.may(this.pending) && !this.dirty && !this.G.police.stars && !this.gambit && !this.cargo; }
    get dirty() { return !!(this.guns.length || this.hot); }
    /** the line in front of the booth. Cars roll up to it and stop, whatever speed they came with. */
    hold(g, v, before) {
      const G = this.G, P = G.player, half = v ? v.hl || 2 : 0.3, gap = before - half; if (gap > 50) { this.asked = false; return; }
      if (v) { const f = (v.vel.x || 0) * g.dir, top = 2.5 + Math.sqrt(26 * Math.max(0, gap - 1)); if (f > top) v.vel.multiplyScalar(top / f); }
      if (gap < 0.12) { const x = g.x - g.dir * (half + 0.12); if (v) { v.pos.x = x; if (v.vel.x * g.dir > 0) v.vel.x = 0; } else { P.pos.x = x; if (P.vel.x * g.dir > 0) P.vel.x = 0; } }
      if (gap < 14 && !G.sound.limit('stopsign', 9000)) { const R = this.R.stop; G.sound.play('no'); G.ui.toast(G.police.stars ? R.stars : !this.may(this.pending) ? R.visa : R.look, 5); }
      if (gap < 1.6 && !this.asked && !G.police.stars && (!v || Math.abs(v.vel.x) < 2.6) && G.playing && !G.paused && !G.ui.panelOn && !G.scene_ && !(G.dlg && G.dlg.lock) && P.down <= 0) { this.asked = true; this.booth(this.pending); }
    }
    /** the arms: up for people who may go, for people who are leaving, and for everybody else's car */
    lift(dt) {
      const G = this.G, p = G.player.pos; this.scan -= dt; if (this.scan <= 0) {
        this.scan = 0.12; for (const a of this.arms) { const d = (p.x - a.x) * a.s; a.want = (this.ok && this.pending === a.side) || (a.out && this.land === a.side && Math.abs(p.z - this.L.z) < 16 && d > -6 && d < 40) ? 1 : 0; }
        for (const v of G.fleet.list) { if (v === G.player.car || !(v.ai || v.driver) || Math.abs(v.pos.z - this.L.z) > 16) continue; for (const a of this.arms) { const d = (a.x - v.pos.x) * (a.out ? -a.s : a.s); if (d < (this.pending === a.side ? 10 : 17) && d > -3.5 && v.pos.z > a.from - 0.5 && v.pos.z < a.to + 0.5) a.want = 1; } }
      }
      for (const a of this.arms) { a.a = clamp(a.a + (a.want ? dt * 2.2 : -dt * 1.9), 0, 1); a.bar.rotation.x = a.q * ST.smooth(0, 1, a.a) * 1.45; }
    }
    /** no visa: two polite officers, one long walk back over the bridge. It costs nothing but pride. */
    async turnback() {
      const G = this.G, P = G.player, R = this.R.turned, v = P.car; if (G.busy) return; G.busy = true; this.pending = null; this.ok = false; G.sound.play('no');
      await G.ui.wipe(R.title, pick(R.say), () => { const S = v && v.spec, drive = v && !S.air && !S.boat && !S.ski, [x, z, yaw] = drive ? R.car : R.foot; if (v && !drive) P.leave(true); if (drive) { v.vel.set(0, 0, 0); v.yaw = yaw; v.pos.set(x, 0, z); P.pos.copy(v.pos); } else P.warp(x, z, yaw); this.land = 'ca'; this.clear(); G.rig.release(true); G.rig.behind(true); G.settle(); G.dirty(); }, 1900); G.busy = false; G.ui.toast(R.after, 7);
    }
    /** in, one way or another */
    arrive(side, quiet) { const G = this.G, first = !this.S.flags['been_' + side]; this.land = side; this.pending = null; this.ok = false; this.S.flags['been_' + side] = 1; G.dirty(); if (quiet) return; const r = this.R[side].in; if (side === 'us' || first) G.ui.banner(first ? 'You made it' : 'Again', r[0], r[1], 'done', 4); G.sound.play('passed'); if (!G.missions.now) G.store(true); }
    /** past the booths over the grass, with something to hide */
    run(side) { const G = this.G, W = this.R[side]; this.land = side; this.pending = null; this.ok = false; G.dirty(); G.ui.toast(W.walk, 5); G.sound.play('alarm'); this.call(this.R.stars.walk); G.event('ranborder'); }

    // ---------------------------------------------------------------- the booth
    door(p) {
      const G = this.G, P = G.player; if (!this.near || G.indoors) return null; const d = G.map.places.dutyfree; if (!P.car && d && hop(d.door, p) < 2.6) return { label: this.R.locker.label, run: () => this.locker() };
      const side = this.pending; if (!side || this.ok || G.police.stars) return null; const g = this.gates[side], v = P.car, before = (g.gate.x - p.x) * g.gate.dir; if (v && Math.abs(v.speed) > 7) return null; if (before < -1 || before > (v ? 16 : 7) || Math.abs(p.z - g.z) > (v ? 16 : 19)) return null; return { label: this.R[side].talk, run: () => this.booth(side) };
    }
    /** things an officer would raise an eyebrow at */
    get guns() { const I = this.G.fight.items; return Object.values(this.S.equipped).filter((id) => I[id] && I[id].slot !== 'melee' && I[id].slot !== 'gadget' && id !== 'chappal' && id !== 'snowball' && id !== 'rubber_chicken'); }
    get hot() { const v = this.G.player.car; return !!(v && !v.mine && !v.legal && !v.mission); }
    line(t) { return `<p class="lead">${esc(t)}</p>`; }
    booth(side) {
      const G = this.G, W = this.R[side], N = this.R.ways, V = this.R.visa, S = this.S, ok = this.may(side), L = []; this.asked = true; if (G.player.car) G.player.car.vel.set(0, 0, 0); let fee = V.price.bridge, tab = false; if (!ok && S.cash < fee && G.missions.now) { fee = S.cash; tab = true; }
      if (ok) L.push(['show', side === 'us' || (this.visa && !this.papers) ? N.visa : this.papers ? N.card : N.home, true]); else { L.push(['visa', V.buy, S.cash >= fee]); if (this.papers) L.push(['pr', N.pr, true]); } L.push(['back', N.back, true]); G.sound.play('ui');
      const say = { visa: `Buy<br>${money(fee)}`, back: 'Leave', show: 'Show it', pr: 'Show it' }, p = G.ui.panel(W.title, `<p><b>${esc(W.who)}</b></p>${this.line(pick(ok ? W.hello : W.novisa))}<div class="stack">${L.map(([k, [a, b], on]) => `<div class="item ${k === 'visa' ? 'hot' : ''}"><div><b>${esc(a)}</b><span>${esc(b)}</span></div><button class="small" data-w="${k}" ${on ? '' : 'disabled'}>${say[k]}</button></div>`).join('')}</div>${ok ? '' : `<p class="purse">You have ${money(S.cash)}</p>${tab ? `<p>${esc(V.tab)}</p>` : S.cash < fee ? `<p>${esc(V.short.replace('%a', money(V.price.air)))}</p>` : ''}`}`, { thin: true, noClose: true, id: 'border' });
      p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); const k = b.dataset.w; if (k === 'visa') this.stamp(fee, () => this.show(side), V.hand); else if (k === 'pr') this.say(W.title, W.pr, () => this.booth(side), 'Right'); else if (k === 'back') { this.shut(); this.reverse(side); } else this.show(side); }));
    }
    shut() { this.G.ui.shut(); this.G.setPaused(false); }
    reverse(side) { const G = this.G, g = this.gates[side].gate, v = G.player.car; G.ui.toast(this.may(side) ? this.R.stop.back : this.R[side].nothing, 4); if (v) { v.vel.set(-g.dir * 5, 0, 0); } }
    /** say a few things, one tap each, then go on */
    say(title, lines, next, label = 'Next') { const G = this.G; let i = 0; const step = () => { const last = i === lines.length - 1, p = G.ui.panel(title, `${this.line(lines[i])}<div class="acts"><button class="big" data-n>${last ? label : 'Next'}</button></div>`, { thin: true, noClose: true, id: 'border' }); p.querySelector('[data-n]').onclick = () => { G.sound.play('ui'); if (last) next(); else { i++; step(); } }; }; step(); }
    open(side, line) { const G = this.G; this.shut(); this.ok = true; for (const a of this.arms) if (a.side === side) a.want = 1; if (G.player.car) G.rig.behind(true); G.sound.play('goal'); if (line) G.ui.toast(line, 5); G.event('border'); }
    /** papers on the counter. After that it is about the trunk. */
    show(side) {
      const G = this.G, f = this.S.flags, W = this.R[side], home = side === 'ca', k = home ? (this.papers ? 'pr_ca' : this.visa ? 'visa_ca' : '') : 'visa_us', first = k && !f[k], said = k === 'pr_ca' ? [W.real, W.again] : k ? [W.visa, W.visaagain] : [W.pass, W.pass]; if (k) f[k] = 1; G.dirty();
      const go = () => { if (!home && this.gambit) { const g = this.gambit; this.gambit = null; this.say(W.title, g, () => this.open(side), 'Drive on'); } else if (!home && this.cargo) this.quiz(side); else if (this.dirty && Math.random() < this.R.look) this.search(side); else this.open(side); };
      this.say(W.title, first ? said[0] : [pick(said[1])], go, G.player.car ? 'Drive on' : 'Walk on');
    }
    /** papers fine, trunk not */
    search(side) {
      const G = this.G, Q = this.R.search, fine = Math.min(this.S.cash, this.R.fine), why = this.guns.length ? Q.armed : Q.stolen, p = G.ui.panel(Q.title, `${this.line(Q.say)}<p>${esc(why)}</p><div class="stack">${[['pay', [Q.pay[0], Q.pay[1].replace('%s', money(fine))]], ['run', Q.run]].map(([k, [a, b]]) => `<div class="item"><div><b>${esc(a)}</b><span>${esc(b)}</span></div><button class="small" data-w="${k}">Do it</button></div>`).join('')}</div>`, { thin: true, noClose: true, id: 'border' });
      p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { if (b.dataset.w === 'pay') { G.pay(-fine); for (const id of this.guns) G.fight.drop(id); this.open(side, 'They kept the interesting parts. You may go.'); } else { this.open(side); this.call(this.R.stars.real); } }));
    }
    /** the visa desk: at the airport, at every airline desk that crosses the river, and next to the perfume */
    sell(where, next) {
      const G = this.G, V = this.R.visa, fee = V.price[where], S = this.S, ok = this.visa, soon = S.mission < V.opens, done = () => (next ? next() : this.shut()); G.sound.play('ui');
      const p = G.ui.panel(V.title, `${this.line(pick(V.say))}${this.visa ? this.card() : ''}<div class="stack"><div class="item ${ok ? '' : 'hot'}"><div><b>${esc(V.name)}</b><span>${esc(ok ? V.have : V.about)}</span></div>${ok ? '' : `<button class="small" data-buy ${S.cash < fee ? 'disabled' : ''}>Buy<br>${money(fee)}</button>`}</div></div>${!ok && soon ? `<p>${esc(V.soon)}</p>` : ''}<p class="purse" style="margin-top:12px">You have ${money(S.cash)}</p>`, { thin: true, id: 'visa' });
      this.photo(p); const b = p.querySelector('[data-buy]'); if (b) b.onclick = () => this.stamp(fee, done, next ? V.next : V.done);
    }
    /** the visa as one more line on any ticket machine: the line, and what its button does. Nothing once you have one. */
    row() { const V = this.R.visa, fee = V.price.air; return this.visa ? '' : `<div class="item hot"><div><b>${esc(V.name)}</b><span>${esc(V.about)}</span></div><button class="small" data-visa ${this.S.cash < fee ? 'disabled' : ''}>Buy<br>${money(fee)}</button></div>`; }
    wire(p, next) { const b = p && p.querySelector('[data-visa]'); if (b) b.onclick = () => this.stamp(this.R.visa.price.air, next, this.R.visa.next); }
    /** paid, stamped, and a photo you will never show anybody */
    stamp(fee, next, label) {
      const G = this.G, V = this.R.visa, S = this.S; if (S.cash < fee || this.visa) { G.sound.play('no'); return; } G.pay(-fee); S.flags.visa = 1; G.sound.play('till'); G.sound.play('passed'); G.dirty(); if (!G.missions.now) G.store(true); G.event('visa');
      const p = G.ui.panel(V.won, `${this.line(pick(V.yes))}${this.card()}<div class="acts"><button class="big" data-n>${esc(label)}</button></div>`, { thin: true, noClose: true, id: 'visa' }); this.photo(p); p.querySelector('[data-n]').onclick = () => { G.sound.play('ui'); next(); };
    }
    card() { const V = this.R.visa; return `<div class="visacard"><b>${esc(V.card.title)}</b><div><canvas width="192" height="192"></canvas><dl>${V.card.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div><em>${esc(V.card.stamp)}</em></div>`; }
    photo(p) { const c = p.querySelector('.visacard canvas'); if (c) c.getContext('2d').drawImage(this.G.ui.face('pankaj'), 0, 0, 192, 192); }
    /** the code: somebody at the consulate had a good lunch */
    gift() { const S = this.S; S.flags.visa = 1; S.usedCheats = true; this.G.sound.play('passed'); this.G.dirty(); this.G.store(true); }
    get fate() { return this.S.difficulty === 'easy' ? 0.6 : this.S.difficulty === 'hard' ? 1.3 : 1; }
    /** the police come even in a mission that has none */
    call(n) { const G = this.G, m = G.missions.now; if (m) m.cops = true; G.police.atLeast(n); }
    /** the visa is fine. What is in the back is not. */
    fail(side, lines) { const G = this.G, W = this.R[side]; this.say(W.title, [pick(lines)], () => { this.open(side); G.ui.banner('BORDER', ...this.R.go, '', 4); this.call(this.R.stars.caught); G.sound.play('alarm'); G.event('borderfail'); }, 'Oh no'); }
    /** three quick questions. Short, boring answers win. */
    quiz(side) {
      const G = this.G, R = this.R, W = R[side], Q = shuffle(R.ask).slice(0, 3); this.cargo = null; let risk = R.cargo + (this.guns.length ? R.armed : 0), i = 0; const next = () => { if (i >= Q.length) { this.G.event('quizzed'); const caught = Math.random() < clamp(risk * this.fate, 0.03, 0.95); this.verdict = risk; if (caught) this.fail(side, W.caught); else this.say(W.title, [pick(W.pass)], () => this.open(side), 'Drive on'); return; }
        const q = Q[i++], A = shuffle([['calm', pick(q.calm)], ['joke', pick(q.joke)], ['bad', pick(q.bad)]]), p = G.ui.panel(W.title, `<p><b>${esc(W.who)}</b> · question ${i} of ${Q.length}</p>${this.line('“' + q.q + '”')}<div class="tick"><i></i></div><div class="acts tall">${A.map(([k, t]) => `<button class="big alt" data-a="${k}">${esc(t)}</button>`).join('')}</div>`, { thin: true, noClose: true, id: 'border' }), bar = p.querySelector('.tick i'); let done = false; const t0 = performance.now(), say = (k) => { if (done) return; done = true; clearInterval(iv); risk += R[k] * (k === 'joke' && Math.random() < 0.4 ? -1 : 1); G.sound.play(k === 'calm' ? 'goal' : k === 'joke' ? 'ui' : 'no'); next(); };
        const iv = setInterval(() => { if (G.ui.panelOn !== 'border' || !bar.isConnected) { clearInterval(iv); return; } const k = 1 - (performance.now() - t0) / 1000 / R.wait; bar.style.width = Math.max(0, k * 100) + '%'; if (k <= 0) say('slow'); }, 60); p.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => say(b.dataset.a))); }; next();
    }

    // ---------------------------------------------------------------- lockers
    locker() {
      const G = this.G, L = this.R.locker, S = this.S, K = S.locker || [], n = this.guns.length, name = (id) => G.fight.items[id].name, p = G.ui.panel(L.title, `${this.line(L.say)}<div class="stack"><div class="item"><div><b>${esc(L.in)}</b><span>${esc(n ? this.guns.map(name).join(', ') + '. ' + L.inn : L.none)}</span></div><button class="small" data-k="in" ${n ? '' : 'disabled'}>Store</button></div>${K.length ? `<div class="item hot"><div><b>${esc(L.out)}</b><span>${esc(L.outn.replace('%s', K.map(name).join(', ')))}</span></div><button class="small" data-k="out">Take</button></div>` : ''}${!this.visa ? `<div class="item"><div><b>${esc(this.R.visa.name)}</b><span>${esc(this.R.visa.about)}</span></div><button class="small" data-k="visa" ${S.cash < this.R.visa.price.bridge ? 'disabled' : ''}>Buy<br>${money(this.R.visa.price.bridge)}</button></div>` : ''}<div class="item"><div><b>${esc(L.shop)}</b><span>${esc(L.shopn)}</span></div><button class="small" data-k="shop">Look</button></div></div>`, { thin: true, id: 'locker' });
      p.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const k = b.dataset.k; if (k === 'visa') { this.stamp(this.R.visa.price.bridge, () => this.locker(), this.R.visa.done); return; } if (k === 'shop') { G.stores.list(L.title, L.say, L.sells); return; } G.sound.play('grab'); if (k === 'in') { const g = this.guns; S.locker = [...K, ...g]; for (const id of g) { delete S.equipped[G.fight.items[id].slot]; if (G.fight.id === id) G.fight.equip('fists', true); } G.ui.toast(L.done, 4); } else { S.locker = []; for (const id of K) { const s = G.fight.items[id].slot; if (S.equipped[s]) S.armoury.push(id); else S.equipped[s] = id; } G.ui.toast(L.back, 4); } G.dirty(); this.locker(); }));
    }
    inside() { return null; }
    enter() {}
    leave() {}
    clear() { this.pending = null; this.ok = false; this.last = undefined; this.asked = false; }
  }
  ST.Border = Border; void PI; void G3;
})();

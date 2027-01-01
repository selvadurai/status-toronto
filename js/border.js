/* The border: two rows of booths on the Rainbow Bridge, two countries, one very tired officer in each. Show papers, talk your way in,
   pay, or go through the arm. What they say and how much it all costs is in data/border.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, pick, Kit, g: G3 } = ST, PI = Math.PI, HALF = PI / 2, esc = ST.esc, money = ST.money, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const shuffle = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  class Border {
    constructor(G) {
      this.G = G; this.R = G.data.border; const m = G.map, b = this.R.bridge; this.L = { z: m.Z(b.z), mid: m.X(b.mid), us: m.X(b.us), ca: m.X(b.ca), top: m.Z(b.top) }; this.gates = { us: m.places.borderUS, ca: m.places.borderCA }; this.arms = []; this.scan = 0;
      for (const id of ['us', 'ca']) { const g = this.gates[id].gate, s = g.dir; for (const z of [5.55, 11.4]) this.arms.push(this.arm(id, g.x, this.gates[id].z + s * z, s)); }
    }
    get S() { return this.G.save; }
    get papers() { return !!this.S.flags.pr; }
    /** a US visa: bought at the airport or at the bridge, good both ways, for good */
    get visa() { return !!this.S.flags.visa; }
    /** anything an officer has to respect */
    get legal() { return this.papers || this.visa; }
    /** which country the player last arrived in, as far as anybody official knows */
    get land() { return this.S.land || 'ca'; }
    set land(v) { this.S.land = v; }
    /** is this spot over there? */
    abroad(x, z) { return z > this.L.top && x > this.L.us; }
    arm(side, x, z, s) {
      const k = new Kit(), n = 7, W = 4.3; for (let i = 0; i < n; i++) k.box(0, -0.07, -s * (i + 0.5) * (W / n), 0.12, 0.14, W / n, i % 2 ? 0xf7f2e4 : 0xd0342c, { ol: 0.6, snow: 0 }); k.box(0, -0.2, 0.05 * s, 0.34, 0.4, 0.5, 0xf3b429); const g = k.build(), h = new T.Group(); g.position.set(0, 0, 0); h.add(g); h.position.set(x, 1.05, z); h.visible = false; this.G.scene.add(h);
      return { side, x, z, s, g: h, a: 0, up: 0, from: Math.min(z, z - s * W) - 0.6, to: Math.max(z, z - s * W) + 0.6 };
    }
    /** nobody checks anything while a mission says so */
    get off() { const m = this.G.missions.now; return !!(m && m.def.border === false); }

    // ---------------------------------------------------------------- every frame
    update(dt) {
      const G = this.G, P = G.player, p = P.pos, L = this.L, close = !G.indoors && Math.abs(p.z - L.z) < 330 && p.x > L.ca - 260 && p.x < L.us + 330; this.near = close; for (const a of this.arms) { if (a.g.visible !== close && !a.gone) a.g.visible = close; }
      const staff = close && !G.indoors && G.playing; if (staff !== !!this.staffed) { this.staffed = staff; for (const side of ['us', 'ca']) this.gates[side].booths.forEach((b, i) => { const id = 'booth_' + side + i; if (staff) G.people.actor(id, (side === 'us' ? ['duane', 'trooper'] : ['tremblay', 'cop1'])[i], b.x, b.z, b.yaw, { floor: 0.3 }); else G.people.dismiss(id); }); }
      if (G.indoors || G.busy) return; if (close) this.lift(dt);
      const bridge = Math.abs(p.z - L.z) < 16, was = this.last || p.x; this.last = p.x; if (Math.abs(was - p.x) > 30) { this.pending = null; }
      // halfway over the river the question changes
      const phys = bridge && p.x > L.ca && p.x < L.us ? (p.x > L.mid ? 'us' : 'ca') : this.abroad(p.x, p.z) ? 'us' : p.x < L.ca || p.z < L.top ? 'ca' : null; if (!phys) return;
      if (this.off) { this.pending = null; if (this.land !== phys && !this.missionStays) this.land = phys; return; }
      if (phys === this.land) { if (this.pending) { this.pending = null; this.ok = false; } return; }
      const D = this.gates[phys], g = D.gate, before = (g.x - p.x) * g.dir; if (!this.pending) {
        if (Math.abs(p.z - D.z) < 45 && before > -2 && before < 220) { this.pending = phys; this.ok = false; if (!this.S.flags.midway) { this.S.flags.midway = 1; G.ui.toast(this.R.mid, 5); } }
        else { this.land = phys; this.S.flags.sneaks = (this.S.flags.sneaks || 0) + 1; G.dirty(); if (!this.quiet) G.ui.toast(this.R.sneak[phys], 5); return; }
      }
      const v = P.car, nose = before - (v ? v.hl || 2 : 0.3); if (nose > 0.25) return; if (Math.abs(p.z - D.z) > 60 || before < -60) { this.arrive(phys, true); return; }
      if (this.ok) { if (before < -2.5) this.arrive(phys); return; }
      const lane = this.arms.find((a) => a.side === phys && p.z > a.from - 0.4 && p.z < a.to + 0.4);
      if (v && lane && lane.a < 0.5 && !lane.gone) { const f = v.speed * Math.cos(v.yaw - g.dir * HALF); if (Math.abs(f) < this.R.speed) { if (nose < 0.1) { v.pos.x = g.x - g.dir * ((v.hl || 2) + 0.12); if (f > 0) { if (f > 1.5) G.sound.play('thud', { v: 0.6 }); v.vel.multiplyScalar(-0.1); } } return; } this.smash(lane); this.run(phys, true); return; }
      if (!v && lane && lane.a < 0.5 && !lane.gone && nose < 0.05 && !this.slip) { p.x = g.x - g.dir * 0.36; return; }
      if (before < -1.2) this.run(phys, !!v && !!lane);
    }
    /** the arms go up for people the officers already like */
    lift(dt) {
      const G = this.G; this.scan -= dt; if (this.scan <= 0) { this.scan = 0.2; for (const a of this.arms) { a.want = 0; if (this.ok && this.pending === a.side) a.want = 1; } for (const v of G.fleet.list) { if (v === G.player.car || !(v.ai || v.driver) || Math.abs(v.pos.z - this.L.z) > 16) continue; for (const a of this.arms) { const d = (a.x - v.pos.x) * a.s; if (d < 17 && d > -5 && v.pos.z > a.from - 0.5 && v.pos.z < a.to + 0.5) a.want = 1; } } }
      for (const a of this.arms) { a.a = clamp(a.a + (a.want ? dt * 2.2 : -dt * 1.6), 0, 1); const k = ST.smooth(0, 1, a.a) * 1.45; a.g.rotation.x = a.s * k; if (a.gone && (a.gone -= dt) <= 0) { a.gone = 0; a.g.visible = this.near; } }
    }
    smash(a) { const G = this.G; a.gone = 60; a.g.visible = false; G.fx.burst(a.x, 1.1, (a.from + a.to) / 2, 0xd0342c, 16); G.sound.play('crash', { v: 0.8 }); G.shake = Math.max(G.shake || 0, 0.6); }
    /** in, one way or another */
    arrive(side, quiet) { const G = this.G, first = !this.S.flags['been_' + side]; this.land = side; this.pending = null; this.ok = false; this.S.flags['been_' + side] = 1; G.dirty(); if (quiet) return; const r = this.R[side].in; if (side === 'us' || first) G.ui.banner(first ? 'You made it' : 'Again', r[0], r[1], 'done', 4); G.sound.play('passed'); if (!G.missions.now) G.store(true); }
    /** through the arm, or round it */
    run(side, crashed) { const G = this.G, W = this.R[side]; this.land = side; this.pending = null; this.ok = false; G.dirty(); if (crashed) G.ui.banner('BORDER', W.crash, W.crashsub, '', 4.5); else G.ui.toast(W.walk, 5); G.sound.play('alarm'); this.call(crashed ? this.R.stars.crash : this.R.stars.walk); G.event('ranborder'); }

    // ---------------------------------------------------------------- the booth
    door(p) {
      const G = this.G, P = G.player; if (!this.near || G.indoors) return null; const d = G.map.places.dutyfree; if (!P.car && d && hop(d.door, p) < 2.6) return { label: this.R.locker.label, run: () => this.locker() };
      const side = this.pending; if (!side || this.ok || G.police.stars) return null; const g = this.gates[side], v = P.car, before = (g.gate.x - p.x) * g.gate.dir; if (v ? Math.abs(v.speed) > 1.6 : false) return null; if (before < -1 || before > (v ? 16 : 7) || Math.abs(p.z - (g.z + g.gate.dir * 6)) > (v ? 9 : 12)) return null; return { label: this.R[side].talk, run: () => this.booth(side) };
    }
    /** things an officer would raise an eyebrow at */
    get guns() { const I = this.G.fight.items; return Object.values(this.S.equipped).filter((id) => I[id] && I[id].slot !== 'melee' && I[id].slot !== 'gadget' && id !== 'chappal' && id !== 'snowball' && id !== 'rubber_chicken'); }
    get hot() { const v = this.G.player.car; return !!(v && !v.mine && !v.legal && !v.mission); }
    bribe() { const b = this.R.bribe; return b.price + b.more * (this.S.flags.bribes || 0); }
    line(t) { return `<p class="lead">${esc(t)}</p>`; }
    booth(side) {
      const G = this.G, W = this.R[side], N = this.R.ways, f = this.S.flags, cost = this.bribe(), L = []; const V = this.R.visa, fee = V.price.bridge, ok = this.legal; if (this.papers) L.push(['real', N.real, true]); else if (this.visa) L.push(['real', N.visa, true]); if (!ok && side === 'us') L.push(['visa', [V.buy[0], V.buy[1]], this.S.cash >= fee]); if (f.card && !ok) L.push(['fake', N.fake, true]); if (!ok) L.push(['bribe', [N.bribe[0], N.bribe[1].replace('%s', money(cost))], this.S.cash >= cost]); if (!ok && !f.card) L.push(['nope', N.nope, false]); L.push(['back', N.back, true]); G.sound.play('ui');
      const p = G.ui.panel(W.title, `<p><b>${esc(W.who)}</b></p>${this.line(pick(W.hello))}<div class="stack">${L.map(([k, [a, b], on]) => `<div class="item"><div><b>${esc(a)}</b><span>${esc(b)}</span></div>${k === 'nope' ? '' : `<button class="small" data-w="${k}" ${on ? '' : 'disabled'}>${k === 'back' ? 'Leave' : k === 'visa' ? `Buy<br>${money(fee)}` : 'Do it'}</button>`}</div>`).join('')}</div>${ok ? '' : `<p class="purse">You have ${money(this.S.cash)}</p>`}`, { thin: true, noClose: true, id: 'border' });
      p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); const k = b.dataset.w; if (k === 'visa') this.stamp(fee, () => this.show(side), V.hand); else if (k === 'back') { this.shut(); this.reverse(side); } else if (k === 'real') this.show(side); else if (k === 'fake') this.quiz(side); else this.envelope(side, cost); }));
    }
    shut() { this.G.ui.shut(); this.G.setPaused(false); }
    reverse(side) { const G = this.G, g = this.gates[side].gate, v = G.player.car; G.ui.toast(this.R[side].nothing.length > 60 ? 'You reverse. Nobody is fooled. Nobody minds.' : this.R[side].nothing, 4); if (v) { v.vel.set(-g.dir * 5, 0, 0); } }
    /** say a few things, one tap each, then go on */
    say(title, lines, next, label = 'Next') { const G = this.G; let i = 0; const step = () => { const last = i === lines.length - 1, p = G.ui.panel(title, `${this.line(lines[i])}<div class="acts"><button class="big" data-n>${last ? label : 'Next'}</button></div>`, { thin: true, noClose: true, id: 'border' }); p.querySelector('[data-n]').onclick = () => { G.sound.play('ui'); if (last) next(); else { i++; step(); } }; }; step(); }
    open(side, line) { const G = this.G; this.shut(); this.ok = true; for (const a of this.arms) if (a.side === side) a.want = 1; G.sound.play('goal'); if (line) G.ui.toast(line, 5); G.event('border'); }
    /** the real card. The best moment in the game, at a window. */
    show(side) {
      const G = this.G, f = this.S.flags, W = this.R[side], pr = this.papers, k = (pr ? 'pr_' : 'visa_') + side, first = !f[k], dirty = this.guns.length || this.hot, go = () => { if (dirty && Math.random() < 0.6) this.search(side); else this.open(side, first ? '' : ''); }; f[k] = 1; G.dirty(); this.say(W.title, first ? (pr ? W.real : W.visa) : [pick(pr ? W.again : W.visaagain)], go, G.player.car ? 'Drive on' : 'Walk on');
    }
    /** papers fine, trunk not */
    search(side) {
      const G = this.G, Q = this.R.search, fine = Math.min(this.S.cash, this.R.fine), why = this.guns.length ? Q.armed : Q.stolen, p = G.ui.panel(Q.title, `${this.line(Q.say)}<p>${esc(why)}</p><div class="stack">${[['pay', [Q.pay[0], Q.pay[1].replace('%s', money(fine))]], ['run', Q.run]].map(([k, [a, b]]) => `<div class="item"><div><b>${esc(a)}</b><span>${esc(b)}</span></div><button class="small" data-w="${k}">Do it</button></div>`).join('')}</div>`, { thin: true, noClose: true, id: 'border' });
      p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { if (b.dataset.w === 'pay') { G.pay(-fine); for (const id of this.guns) G.fight.drop(id); this.open(side, 'They kept the interesting parts. You may go.'); } else { this.shut(); this.land = side; this.pending = null; this.smash(this.arms.find((a) => a.side === side)); this.call(this.R.stars.real); } }));
    }
    /** the visa desk: at the airport, at every airline desk that crosses the river, and next to the perfume */
    sell(where, next) {
      const G = this.G, V = this.R.visa, fee = V.price[where], S = this.S, ok = this.legal, soon = S.mission < V.opens, done = () => (next ? next() : this.shut()); G.sound.play('ui');
      const p = G.ui.panel(V.title, `${this.line(pick(V.say))}${this.visa ? this.card() : ''}<div class="stack"><div class="item ${ok ? '' : 'hot'}"><div><b>${esc(V.name)}</b><span>${esc(this.papers ? V.nopr : this.visa ? V.have : V.about)}</span></div>${ok ? '' : `<button class="small" data-buy ${S.cash < fee ? 'disabled' : ''}>Buy<br>${money(fee)}</button>`}</div></div>${!ok && soon ? `<p>${esc(V.soon)}</p>` : ''}<p class="purse" style="margin-top:12px">You have ${money(S.cash)}</p>`, { thin: true, id: 'visa' });
      this.photo(p); const b = p.querySelector('[data-buy]'); if (b) b.onclick = () => this.stamp(fee, done, next ? V.next : V.done);
    }
    /** paid, stamped, and a photo you will never show anybody */
    stamp(fee, next, label) {
      const G = this.G, V = this.R.visa, S = this.S; if (S.cash < fee || this.legal) { G.sound.play('no'); return; } G.pay(-fee); S.flags.visa = 1; G.sound.play('till'); G.sound.play('passed'); G.dirty(); if (!G.missions.now) G.store(true); G.event('visa');
      const p = G.ui.panel(V.won, `${this.line(pick(V.yes))}${this.card()}<div class="acts"><button class="big" data-n>${esc(label)}</button></div>`, { thin: true, noClose: true, id: 'visa' }); this.photo(p); p.querySelector('[data-n]').onclick = () => { G.sound.play('ui'); next(); };
    }
    card() { const V = this.R.visa; return `<div class="visacard"><b>${esc(V.card.title)}</b><div><canvas width="192" height="192"></canvas><dl>${V.card.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div><em>${esc(V.card.stamp)}</em></div>`; }
    photo(p) { const c = p.querySelector('.visacard canvas'); if (c) c.getContext('2d').drawImage(this.G.ui.face('pankaj'), 0, 0, 192, 192); }
    /** the code: somebody at the consulate had a good lunch */
    gift() { const S = this.S; S.flags.visa = 1; S.usedCheats = true; this.G.sound.play('passed'); this.G.dirty(); this.G.store(true); }
    envelope(side, cost) { const G = this.G, W = this.R[side]; G.pay(-cost); this.S.flags.bribes = (this.S.flags.bribes || 0) + 1; G.dirty(); if (Math.random() < this.R.bribe.fail * this.fate) this.fail(side, W.unbribed); else this.say(W.title, [pick(W.bribed)], () => this.open(side), 'Drive on'); }
    get fate() { return this.S.difficulty === 'easy' ? 0.6 : this.S.difficulty === 'hard' ? 1.3 : 1; }
    /** the police come even in a mission that has none */
    call(n) { const G = this.G, m = G.missions.now; if (m) m.cops = true; G.police.atLeast(n); }
    fail(side, lines) { const G = this.G, W = this.R[side]; this.say(W.title, [pick(lines)], () => { this.shut(); G.ui.banner('BORDER', 'RUN', 'The arm is closed. The arm is also plastic.', '', 4); this.pending = side; this.call(this.R.stars.caught); G.sound.play('alarm'); G.event('borderfail'); }, 'Oh no'); }
    /** three quick questions. Short, boring answers win. */
    quiz(side) {
      const G = this.G, R = this.R, W = R[side], Q = shuffle(R.ask).slice(0, 3); let risk = R.fake + (this.hot ? R.stolen : 0) + (this.guns.length ? R.armed : 0), i = 0; const next = () => { if (i >= Q.length) { this.G.event('quizzed'); const caught = Math.random() < clamp(risk * this.fate, 0.03, 0.95); this.verdict = risk; if (caught) this.fail(side, W.caught); else this.say(W.title, [pick(W.pass)], () => this.open(side), 'Drive on'); return; }
        const q = Q[i++], A = shuffle([['calm', pick(q.calm)], ['joke', pick(q.joke)], ['bad', pick(q.bad)]]), p = G.ui.panel(W.title, `<p><b>${esc(W.who)}</b> · question ${i} of ${Q.length}</p>${this.line('“' + q.q + '”')}<div class="tick"><i></i></div><div class="acts tall">${A.map(([k, t]) => `<button class="big alt" data-a="${k}">${esc(t)}</button>`).join('')}</div>`, { thin: true, noClose: true, id: 'border' }), bar = p.querySelector('.tick i'); let done = false; const t0 = performance.now(), say = (k) => { if (done) return; done = true; clearInterval(iv); risk += R[k] * (k === 'joke' && Math.random() < 0.4 ? -1 : 1); G.sound.play(k === 'calm' ? 'goal' : k === 'joke' ? 'ui' : 'no'); next(); };
        const iv = setInterval(() => { if (G.ui.panelOn !== 'border' || !bar.isConnected) { clearInterval(iv); return; } const k = 1 - (performance.now() - t0) / 1000 / R.wait; bar.style.width = Math.max(0, k * 100) + '%'; if (k <= 0) say('slow'); }, 60); p.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => say(b.dataset.a))); }; next();
    }

    // ---------------------------------------------------------------- lockers
    locker() {
      const G = this.G, L = this.R.locker, S = this.S, K = S.locker || [], n = this.guns.length, name = (id) => G.fight.items[id].name, p = G.ui.panel(L.title, `${this.line(L.say)}<div class="stack"><div class="item"><div><b>${esc(L.in)}</b><span>${esc(n ? this.guns.map(name).join(', ') + '. ' + L.inn : L.none)}</span></div><button class="small" data-k="in" ${n ? '' : 'disabled'}>Store</button></div>${K.length ? `<div class="item hot"><div><b>${esc(L.out)}</b><span>${esc(L.outn.replace('%s', K.map(name).join(', ')))}</span></div><button class="small" data-k="out">Take</button></div>` : ''}${!this.legal ? `<div class="item"><div><b>${esc(this.R.visa.name)}</b><span>${esc(this.R.visa.about)}</span></div><button class="small" data-k="visa" ${S.cash < this.R.visa.price.bridge ? 'disabled' : ''}>Buy<br>${money(this.R.visa.price.bridge)}</button></div>` : ''}<div class="item"><div><b>${esc(L.shop)}</b><span>${esc(L.shopn)}</span></div><button class="small" data-k="shop">Look</button></div></div>`, { thin: true, id: 'locker' });
      p.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const k = b.dataset.k; if (k === 'visa') { this.stamp(this.R.visa.price.bridge, () => this.locker(), this.R.visa.done); return; } if (k === 'shop') { G.stores.list(L.title, L.say, L.sells); return; } G.sound.play('grab'); if (k === 'in') { const g = this.guns; S.locker = [...K, ...g]; for (const id of g) { delete S.equipped[G.fight.items[id].slot]; if (G.fight.id === id) G.fight.equip('fists', true); } G.ui.toast(L.done, 4); } else { S.locker = []; for (const id of K) { const s = G.fight.items[id].slot; if (S.equipped[s]) S.armoury.push(id); else S.equipped[s] = id; } G.ui.toast(L.back, 4); } G.dirty(); this.locker(); }));
    }
    inside() { return null; }
    enter() {}
    leave() {}
    clear() { this.pending = null; this.ok = false; this.last = undefined; }
  }
  ST.Border = Border; void PI; void G3;
})();

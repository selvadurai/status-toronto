/* What the streets are for: races with people who have no signal, corners you can take off a crew, and small bags sold to people who may be
   the police. Every road, price and joke is in data/streets.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, pick, wrap, Kit, money } = ST, PI = Math.PI, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), nth = (n) => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), say = (s, ...v) => v.reduce((t, x) => t.replace('%s', x), s), clock = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;

  class Streets {
    constructor(G) { this.G = G; this.R = G.data.streets; this.t = 0; this.fight = null; this.free = null; this.stall = null; this.quiet = 0; }
    get S() { return this.G.save; }
    did(m) { return this.S.missions.includes(m); }
    get day() { return this.G.homes.day; }
    clear() { this.endFight(); this.free = null; this.fold(); this.quiet = (this.S ? this.S.playTime : 0) + 25; }
    fold() { const s = this.stall; if (!s) return; this.stall = null; s.g.removeFromParent(); this.G.people.dismiss('starter'); }

    update(dt) {
      const G = this.G; if (!G.playing) return; if (this.fight) this.battle(dt); if (this.free && ((this.free.t -= dt) <= 0 || G.missions.now)) this.free = null; this.watch(dt); this.t -= dt; if (this.t > 0) return; this.t = 0.6;
      const P = G.player.pos, busy = !!G.missions.now || G.indoors; this.till(); if (!busy) this.news(); if (!busy) this.buyers(P);
      const r = !busy && this.races.find((q) => Math.hypot(q.at[0] - P.x, q.at[1] - P.z) < 90); if (this.stall && (!r || this.stall.id !== r.id)) this.fold(); if (r && !this.stall) this.set(r);
    }
    /** a text when something opens, one at a time */
    news() { const G = this.G, S = this.S; if (this.quiet > S.playTime) return; const n = this.R.news.find((q) => this.did(q.need) && !(S.news || {})[q.id] && (!q.season || S.season === q.season)); if (!n) return; (S.news = S.news || {})[n.id] = 1; this.quiet = S.playTime + 45; G.phone.text(n.from, n.text); G.dirty(); }
    goal() { const f = this.fight; if (!f) return null; const p = f.p; if (!f.on) return { x: p.x, z: p.z, y: 0, r: 6, title: 'Your corner', text: `${f.C.name} want it back. ${clock(f.t)}` }; const n = f.foes.filter((q) => !q.out && !q.ko && !q.gone).length; return { x: p.x, z: p.z, y: 0, r: 12, title: this.R.corners.hold_, text: n ? `Throw them out (${n} left)` : 'More of them are coming' }; }

    // ---------------------------------------------------------------- races
    /** the ones you may enter today */
    get races() { const G = this.G; return this.R.races.list.filter((r) => this.did(r.need) && !G.shut(r.at[0], r.at[1])); }
    marks() { return this.races.map((r) => ({ x: r.at[0], z: r.at[1], icon: 'race', name: `Race: ${r.title}`, about: `${r.sub} First place: ${money(r.prize)}${(this.S.races || {})[r.id] ? '. You have won this one' : ''}`, kind: 'fun' })); }
    /** two poles, a banner and somebody with a flag */
    set(r) {
      const G = this.G, [x, z, yaw] = r.at, n = G.map.nearest(x, z), out = (n ? n.e.half : 8) + 1.6, rx = -Math.cos(yaw), rz = Math.sin(yaw), k = new Kit(); for (const s of [-1, 1]) k.cyl(s * 2.4, 0, 0, 0.07, 0.09, 3.4, 0x26262b, { n: 8 }); k.sign(`${r.title.toUpperCase()}\nSTREET RACE`, 0, 2.7, 0.03, 4.8, 1.3, { bg: '#fbf1d8', fg: '#26262b' }); k.sign(`${r.title.toUpperCase()}\nSTREET RACE`, 0, 2.7, -0.03, 4.8, 1.3, { bg: '#fbf1d8', fg: '#26262b', ry: PI }); for (let i = 0; i < 12; i++) k.box(-2.2 + i * 0.4, 1.86 + (i % 2) * 0.13, 0, 0.4, 0.13, 0.05, i % 2 ? 0x26262b : 0xf7f2e4, { ol: 0 }); const g = k.build(); g.position.set(x + rx * out, 0, z + rz * out); g.rotation.y = yaw + PI; G.scene.add(g); const m = G.people.actor('starter', 'customer2', x + rx * (out - 0.6) + Math.sin(yaw) * 3.4, z + rz * (out - 0.6) + Math.cos(yaw) * 3.4, Math.atan2(-rx, -rz)); m.char.pose.arms = 'cheer'; this.stall = { id: r.id, g, m };
    }
    enter(r) {
      const G = this.G, R = this.R.races, v = G.player.car; if (!v) { G.ui.toast(R.bring, 4); return; } if (!v.spec.motor && v.bike) { G.ui.toast(R.slow, 4); return; } if (G.police.stars) { G.ui.toast(R.stars, 4); return; } if (this.S.cash < r.entry) { G.sound.play('no'); G.ui.toast(`${money(r.entry)} to enter. They do not do payment plans.`, 4); return; } G.pay(-r.entry); G.sound.play('till'); this.fold(); G.missions.start(r.id);
    }

    // ---------------------------------------------------------------- things to do where you stand
    door(p) {
      const G = this.G, P = G.player; if (G.missions.now || G.indoors) return null; const r = this.races.find((q) => Math.hypot(q.at[0] - p.x, q.at[1] - p.z) < 12); if (r && (!P.car || Math.abs(P.car.speed) < 2.5)) return { label: P.car ? `Race: ${money(r.entry)} to enter` : 'Ask about the race', title: r.title, buy: P.car && (P.car.spec.motor || !P.car.bike) ? r.entry : 0, word: 'Enter', run: () => (P.car ? this.enter(r) : (G.ui.toast(`“${pick(this.R.races.says)}”`, 4), G.ui.toast(say(this.R.races.entryNote, money(r.entry), money(r.prize)) + ' ' + this.R.races.bring + '.', 6))) }; if (P.car) return null;
      const f = this.free, C = this.R.corners; if (f && !this.fight && hop(f.p, p) < C.reach) return { label: C.take, run: () => this.take(f) };
      for (const k in this.S.turf || {}) { const q = this.corner(k), t = this.S.turf[k]; if (q && t.box > 0 && hop(q.p, p) < 5) return { label: say(C.collect, money(t.box)), run: () => { G.pay(t.box); G.stats.corners = (G.stats.corners || 0) + t.box; t.box = 0; G.sound.play('till'); G.dirty(); } }; }
      const B = this.R.income.barns, b = this.S.barns; if (this.S.flags[B.flag] && b && b.box > 0 && hop(G.map.places[B.place].door, p) < 5) return { label: say(B.label, money(b.box)), run: () => { G.pay(b.box); b.box = 0; G.sound.play('till'); G.dirty(); } }; return null;
    }

    // ---------------------------------------------------------------- corners
    /** 'northside0' is the first corner of that crew */
    corner(key) { const L = this.G.data.crews.crews; for (const id in L) if (key.startsWith(id)) { const n = +key.slice(id.length), t = L[id].turf[n]; if (t) return { key, id, n, C: L[id], T: t, p: this.G.crews.at(t.place, t.spots[0]) }; } return null; }
    mine(key) { return !!(this.S.turf && this.S.turf[key]); }
    /** everybody on this corner is lying down */
    emptied(id, n) { const G = this.G, key = id + n; if (!this.did(this.R.corners.need) || this.mine(key) || this.fight || G.missions.now) return; const q = this.corner(key); if (!q) return; this.free = { ...q, t: this.R.corners.open }; G.ui.toast(this.R.corners.empty, 6); }
    take(q) { const R = this.R.corners; this.free = null; this.G.sound.play('goal'); this.fight = { ...q, wave: 0, foes: [], gap: 3, on: true, far: 0 }; this.G.ui.banner(q.C.name, R.hold_, 'They made some calls.', '', 2.6); }
    /** the next few people with something to say about it */
    wave(f) {
      const G = this.G, R = this.R.corners, n = f.back ? 3 : R.waves[f.wave]; f.wave++; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + f.wave, d = 17 + Math.random() * 5; let x = f.p.x + Math.sin(a) * d, z = f.p.z + Math.cos(a) * d; const s = G.world.free ? G.world.free(x, z) : null; if (s) { x = s.x; z = s.z; } const look = f.C.members[i % f.C.members.length], m = new ST.Person(G, look, x, z, Math.atan2(f.p.x - x, f.p.z - z), { voice: ST.voices[look] ? look : f.C.voice || f.C.members[0] }); m.crew = true; m.keepUp = false; m.arm(f.wave > 1 && !i ? R.late : R.clubs[(i + f.wave) % R.clubs.length]); m.rage({ hp: R.hp, power: R.power, quit: 90 }); m.onOut = () => (m.out = true); G.people.list.push(m); f.foes.push(m); if (!i) G.people.bark(m, f.C.say.mad, true); }
    }
    battle(dt) {
      const G = this.G, f = this.fight, R = this.R.corners, P = G.player.pos; if (G.missions.now) { this.endFight(); return; } if (!f.on) { f.t -= dt; if (f.t <= 0) { this.lose(f); return; } if (!G.indoors && hop(f.p, P) < 40) { f.on = true; f.gap = 0.2; f.wave = 0; } return; }
      const left = f.foes.filter((q) => !q.out && !q.ko && !q.gone); f.far = hop(f.p, P) > R.hold || G.indoors ? f.far + dt : 0; if (f.far > 7) { this.lose(f); return; } for (const q of left) if (q.state === 'idle' || q.state === 'walk') q.rage({ hp: q.hp, power: R.power, quit: 90 }); if (left.length) return; if ((f.gap -= dt) > 0) return; if (f.wave < (f.back ? 1 : R.waves.length)) { f.gap = R.gap; this.wave(f); } else this.win(f);
    }
    endFight() { const f = this.fight; if (!f) return; this.fight = null; for (const m of f.foes) if (!m.ko && !m.gone) { m.foe = false; m.state = 'walk'; } this.G.setGoal(null); }
    win(f) {
      const G = this.G, R = this.R.corners, S = this.S; this.fight = null; G.setGoal(null); (S.turf = S.turf || {})[f.key] = S.turf[f.key] || { paid: S.playTime + this.day, box: 0 }; S.respect += R.respect; G.sound.play('passed'); if (f.back) G.ui.banner('', ...R.kept, 'done', 3.4); else { G.crews.rep(f.id, R.rep); G.ui.banner('', R.won[0], say(R.won[1], money(R.pay)), 'done', 4); } for (const m of G.crews.out.slice()) if (m.turf === f.key && !m.ko) { m.gone || G.people.remove(m); G.crews.out.splice(G.crews.out.indexOf(m), 1); } if (G.crews.rest) delete G.crews.rest[f.key]; G.maps.tv = null;
      const all = Object.entries(G.data.crews.crews).flatMap(([id, C]) => C.turf.flatMap((t, n) => (t.unless && S.flags[t.unless[0]] === t.unless[1] ? [] : [id + n]))); if (!f.back && all.every((k) => S.turf[k]) && !S.flags.corners) { S.flags.corners = 1; G.pay(R.allcash); setTimeout(() => G.ui.banner(...R.all, 'done', 5), 4200); } G.dirty(); G.store(true);
    }
    lose(f) { const G = this.G, R = this.R.corners; this.endFight(); if (f.back) { delete this.S.turf[f.key]; G.ui.toast(R.gone.replace('%p', G.map.places[f.T.place].name), 6); G.maps.tv = null; } else G.ui.toast(R.lost, 5); G.sound.play('failed'); G.dirty(); }
    /** money that arrives while you are doing something else */
    till() {
      const G = this.G, S = this.S, R = this.R.corners, now = S.playTime; for (const k in S.turf || {}) { const t = S.turf[k]; if (now < t.paid) continue; t.paid = now + this.day; const full = R.pay * R.days; if (t.box >= full) { if (!t.told) { t.told = 1; G.phone.text(R.from, R.full); } } else { t.box = Math.min(full, t.box + R.pay); t.told = 0; } G.dirty(); if (!this.fight && !G.missions.now && Math.random() < R.odds) { const q = this.corner(k); if (q) { this.fight = { ...q, wave: 0, foes: [], gap: 0, on: false, back: true, t: R.time, far: 0 }; const s = R.again.replace('%s', q.C.name).replace('%p', G.map.places[q.T.place].name); G.phone.text(R.from, 'boss. ' + s); G.ui.toast(s, 7); G.sound.play('buzz'); } } }
      const B = this.R.income.barns; if (S.flags[B.flag]) { const b = (S.barns = S.barns || { paid: now + this.day, box: B.day }); if (now >= b.paid) { b.paid = now + this.day; if (b.box < B.day * B.days) { b.box += B.day; G.phone.text(B.from, pick(B.texts)); } G.dirty(); } }
      const J = this.R.income.raja; if (S.flags[J.flag]) { if (!S.cheque) S.cheque = now + this.day * J.every; else if (now >= S.cheque) { S.cheque = now + this.day * J.every; G.pay(J.pay); G.phone.text(J.from, pick(J.texts)); G.dirty(); } }
    }

    // ---------------------------------------------------------------- bags
    get stash() { const s = this.S.stash || {}; return Object.values(s).reduce((a, b) => a + b, 0); }
    /** what a seller has under the socks */
    bag(id) { const K = this.R.sales, k = K.kinds[id], full = this.stash + K.pack > K.room; return { name: `${k.name}, ${K.pack} bags`, about: k.about, price: k.cost * K.pack, why: !this.did(K.need) ? 'He does not know you like that yet.' : full ? K.full : '', run: () => { const s = (this.S.stash = this.S.stash || {}); s[id] = (s[id] || 0) + K.pack; this.G.ui.toast(K.bought.replace('%n', k.name.toLowerCase()), 5); if (!this.S.flags.sales) { this.S.flags.sales = 1; setTimeout(() => this.G.playing && this.G.ui.toast(K.first, 9), 2600); } this.G.dirty(); } }; }
    area(x, z) { const d = this.G.map.districtAt(x, z), L = this.R.sales.areas; return d && L[d.id] ? d.id : ''; }
    hot(id) { const h = (this.S.heat || {})[id]; return h ? Math.max(0, h[0] - ((this.S.playTime - h[1]) / this.day) * this.R.sales.heat.fade) : 0; }
    /** decide, once, who this person is */
    kind(p) {
      if (p.trade) return p.trade; const K = this.R.sales, id = this.area(p.pos.x, p.pos.z), A = K.areas[id], h = this.G.world.hour, o = (h > 19 || h < 6 ? A.night : A.day).slice(), t = this.hot(id); o[2] += t * K.heat.law; o[3] += t * K.heat.cop; let r = Math.random() * (o[0] + o[1] + o[2] + o[3]); for (let i = 0; i < 4; i++) if ((r -= o[i]) <= 0) return (p.trade = ['buyer', 'no', 'law', 'cop'][i]); return (p.trade = 'no');
    }
    /** ordinary people with nothing better to do */
    folk(P, R) { return this.G.people.list.filter((p) => !p.cop && !p.foe && !p.crew && !p.solidGuy && !p.ko && !p.gone && !p.calling && !p.asked2 && ['walk', 'idle', 'go'].includes(p.state) && hop(p.pos, P) < R); }
    /** buyers walk up */
    buyers(P) {
      const G = this.G, K = this.R.sales; if (!this.stash || G.player.car || G.police.stars || G.busy || G.player.vel.length() > 1.5) { this.still = 0; return; } this.still = (this.still || 0) + 0.6; if (this.still < 2.4 || this.coming > G.time) return; const p = this.folk(P, K.come * 1.8).find((q) => this.kind(q) === 'buyer' && q.state !== 'go'); if (!p) return; this.coming = G.time + 9; p.go(P.x + (p.pos.x - P.x) * 0.15, P.z + (p.pos.z - P.z) * 0.15, { speed: 1.7, near: 1.6, then: (q) => { q.state = 'idle'; q.t = 7; q.face && q.face(G.player.pos.x, G.player.pos.z); } }); G.people.bark(p, 'dealpsst', true);
    }
    /** the last thing on the list of things you could do here */
    offer(p) {
      const G = this.G, K = this.R.sales, w = this.snitch; if (w && !w.p.gone && hop(w.p.pos, p) < 3) return { label: say(K.pay, money(K.bribe)), buy: K.bribe, word: 'Pay', run: () => { if (this.S.cash < K.bribe) { G.sound.play('no'); return; } G.pay(-K.bribe); this.snitch = null; w.p.char.setFace('happy'); G.people.bark(w.p, 'dealbribe', true); G.sound.play('coin'); } };
      if (!this.stash || G.police.stars || G.missions.now || G.indoors) return null; const q = this.folk(p, 2.6).sort((a, b) => hop(a.pos, p) - hop(b.pos, p))[0]; return q ? { label: K.offer, run: () => this.sell(q) } : null;
    }
    sell(p) {
      const G = this.G, K = this.R.sales, S = this.S, P = G.player.pos, kind = this.kind(p), id = this.area(P.x, P.z), A = K.areas[id], night = G.world.hour > 19 || G.world.hour < 6; p.asked2 = true; p.state = 'idle'; p.t = 4; p.face && p.face(P.x, P.z); if (Math.random() < 0.05) { G.ui.toast(K.never, 6); return; } if (kind === 'no') { G.people.bark(p, 'dealno', true); return; } if (kind === 'law') { p.char.setFace('shock'); G.people.bark(p, 'dealwitness', true); this.snitch = { p, t: K.call }; return; }
      if (kind === 'cop') { G.people.bark(p, 'copfun', true); G.ui.toast(pick(K.cop), 6); for (const k in S.stash) S.stash[k] = 0; G.police.last = { x: P.x, z: P.z }; G.police.atLeast(2); G.dirty(); return; }
      const have = Object.keys(S.stash).filter((k) => S.stash[k] > 0), k = pick(have), n = Math.round((K.kinds[k].sell * A.mul[night ? 1 : 0] * (0.85 + Math.random() * 0.4)) / 5) * 5; S.stash[k]--; G.pay(n); G.stats.bags = (G.stats.bags || 0) + 1; G.sound.play('coin'); p.char.setFace('happy'); G.ui.toast(say(pick(K.sold), money(n)), 4); const h = (S.heat = S.heat || {}); h[id] = [Math.min(1, this.hot(id) + K.heat.each), S.playTime, Math.round(P.x), Math.round(P.z)]; G.maps.tv = null; G.dirty();
    }
    /** the law-abiding need five seconds and a clear view */
    watch(dt) {
      const w = this.snitch; if (!w) return; const G = this.G, K = this.R.sales, p = w.p, P = G.player.pos; if (p.gone || p.ko || p.state === 'flee' || p.state === 'down') { this.snitch = null; return; } if (G.missions.now || G.indoors) { this.snitch = null; return; } const d = hop(p.pos, P), a = (this.eyeA = this.eyeA || new T.Vector3()).set(p.pos.x, p.pos.y + 1.5, p.pos.z), b = (this.eyeB = this.eyeB || new T.Vector3()).set(P.x, P.y + 1.3, P.z); if (d > K.see) { this.snitch = null; G.ui.toast('They lost sight of you. They told their dog instead.', 4); return; } if (!G.fight.open(a, b)) return; w.t -= dt; p.t = 2; if (w.t <= 0) { this.snitch = null; G.police.phone(p, { heat: 0.8, least: 1 }, P.x, P.z); }
    }

    // ---------------------------------------------------------------- on the map
    /** red where people have been talking about you */
    tint(c, X, Z, k) { if (!this.G.playing) return; for (const id in this.S.heat || {}) { const t = this.hot(id), h = this.S.heat[id]; if (t < 0.05) continue; c.save(); c.globalAlpha = 0.12 + t * 0.35; c.fillStyle = '#d3302a'; c.beginPath(); c.arc(X(h[2]), Z(h[3]), 70 * k, 0, 7); c.fill(); c.restore(); } }
  }

  // ---------------------------------------------------------------- the race itself, played like a small mission
  const M = ST.Missions.prototype, over = (k, f) => { const o = M[k]; M[k] = function (...a) { return f.call(this, (...b) => o.apply(this, b), ...a); }; };
  /** your own car is not the mission's to tow away */
  over('clean', function (old) { const v = this.cars.racer; delete this.cars.racer; old(); if (v && !v.gone) { this.racer = v; v.keep = true; v.mission = null; } });
  /** if you walk out of the race, the car is just a car again */
  over('stop', function (old, keep) { old(keep); const v = this.racer; this.racer = null; if (v && !v.gone && !v.mine) { v.keep = false; this.G.strays.add(v); } });
  ST.raceDefs = (R) => R.races.list.map((r) => ({ id: r.id, odd: true, race: r, tag: 'Street race', title: r.title, sub: r.sub, reward: r.prize, tough: 0.45, steps: [{ do: 'grid' }, { do: 'race' }] }));
  /** the way round, as a line of points in the right-hand lane every six metres */
  ST.raceLine = (map, r) => {
    const raw = [], P = [[r.at[0], r.at[1]], ...r.path]; for (let i = 1; i < P.length; i++) { const q = map.route(...P[i - 1], ...P[i]); for (const a of q) { const b = raw[raw.length - 1]; if (!b || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) raw.push([a[0], a[1], a[2] || 0]); } }
    const mid = []; let left = 0; for (let i = 1; i < raw.length; i++) { const a = raw[i - 1], b = raw[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = left; while (s < L) { const t = s / L; mid.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]); s += 6; } left = s - L; }
    const off = mid.map((p) => { const n = map.nearest(p[0], p[1], (e) => (p[2] > 2.5 ? e.high : !e.high) && !e.shut), e = n && n.e; return e ? [e.median / 2 + e.lane * (e.lanes - 0.5), e.lane * (e.lanes - 1) || (e.barrier ? 0 : e.lane), e.half] : [2, 0, 6]; }), L = []; let s = 0;
    mid.forEach((p, i) => { let o = 0, dx = 0, dz = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(mid.length - 1, i + 2); j++) { o += off[j][0]; dx += mid[j][3]; dz += mid[j][4]; n++; } o /= n; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const q = { x: p[0] - dz * o, z: p[1] + dx * o, y: p[2], dx, dz, room: off[i][1], half: off[i][2], s: 0 }; if (i) s += Math.hypot(q.x - L[i - 1].x, q.z - L[i - 1].z); q.s = s; L.push(q); }); return L;
  };
  Object.assign(M, {
    async do_grid() {
      const G = this.G, P = G.player, r = this.now.def.race, L = (this.now.line = ST.raceLine(G.map, r)); this.cp = { i: -1, step: { do: 'check' } }; let v = P.car || this.racer; this.racer = null; if (!v || v.gone || v.dead || v.sunk || v.hp <= 5 || !G.fleet.list.includes(v)) v = null;
      const s = Math.sin(r.at[2]), c = Math.cos(r.at[2]), o = L[0], slot = (k) => { const b = Math.floor(k / 2) * 8.5, w = k % 2 ? (o.room ? -3.4 : 2.4) : 0; return [o.x - s * b + (-c) * w, o.z - c * b + s * w, r.at[2]]; };
      G.busy = true; await this.wipe('', '', () => { if (P.car) P.leave(true); r.rivals.forEach(([n, type], i) => { const q = this.putCar(['rv' + i, type, ...slot(i)], true); q.hold = q.driver = q.on = true; q.roads = G.roads; }); const m = slot(3); G.clearSpot(m[0], m[1], 6); if (v) { v.place(...m); v.hp = Math.max(v.hp, 75); this.cars.racer = v; v.keep = true; v.mission = 'racer'; } else v = this.putCar(['racer', 'compact', ...m], true); P.warp(m[0], m[1]); P.enter(v, true); G.rig.behind(true); G.settle(); G.traffic.rush = 0.5; }, 300); G.busy = false; if (this.now.dead) return;
      G.locked = true; try { for (const w of G.data.streets.races.go) { G.ui.banner('', w, '', '', 0.85); G.sound.play(w === 'GO' ? 'goal' : 'beep'); if (w === 'GO') break; await this.sleep(0.85); } } finally { G.locked = false; }
    },
    async do_race() {
      const G = this.G, P = G.player, run = this.now, r = run.def.race, R = G.data.streets.races, L = run.line, end = L[L.length - 1].s, me = { i: 0, s: 0 }, v = this.cars.racer, V = r.rivals.map(([name], i) => ({ name, v: this.cars['rv' + i], i: 0, s: 0, k: i, lat: 0, pace: r.pace * (1 + i * 0.09) * (0.92 + 0.08 * this.level) })), marks = []; for (let s = 220; s < end - 130; s += 220) marks.push(s); marks.push(end - 5); let next = 0, t = 0, out = 0, late = 0, done = 0, why = '', told = 0, heat = r.stars;
      const track = (q, p, W) => { let b = 1e9, j = q.i; for (let i = Math.max(0, q.i - 6); i < Math.min(L.length, q.i + W); i++) { const d = Math.hypot(L[i].x - p.x, L[i].z - p.z); if (d < b) { b = d; j = i; } } q.i = j; q.s = L[j].s; return b; };
      await this.until((dt) => {
        t += dt; const near = track(me, P.pos, 20), on = P.car === v && !v.gone; for (const q of V) { track(q, q.v.pos, 14); if (!q.done && q.s >= end - 8) { q.done = ++done; if (done === 1 && !told) { told = 1; G.ui.toast(`${q.name} has finished. ${q.name} is already telling people.`, 4); } } this.rival(q, dt, L, me.s, V); }
        if (heat && me.s > end * 0.4) { heat = 0; G.police.atLeast(r.stars); } out = !on || near > 75 ? out + dt : 0; if (out > (on ? 7 : 14)) { why = R.lost; return true; } if (done === V.length) late += dt; if (late > 40) { why = R.lost; return true; }
        while (next < marks.length && me.s >= marks[next] - 9 && near < L[me.i].half * 1.7 + 6) { next++; if (next < marks.length) G.sound.play('beep'); } if (next >= marks.length) return true; const at = 1 + V.filter((q) => q.done || q.s > me.s).length; this.meter(`${nth(at)} of ${V.length + 1}`, `${Math.max(0, Math.round((end - me.s) / 10) * 10)} m`, me.s / end); const g = L[Math.min(L.length - 1, Math.round(marks[next] / 6))]; if (on) G.setGoal({ x: g.x, z: g.z, y: g.y, r: 7, text: next === marks.length - 1 ? 'The finish line' : 'Through the marker', flat: true }); else G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: 'Get back in', car: v }); return false;
      });
      this.meter(); G.setGoal(null); if (why) { this.podium(0, t, why); return; } const place = 1 + done; for (const q of V) { q.v.driver = q.v.on = q.v.hold = false; q.v.keep = false; } this.podium(place, t);
    },
    /** drives the line, slows for corners, goes round people who do not */
    rival(q, dt, L, mine, all) {
      const G = this.G, v = q.v; if (v.gone) return; const sp = v.speed, H = L[q.i]; if (q.done) { v.drive(dt, sp > 2 ? -0.6 : 0, 0, false); return; } if (q.back > 0) { q.back -= dt; v.drive(dt, -0.9, q.turn, false); return; }
      const gap = q.s - mine, rub = gap > 110 ? 0.74 : gap > 50 ? 0.87 : gap < -160 ? 1.24 : gap < -60 ? 1.11 : 1, far = 11 + sp * 2; let bend = 0, j = q.i; for (let i = q.i + 1; i < L.length && L[i].s < H.s + far; i++) bend = Math.max(bend, Math.abs(wrap(Math.atan2(L[i].dx, L[i].dz) - Math.atan2(H.dx, H.dz)))); while (j < L.length - 1 && L[j].s < H.s + 8 + sp * 0.55) j++;
      const lim = bend > 1.1 ? 8.5 : bend > 0.6 ? 12 : bend > 0.3 ? 19 : 60; let want = Math.min(q.pace * rub, lim); const free = [0, H.room ? -H.room : 0, H.room > 5 ? -H.room / 2 : 0], base = H.room > 3 && q.k % 2 ? 1 : 0; let best = null;
      for (let n = 0; n < 3; n++) { const lat = free[(n + base) % 3]; let ok = 99; for (const o of G.fleet.list) { if (o === v || Math.abs(o.pos.y - v.pos.y) > 3) continue; const a = o.pos.x - v.pos.x, b = o.pos.z - v.pos.z, f = a * H.dx + b * H.dz, side = (o.pos.x - H.x) * -H.dz + (o.pos.z - H.z) * H.dx; if (f > 1 && f < 9 + sp * 1.5 && Math.abs(side - lat) < 2.3) ok = Math.min(ok, f - v.hl - o.hl); } if (!best || ok > best[1] + 4) best = [lat, ok]; if (ok > 90) break; } if (best[1] < 5 + sp * 0.4) want = Math.min(want, Math.max(3, best[1] * 0.9)); q.lat += clamp(best[0] - q.lat, -dt * 5.5, dt * 5.5);
      const X = L[j], a = wrap(Math.atan2(X.x - X.dz * q.lat - v.pos.x, X.z + X.dx * q.lat - v.pos.z) - v.yaw), w = want * (Math.abs(a) > 0.9 ? 0.4 : Math.abs(a) > 0.45 ? 0.7 : 1); if (Math.abs(sp) < 0.9) { q.still = (q.still || 0) + dt; if (q.still > 1.3) { q.still = 0; q.back = 1.2; q.turn = clamp(a, -1, 1); q.jam = (q.jam || 0) + 1; if (q.jam > 2 && !G.sees(v.pos.x, 1, v.pos.z)) { q.jam = 0; const p = L[Math.min(L.length - 1, q.i + 1)]; v.place(p.x, p.z, Math.atan2(p.dx, p.dz), p.y > 1 ? p.y : undefined); } } } else { q.still = 0; if (sp > 8) q.jam = 0; } v.drive(dt, sp < w ? 1 : sp > w + 2.5 ? -0.9 : 0, clamp(-a * 2.1, -1, 1), Math.abs(a) > 1.1 && sp > 9); v.hurt = 0; v.hp = 100;
    },
    podium(place, t, why) {
      const G = this.G, S = G.save, R = G.data.streets.races, def = this.now.def, r = def.race, had = (S.races || {})[r.id], v = this.cars.racer; delete this.cars.racer; this.halt(); this.now = null; if (v && !v.gone) { v.mission = null; if (!v.mine) { v.keep = false; G.strays.add(v); } } for (const k in this.cars) { const q = this.cars[k]; q.keep = q.driver = q.on = q.hold = false; } this.cars = {}; const time = clock(t); let pay = 0; if (place === 1) { pay = Math.round(r.prize * (had ? R.again : 1)); (S.races = S.races || {})[r.id] = had ? Math.min(had, t) : t; G.stats.races = (G.stats.races || 0) + 1; S.respect += had ? 1 : 3; } else if (place === 2) pay = r.entry;
      if (pay) G.pay(pay); G.sound.play(place === 1 ? 'passed' : place === 2 ? 'goal' : 'failed'); G.ui.banner(`${def.title}, ${time}`, place ? `${nth(place)} PLACE` : 'DID NOT FINISH', why ? why : place === 1 ? `+${money(pay)}` : place === 2 ? R.refund : R.nothing, place === 1 ? 'done' : '', 4.6); if (place === 1 && !S.flags.races && R.list.every((q) => S.races[q.id])) { S.flags.races = 1; G.pay(R.all.cash); setTimeout(() => G.ui.banner(...R.all.banner, 'done', 6), 5000); } G.season(S.season); G.dress(); G.dirty(); G.store(true);
    },
  });
  ST.Streets = Streets;
})();

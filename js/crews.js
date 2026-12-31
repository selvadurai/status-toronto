/* Crews on their corners, what they think of you, and the people who sell things out of trunks and mop closets. Also Dolly, who buys cars
   and forgets faces. Everything they say, sell and pay is in data/crews.json. */
(function () {
  'use strict';
  const ST = window.ST, { clamp, pick, Kit } = ST, PI = Math.PI, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hex = (s) => parseInt(s.slice(1), 16);

  class Crews {
    constructor(G) { this.G = G; this.R = G.data.crews; this.out = []; this.t = 0; this.imports = {}; this.stall = null; }
    get S() { return this.G.save; }
    did(m) { return this.S.missions.includes(m); }
    /** a point in front of a place: across, out, turn */
    at(id, [u, v, r]) { const p = this.G.map.places[id], s = Math.sin(p.yaw || 0), c = Math.cos(p.yaw || 0), D = p.door || p; return { x: D.x + u * c + v * s, z: D.z - u * s + v * c, yaw: (p.yaw || 0) + (r || 0) }; }

    // ---------------------------------------------------------------- what they think of you
    rep(crew, n) {
      const S = this.S, C = this.R.crews[crew], was = S.gangs[crew] || 0, now = (S.gangs[crew] = clamp(was + n, n < 0 ? Math.min(was, this.R.rep.least) : -100, Math.max(was, this.most(crew)))); if (!C) return; if (was > C.mad && now <= C.mad) this.G.ui.toast(this.R.tells.mad.replace('%s', C.name), 5); else if (was < C.warm && now >= C.warm) this.G.ui.toast(this.R.tells.warm.replace('%s', C.name), 5); this.G.dirty();
    }
    /** some things are not forgiven */
    most(crew) { const s = (this.R.crews[crew] || {}).sour; return s && this.did(s.since) ? s.most : 100; }
    mood(crew) { const C = this.R.crews[crew], n = Math.min(this.most(crew), this.S.gangs[crew] || 0); return n <= C.mad ? 'mad' : n >= C.warm ? 'warm' : 'calm'; }
    /** the whole corner takes it personally */
    anger(crew) { for (const m of this.out) if (m.crew_ === crew && !m.foe && !m.ko && !m.gone && m.state !== 'down') { m.solidGuy = false; m.rage({ hp: 46, power: 7, quit: 30 }); m.arm(m.club0); } }

    // ---------------------------------------------------------------- standing about
    clear() { for (const m of this.out.splice(0)) if (!m.gone) this.G.people.remove(m); this.fold(); for (const k in this.imports) { const v = this.imports[k]; if (v && !v.gone && v !== this.G.player.car) this.G.fleet.remove(v); } this.imports = {}; }
    update(dt) {
      this.t -= dt; if (this.t > 0) return; this.t = 0.7; const G = this.G, P = G.player.pos, busy = !!G.missions.now || G.indoors || !G.playing || G.scene_;
      for (const m of this.out.slice()) if (m.gone || (!m.foe && !m.ko && (busy || (hop(m.pos, P) > 120 && !G.sees(m.pos.x, 1, m.pos.z))))) { this.out.splice(this.out.indexOf(m), 1); if (!m.gone) G.people.remove(m); } if (busy) { this.fold(); return; }
      for (const id in this.R.crews) { const C = this.R.crews[id]; if (!this.did(C.since)) continue; C.turf.forEach((T, n) => { if (T.since && !this.did(T.since) || T.unless && this.S.flags[T.unless[0]] === T.unless[1]) return; const p = G.map.places[T.place], d = hop(p, P); if (d < 95 && !G.shut(p.x, p.z) && !this.out.some((m) => m.turf === id + n) && !(this.rest && this.rest[id + n] > G.time)) this.gather(id, n, C, T); }); }
      for (const m of this.out) { if (m.mine) { if (!m.ko && m.state === 'idle' && hop(m.pos, P) < 7) { m.face(P.x, P.z); if (Math.random() < 0.2) G.people.bark(m, 'cornermine'); } continue; } if (m.foe || m.ko || m.state !== 'idle') continue; const d = hop(m.pos, P), k = this.mood(m.crew_), C = this.R.crews[m.crew_]; if (d < 13 && k === 'mad' && !G.player.car && !G.busy) { G.people.bark(m, C.say.mad, true); this.anger(m.crew_); break; } if (d < 7) { m.face(P.x, P.z); if (Math.random() < 0.3) G.people.bark(m, C.say[k]); } }
      this.trunk(P); this.standing(P); this.park(P); this.news();
    }
    gather(id, n, C, T) {
      const G = this.G; if (G.streets.fight && G.streets.fight.key === id + n) return; if (G.streets.mine(id + n)) { const L = G.data.streets.corners.guards; T.spots.slice(0, 2).forEach((s, i) => { const q = this.at(T.place, s), m = new ST.Person(G, L[(n + i) % L.length], q.x, q.z, q.yaw, { voice: L[(n + i) % L.length] }); m.crew = m.mine = true; m.turf = id + n; m.after = 'idle'; m.leash = [q.x, q.z, 40]; m.char.pose.arms = ['phone', 'cross'][i % 2]; G.people.list.push(m); this.out.push(m); }); return; } T.spots.forEach((s, i) => { const q = this.at(T.place, s), k = (n * 2 + i) % C.members.length, m = new ST.Person(G, C.members[k], q.x, q.z, q.yaw, { voice: C.voice || C.members[0] }); m.crew = true; m.crew_ = id; m.turf = id + n; m.club0 = C.clubs[k % C.clubs.length]; m.after = 'idle'; m.leash = [q.x, q.z, 40]; m.char.pose.arms = ['cross', 'phone', 'talk'][i % 3]; m.onHit = () => { if (!m.told) { m.told = 1; this.rep(id, this.R.rep.hit); } this.anger(id); }; m.onOut = () => { this.rep(id, this.R.rep.ko); (this.rest = this.rest || {})[id + n] = G.time + 240; if (!this.out.some((q) => q !== m && q.turf === id + n && !q.ko && !q.gone)) G.streets.emptied(id, n); }; G.people.list.push(m); this.out.push(m); });
    }

    // ---------------------------------------------------------------- sellers
    /** is this seller here right now? */
    here(k) { const s = this.R.sellers[k], h = this.G.world.hour, H = s.hours; return this.did(s.from) && (!s.season || this.S.season === s.season) && ((h >= H[0] && h < H[1]) || h + 24 < H[1]) && !(k === 'back' && this.raid); }
    get raid() { return this.S.day % this.R.raidEvery === 0; }
    /** a dark sedan, a folding table and a man who does not blink */
    trunk(P) {
      const G = this.G, s = this.R.sellers.trunk, p = G.map.places[s.place], q = p[s.at], near = hop(q, P) < 80, on = near && this.here('trunk'); if (on && !this.stall) { const x = q.x - 1, z = q.z - 3.6; G.clearSpot(x, z, 1.5); const v = G.fleet.spawn('sedan', { x, z, yaw: PI, color: 0x26262b }); v.keep = true; v.hold = true; v.vendor = true; const k = new Kit(); k.box(0, 0.72, 0, 1.5, 0.06, 0.7, 0x8a5a3c); for (const a of [-0.65, 0.65]) for (const b of [-0.28, 0.28]) k.box(a, 0, b, 0.05, 0.72, 0.05, 0x4a4f57, { ol: 0.4 }); k.rbox(-0.4, 0.78, 0, 0.5, 0.12, 0.36, 0.05, 0x2b2b30); k.box(0.1, 0.78, 0, 0.3, 0.05, 0.16, 0x7d838c); k.rbox(0.5, 0.78, 0, 0.26, 0.2, 0.3, 0.06, 0xf3f1ea); k.sign('SOCKS $2', 0.5, 0.6, 0.37, 0.5, 0.2, { bg: '#fbf1d8', fg: '#2a170c' }); const g = k.build(); g.position.set(q.x + 0.4, p.y || 0, q.z - 0.2); G.scene.add(g); const m = G.people.actor('trunkguy', s.who, q.x + 0.6, q.z - 1.05, 0); m.char.pose.arms = 'cross'; this.stall = { v, g, m }; } else if (this.stall && !on) this.fold();
    }
    /** sellers who simply stand there */
    standing(P) { const G = this.G; for (const k in this.R.sellers) { const s = this.R.sellers[k]; if (!s.stand && !s.spot) continue; const q = this.spotOf(k), id = 'sell_' + k, a = G.people.actors[id], on = hop(q, P) < 70 && this.here(k) && !G.shut(q.x, q.z); if (on && !a) { G.people.actor(id, s.who, q.x, q.z, q.yaw).char.pose.arms = 'cross'; if (s.booth) this.booth(k, q); if (s.set) this.dress(k, q); } else if (!on && a) { G.people.dismiss(id); this.pack(k); } } }
    /** a table, a cloth, a hundred little lights */
    booth(k, q) {
      this.pack(k); const G = this.G, K = new Kit(), GOLD = 0xf3b429, C = [0xe0432a, 0xf3b429, 0x8a4fc4, 0x2f9e8f, 0xe58aa5]; K.box(0, 0.42, 0.9, 2.6, 0.84, 0.8, 0xb32450); K.box(0, 0.86, 0.9, 2.7, 0.06, 0.9, GOLD); for (const s of [-1, 1]) for (const z of [-0.5, 1.3]) K.cyl(s * 1.5, 0, z, 0.04, 0.05, 2.6, 0x7a4a26, { n: 7 }); for (let i = 0; i < 6; i++) K.box(-1.35 + i * 0.54, 2.66, 0.4, 0.54, 0.08, 2.1, C[i % 5]); K.sign('DIWALI\nLIGHTS + ROCKETS', 0, 2.2, 1.36, 2.7, 0.62, { bg: '#7a1f5c', fg: '#ffd76a' });
      for (let i = 0; i < 9; i++) { const x = -1.2 + i * 0.3; K.cyl(x, 0.89, 1.2, 0.06, 0.035, 0.05, 0xb5562f, { n: 8, ol: 0 }); K.cyl(x, 0.94, 1.2, 0.025, 0.002, 0.08, 0xffd76a, { n: 6, ol: 0, glow: true }); } for (let i = 0; i < 4; i++) { K.cyl(-0.9 + i * 0.36, 0.89, 0.75, 0.05, 0.05, 0.3, C[i % 5], { n: 8 }); K.cyl(-0.9 + i * 0.36, 1.19, 0.75, 0.065, 0.002, 0.12, GOLD, { n: 8 }); } for (let i = 0; i < 12; i++) K.cyl(-1.45 + i * 0.264, 1.86 - Math.sin((i / 11) * PI) * 0.14, 1.36, 0.045, 0.045, 0.08, C[(i * 2) % 5], { n: 6, ol: 0 });
      const g = K.build(); g.position.set(q.x, 0, q.z); g.rotation.y = q.yaw; G.scene.add(g); const l = new THREE.PointLight(0xffb45a, G.world.hour > 7 && G.world.hour < 18 ? 1 : 5, 9); l.position.set(0, 1.7, 1.2); g.add(l); (this.booths = this.booths || {})[k] = g;
    }
    pack(k) { const g = this.booths && this.booths[k]; if (g) { g.removeFromParent(); delete this.booths[k]; } }
    fold() { for (const k in this.R.sellers) if (this.R.sellers[k].stand || this.R.sellers[k].spot) { this.G.people.dismiss('sell_' + k); this.pack(k); } const s = this.stall; if (!s) return; this.stall = null; const G = this.G; s.g.removeFromParent(); if (!s.v.gone && s.v !== G.player.car) G.fleet.remove(s.v); if (G.people.actors.trunkguy === s.m) G.people.dismiss('trunkguy'); }
    sell(k, s = this.R.sellers[k], bought) {
      const G = this.G, T = (this.S.trust = this.S.trust || {}), off = Math.min(this.R.trust.most, (T[k] || 0) * this.R.trust.each), again = () => this.sell(k, s, bought); G.stores.list(s.name, pick(s.says), s.sells.filter((w) => !(s.later || {})[w] || this.did(s.later[w])), { deal: { mul: s.mul * (1 - off), street: true, bought: () => { T[k] = (T[k] || 0) + 1; if (bought) bought(); } }, more: (off ? `<p style="margin-top:8px">Regular customer: ${Math.round(off * 100)}% off.</p>` : ''), top: G.loot.offer(), wire: () => G.loot.wire(again) }); G.loot.wire(again);
    }
    /** things to do where you stand */
    door(p) {
      const G = this.G, P = G.player, car = P.car, R = this.R, M = G.map.places; if (G.missions.now || G.indoors) return null;
      if (!car) for (const k in R.sellers) { const s = R.sellers[k], w = s.booth || s.set, q = w ? this.spotOf(k) : M[s.place]; if (!this.did(s.from) || !q || (!w && !q[s.at]) || G.shut(q.x, q.z) || hop(w ? q : q[s.at], p) > (w ? 3.8 : 2.2)) continue; if (s.booth && !this.here(k)) continue; const on = this.here(k); return { label: s.set ? (on ? s.label : 'Look around') : s.label ? s.label : on ? (k === 'back' ? 'Knock on the mop closet' : 'See what fell off the truck') : k === 'back' ? 'Knock' : 'Look around', run: () => (on ? this.sell(k) : (G.sound.play('no'), G.ui.toast(s.closed, 4))) }; }
      const c = R.chop, q = M.chop; if (!this.did(c.from) || G.shut(q.x, q.z)) return null; if (!car && hop(q.door, p) < 3) return { label: "Dolly's list", run: () => this.board() }; if (!car || hop(q.bay, p) > c.reach || Math.abs(car.speed) > 1.2) return null; if (this.raid) return { label: 'Closed: raid', run: () => G.ui.toast(R.sellers.back.closed) }; const n = this.price(car); return { label: n ? `Sell this ${car.spec.name}: ${ST.money(n)}` : `Show Dolly ${ST.the(car.spec.name)}`, run: () => this.scrap(car, n) };
    }

    // ---------------------------------------------------------------- Dolly
    listed(v) { const i = v.wanted && this.R.imports.find((q) => q.id === v.wanted); return i && !(this.S.imports || []).includes(i.id) ? i : null; }
    price(v) { const c = this.R.chop, i = this.listed(v), n = i ? i.pay : c.pay[v.id]; if (!n || v.mine || c.no[v.id]) return 0; const sold = this.S.sold && this.S.sold[0] === this.S.day ? this.S.sold[1] : 0; return Math.round((n * (0.4 + 0.6 * clamp(v.hp / 100, 0, 1)) * (i ? 1 : Math.pow(c.tired, sold))) / 5) * 5; }
    scrap(v, n) {
      const G = this.G, c = this.R.chop, S = this.S, i = this.listed(v); if (!n) { G.sound.play('no'); G.ui.toast(c.no[v.mine === 'moto' ? 'moto' : v.mine === 'car' ? (v.id === 'cousin' ? 'cousin' : 'hatch') : v.id] || c.no.truck, 4.5); return; } G.player.leave(true); G.strays.delete(v); G.fleet.remove(v); const b = this.G.map.places.chop.bay; G.player.warp(b.x - 3.4, b.z + 3, -PI / 2); G.rig.behind(true); G.pay(n); G.sound.play('coin'); G.fx.burst(b.x, 1, b.z, 16, { size: 0.3, speed: 2.4, up: 1, color: 0xd9d3c4 }); if (G.police.stars === 1) { G.police.clear(); G.sound.play('clear'); } S.stats.sold = (S.stats.sold || 0) + 1;
      if (i) { (S.imports = S.imports || []).push(i.id); delete this.imports[i.id]; const k = S.imports.length; G.ui.banner('On the list', `+${ST.money(n)}`, i.name, 'done', 3.4); G.ui.toast(c.news.list.replace('%d', k), 5); if (k === this.R.imports.length) { G.pay(c.bonus); setTimeout(() => G.ui.banner('The import list', `+${ST.money(c.bonus)}`, c.news.all, 'done', 6), 3600); } } else { S.sold = S.sold && S.sold[0] === S.day ? [S.day, S.sold[1] + 1] : [S.day, 1]; G.ui.toast(c.news.own, 4); } G.dirty(); G.store(true);
    }
    /** twenty cars, in Dolly's handwriting */
    board() {
      const G = this.G, L = this.S.imports || [], done = (i) => L.includes(i.id); G.ui.panel("Dolly's list", `<p class="lead">“Bring me these. Do not scratch them. Do not name them.”</p><p style="font-weight:700">${L.length} of ${this.R.imports.length} delivered. Drive any stolen car into the middle bay to sell it.</p><div class="stack">${this.R.imports.map((i) => `<div class="item ${done(i) ? '' : 'hot'}"><div><b>${done(i) ? '✓ ' : ''}${ST.esc(i.name)}</b><span>${ST.esc(i.hint)}</span></div><b>${ST.money(i.pay)}</b></div>`).join('')}</div>`, { thin: true, id: 'imports' });
    }
    /** the cars on the list wait where the list says */
    park(P) {
      const G = this.G; if (!this.did(this.R.chop.from)) return; for (const i of this.R.imports) { if ((this.S.imports || []).includes(i.id)) continue; const v = this.imports[i.id], d = Math.hypot(i.near[0] - P.x, i.near[1] - P.z); if (v && (v.gone || !G.fleet.list.includes(v))) { delete this.imports[i.id]; continue; } if (v) { const q = hop(v.pos, P); if (q < 26 && !v.spotted) { v.spotted = true; G.ui.toast(`${i.name}. It is on Dolly's list.`, 4); } if (q > 260 && v !== G.player.car && !G.sees(v.pos.x, 1, v.pos.z)) { G.fleet.remove(v); delete this.imports[i.id]; } continue; } if (d > 150 || d < 40 || G.shut(i.near[0], i.near[1])) continue; const q = G.missions.nearCurb(i.near); G.clearSpot(q.x, q.z, 4); const c = (this.imports[i.id] = G.fleet.spawn(i.type, { x: q.x, z: q.z, yaw: q.yaw, color: hex(i.color) })); c.keep = true; c.wanted = i.id; c.roads = G.roads; }
    }

    // ---------------------------------------------------------------- work
    /** sealed boxes for Ree. Same bag as everything else. */
    package() {
      const G = this.G, K = this.R.package, m = G.map.places, a = m.northside.door, L = K.to.map((k) => m[k]).filter((p) => p && p.door && !G.shut(p.x, p.z) && hop(p.door, a) > 90), t = pick(L); if (G.jobs.list.length >= G.jobs.R.stack) { G.ui.toast('Your hands are full.'); return; } G.jobs.list.push({ id: 'o' + ++G.jobs.n, place: 'Northside plaza', pid: 'northside', px: a.x, pz: a.z, food: pick(K.boxes), keeps: 60, who: pick(K.names), note: pick(K.notes), heat: 100, hurt: 0, got: false, free: true, pay: K.pay[0] + Math.round(Math.random() * (K.pay[1] - K.pay[0])), dist: 0, x: t.door.x, z: t.door.z, yaw: (t.yaw || 0), label: t.name, crew: 'northside' }); G.sound.play('goal'); G.ui.toast(`Pick it up at Northside plaza. It goes to ${t.name}.`, 5); G.maps.tv = null;
    }
    async ask(who) { const G = this.G, L = { ree: ['ree_call_01', 'ree_call_02', 'ree_call_03'], rocky: pick([['rocky_call_01', 'rocky_call_02', 'rocky_call_03'], ['rocky_call_04', 'rocky_call_05', 'rocky_call_06']]) }[who]; await G.talk(L, { phone: who, tag: '(on the phone)' }); G.sound.play('hangup'); G.player.arms = null; if (who === 'ree') this.package(); }
    /** it is your cousin's face on that app */
    account(r) { const A = this.R.account, G = this.G; if (this.did('m17')) return; if (r.rating < A.low && !r.angry) { r.angry = true; this.S.relations.cousin--; G.phone.text(A.from, pick(A.texts)); G.ui.toast(`The account is under ${A.low}. Your cousin has seen it.`, 5); } else if (r.rating >= A.fine) r.angry = false; }

    // ---------------------------------------------------------------- on the map
    /** whose corner is whose */
    tint(c, X, Z, k) { this.G.streets.tint(c, X, Z, k); for (const id in this.R.crews) { const C0 = this.R.crews[id]; if (!this.G.playing || !this.did(C0.since)) continue; for (const [n, t] of C0.turf.entries()) { const p = this.G.map.places[t.place], C = this.G.streets.mine(id + n) ? this.G.data.streets.corners : C0; if (this.G.shut(p.x, p.z) || t.unless && this.S.flags[t.unless[0]] === t.unless[1]) continue; c.save(); c.globalAlpha = 0.2; c.fillStyle = C.color; c.beginPath(); c.arc(X(p.x), Z(p.z), t.r * k, 0, 7); c.fill(); c.globalAlpha = 0.75; c.setLineDash([9, 7]); c.strokeStyle = C.color; c.lineWidth = 2.5; c.stroke(); c.restore(); } } }
  }
  ST.Crews = Crews;
})();

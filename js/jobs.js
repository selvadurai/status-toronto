/* Rydr Eats: food goes in the bag hot. After that it is you against physics, concierges and the customer's mood. */
(function () {
  'use strict';
  const ST = window.ST, { clamp, pick } = ST;
  class Jobs {
    constructor(G) { this.G = G; this.R = G.data.jobs.eats; this.online = false; this.list = []; this.offer = null; this.wait = 4; this.n = 0; this.nick = 'Pan-cake'; }
    clear() { this.G.fares.over(); this.list = []; this.offer = null; this.online = false; this.G.ui.offer(null); this.G.ui.orders([]); this.G.people.dismiss('staff'); this.G.people.dismiss('buyer'); }
    setOnline(on, mode = 'eats') { this.online = on; this.mode = mode; const G = this.G; if (on) { this.nick = pick(this.R.appNames); this.wait = 2.5; G.event('online'); if (!G.missions.now) G.ui.toast(mode === 'rides' ? 'You are driving people now. They will find you.' : 'You are online. Orders will come to you.'); } else { this.pass(true); if (!G.missions.now) G.ui.toast('Offline. Enjoy your freedom and no money.'); } }
    /** only snow pays double. Rain is just wet. */
    get snowy() { return this.storm && this.G.world.S.snow > 0.5; }
    get storm() { return this.G.world.weather === 'storm'; }
    /** can this kitchen send food out right now? */
    open(p) { const h = this.G.world.hour, H = p.hours || [0, 24]; return (h >= H[0] && h < H[1]) || h + 24 < H[1]; }
    make() {
      if (this.mode === 'rides') return this.G.fares.make();
      const G = this.G, R = this.R, P = G.focus, m = G.map, L = Object.keys(G.data.food.places).map((id) => m.places[id]).filter((p) => p.district !== 'york' && this.open(p) && Math.hypot(p.door.x - P.x, p.door.z - P.z) < R.reach); if (!L.length) return null; const p = pick(L), f = pick(G.data.food.places[p.id]); let to;
      if (p.district === 'brampton') { const H = G.city.houses.filter((h) => { const d = Math.hypot(h.x - p.x, h.z - p.z); return d > 160 && d < 620; }); if (!H.length) return null; const h = pick(H); to = { x: h.x, z: h.z, yaw: h.yaw, bell: true, label: 'Front door' }; }
      else { const D = R.dropPoints.filter((d) => { const q = d.at || d.side; return Math.hypot(q[0] - p.x, q[1] - p.z) > 90; }), d = pick(D); if (d.at) to = { x: d.at[0], z: d.at[1], yaw: 0, lobby: d.lobby, label: d.label }; else { const n = m.nearest(d.side[0], d.side[1], (e) => e.walk && !e.high), q = m.at(n.e, clamp(n.s, 14, n.e.len - 14), n.side * (n.e.half + n.e.walk * 0.6), {}); to = { x: q.x, z: q.z, yaw: Math.atan2(-q.nx * n.side, -q.nz * n.side), label: d.label }; } }
      const pts = m.route(p.door.x, p.door.z, to.x, to.z); let dist = 0; for (let i = 1; i < pts.length; i++) dist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const pay = Math.min(R.max, (R.base + (R.perKm * dist) / 1000 + f.price * 0.1) * (this.snowy ? 2 : 1) * (this.hot > 0 ? 1.5 : 1));
      return { id: 'o' + ++this.n, place: p.name, pid: p.id, px: p.door.x, pz: p.door.z, food: f.name, keeps: f.keeps, who: pick(R.names), note: pick(R.notes), heat: 100, hurt: 0, got: false, free: true, pay: Math.round(pay), dist, storm: this.snowy, ...to };
    }
    take() { const o = this.offer; if (!o) return; if (o.fare) { this.offer = null; this.G.ui.offer(null); this.G.fares.take(o); return; } this.offer = null; if (this.hot > 0) this.hot--; this.G.ui.offer(null); this.list.push(o); this.G.sound.play('goal'); this.G.phone.text(o.who, o.note); this.wait = 9 + Math.random() * 8; }
    pass(quiet) { if (!this.offer) return; this.offer = null; this.G.ui.offer(null); if (!quiet) this.G.sound.play('close'); this.wait = 6 + Math.random() * 8; }
    drop(id) { const i = this.list.findIndex((o) => o.id === id); if (i < 0) return; const o = this.list[i]; this.list.splice(i, 1); this.rate(o.got ? 1 : 3); this.G.ui.toast(o.got ? 'You ate it. One star.' : 'Order dropped. The app is disappointed.'); }
    rate(stars) { const r = this.G.save.rydr; r.rating = clamp(r.rating * 0.88 + stars * 0.12, 1, 5); if (r.account === 'cousin') this.G.crews.account(r); }
    stars(h) { return this.R.stars.find(([q]) => h >= q)[1]; }
    /** where to go next: closest stop first */
    next() { const P = this.G.focus; let b = null, bd = 1e9; for (const o of this.list) { if (!o.free) continue; const x = o.got ? o.x : o.px, z = o.got ? o.z : o.pz, d = Math.hypot(x - P.x, z - P.z); if (d < bd) { bd = d; b = { o, x, z, text: o.got ? `Deliver to ${o.who}` : `Pick up at ${o.place}` }; } } return b; }
    marks() { return this.list.filter((o) => o.free).map((o) => (o.got ? { x: o.x, z: o.z, icon: 'drop', name: 'Deliver to ' + o.who, about: o.note } : { x: o.px, z: o.pz, icon: 'bag', name: 'Pick up: ' + o.food, about: o.place })); }
    /** heat lost per second */
    cool(o) { const G = this.G, c = this.R.cool, car = G.player.car, k = G.indoors ? c.inside : car ? (car.bike ? c.bike : c.car) : c.foot; return ((o.cool || k) * (o.cool && car && !car.bike ? 0.75 : 1) * (this.storm ? c.storm : 1) * G.hard.cool) / (o.keeps || 1); }
    shake(v) { this.G.fares.shake(v); for (const o of this.list) if (o.got) { o.heat = Math.max(0, o.heat - v * this.R.shake * 0.5); o.hurt += v; o.bumps = 1; } }
    update(dt) {
      const G = this.G; for (const o of this.list) if (o.got && !(G.dlg && G.dlg.lock)) { o.heat = Math.max(0, o.heat - this.cool(o) * dt); if (G.player.car && G.player.car.spec.rush && G.player.car.speed > 5) o.quick = (o.quick || 0) + dt; }
      G.ui.orders([...this.list.map((o) => ({ food: o.food, line: o.got ? 'To ' + o.who : 'At ' + o.place, heat: o.got ? o.heat : undefined, time: o.time })), ...G.fares.card()]);
      if (this.offer) { this.offer.life -= dt; if (this.offer.life <= 0) this.pass(true); else G.ui.offer(this.offer); }
      else if (this.online && !G.missions.now && !G.indoors && this.list.length < this.R.stack && !(this.mode === 'rides' && (G.fares.now || !G.fares.fit()))) { this.wait -= dt; if (this.wait <= 0) { const o = this.make(); if (o) { o.life = o.full = this.R.offerFor; this.offer = o; G.sound.play('order'); } const [a, b] = this.R.offerEvery; this.wait = (a + Math.random() * (b - a)) * (this.mode === 'rides' && G.fares.dark && G.fares.did('night') ? 0.55 : 1); } }
      // someone to hand it over
      const P = G.focus; let st = null, by = null; for (const o of this.list) { if (!o.free) continue; if (!o.got && Math.hypot(o.px - P.x, o.pz - P.z) < 55) st = o; if (o.got && !o.bell && !o.lobby && Math.hypot(o.x - P.x, o.z - P.z) < 80) by = o; }
      if (st && !G.people.actors.staff) { const p = G.map.places[st.pid], s = Math.sin(p.yaw), c = Math.cos(p.yaw); G.people.actor('staff', p.id === 'bobby' ? 'bobby' : p.id.startsWith('dhaba') ? 'cook' : p.id === 'mithai' ? 'aunty' : p.id === 'northside' ? 'grey' : 'student', st.px + c * 1.3 - s * 0.3, st.pz - s * 1.3 - c * 0.3, p.yaw).char.pose.arms = 'bagR'; } else if (!st && !this.busy && G.people.actors.staff) G.people.dismiss('staff');
      if (by && !G.people.actors.buyer) G.people.actor('buyer', 'customer' + (1 + (by.id.charCodeAt(1) % 4)), by.x, by.z, by.yaw).char.pose.arms = 'phone'; else if (!by && !this.busy && G.people.actors.buyer) G.people.dismiss('buyer');
    }
    /** things you can do about food where you stand */
    find(P) {
      if (this.busy) return null; const here = this.list.filter((o) => o.free && !o.got && Math.hypot(o.px - P.x, o.pz - P.z) < 3.4); if (here.length) return { label: here.length > 1 ? `Pick up ${here.length} orders` : 'Pick up the order', run: () => this.collect(here) };
      const o = this.list.find((q) => q.free && q.got && Math.hypot(q.x - P.x, q.z - P.z) < (q.bell ? 2.4 : 3.2)); if (o) return { label: o.bell ? 'Ring the bell' : o.lobby ? 'Take it up' : `Hand it to ${o.who}`, run: () => this.hand(o) }; return null;
    }
    said(kind) { const L = this.G.data.dialogue.jobs[kind], i = (Math.random() * L.length) | 0; return [`job_${kind}_${String(i + 1).padStart(2, '0')}`, L[i]]; }
    async collect(L) { const G = this.G; this.busy = true; const s = G.people.actors.staff; for (const o of L) { o.got = true; o.heat = 100; } G.sound.play('grab'); G.player.char.squash = 0.4; if (s) { s.face(G.player.pos.x, G.player.pos.z); s.char.pose.arms = 'offer'; const bob = L[0].pid === 'bobby', [id, t] = this.said(bob ? 'bobby' : 'staff'); await G.chatRaw(id, s.look, t, bob ? 'happy' : 'tired', s, bob ? 'Uncle Bobby' : L[0].pid === 'northside' ? 'Northside' : 'Kitchen'); if (!s.gone) s.char.pose.arms = 'swing'; } this.busy = false; }
    async hand(o) {
      const G = this.G; this.busy = true; let who = G.people.actors.buyer;
      if (o.lobby) { G.busy = true; const L = this.R.lobby; for (let i = 0; i < L.steps.length; i++) { if (!i) await G.ui.wipe(L.steps[0], 'Harbourview'); else { document.querySelector('#wipe b').textContent = L.steps[i]; } await G.sleep(0); } G.busy = false; o.heat = Math.max(0, o.heat - this.R.cool.inside * L.sec * 2); }
      else if (o.bell) { G.sound.play('chime'); await G.sleep(700); const s = Math.sin(o.yaw), c = Math.cos(o.yaw); who = G.people.actor('buyer', pick(['customer1', 'customer2', 'customer3', 'customer4']), o.x - s * 1.1, o.z - c * 1.1, o.yaw); G.sound.play('door', { v: 0.6 }); }
      if (who) who.face(G.player.pos.x, G.player.pos.z); const crushed = o.hurt > 34, stars = Math.max(1, this.stars(o.heat) - (crushed ? 1 : 0)), tip = stars === 5 ? Math.round(this.R.tip * (0.6 + Math.random() * 0.6)) : stars === 4 ? Math.round(this.R.tip * 0.4) : 0, i = this.list.indexOf(o); if (i >= 0) this.list.splice(i, 1);
      G.sound.play('grab'); if (who) { who.char.pose.arms = 'offer'; G.player.arms = 'offer'; setTimeout(() => G.player.arms === 'offer' && (G.player.arms = null), 700); } this.finish(o, stars, tip); if (o.crew) G.crews.rep(o.crew, G.crews.R.rep.package); const kind = crushed ? 'crushed' : stars >= 5 ? 'good' : stars >= 3 ? 'ok' : 'bad', [id, t] = this.said(kind); if (who) { who.char.pose.arms = stars >= 4 ? 'hold' : 'hipsy'; await G.chatRaw(id, who.look, t, stars >= 4 ? 'happy' : 'mean', who, o.who); await G.sleep(500); if (G.people.actors.buyer === who) G.people.dismiss('buyer'); } this.busy = false;
    }
    finish(o, stars, tip) { const G = this.G, r = G.save.rydr, fast = o.quick > 5 && !o.crew; if (fast) o.pay *= 2; o.pay = Math.round(o.pay * (1 + G.rank.has('rydr'))); r.deliveries++; this.rate(stars); G.pay(o.pay + tip); G.stats.bestTip = Math.max(G.stats.bestTip || 0, tip); G.sound.play(stars >= 4 ? 'star5' : stars <= 2 ? 'star1' : 'coin'); G.ui.banner(`${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`, `+${ST.money(o.pay + tip)}`, (fast ? 'Sport bike: double pay. ' : '') + (tip ? `Tip ${ST.money(tip)}. Rating ${r.rating.toFixed(2)}` : `No tip. Rating ${r.rating.toFixed(2)}`), stars >= 4 ? 'done' : '', 2.6); G.event('deliver', { stars, clean: !o.bumps }); G.dirty(); }
  }
  ST.Jobs = Jobs;
})();

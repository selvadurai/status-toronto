/* Rydr rides: people instead of soup. They have opinions, stomachs and flights to catch. Who gets in, what they say and what they pay is in
   data/fares.json. The offers use the same card as food orders, so this file only knows about people. */
(function () {
  'use strict';
  const ST = window.ST, { pick, clamp } = ST, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), pay = (n) => Math.round(n / 5) * 5;
  class Fares {
    constructor(G) { this.G = G; this.R = G.data.fares; this.now = null; this.n = 0; }
    get S() { return this.G.save; }
    get open() { return this.S.missions.includes(this.R.since); }
    get count() { return this.S.rydr.rides || 0; }
    did(k) { return this.count >= this.R.steps[k][0]; }
    fit(v = this.G.player.car) { return v && !v.bike && !v.spec.boat && !v.spec.air && !v.spec.ski && !['streetcar', 'bus', 'plow', 'truck', 'bobtruck', 'tank'].includes(v.id) && !v.id.startsWith('police'); }
    get dark() { const h = this.G.world.hour; return h >= 21 || h < 5; }
    clear() { this.over(); }
    over() { const f = this.now, G = this.G; if (!f) return; this.now = null; G.people.dismiss('fare'); G.setGoal(null); if (f.car && !f.car.gone) f.car.keep = false; if (G.offerAct === this.nod) G.offerAct = null; }

    // ---------------------------------------------------------------- offers
    spot(id) { const p = this.G.map.places[id]; return p && p.door && !this.G.shut(p.x, p.z) ? p : null; }
    /** somebody within reach who wants to go somewhere */
    make() {
      const G = this.G, R = this.R, P = G.focus; if (!this.fit() || this.now) return null; const h = G.world.hour, L = R.types.filter((t) => (!t.hours || (h >= t.hours[0] && h < t.hours[1]) || h + 24 < t.hours[1]) && (!t.needs || this.S.mission >= t.needs)), w = L.map((t) => t.w * (t.night && this.did('night') ? 1.8 : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0), t = L[0]; for (let i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) { t = L[i]; break; } }
      const all = Object.keys(G.map.places).filter((k) => R.stops.includes(k)), near = (t.from || all).map((k) => this.spot(k)).filter((p) => p && hop(p.door, P) > 60 && hop(p.door, P) < (t.from ? 2400 : 900)).sort((a, b) => hop(a.door, P) - hop(b.door, P)); if (!near.length) return null; const a = near[Math.min(near.length - 1, (Math.random() * 3) | 0)]; let b = null; if (!t.follow) { const far = (t.to || all).map((k) => this.spot(k)).filter((p) => p && p !== a && hop(p.door, a.door) > 380 && (t.to || hop(p.door, a.door) < 2100)); if (!far.length) return null; b = pick(far); }
      const len = b ? hop(a.door, b.door) * 1.25 : 900, lux = this.did('luxury') && !t.fixed && Math.random() < 0.3, cash = pay(Math.max(t.least || 0, (R.base + (R.perKm * len) / 1000) * (t.rate || 1)) * (lux ? 2 : 1)); return { fare: t, lux, pay: cash, place: a.name, food: b ? `To ${b.name}` : t.name, ...((w) => ({ who: w[0], look: w[1] }))(pick(t.who)), dist: len, a, b };
    }
    take(o) {
      const G = this.G, q = G.missions.nearCurb([o.a.door.x, o.a.door.z]); this.now = { ...o, t: o.fare, st: 'go', x: q.x, z: q.z, side: o.a.door, calm: 100, talk: 6, good: 0, i: 0, clock: 0 }; G.hushChat(); G.sound.play('goal'); if (o.fare.note) G.phone.text(o.who, pick(o.fare.note)); this.aim();
    }
    aim() { const f = this.now, G = this.G; if (!f) return; if (f.st === 'go') G.setGoal({ x: f.x, z: f.z, r: 5, title: 'Rydr', text: `Pick up ${f.who} at ${f.place}` }); else if (f.st === 'ride' && f.b) G.setGoal({ x: f.x, z: f.z, r: 6, title: 'Rydr', text: this.G.police.stars && f.t.brave ? 'Lose the police first' : `Take ${f.who} to ${f.b.name}` }); }
    cancel(why, stars) { const f = this.now, G = this.G; if (!f) return; const inCar = f.st === 'ride'; this.over(); if (inCar) this.out(f, false); if (stars) G.jobs.rate(stars); G.sound.play('failed', { v: 0.5 }); if (why) G.ui.toast(why.replace('%n', f.who), 6); }
    say(f, line, mood = 'calm') { return this.G.chatRaw('fare_' + f.t.id + '_' + (f.i++ % 9), f.look, line, mood, null, f.who).catch(() => {}); }

    // ---------------------------------------------------------------- in and out of the car
    board() {
      const f = this.now, G = this.G, v = G.player.car, a = G.people.actors.fare; f.st = 'in'; f.clock = 0; v.vel.set(0, 0, 0); const done = () => { if (this.now !== f || f.st !== 'in') return; G.people.dismiss('fare'); G.sound.play('door'); f.st = 'ride'; f.v = v; f.clock = 0; if (f.b) { const q = G.missions.nearCurb([f.b.door.x, f.b.door.z]); f.x = q.x; f.z = q.z; const len = hop(q, v.pos) * 1.3; if (f.t.sec) f.left = f.full = Math.round(clamp((len / f.t.sec) * G.hard.time, 45, 600)); } else this.mark(f); this.say(f, pick(f.t.hello), f.t.mood || 'calm'); if (f.lux) G.ui.toast(this.R.lux, 5); this.aim(); };
      if (!a) { done(); return; } const s = Math.sin(v.yaw), c = Math.cos(v.yaw), k = (a.pos.x - v.pos.x) * c - (a.pos.z - v.pos.z) * s > 0 ? 1 : -1; a.go(v.pos.x + c * k * 1.5 - s * 0.7, v.pos.z - s * k * 1.5 - c * 0.7, { speed: 2.6, near: 0.7, then: done }); f.done = done;
    }
    /** somebody gets out. happy: they walk. Not happy: they roll */
    out(f, happy) { const G = this.G, v = f.v && !f.v.gone ? f.v : G.player.car, p = v ? v.pos : G.player.pos, y = v ? v.yaw : 0, s = Math.sin(y), c = Math.cos(y), a = G.people.actor('fare', f.look, p.x - c * 1.9, p.z + s * 1.9, y); G.sound.play('door'); if (happy) { const q = f.b ? f.b.door : { x: p.x - c * 9, z: p.z + s * 9 }; a.go(q.x, q.z, { speed: 1.7 }); } else a.fall(v ? v.vel.x * 0.6 - c * 2 : 1, v ? v.vel.z * 0.6 + s * 2 : 1, 2.4); G.sleep(happy ? 7000 : 5000).then(() => { if (G.people.actors.fare === a) G.people.dismiss('fare'); }); }
    async drop() {
      const f = this.now, G = this.G, r = this.S.rydr; this.over(); const late = f.t.sec && f.left <= 0, sick = f.sick, base = f.calm > 78 ? 5 : f.calm > 55 ? 4 : f.calm > 32 ? 3 : 2, stars = clamp(base - (late ? 3 : 0) - (sick ? 1 : 0) + (f.good > 1 ? 1 : 0) - (f.bad > 1 ? 1 : 0), 1, 5), tip = stars === 5 ? pay(f.pay * 0.3 + 5) : stars === 4 ? pay(f.pay * 0.12) : 0, cash = Math.max(0, f.pay + tip - (sick ? this.R.clean : 0)); this.out(f, true); G.pay(cash); r.rides = (r.rides || 0) + 1; G.jobs.rate(stars); this.S.stats.earned = (this.S.stats.earned || 0) + 0; G.sound.play(stars >= 4 ? 'star5' : stars <= 2 ? 'star1' : 'coin'); G.ui.banner(`${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`, `+${money(cash)}`, `${f.lux ? 'Luxury ride. ' : ''}${late ? 'Missed the flight. ' : ''}${sick ? `Cleaning: −${money(this.R.clean)}. ` : ''}${tip ? `Tip ${money(tip)}. ` : ''}Ride ${r.rides}`, stars >= 4 ? 'done' : '', 3.2); this.say(f, pick(stars >= 4 ? f.t.bye : late ? f.t.late || this.R.meh : this.R.meh), stars >= 4 ? 'happy' : 'mean'); G.event('ride', f.t.id); this.reach(r.rides); G.jobs.wait = 7 + Math.random() * 8; G.dirty(); G.store(true);
    }
    /** 10, 25, 50 and 100 rides, and what comes after */
    reach(n) { const G = this.G, R = this.R, k = Object.keys(R.steps).find((q) => R.steps[q][0] === n); if (k) G.sleep(3600).then(() => { if (!G.playing) return; if (k === 'garage') this.S.flags.perk_maya = 1; this.S.respect += 5; G.sound.play('passed'); G.ui.banner(`${n} rides`, R.steps[k][1], R.steps[k][2], 'done', 6); G.store(true); }); else if (this.did('tips') && !this.S.tip && Math.random() < 0.45) G.sleep(4200).then(() => this.whisper()); }
    whisper() { const G = this.G, L = this.R.stops.map((k) => this.spot(k)).filter((p) => p && hop(p.door, G.focus) > 150 && hop(p.door, G.focus) < 1500); if (!L.length || !G.playing) return; const p = pick(L), q = G.missions.nearCurb([p.door.x, p.door.z]); this.S.tip = { x: p.door.x + (q.x - p.door.x) * 0.45 + 2.4, z: p.door.z + (q.z - p.door.z) * 0.45, cash: 400 + Math.round(Math.random() * 16) * 100, name: p.name }; G.phone.text('Unknown passenger', pick(this.R.tips).replace('%p', p.name)); G.sound.play('ping'); G.ui.toast(this.R.tipped, 5); }
    marks() { const t = this.S.tip, f = this.now, L = t ? [{ x: t.x, z: t.z, icon: 'bag', name: 'A tip from a passenger', about: t.name }] : []; if (f && f.st !== 'in' && f.x !== undefined) L.push({ x: f.x, z: f.z, icon: f.st === 'go' ? 'person' : 'drop', name: f.st === 'go' ? `Pick up ${f.who}` : f.who }); return L; }
    door(p) { const t = this.S.tip, G = this.G; if (!t || G.player.car || Math.hypot(t.x - p.x, t.z - p.z) > 2.6) return null; return { label: this.R.grab, run: () => { G.pay(t.cash); delete this.S.tip; G.sound.play('grab'); G.sound.play('coin'); G.ui.toast(this.R.found.replace('%n', money(t.cash)), 5); if (Math.random() < 0.3) G.police.atLeast(1); G.store(true); } }; }

    // ---------------------------------------------------------------- "follow that car"
    mark(f) { const G = this.G, P = G.player.car; f.sec = this.R.follow.sec; f.seen = 0; const L = G.traffic.cars.filter((v) => !v.gone && !['streetcar', 'bus', 'plow'].includes(v.id) && hop(v.pos, P.pos) < 130 && hop(v.pos, P.pos) > 14).sort((a, b) => hop(a.pos, P.pos) - hop(b.pos, P.pos)); f.car = L[0] || null; if (f.car) f.car.keep = true; else f.hunt = 12; }
    chase(dt, v) {
      const f = this.now, G = this.G, q = f.car, F = this.R.follow; if (!q || q.gone) { f.hunt = (f.hunt || 12) - dt; if (!G.sound.limit('hunt', 700)) this.mark2(f); if (f.hunt <= 0) this.cancel(this.R.nocar, 0); return; } const d = hop(q.pos, v.pos); f.sec -= d < F.far && d > F.near ? dt : 0; f.seen = clamp((f.seen || 0) + (d < F.near ? dt : -dt * 0.5), 0, 9); f.lost = d > F.far ? (f.lost || 0) + dt : 0; G.setGoal({ x: q.pos.x, z: q.pos.z, y: q.pos.y, r: 3, title: 'Follow that car', text: d < F.near ? 'Too close! Hang back' : d > F.far ? 'You are losing them' : `Stay with them. ${Math.ceil(f.sec)} s`, car: q }); if (f.seen > 3.5) { this.cancel(F.spotted, 2); return; } if (f.lost > 7) { this.cancel(F.lost, 2); return; } if (f.sec <= 0) { f.b = null; f.calm = 100; this.drop(); }
    }
    mark2(f) { const h = f.hunt; this.mark(f); f.hunt = h; if (f.car) f.sec = this.R.follow.sec; }

    // ---------------------------------------------------------------- the ride
    shake(q) { const f = this.now; if (!f || f.st !== 'ride') return; this.upset(q * 3.2); if (q > 4 && !this.G.sound.limit('ouch', 5000)) this.say(f, pick(f.t.ouch || this.R.ouch), 'shock'); }
    upset(n) { const f = this.now; f.calm = clamp(f.calm - n * (f.t.soft || 1) * this.G.hard.hurt, 0, 100); if (f.t.sickly && f.calm <= 0 && !f.sick) { f.sick = true; f.calm = 40; this.G.sound.play('splash'); this.G.shake = 0.3; this.say(f, pick(f.t.ill), 'dizzy'); this.G.ui.toast(this.R.mess, 5); } }
    update(dt) {
      const G = this.G, f = this.now; if (!f) return; const P = G.player, v = P.car; if (G.missions.now) { this.over(); return; } if (G.busy || G.indoors) return; f.clock += dt;
      if (f.st === 'go') { const a = G.people.actors.fare, d = Math.hypot(f.x - G.focus.x, f.z - G.focus.z); if (d < 95 && !a) { const q = f.side, u = hop(q, f) || 1, k = Math.min(3.2, u * 0.6), w = G.people.actor('fare', f.look, f.x + ((q.x - f.x) / u) * k, f.z + ((q.z - f.z) / u) * k, Math.atan2(f.x - q.x, f.z - q.z)); w.char.pose.arms = f.t.arms || 'wave'; } if (!v || !this.fit(v)) { if (d < 12 && !G.sound.limit('needcar', 8000)) G.ui.toast(this.R.needcar, 4); return; } if (d < 7.5 && Math.abs(v.speed) < 1.2) this.board(); return; }
      if (f.st === 'in') { if (f.clock > 4.5 || !v) { if (v) f.done(); else { f.st = 'go'; this.aim(); } } return; }
      if (v !== f.v) { f.away = (f.away || 0) + dt; G.setGoal({ x: f.v.pos.x, z: f.v.pos.z, r: 2, title: 'Rydr', text: `${f.who} is still in the car`, car: f.v }); if (f.away > 25 || f.v.gone || f.v.hp <= 0) { this.cancel(this.R.left, 1); } return; } if (f.away) { f.away = 0; this.aim(); }
      if (G.police.stars && !f.t.brave) { f.cops = (f.cops || 0) + dt; if (f.cops > 2.2) { this.say(f, pick(this.R.police), 'shock'); this.cancel(this.R.jumped, 1); return; } } else f.cops = 0;
      if (f.t.brave && f.b && !f.hot && hop(f, v.pos) < f.pay * 99 && f.clock > 14 && Math.random() < dt * 0.09) { f.hot = 1; this.say(f, pick(f.t.cops), 'worry'); G.police.atLeast(2); } if (!!G.police.stars !== !!f.was) { f.was = !!G.police.stars; this.aim(); }
      const sp = Math.abs(v.speed), wild = Math.max(0, Math.abs(v.av) * sp - 7.5) + Math.max(0, sp - 34) * 0.12; if (wild > 0) this.upset(wild * 0.9 * dt); else f.calm = Math.min(100, f.calm + 1.2 * dt); if (this.now !== f) return; if (f.t.sec) { const o = f.left; f.left -= dt; if (o > 0 && f.left <= 0) { G.sound.play('no'); this.say(f, pick(f.t.late), 'mean'); } }
      if ((f.talk -= dt) <= 0 && !(G.dlg && G.dlg.now)) { f.talk = 9 + Math.random() * 6; if (f.t.nod && f.q === undefined && Math.random() < 0.75) this.ask(f); else this.say(f, f.t.lines[(f.k = ((f.k === undefined ? (Math.random() * 9) | 0 : f.k) + 1)) % f.t.lines.length], f.t.mood || 'calm'); } if (f.q !== undefined && (f.q -= dt) <= 0) this.answer(f, false);
      if (f.t.follow) { this.chase(dt, v); return; } if (hop(f, v.pos) < 8 && sp < 1.2 && !(G.police.stars && f.t.brave)) this.drop();
    }
    /** an uncle needs an answer now and then. Any answer. */
    ask(f) { const G = this.G; this.say(f, pick(f.t.nod), 'happy'); f.q = 7; this.nod = () => ({ label: this.R.nod, run: () => this.answer(f, true) }); G.offerAct = this.nod; }
    answer(f, yes) { const G = this.G; f.q = undefined; if (G.offerAct === this.nod) G.offerAct = null; if (yes) { f.good = (f.good || 0) + 1; f.calm = Math.min(100, f.calm + 12); G.sound.play('ding', { v: 0.4 }); this.say(f, pick(f.t.yes), 'happy'); } else { f.bad = (f.bad || 0) + 1; this.upset(14); this.say(f, pick(f.t.huh), 'mean'); } }
    card() { const f = this.now; return f ? [{ food: f.who, line: f.st === 'go' ? 'At ' + f.place : f.b ? 'To ' + f.b.name : f.t.name, heat: f.st === 'ride' ? f.calm : undefined, time: f.st === 'ride' && f.t.sec ? Math.max(0, f.left) : undefined }] : []; }
    /** the Rides page of the Rydr app */
    page() {
      const R = this.R, J = this.G.jobs, on = J.online && J.mode === 'rides', n = this.count, nx = Object.values(R.steps).find((q) => q[0] > n), f = this.now; return { html: `<div class="rate">${this.S.rydr.rating.toFixed(2)} ★<small>${n} rides</small></div>${this.fit() ? `<button class="big ${on ? 'alt' : ''}" data-ride>${on ? 'Stop driving people' : 'Drive people'}</button>` : `<p class="lead">${R.nocarPage}</p>`}${on && !f ? '<p style="text-align:center;font-weight:700">Looking for somebody who is late…</p>' : ''}${f ? `<div class="item"><div><b>${ST.esc(f.who)}</b><span>${f.b ? 'To ' + ST.esc(f.b.name) : ST.esc(f.t.name)}, ${money(f.pay)}</span></div><button class="small" data-bin>Cancel</button></div>` : ''}${nx ? `<p style="font-size:14px"><b>${nx[0]} rides:</b> ${nx[2]}</p>` : ''}<p style="font-size:14px">${R.about}</p>` };
    }
  }
  ST.Fares = Fares;
})();

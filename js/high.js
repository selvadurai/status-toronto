/* Legal cannabis from Frosted Windows: what is in your pocket, and what happens after. It never helps. Words and numbers: data/high.json.
   The shops themselves are ordinary walk-in stores (js/stores.js), the late steering is with the drinks (js/clubs.js). */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { damp, clamp, pick, esc } = ST, V3 = T.Vector3, $ = (id) => document.getElementById(id), _v = new V3();

  class High {
    constructor(G) { this.G = G; this.clear(); }
    get R() { return this.G.data.high; }
    get S() { return this.G.save; }
    get pocket() { return (this.S.pocket = this.S.pocket || {}); }
    get count() { const q = this.S.pocket || {}; let n = 0; for (const k in q) n += q[k]; return n; }
    /** how much slower your feet are */
    get feet() { return 1 - this.k * this.R.feet; }
    clear() { this.t = 0; this.k = 0; this.top = 0; this.wait = []; this.lit = null; this.said = 0; this.munch = false; this.show(0); }

    // ---------------------------------------------------------------- the shop and the pocket
    ware(id) { const q = this.R.items[id]; return { name: q.name, about: q.about, price: q.price, why: this.count >= this.R.room ? this.R.full : '', run: () => { const G = this.G, first = !this.S.flags.carded; this.pocket[id] = (this.pocket[id] || 0) + 1; this.S.flags.carded = 1; G.ui.toast(first ? this.R.carded : this.R.again.replace('%n', q.name), first ? 6 : 3); if (first) G.sleep(3200).then(() => G.playing && G.ui.toast(this.R.bought.replace('%n', q.name), 6)); G.dirty(); } }; }
    cannot(q) { const G = this.G, P = G.player, N = this.R.no; if (G.missions.now) return N.mission; if (G.boats && G.boats.wet) return N.wet; if (!q.smoke) return ''; return G.indoors ? N.room : P.car ? N.car : ''; }
    use(id) {
      const G = this.G, P = G.player, q = this.R.items[id]; if (!(this.pocket[id] > 0)) return; const why = this.cannot(q); if (why) { G.sound.play('no'); G.ui.toast(why, 4); return; } this.pocket[id]--; if (!this.pocket[id]) delete this.pocket[id]; G.phone.close(); this.wait.push({ t: q.starts, q });
      if (q.smoke) this.light(q); else { G.sound.play('eat'); if (q.food) G.body.fill(q.food); G.ui.toast(q.ate, 6); P.char.setFace('smug'); P.faceT = 3; } if (this.k < 0.2) G.club.dared = false; G.dirty();
    }
    /** a small light, a hand near the face, and somebody walking past with an opinion */
    light(q) {
      const G = this.G, P = G.player, g = new T.Group(), w = q.big ? 0.015 : 0.009, a = new T.Mesh(ST.g.cyl(w, w, 0.1, 7), new T.MeshBasicMaterial({ color: q.big ? 0x7a4a26 : 0xf7f2e4 })), b = new T.Mesh(ST.g.ball(w * 1.2, 7, 5), new T.MeshBasicMaterial({ color: 0xff7a2a })); a.rotation.x = b.rotation.x = Math.PI / 2; b.position.z = 0.052; a.userData.keep = b.userData.keep = true; g.add(a, b); g.position.z = 0.04; const h = new T.Group(); h.add(g);
      P.char.hold(h, 'R'); P.arms = 'cup'; this.lit = { t: 0, p: 0, h }; G.sound.play('click'); let n = null, d = 9; for (const p of G.people.crowd) { const e = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z); if (e < d && !p.ko && !p.foe) { d = e; n = p; } } if (n) G.sleep(1800).then(() => G.playing && !n.gone && G.people.bark(n, 'skunk', true));
    }
    out() { const L = this.lit, P = this.G.player; if (!L) return; this.lit = null; if (P.char.held.R === L.h) P.char.hold(null, 'R'); this.G.fight.shown = undefined; if (P.arms === 'cup') P.arms = null; }

    // ---------------------------------------------------------------- what it does
    update(dt) {
      const G = this.G, P = G.player, S = this.S, R = this.R, now = S.day * 24 + G.world.hour, land = G.border.land; if (this.of !== S) { this.of = S; this.out(); this.clear(); G.club.tipsy = 0; this.at = now; this.land = land; }
      if (now - this.at > 2 && (this.t > 0 || this.wait.length)) this.stop(); this.at = now; if (land !== this.land) { this.land = land; if (this.count) { S.pocket = {}; G.ui.toast(R.border, 7); G.dirty(); } }
      if (this.lit) { const L = this.lit; L.t += dt; if (P.car || G.locked || P.down > 0 || L.t > 6.5) this.out(); else { P.arms = 'cup'; if ((L.p -= dt) <= 0) { L.p = 0.42; P.char.b.head.getWorldPosition(_v); G.fx.puff(_v.x + Math.sin(P.yaw) * 0.3, _v.y + 0.04, _v.z + Math.cos(P.yaw) * 0.3, Math.sin(P.yaw) * 0.35, 0.5, Math.cos(P.yaw) * 0.35, 0.13, 1.7, 0xe9ece8, 1.6, -0.1); } } }
      if (G.busy) return; for (const w of this.wait.slice()) if ((w.t -= dt) <= 0) { this.wait.splice(this.wait.indexOf(w), 1); this.t += w.q.lasts; this.top = Math.max(this.top, w.q.strong); this.said = this.gap; P.char.setFace('smug'); P.faceT = 5; G.ui.toast(w.q.hit, 6); if (this.t > R.limit) { if (!G.missions.now && !G.indoors && !G.police.stars && !P.air) { this.nap(); return; } this.t = R.limit; } }
      const on = this.t > 0; if (!on && this.k <= 0) return; if (on) this.t -= dt; this.k = damp(this.k, on ? this.top * clamp(this.t / 14, 0.25, 1) : 0, on ? 0.6 : 1.4, dt); this.show(this.k); if (!(G.club.tipsy > 0)) G.cam.up.set(Math.sin(G.time * 0.55) * 0.035 * this.k * (G.opt.still ? 0 : 1), 1, 0);
      if (!on && this.k < 0.03) { this.stop(); G.ui.toast(R.sober, 6); return; } const b = G.body.b; if (!G.missions.now) b.food = Math.max(0, b.food - dt * this.k * R.hunger); if (!this.munch && on && this.k > 0.4 && b.food < 70) { this.munch = true; G.body.shown = 8; G.sleep(5000).then(() => this.t > 0 && G.ui.toast(R.hungry, 6)); }
      if ((this.said -= dt) <= 0 && on) { this.said = this.gap; if (!(G.dlg && G.dlg.lock) && !G.missions.now && !G.police.stars) { G.ui.toast(pick(R.thoughts), 5); P.char.setFace('smug'); P.faceT = 4; } }
      if (P.car && this.k > 0.2 && !G.club.dared && !G.missions.now && !P.car.spec.rail) G.club.taxi(true);
    }
    get gap() { const [a, b] = this.R.every; return a + Math.random() * (b - a); }
    stop() { const G = this.G; this.out(); this.clear(); if (!(G.club.tipsy > 0)) { G.club.dared = false; G.cam.up.set(0, 1, 0); } }
    async nap() {
      const G = this.G, S = this.S, P = G.player, N = this.R.nap; G.busy = true; await G.ui.wipe(N.title, pick(N.says), () => { if (P.car) { P.car.vel.set(0, 0, 0); P.leave(true); } G.jobs.clear(); this.stop(); G.club.tipsy = 0; let h = G.world.hour + N.hours; if (h >= 24) { h -= 24; S.day++; } G.world.setHour(h); G.body.b.food = Math.max(0, G.body.b.food - 45); G.body.shown = 8; G.settle(); }, 1500); G.busy = false; G.store(true);
    }
    /** the colours. A soft sheet over the picture, not a filter, so that a phone can keep up */
    show(k) { let e = $('haze'); if (!e) { if (!k) return; e = document.createElement('div'); e.id = 'haze'; e.setAttribute('aria-hidden', 'true'); this.G.gl.domElement.after(e); } const o = k > 0.02 ? (k * (this.G.opt.still ? 0.6 : 1)).toFixed(2) : '0'; if (this.was === o) return; this.was = o; e.hidden = o === '0'; e.classList.toggle('still', !!this.G.opt.still); e.style.opacity = o; }
  }
  ST.High = High;

  ST.Phone.prototype.pocket = function () {
    const H = this.G.high, R = H.R, A = R.app, L = Object.keys(H.pocket), e = this.frame(A.title, `<p class="lead">${esc(L.length ? A.lead : A.empty)}</p><div class="stack">${L.map((k) => `<div class="item"><div><b>${esc(R.items[k].name)} × ${H.pocket[k]}</b><span>${esc(R.items[k].about)}</span></div><button class="small" data-u="${k}">${esc(R.items[k].use)}</button></div>`).join('')}</div>${L.length ? `<p>${esc(A.tip)}</p>` : ''}`); e.querySelectorAll('[data-u]').forEach((b) => (b.onclick = () => H.use(b.dataset.u)));
  };
})();

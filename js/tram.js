/* The King streetcar for people who do not own a car: wave at it, tap a card, look out of the front window, get off where you like.
   The streetcar itself drives in js/traffic.js. Words and prices are in data/transit.json, under "tram". */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, V3 = T.Vector3, { pick } = ST;
  class Tram {
    constructor(G) { this.G = G; this.on = null; this.wave = 0; this.stay = 0; addEventListener('keydown', (e) => { if (!this.on || G.paused) return; if (e.code === 'KeyE') this.stop(); else if (e.code === 'KeyV' || e.code === 'KeyC') this.view(); }); }
    get R() { return this.G.data.transit.tram; }
    get car() { const f = this.G.focus; let best = null, d = 1e9; for (const v of this.G.traffic.cars) if (v.id === 'streetcar' && !v.mission && !v.gone && v.ai && v.ai.mode === 'rail') { const q = Math.hypot(v.pos.x - f.x, v.pos.z - f.z); if (q < d) { d = q; best = v; } } return best; }
    /** where somebody stands, seen from the streetcar: metres to its left and metres in front of its nose */
    seen(v, p) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = p.x - v.pos.x, dz = p.z - v.pos.z; return { side: dx * c - dz * s, ahead: dx * s + dz * c - v.hl }; }
    door(p) {
      const G = this.G; if (G.indoors || G.missions.now || G.player.car || this.on || G.jobs.online) return null; const v = this.car; if (!v) return null; const q = this.seen(v, p); if (Math.abs(q.side) > 13) return null;
      if (Math.abs(v.speed) < 1.5 && q.ahead < 3 && q.ahead > -2 * v.hl - 2) return { label: this.R.board, run: () => this.ask(v) };
      if (!this.wave && q.ahead > 12 && q.ahead < 120 && !G.police.stars) { const near = G.traffic.map.nearest(p.x, p.z, (e) => e.tracks); if (near && near.d < 13) return { label: this.R.wave, run: () => this.hail(v) }; } return null;
    }
    hail(v) { const G = this.G; this.wave = 90; this.want = v; G.player.char.pose.arms = 'cheer'; setTimeout(() => { if (!this.on && G.player.char.pose.arms === 'cheer') G.player.char.pose.arms = 'swing'; }, 1400); G.sound.play('ding'); G.ui.toast(pick(this.R.waved), 5); }
    ask(v) {
      const G = this.G, R = this.R, pass = G.transit.pass, no = (t) => { G.sound.play('no'); G.ui.toast(t, 5); }; if (G.busy) return; if (G.police.stars) return no(R.stars); this.stay = 1e9; const go = (f) => () => { this.stay = 2; f(); };
      G.setPaused(true); G.ui.choice(R.title, pick(R.lead), [[pass ? R.pass : R.tap, go(() => { if (!pass) { if (G.save.cash < R.price) return no(R.poor); G.pay(-R.price); } G.sound.play('ding'); this.board(v); })], [R.back, go(() => { G.sound.play('jump'); this.board(v, Math.random() < R.caught); })], [R.drive, go(() => { v.ai.cap = undefined; G.player.enter(v); G.ui.toast(R.driving, 6); })], [R.never, go(() => 0)]]);
    }
    async board(v, caught) {
      const G = this.G, P = G.player; if (G.busy || v.gone) return; G.busy = true; G.locked = true; await G.ui.wipe('', '', () => { G.fight.put && G.fight.put(); G.ui.hud(false); this.on = { v, t: 0, cam: 0, said: 6, caught: caught ? 9 : 0 }; this.wave = 0; this.stay = 1.2; P.root.visible = false; P.ridden = () => this.sit(); this.sit(); this.frame(); this.bar(); }, 260); G.busy = false; G.sound.play('chime', { v: 0.6 });
    }
    sit() { const o = this.on, P = this.G.player; if (!o) return; P.pos.copy(o.v.pos); P.vel.set(0, 0, 0); P.root.position.copy(o.v.pos); P.yaw = o.v.yaw; }
    /** the front window, the street, or the back seat of a helicopter you cannot afford */
    frame() {
      const o = this.on, G = this.G, v = o.v, V = this.R.views[o.cam], a = new V3(), b = new V3(); G.rig.shot({ sec: 1e6, ease: false, exact: true, cut: true, fov: V.fov, from: () => { v.at(V.from[0], V.from[2] === null ? v.hl + 0.25 : V.from[2], a); a.y += V.from[1]; return a; }, look: () => { v.at(V.look[0], V.look[2], b); b.y += V.look[1]; return b; } });
    }
    view() { if (!this.on) return; this.on.cam = (this.on.cam + 1) % this.R.views.length; this.G.sound.play('ui'); this.frame(); }
    bar() { let e = document.getElementById('ride'); if (!e) { e = document.createElement('div'); e.id = 'ride'; document.body.appendChild(e); } e.innerHTML = `<b>${ST.esc(this.R.name)}</b><span><button class="small" data-v>${ST.esc(this.R.look)}</button><button class="small" data-o>${ST.esc(this.R.off)}</button></span>`; e.querySelector('[data-v]').onclick = () => this.view(); e.querySelector('[data-o]').onclick = () => this.stop(); }
    /** pull the cord. It stops when it stops */
    stop() { const o = this.on; if (!o || o.cord) return; o.cord = true; this.G.sound.play('ding'); this.G.ui.toast(this.R.cord, 4); }
    /** the sidewalk on the right, or the left if somebody built a condo there */
    kerb(v) { const G = this.G, m = G.traffic.map; for (const s of [-1, 1]) for (let d = v.hw + 1.4; d < 16; d += 0.7) for (const f of [4, 0, -4]) { const q = v.at(s * d, f, new V3()), n = m.nearest(q.x, q.z); if (n && n.d > n.e.half + 0.5 && !G.world.blocked(q.x, 1, q.z, 0.5)) return q; } return v.at(-(v.hw + 1.4), 0, new V3()); }
    async leave(why) {
      const G = this.G, P = G.player, o = this.on; if (!o || o.done) return; o.done = true; G.busy = true; await G.ui.wipe('', '', () => { const q = this.kerb(o.v), v = o.v; this.clear(); P.warp(q.x, q.z, v.yaw); G.rig.behind(true); G.ui.hud(true); if (v.ai) { v.ai.cap = 0; this.want = v; this.stay = 3; } }, 260); G.busy = false; if (why) G.ui.toast(why, 6); this.G.store(true);
    }
    clear() { const o = this.on, G = this.G, P = G.player; this.wave = this.stay = 0; if (this.want && this.want.ai) this.want.ai.cap = undefined; this.want = null; if (!o) return; this.on = null; if (o.v.ai) o.v.ai.cap = undefined; P.ridden = null; P.root.visible = true; G.locked = false; G.rig.release(true); const e = document.getElementById('ride'); if (e) e.remove(); }
    update(dt) {
      const G = this.G, o = this.on, R = this.R; if (this.wave) this.wave = Math.max(0, this.wave - dt);
      if (o) {
        const v = o.v, L = R.lines; o.t += dt; if (v.gone || !v.ai) { this.leave(R.gone); return; } if (this.stay > 0) { this.stay -= dt; v.ai.cap = 0; } else v.ai.cap = o.cord ? Math.max(0, (v.ai.cap === undefined ? v.ai.speed : v.ai.cap) - 3.4 * dt) : undefined;
        if (o.cord && v.ai.speed < 0.25 && !G.busy) { this.leave(pick(R.bye)); return; } if (!o.cord && o.t > R.turn && !G.busy) { o.cord = true; G.sound.play('chime', { v: 0.6 }); G.ui.toast(R.short, 7); }
        if (o.caught && o.t > o.caught) { o.caught = 0; const f = Math.min(G.save.cash, R.fine); if (f) G.pay(-f); G.sound.play('no'); G.ui.toast(R.fined.replace('%s', ST.money(f)), 7); o.said = o.t + 9; } else if (o.t > o.said) { o.said = o.t + 11; o.n = ((o.n === undefined ? G.save.day : o.n) + 1) % L.length; G.ui.toast(L[o.n], 6); } return;
      }
      const v = this.want && this.want.ai && !this.want.gone ? this.want : null; if (this.stay > 0 && this.stay < 1e8) { this.stay -= dt; if (this.stay <= 0) { const c = v || this.car; if (c && c.ai) c.ai.cap = undefined; this.want = null; } return; } if (!v || this.stay > 0) return;
      const q = this.seen(v, G.player.pos); if (Math.abs(q.side) > 16 || q.ahead < -2 * v.hl - 4 || !this.wave) { v.ai.cap = undefined; this.want = null; this.wave = 0; return; } v.ai.cap = Math.sqrt(2 * 3.2 * Math.max(0, q.ahead + v.hl * 0.5)); if (v.ai.cap < 1) v.ai.cap = 0; if (v.ai.speed < 0.3 && q.ahead < 4) { this.stay = R.wait; G.sound.play('ding'); }
    }
  }
  ST.Tram = Tram;
})();

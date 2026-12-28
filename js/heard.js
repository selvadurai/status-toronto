/* A gunshot is not always a chase. Somebody has to hear it, and then somebody has to care, which depends on the postal code. If they phone,
   one car comes to look around. It only turns into stars if the officers see you there, or if people keep calling. Numbers: data/police.json, shots. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, P0 = ST.Police.prototype, { pick, wrap } = ST, V3 = T.Vector3, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), _a = new V3(), _p = {}, UP = ['walk', 'idle', 'rant', 'dodge', 'flee', 'stagger', 'cower'];
  Object.assign(P0, {
    /** a shot went off at x, z */
    noise(x, z, r) { const G = this.G; if (this.off) return; if (!G.sound.limit('panic', 900)) this.panic(x, z); if (this.cops.some((c) => c.pos.distanceTo(_a.set(x, c.pos.y, z)) < r)) this.last = { x, z }; this.heard(x, z); },
    /** which part of town is this, for the purpose of minding other people's business? */
    ears(x, z) { const G = this.G, R = this.R.shots, h = G.world.hour, a = R.areas.find((q) => x > q.at[0] && x < q.at[1] && z > q.at[2] && z < q.at[3] && (!q.from || h >= q.from || h < q.to)); if (a) return a; const d = G.map.districtAt(x, z); return { id: d ? d.id : 'road', care: d && R.care[d.id] !== undefined ? R.care[d.id] : R.care.road }; },
    heard(x, z) {
      const G = this.G, R = this.R.shots, S = G.save; if (this.held || !G.playing || G.indoors) return; this.shotT = G.time; if (this.eyes(x, z) || (this.stars && this.seen)) { this.crime('shoot', x, z); return; } if (this.stars || this.rollT > G.time) return; this.rollT = G.time + 1.5; G.stats.shots = (G.stats.shots || 0) + 1;
      const L = G.people.list.filter((p) => !p.cop && !p.foe && !p.crew && !p.troop && !(p.solidGuy && !p.sees) && !p.ko && UP.includes(p.state) && Math.hypot(p.pos.x - x, p.pos.z - z) < R.hear), A = this.ears(x, z); if (!L.length) { if (!S.flags.unheard) { S.flags.unheard = 1; G.ui.toast(R.nobody, 5); } return; } if (L.some((p) => p.calling)) return;
      const care = A.care * (S.difficulty === 'hard' ? 1.25 : S.difficulty === 'easy' ? 0.7 : 1), near = L.sort((a, b) => hop(a.pos, { x, z }) - hop(b.pos, { x, z })).filter((p) => !(p.shotT > G.time)).slice(0, R.ask); let w = null; for (const p of near) { p.shotT = G.time + 25; if (Math.random() < care) { w = p; break; } }
      if (w) { this.phone(w, this.R.crimes.noise, x, z); return; } const say = near[0] || L[0], k = 'shot_' + A.id; if (!(this.told > G.time)) { this.told = G.time + 9; const line = G.data.dialogue.street[k] ? k : 'shot'; G.ticks.push(((t) => (dt) => { t -= dt; if (t > 0) return false; if (!say.gone && !say.ko && !this.stars) G.people.bark(say, line, true); return true; })(1.6)); } if (!S.flags.uncared) { S.flags.uncared = 1; G.ui.toast(R.nocall, 6); }
    },
    /** somebody phoned about a noise: one car, no stars */
    visit(x, z) {
      const G = this.G, R = this.R.shots; if (this.stars || this.off || this.held || G.indoors) return; this.calls = (this.calls || []).filter((t) => G.time - t < R.within); this.calls.push(G.time); if (this.calls.length >= R.calls) { this.calls = []; this.report(this.R.crimes.shoot, x, z, true); G.ui.toast(R.many, 5); return; }
      if (this.check) { Object.assign(this.check, { x, z }); return; } const v = this.car(x, z); if (!v) return; const u = this.adopt(v); this.check = u.spot = { x, z, t: 0, u, stay: R.stay, out: false }; G.ui.toast(R.coming, 6); if (!G.save.flags.checked) { G.save.flags.checked = 1; G.ticks.push(((t) => (dt) => { t -= dt; if (t > 0) return false; if (this.check) G.ui.toast(R.tip, 7); return true; })(6)); }
    },
    /** a car some way off, up a road that leads there */
    car(x, z) {
      const G = this.G, P = G.player.pos, L = []; for (const e of G.map.edges) { if (e.shut || e.len < 30) continue; for (let s = 12; s < e.len - 10; s += 18) { G.map.at(e, s, 0, _p); const d = Math.hypot(_p.x - x, _p.z - z), q = Math.hypot(_p.x - P.x, _p.z - P.z); if (d > 90 && d < 230 && q > 70 && !(G.sees(_p.x, _p.y + 1, _p.z) && q < 130)) L.push([Math.abs(d - 140) + Math.random() * 40, e, s]); } } if (!L.length) return null; L.sort((a, b) => a[0] - b[0]);
      for (const [, e, s] of L.slice(0, 12)) { const q = G.map.at(e, s, 0, {}), t = Math.atan2(q.tx, q.tz), way = Math.abs(wrap(Math.atan2(x - q.x, z - q.z) - t)) < Math.PI / 2 ? 1 : -1, r = G.map.at(e, s, way * (e.median / 2 + e.lane * 0.5), {}); if (G.fleet.list.some((v) => Math.hypot(v.pos.x - r.x, v.pos.z - r.z) < 8)) continue; return G.fleet.spawn(this.us ? 'policeus' : 'police', { x: r.x, z: r.z, y: r.y, yaw: way > 0 ? t : t + Math.PI }); } return null;
    },
    /** they look around. Did they see you, near the place or with something in your hand? */
    glance(dt) {
      const G = this.G, K = this.check, R = this.R.shots, u = K && K.u; if (!K) return; if (this.stars || this.off || G.indoors || !this.units.includes(u)) { this.over(); return; } K.t += dt; const P = G.player, men = this.cops.filter((c) => c.unit === u && !c.ko && c.state !== 'down');
      if (this.cops.some((c) => c.unit === u && c.ko)) { this.over(); this.report(this.R.crimes.cop, P.pos.x, P.pos.z); return; } if (!u.crew && !K.out) { K.out = true; K.stay = R.stay; if (men[0]) G.people.bark(men[0], 'coplisten', true); } if (K.out && !K.home) { K.stay -= dt; if (K.stay <= 0) { K.home = true; for (const c of men) { c.done = 9; c.seek = null; } } } if (K.t > 100 || (K.home && !men.length)) { this.over(R.nothing); return; }
      K.scan = (K.scan || 0) - dt; if (K.scan > 0) return; K.scan = 0.25; const gun = !P.car && ST.Arms.isGun(G.fight.now) && (G.fight.aim || G.fight.show > 0 || G.time - (this.shotT || -99) < 4), close = hop(P.pos, K) < R.near; if (!(gun || close) || !this.look()) { K.see = 0; return; } K.see = (K.see || 0) + 0.25; if (K.see < (gun ? 0.25 : 0.75)) return; this.over(); this.seen = true; this.report(gun ? this.R.crimes.shoot : this.R.crimes.spotted, P.pos.x, P.pos.z); G.ui.toast(gun ? R.gun : R.saw, 5);
    },
    over(say) { const K = this.check; this.check = null; if (!K) return; K.u.spot = null; if (!this.stars) { K.u.done = 1; for (const c of this.cops) if (c.unit === K.u) { c.done = 9; c.seek = null; } } if (say && !this.stars) this.G.ui.toast(say, 5); },
  });
  const upd = P0.update; P0.update = function (dt) { this.glance(dt); return upd.call(this, dt); };
  const clr = P0.clear; P0.clear = function () { this.check = null; this.calls = []; return clr.call(this); };
})();

/* Six extra story missions that sit beside the main thirty-three, each with its own marker, and what they leave behind: a lab that pays
   and a family that remembers. The missions are data (data/extra.json); this file finds them, starts them, and adds the few verbs they need. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, clamp, esc } = ST, STOP = ST.STOP, M = ST.Missions.prototype, V3 = T.Vector3, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const wrapM = (k, f) => { const old = M[k]; M[k] = function (...a) { return f.call(this, old, ...a); }; };

  class Extra {
    constructor(G) { this.G = G; this.R = G.data.extra; this.t = 0; this.wait = 12; this.near = new Set(); }
    get S() { return this.G.save; }
    did(id) { return this.S.missions.includes(id); }
    /** 'open', 'done', 'late' (the story moved on without you) or 'shut' */
    state(m) { return this.did(m.id) ? 'done' : !this.did(m.since) ? 'shut' : m.until && this.did(m.until) ? 'late' : 'open'; }
    /** the ones standing on a corner somewhere, right now */
    get open() { const Q = this.G.missions; if (Q.now || this.G.away) return []; const L = []; for (const m of this.R.missions) if (this.state(m) === 'open') { const p = (this.spots = this.spots || {})[m.id] || (this.spots[m.id] = Q.pos(m.start)); L.push({ ...m, x: p.x, z: p.z }); } return L; }
    clear() {}
    update(dt) {
      const G = this.G; if ((this.t -= dt) > 0) return; this.t = 1; if (G.busy || G.missions.now || G.scene_) return; const P = G.focus, L = G.indoors ? [] : this.open; const here = new Set();
      for (const m of L) { if (!m.giver || hop(m, P) > 90) continue; const id = 'giver_' + m.id; here.add(id); if (!G.people.actors[id]) G.people.actor(id, m.giver, ...m.stand).char.pose.arms = m.arms || 'phone'; } for (const id of this.near) if (!here.has(id) && G.people.actors[id]) G.people.dismiss(id); this.near = here;
      // one message for each, once, and never two at a time
      if (G.indoors || (G.dlg && G.dlg.lock) || G.police.stars || (this.wait -= 1) > 0) return; const m = L.find((q) => q.call && !this.S.flags['call_' + q.id]); if (!m) return; this.wait = 45; this.S.flags['call_' + m.id] = 1; G.phone.text(...m.call); setTimeout(() => G.playing && !G.missions.now && G.ui.toast(this.R.say.open.replace('%n', m.title), 6), 2500); G.dirty();
    }
    /** a code brought you here */
    begin(id) { const G = this.G; if (G.player.car) G.player.leave(true); G.rooms.leave(); G.missions.start(id, this.did(id)); }
    /** the list in the phone */
    rows(now) { const R = this.R.say; return `<h3>${esc(R.head)}</h3>` + this.R.missions.map((m) => { const s = this.state(m), on = now && now.id === m.id; return `<div class="item ${on ? 'hot' : ''}"><div><b>${esc(m.title)}</b><span>${on ? 'Under way' : s === 'done' ? `Done. ${m.paid || `${ST.money(m.reward)} earned`}` : s === 'open' ? esc(m.ask) : s === 'late' ? esc(R.late) : m.since[0] === 'x' ? `Opens after “${esc(this.R.missions.find((q) => q.id === m.since).title)}”` : `Opens after Mission ${+m.since.slice(1)}`}</span></div>${now ? '' : s === 'done' ? `<button class="small" data-again="${m.id}">Replay</button>` : s === 'open' ? `<button class="small" data-show="${m.id}">Show me</button>` : s === 'late' ? `<button class="small" data-late="${m.id}">Remember</button>` : ''}</div>`; }).join(''); }
    wire(e, phone) { const G = this.G; e.querySelectorAll('[data-show]').forEach((b) => (b.onclick = () => { const m = this.open.find((q) => q.id === b.dataset.show); phone.close(); if (m) G.maps.pin(m.x, m.z); })); e.querySelectorAll('[data-late]').forEach((b) => (b.onclick = () => { phone.close(); if (G.police.stars) { G.ui.toast('Lose the police first.'); return; } this.begin(b.dataset.late); })); }
  }
  ST.Extra = Extra;

  // ---------------------------------------------------------------- the mission engine learns to look in two places
  /** every mission you could walk up to */
  M.standing = function () { const a = this.waiting(), L = this.G.sides ? this.G.sides.open : []; return a ? [a, ...L] : L; };
  M.find = function (P) { const m = this.standing().find((q) => hop(q, P) < 3); return m ? { label: `Start: ${m.title}`, run: () => this.start(m.id) } : null; };
  ST.MapUI && (ST.MapUI.prototype.pin = function (x, z) { this.way = { x, z, y: 0 }; this.G.save.way = this.way; this.G.sound.play('goal'); this.replan(true); });
  wrapM('putCar', function (old, c, fresh) { const H = this.now && this.now.def.hues; if (H && H[c[0]]) (this.hues = this.hues || {})[this.now.id + c[0]] = H[c[0]]; return old.call(this, c, fresh); });
  wrapM('done', function (old) { const d = this.now.def; if (d.extra && d.respect && !this.now.replay) this.G.save.respect += d.respect; old.call(this); });
  wrapM('restore', function (old, s, all) { if (s.gear && all) this.gear_(s.gear); old.call(this, s.soft && !all && this.G.indoors && this.G.indoors.id === s.room ? { ...s, room: null } : s, all); if (s.room === 'trap') { const D = ST.SETS.trap; if (s.doors !== undefined) D.doors.forEach((q, i) => { q.to = i < s.doors ? 1 : 0; q.a = q.to; q.box.off = !!q.to; }); D.taken = !!s.taken; } });

  Object.assign(M, {
    /** things somebody hands you before it gets loud */
    gear_(L) { const G = this.G, S = G.save, F = G.fight; for (const [id, n] of L) { if (id === 'vest') { S.armour = Math.max(S.armour || 0, n); continue; } if (!F.own(id)) F.give(id, { quiet: true, hold: false }); const a = F.ammo(id); if (a) { a[0] = Math.max(a[0], F.items[id].clip); a[1] = Math.max(a[1], n); } } G.dirty(); },
    async do_gear(s) { const G = this.G; this.gear_(s.give); if (s.heal) G.player.health = Math.min(100, G.player.health + s.heal); if (s.hold) G.fight.equip(s.hold, true); G.sound.play('grab'); if (s.text) G.ui.toast(s.text, 5); },
    async do_patch(s) { const P = this.G.player; if (s.fix) { const v = this.cars[s.fix[0]]; if (!v || v.gone || v.dead || v.hp < 40) this.putCar(s.fix, true); else v.hp = 100; } if (P.health > 99) return; P.health = Math.min(100, P.health + s.n); this.G.sound.play('eat'); this.G.ui.toast(s.text, 3.5); },
    /** a door that is about to have a bad day */
    async do_opens(s) {
      const G = this.G, P = G.player, D = ST.SETS[G.indoors.id || 'trap'] || ST.SETS.trap, q = (D.doors || ST.SETS.trap.doors)[s.n], p = G.rooms.spot(s.at); if (s.cast) this.putCast(s.cast); let went = false; G.offerAct = () => (!P.busy && hop(P.pos, p) < 1.9 ? { label: s.label || 'Kick it open', run: () => (went = true) } : null);
      try { await this.until(() => { G.setGoal({ x: p.x, z: p.z, y: 0, r: 1.2, text: s.text }); return went; }); } finally { G.offerAct = null; G.setGoal(null); } P.head = P.yaw = p.yaw; if (s.soft) { G.sound.play('door'); q.to = 1; q.box.off = true; if (s.toast) G.ui.toast(s.toast, 5); await this.sleep(0.5); return; } G.sound.play('snap'); G.sound.play('boom', { v: 0.35 }); G.shake = 0.5; q.to = 1; q.box.off = true; G.fx.burst(p.x + Math.sin(p.yaw) * 1.4, 1.2, p.z + Math.cos(p.yaw) * 1.4, 16, { speed: 3.4, size: 0.12, up: 2, color: 0x8a6a4a }); await this.sleep(0.25);
    },
    /** the thing you came for */
    async do_loot(s) {
      const G = this.G, P = G.player, p = this.pos(s.at); let went = false; G.offerAct = () => (!P.car && hop(P.pos, p) < (s.r || 1.9) ? { label: s.label, run: () => (went = true) } : null); try { await this.until(() => { G.setGoal({ x: p.x, z: p.z, y: 0, r: 1, text: s.text }); return went; }); } finally { G.offerAct = null; G.setGoal(null); }
      G.sound.play('grab'); if (s.set) { const [room, key] = s.set.split('.'); ST.SETS[room][key] = true; } if (s.banner) { G.sound.play('passed'); G.ui.banner('', ...s.banner, 'done', 3); await this.sleep(1.8); }
    },
  });
  void V3; void clamp; void pick; void STOP;
})();

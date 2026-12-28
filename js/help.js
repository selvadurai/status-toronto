/* A part of a mission that keeps beating you. Every failed try makes it a little softer (G.hard in game.js), and after a few of them
   you may walk round it. The numbers and the words are in data/settings.json, "stuck". */
(function () {
  'use strict';
  const ST = window.ST, STOP = ST.STOP, M = ST.Missions.prototype;
  /** what still has to happen when a part is skipped: things you get, choices you make, clothes, seasons and endings */
  const KEPT = {
    give(s) { return this.do_give({ ...s, banner: null }); }, choice(s) { return this.do_choice(s); }, gear(s) { return this.do_gear({ give: s.give }); }, dress(s) { return this.do_dress(s); }, outfit(s) { return this.do_outfit({ ...s, say: null }); },
    wipe(s) { if (s.season || s.grown) return this.do_wipe(s); if (s.outfit) this.G.wear(s.outfit); }, bill(s) { const S = this.G.save; if (this.now.replay) return; this.G.pay(-Math.min(S.cash, s.amount)); if (s.flag) S.flags[s.flag] = (S.flags[s.flag] || 0) + s.amount; }, files() { const S = this.G.save; S.files = this.G.data.ministry.files.map((f) => f.id); }, home(s) { return this.do_home(s); }, dues(s) { return this.do_dues(s); }, ending(s) { return this.do_ending(s); },
  };
  Object.defineProperties(M, Object.getOwnPropertyDescriptors({
    /** one more failed try at the part since the last checkpoint */
    tried() { const at = this.cp ? this.cp.i : -1, T = this.tries; if (this.now) this.tries = { id: this.now.id, at, n: T && T.id === this.now.id && T.at === at ? T.n + 1 : 1 }; },
    /** how often this part was tried and lost */
    get again() { const T = this.tries; return T && this.now && T.id === this.now.id && T.at === (this.cp ? this.cp.i : -1) ? T.n : 0; },
    get stuck() { const K = this.G.data.settings.stuck; return !!this.now && (this.again >= K.after || (this.partT || 0) > K.sec); },
    offer() {
      const G = this.G, K = G.data.settings.stuck, L = [[K.again, () => this.retry()], [K.skip, () => this.skip()]]; if (G.save.difficulty !== 'easy') L.push([K.easy, () => { G.save.difficulty = 'easy'; G.dirty(); G.ui.toast(K.eased, 5); this.retry(); }]);
      G.setPaused(true); G.ui.choice(K.title.replace('%n', this.again + 1), K.says[this.again % K.says.length], L);
    },
    /** go on from the next checkpoint, as if this part went well */
    async skip() {
      const G = this.G, K = G.data.settings.stuck; if (!this.now || G.busy) return; const old = this.now, L = old.def.steps, kit = this.cp && this.cp.kit; let i = old.i, at = null, out = false; G.police.clear(); if (!old.dead) this.halt(); G.stats.skips = (G.stats.skips || 0) + 1; this.tries = null; this.partT = 0;
      G.busy = true; await G.ui.wipe(K.wipe[0], K.wipe[1], () => { this.clean(); G.fight.clear(); if (kit) G.fight.back(kit); G.player.health = 100; }); G.busy = false; const run = (this.now = { ...old, dead: false });
      try {
        for (; i < L.length; i++) { const s = L[i]; if (!this.fits(s)) continue; if (this.now !== run || run.dead) return; if (s.do === 'check') { this.cp = { i, step: s, kit: G.fight.keep() }; if (!run.replay) { G.save.check = { id: run.id, i }; G.saveSoon(); } G.busy = true; await G.ui.wipe('', '', () => this.restore(s, true)); G.busy = false; if (this.now === run && !run.dead) this.play(i + 1); return; } run.i = i; if (s.do === 'outside') out = true; if (['outside', 'goto', 'use'].includes(s.do) && s.at) at = s.at; else if (s.do === 'cut' && s.player) at = s.player; else if (s.do === 'room') { out = false; at = null; } const f = KEPT[s.do]; if (f) await f.call(this, s); }
        if (this.now !== run || run.dead) return; if (!G.indoors && (run.def.id.startsWith('fs') || G.player.pos.y > 6)) at = run.def.start || (L.find((s) => s.do === 'check' && s.player) || {}).player || at; const p = at && !this.inside(at) ? this.pos(at) : null; if (G.indoors && (out || p)) G.rooms.leave(); if (p && !G.indoors) { G.player.warp(p.x, p.z, p.yaw || 0); G.settle(); } else if (G.indoors) { G.rooms.leave(); G.settle(); } this.done();
      } catch (e) { if (e !== STOP) throw e; }
    },
    inside(at) { return typeof at === 'string' && at.startsWith('room.'); },
  }));
})();

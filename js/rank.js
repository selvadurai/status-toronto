/* Your rank in this city: the bar in the corner, from Basement to King of Toronto, with the next gift written on it.
   Points come from numbers the game keeps anyway, so an old save already has some. The names, the gifts and what everything is worth: data/rank.json. */
(function () {
  'use strict';
  const ST = window.ST, $ = (id) => document.getElementById(id), { esc } = ST, money = (n) => ST.money(n), GAP = 5;

  class Rank {
    constructor(G) {
      this.G = G; this.R = G.data.rank; this.L = this.R.ranks; this.t = 0; this.wait = 2; this.plus = 0;
      const e = (this.el = document.createElement('button')); e.id = 'rank'; e.innerHTML = '<b></b><span aria-hidden="true"><i></i><i></i><i></i></span><em><u></u><small></small></em><s hidden></s>'; e.onclick = () => this.open();
      const s = (this.slip = document.createElement('div')); s.id = 'slip'; s.hidden = true; const row = $('tr').querySelector('.row'); row.after(e); e.append(s);
    }
    get S() { return this.G.save; }
    get mem() { return this.S.rank; }
    get at() { return this.L[this.mem ? this.mem.lvl : 0]; }
    get next() { return this.L[(this.mem ? this.mem.lvl : 0) + 1]; }
    level(xp) { let i = 0; while (this.L[i + 1] && xp >= this.L[i + 1].at) i++; return i; }
    /** what a gift is worth to you now: 0 until you have it */
    has(k) { const n = this.mem ? this.mem.lvl : 0; let v = 0; for (let i = 0; i <= n; i++) if (this.L[i].give && this.L[i].give[k]) v = this.L[i].give[k]; return v; }
    /** a price, after your good name has been mentioned */
    price(n, k = 'food') { return Math.max(1, Math.round(n * (1 - this.has(k)))); }
    open() { const G = this.G; if (G.phone.on && G.phone.app === 'hustle') { G.phone.close(); return; } if (G.phone.on || G.missions.now && G.dlg) return; G.daily.tab = 1; G.phone.open('hustle'); }

    // ---------------------------------------------------------------- points
    /** the numbers that count */
    count() { const S = this.S, t = S.stats, r = S.rydr; return { missions: S.missions.length, respect: S.respect || 0, seen: S.seen.length, deliveries: r.deliveries || 0, rides: r.rides || 0, ...Object.fromEntries(['mogs', 'races', 'chills', 'matches', 'fish', 'sets', 'arcade', 'sixes', 'subways', 'flights'].map((k) => [k, t[k] || 0])) }; }
    add(n) { if (!(n > 0) || !this.mem) return; this.mem.xp += n; this.plus += n; this.show = 2.4; this.G.dirty(); this.draw(); }
    event(k) { const n = this.R.events[k]; if (n && this.G.playing) this.add(n); }
    /** a save this file has not seen before */
    meet() {
      this.of = this.S; this.was = this.count(); this.plus = 0; this.wait = 6; this.slip.hidden = true; if (!this.mem) { let xp = 0; for (const k in this.was) xp += Math.max(0, Math.min(this.was[k] * this.R.gives[k], this.R.start[k] || 1e9)); this.S.rank = { xp: Math.round(xp), lvl: 0, day: this.S.day }; }
    }

    // ---------------------------------------------------------------- going up
    give(g) { const G = this.G, S = this.S; if (g.cash) G.pay(g.cash); if (g.outfit && !S.wardrobe.includes(g.outfit)) S.wardrobe.push(g.outfit); if (g.ride) G.rideCheck(true); if (g.daily) this.mem.day = S.day; }
    rise(to) {
      const G = this.G, U = this.R.ui, M = this.mem, from = M.lvl; for (let i = from + 1; i <= to; i++) { M.lvl = i; if (this.L[i].give) this.give(this.L[i].give); } const q = this.at, n = this.next; G.sound.play('passed');
      if (to - from > 1) G.ui.banner(U.old, q.name, n ? U.oldline.replace('%s', n.next) : U.top, 'done', 6); else { G.ui.banner(U.small, q.name, U.gift.replace('%s', q.next), 'done', 5.4); G.sleep(5600).then(() => G.playing && this.of === this.S && G.ui.toast(q.say, 7)); }
      const e = this.el; e.classList.remove('rise'); void e.offsetWidth; e.classList.add('rise'); G.store(true); this.draw();
    }
    /** nobody is talking, nothing is on fire, no other banner is up */
    get calm() { const G = this.G; return !G.busy && !G.scene_ && !G.locked && !G.dlg && !G.paused && $('banner').hidden && !G.phone.on && !G.surprise.now && !G.missions.lessonOn; }

    // ---------------------------------------------------------------- the bar
    draw() {
      const M = this.mem, e = this.el; if (!M) return; const q = this.at, n = this.next, k = n ? Math.min(1, (M.xp - q.at) / (n.at - q.at)) : 1, set = (el, t) => { if (el.textContent !== t) el.textContent = t; }; set(e.children[0], q.name); const m = e.children[2]; m.firstChild.style.width = Math.max(3, k * 100) + '%'; set(m.lastChild, n ? this.R.ui.next.replace('%s', n.next) : this.R.ui.top);
      const s = e.children[3]; s.hidden = !(this.show > 0); if (this.show > 0) set(s, '+' + Math.round(this.plus)); const D = this.G.daily.done; [...e.children[1].children].forEach((b, i) => b.classList.toggle('on', i < D)); e.setAttribute('aria-label', `${q.name}. ${m.lastChild.textContent}. ${D} of 3 challenges done.`);
    }
    /** a strip of paper under the bar: a challenge that moved */
    note(text, done) { const s = this.slip; s.textContent = text; s.className = done ? 'done' : ''; s.hidden = true; void s.offsetWidth; s.hidden = false; this.slipT = done ? 5 : 3.2; }
    page() {
      const U = this.R.ui, M = this.mem, n = this.next, q = this.at; return `<p class="lead">${esc(U.lead)}</p><div class="rankhead"><b>${esc(q.name)}</b><span>${n ? U.of.replace('%a', Math.round(M.xp).toLocaleString('en-CA')).replace('%b', n.at.toLocaleString('en-CA')) : U.top}</span><i><u style="width:${n ? Math.min(100, ((M.xp - q.at) / (n.at - q.at)) * 100) : 100}%"></u></i></div>` + this.L.map((r, i) => `<div class="item ${i === M.lvl ? 'hot' : i > M.lvl ? 'later' : ''}"><div><b>${i + 1}. ${esc(r.name)}</b><span>${r.next ? esc(r.next[0].toUpperCase() + r.next.slice(1)) : esc(r.say)}</span></div><span class="rtick">${i === M.lvl ? U.now : i < M.lvl ? '✓' : r.at.toLocaleString('en-CA')}</span></div>`).join('') + `<p style="margin-top:12px">${esc(U.how)}</p>`;
    }
    clear() {}
    update(dt) {
      const G = this.G; if (this.of !== this.S) this.meet(); if (this.show > 0 && (this.show -= dt) <= 0) { this.plus = 0; this.draw(); } if (this.slipT > 0 && (this.slipT -= dt) <= 0) this.slip.hidden = true; if ((this.t -= dt) > 0) return; this.t = 0.4; const now = this.count(); let n = 0; for (const k in now) { const d = now[k] - this.was[k]; if (d > 0) n += Math.min(d, k === 'seen' ? 12 : 1e6) * this.R.gives[k]; } this.was = now; if (n) this.add(n);
      const M = this.mem, d = this.has('daily'); if (d && this.S.day > M.day && G.world.hour >= 6 && G.world.hour < 23 && this.calm) { M.day = this.S.day; G.pay(d); G.sound.play('till'); G.ui.toast(this.R.ui.daily.replace('%s', money(d)), 5); }
      const to = this.level(M.xp); if (to > M.lvl) { this.wait = this.calm ? this.wait - 0.4 : Math.max(this.wait, 1.2); if (this.wait <= 0) { this.wait = GAP; this.rise(to); } } else this.wait = Math.max(this.wait - 0.4, 0.8); this.draw();
    }

    // ---------------------------------------------------------------- Vik
    async valet() { const G = this.G, V = this.R.valet, v = G.rides.gold; if (G.indoors || G.extras.some((e) => e.up === true)) { G.ui.toast('No signal here. There never is.'); return; } if (v && G.player.car === v) { G.ui.toast('You are sitting in it.'); return; } if (v && G.fleet.list.includes(v)) { G.strays.delete(v); G.fleet.remove(v); } const P = G.player.pos, y = G.rig.yaw, q = G.missions.nearCurb([P.x - Math.sin(y) * 14, P.z - Math.cos(y) * 14]); G.clearSpot(q.x, q.z, 4); G.sound.horn((G.rides.gold = G.owned('gold', q.x, q.z, q.yaw))); G.ui.toast(V.text, 5); }
  }
  ST.Rank = Rank;
})();

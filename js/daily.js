/* Hustle: three challenges a day, on the phone and as three little boxes on the rank bar. All three done: a bonus and a tiffin box.
   A list that is not finished waits for you; nobody loses anything by staying away. The challenges themselves: data/daily.json. */
(function () {
  'use strict';
  const ST = window.ST, { pick, esc } = ST, money = (n) => ST.money(n), num = (n) => Math.round(n).toLocaleString('en-CA'), dig = (o, path) => path.split('.').reduce((a, k) => (a ? a[k] : 0), o) || 0;

  class Daily {
    constructor(G) { this.G = G; this.R = G.data.daily; this.D = Object.fromEntries(this.R.list.map((d) => [d.id, d])); this.t = 0; this.tab = 0; this.said = 0; }
    get S() { return this.G.save; }
    get mem() { return this.S.daily; }
    /** the game starts asking once you have a phone, a job and nowhere to be */
    get open() { return this.S.missions.includes('m02'); }
    get done() { const M = this.mem; return M ? M.list.filter((q) => q.done).length : 0; }
    get scale() { return 1 + this.S.missions.length / this.R.steps; }
    get today() { return new Date().toDateString(); }
    get twice() { return !this.mem || this.mem.real !== this.today; }
    round(n) { return Math.round(n / 50) * 50; }
    pay(d) { return this.round(this.R.pay[d.lvl - 1] * this.scale); }
    get bonus() { return this.round(this.R.bonus * this.scale) * (this.twice ? 2 : 1); }

    // ---------------------------------------------------------------- choosing
    fits(d) { const S = this.S, G = this.G, q = d.need; if (!q) return true; return !((q.m && S.mission < q.m) || (q.season && !q.season.includes(G.world.season)) || (q.rod && !G.fishing.mem.rods.length) || (q.after === 'fares' && !G.fares.open)); }
    one(lvl, not) { const L = this.R.list.filter((d) => d.lvl === lvl && !not.includes(d.id) && this.fits(d)); return { id: (pick(L) || this.R.list.find((d) => d.lvl === lvl)).id, p: 0 }; }
    /** three new ones. The last three do not come straight back */
    deal() { const S = this.S, M = this.mem, old = M ? M.list.map((q) => q.id) : [], first = !M; S.daily = { day: S.day, list: first ? ['eat', 'clean', 'five'].map((id) => ({ id, p: 0 })) : [1, 2, 3].map((l) => this.one(l, old)), real: M ? M.real : '', sets: M ? M.sets : 0, swap: 0 }; this.snap = null; this.G.phone.note('hustle'); this.G.dirty(); return first; }
    swap(i) { const M = this.mem, q = M.list[i]; if (!q || q.done || M.swap === this.S.day) return; M.swap = this.S.day; M.list[i] = this.one(this.D[q.id].lvl, M.list.map((k) => k.id)); this.snap = null; this.G.sound.play('swing', { v: 0.5 }); this.G.ui.toast(this.R.text.swapped, 3); this.G.dirty(); this.page(); }

    // ---------------------------------------------------------------- counting
    move(q, n, mute) {
      const d = this.D[q.id]; if (q.done || !(n > 0)) return; const was = q.p; q.p = Math.min(d.n, q.p + n); this.G.dirty(); if (q.p >= d.n) return this.finish(q); if (mute) return; const half = d.n > 20 ? Math.floor((q.p / d.n) * 2) > Math.floor((was / d.n) * 2) : Math.floor(q.p) > Math.floor(was); if (half) this.G.rank.note(`${d.text}: ${this.left(q)}`);
    }
    left(q) { const d = this.D[q.id], p = Math.min(q.p, d.n), k = (n) => (d.unit === 'm' ? (n / 1000).toFixed(n % 1000 && n < 1e4 ? 1 : 0) : num(n)); return d.unit === '$' ? `$${num(p)} of $${num(d.n)}` : `${k(p)} of ${k(d.n)}${d.unit === 'm' ? ' km' : d.unit ? ' ' + d.unit : ''}`; }
    finish(q) {
      const G = this.G, T = this.R.text, d = this.D[q.id], n = this.pay(d); q.done = 1; q.p = d.n; G.pay(n); G.rank.add(this.R.xp[d.lvl - 1]); G.sound.play('goal'); G.sound.play('coin'); G.rank.note(T.done.replace('%t', d.text).replace('%n', money(n)), true); if (this.mem.list.every((k) => k.done)) this.wait = 5.5; G.store(true); G.rank.draw();
    }
    /** the lid comes off */
    box() {
      const G = this.G, S = this.S, L = this.R.tiffin.filter((b) => (b.ammo ? Object.keys(S.ammo || {}).length : b.charm ? S.mission >= 6 : b.outfit ? this.shirt() : true)); let r = Math.random() * L.reduce((a, b) => a + b.w, 0), b = L[0]; for (const q of L) { b = q; if ((r -= q.w) <= 0) break; }
      let n = ''; if (b.cash) { n = this.round(b.cash * this.scale); G.pay(n); n = money(n); } if (b.health) { G.player.health = 100; G.player.fuel = Math.max(G.player.fuel || 0, 180); if (G.stores.full < 80) G.stores.full = 80; } if (b.ammo) for (const id in S.ammo) { const w = G.fight.items[id]; if (w && Array.isArray(S.ammo[id])) S.ammo[id] = [w.clip, Math.max(S.ammo[id][1], w.reserve || w.clip * 3)]; } if (b.xp) G.rank.add(b.xp); if (b.charm) S.flags.charm = S.day; if (b.outfit) { const id = this.shirt(); S.wardrobe.push(id); n = G.data.clothing.outfits[id].name; } return b.text.replace('%n', n);
    }
    shirt() { const O = this.G.data.clothing.outfits, L = Object.keys(O).filter((id) => O[id].price && O[id].price < 1000 && !this.S.wardrobe.includes(id)); return L[this.S.day % (L.length || 1)]; }
    reward() { const G = this.G, M = this.mem, T = this.R.text, n = this.bonus; M.paid = 1; M.sets = (M.sets || 0) + 1; M.real = this.today; G.pay(n); G.rank.add(this.R.all); const b = this.box(); G.sound.play('passed'); G.ui.banner(T.won, '+' + money(n), T.wonline.replace('+%n. ', '').replace('%b', b), 'done', 6.5); M.got = b; G.store(true); }
    event(k, v) {
      const M = this.mem; if (!M || !this.open) return; for (const q of M.list) { const d = this.D[q.id]; if (!d || q.done || d.event !== k) continue; if (d.of && !d.of.includes(v)) continue; if (d.min && !(v >= d.min)) continue; if (d.is && !(d.is === 'five' ? v && v.stars >= 5 : v && v[d.is])) continue; this.move(q, 1); }
    }
    clear() {}
    update(dt) {
      const G = this.G, S = this.S; if (!this.open) return; if (this.wait > 0) { if (G.rank.calm && (this.wait -= dt) <= 0) this.reward(); return; } if ((this.t -= dt) > 0) return; const h = 0.3; this.t = h; if (G.missions.now && !this.mem) return;
      const M = this.mem; if (!M || (M.paid && S.day > M.day && G.world.hour >= this.R.morning)) { if (!G.rank.calm || G.missions.now) return; const first = this.deal(); if (first) G.phone.text(this.R.text.from, this.R.text.first); G.rank.note(this.R.text.fresh); G.rank.draw(); return; }
      if (this.of !== S) { this.of = S; this.snap = null; M.list = M.list.map((q) => (this.D[q.id] ? q : this.one(1, []))); if (!M.paid && M.list.every((q) => q.done)) this.wait = 4; }
      const was = this.snap || {}, now = {}; for (const q of M.list) {
        const d = this.D[q.id]; if (q.done) continue; if (d.speed) { const v = G.player.car; if (v && !v.spec.air && v.kmh > q.p) { q.p = Math.min(d.n, Math.floor(v.kmh)); if (v.kmh >= d.speed) this.finish(q); } continue; }
        const key = d.stat || d.clean, path = d.save, cur = key ? S.stats[key] || 0 : path ? dig(S, path) : null; if (cur === null) continue; now[q.id] = cur; if (d.clean) { const b = S.stats[d.bad] || 0; now[q.id + '!'] = b; if (was[q.id + '!'] !== undefined && b > was[q.id + '!']) { if (q.p > d.n * 0.15) G.rank.note(`${d.text}: 0 of ${d.n / 1000} km`); q.p = 0; continue; } } if (was[q.id] !== undefined) this.move(q, path === 'bottles' ? (cur > was[q.id] ? 1 : 0) : cur - was[q.id]);
      }
      this.snap = now;
    }

    // ---------------------------------------------------------------- the app
    page(F = this.G.phone) {
      const G = this.G, T = this.R.text, M = this.mem, U = G.rank.R.ui, tabs = `<div class="ptabs two">${[T.tab, U.tab].map((n, i) => `<button class="small ${this.tab === i ? 'on' : ''}" data-ht="${i}">${n}</button>`).join('')}</div>`; let b;
      if (this.tab === 1) b = G.rank.page(); else if (!M) b = `<p class="lead">${esc(T.lead)}</p><p>${esc(T.more)}</p>`; else {
        const all = M.list.every((q) => q.done), can = M.swap !== this.S.day; b = `<p class="lead">${esc(all ? T.over : T.lead)}</p>` + M.list.map((q, i) => { const d = this.D[q.id]; return `<div class="item chal ${q.done ? 'ok' : ''}"><div><b>${q.done ? '✓ ' : ''}${esc(d.text)}</b><span>${esc(d.say)}</span><i><u style="width:${Math.min(100, (q.p / d.n) * 100)}%"></u></i><small>${q.done ? T.paid : this.left(q)} · ${money(this.pay(d))}</small></div>${q.done || !can ? '' : `<button class="small" data-swap="${i}">${T.swap}</button>`}</div>`; }).join('');
        b += `<div class="item ${M.paid ? 'ok' : 'hot'} chal"><div><b>${M.paid ? '✓ ' : ''}${T.bonus}</b><span>${esc(M.paid ? 'In the tiffin box: ' + (M.got || '') : T.bonusline.replace('%n', money(this.bonus)))}</span></div><span class="tri big"><i class="${this.done > 0 ? 'on' : ''}"></i><i class="${this.done > 1 ? 'on' : ''}"></i><i class="${this.done > 2 ? 'on' : ''}"></i></span></div><p style="margin-top:12px">${esc(M.paid ? T.more : this.twice ? T.double : T.used)}</p>`;
      }
      const e = F.frame(U.app, tabs + b, 'hustle'); e.querySelectorAll('[data-ht]').forEach((k) => (k.onclick = () => { this.tab = +k.dataset.ht; G.sound.play('ui'); this.page(); })); e.querySelectorAll('[data-swap]').forEach((k) => (k.onclick = () => this.swap(+k.dataset.swap))); const hot = this.tab === 1 && e.querySelector('.item.hot'); if (hot) { const s = e.querySelector('.scroll'); s.scrollTop = Math.max(0, hot.offsetTop - s.offsetTop - 150); }
    }
  }
  ST.Daily = Daily;
})();

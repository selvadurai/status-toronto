/* The dead, and their pockets. Somebody who gets shot does not get up again: the body stays for a while, and you can search it once for
   money and belongings. Knock people out with your fists and they still get up. Who carries what, and what it is worth: data/loot.json. */
(function () {
  'use strict';
  const ST = window.ST, { pick, esc } = ST, money = (n) => ST.money(n), hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  class Loot {
    constructor(G) { this.G = G; this.R = G.data.loot; this.spared = new Set(this.R.spared); this.looks = this.R.who.map(([re, k]) => [new RegExp(re), k]); this.list = []; this.t = 0; }
    get S() { return this.G.save; }
    /** what you are carrying around that is not yours: { thing: how many } */
    get bag() { return this.S.loot || (this.S.loot = {}); }
    get worth() { const B = (this.S && this.S.loot) || {}; let n = 0; for (const k in B) if (this.R.things[k]) n += B[k] * this.R.things[k][1]; return n; }

    // ---------------------------------------------------------------- the bodies
    /** can this person die? The story still needs a few of them */
    mortal(p) { return !this.spared.has(p.look); }
    /** somebody is not getting up */
    lay(p) {
      const G = this.G, C = G.people.crowd, i = C.indexOf(p); if (i >= 0) C.splice(i, 1); p.room = G.indoors || null; p.born = G.time; this.list.push(p); if (p.cop) G.police.fallen(p);
      if (this.S && !this.S.flags.pockets) { this.S.flags.pockets = 1; G.ticks.push(((t) => (dt) => { t -= dt; if (t > 0) return false; if (G.playing) G.ui.toast(this.R.first, 7); return true; })(1.6)); }
    }
    away(p) { const i = this.list.indexOf(p), A = this.G.people.actors; if (i >= 0) this.list.splice(i, 1); if (p.gone) return; if (p.actor && A[p.actor] === p) { if (this.G.indoors && p.room === this.G.indoors) this.G.ruckus.hide(p); else this.G.people.dismiss(p.actor); } else this.G.people.remove(p); }
    clear() { for (const p of this.list.slice()) this.away(p); }
    update(dt) {
      if (!this.list.length || (this.t -= dt) > 0) return; this.t = 0.5; const G = this.G, B = this.R.body, f = G.focus, here = G.indoors || null, M = !!G.missions.now, sees = (p) => G.sees(p.pos.x, p.pos.y + 0.4, p.pos.z);
      for (const p of this.list.slice()) { if (p.gone || p.room !== here) { this.away(p); continue; } const d = hop(p.pos, f); if (p.actor && M) { if (d > 130) this.away(p); } else if (d > B.far || (G.time - p.born > B.stay && d > 6 && !sees(p))) this.away(p); }
      const most = B.most[G.q.people < 12 ? 0 : 1], L = this.list.filter((p) => !(p.actor && M)); if (L.length > most) { const p = L.find((q) => !sees(q)) || L.find((q) => q.searched) || L[0]; if (sees(p)) G.fx.burst(p.pos.x, p.pos.y + 0.3, p.pos.z, 10, { size: 0.3, speed: 1.6, up: 1, color: 0xf3f1ea }); this.away(p); }
    }

    // ---------------------------------------------------------------- the pockets
    /** how far you are from a body, all of it: they lie on their backs, head away from where they faced */
    gap(b, p) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw), k = Math.max(0, Math.min(1.7, -((p.x - b.pos.x) * s + (p.z - b.pos.z) * c))); return Math.hypot(p.x - b.pos.x + s * k, p.z - b.pos.z + c * k); }
    find(p) { let b = null, best = this.R.reach; for (const q of this.list) { if (q.searched || q.gone || q.deadT < 0.7 || Math.abs(q.pos.y - p.y) > 1.3) continue; const d = this.gap(q, p); if (d < best) { best = d; b = q; } } return b && { label: this.R.label, run: () => this.search(b) }; }
    kind(b) { if (b.cop) return 'cop'; if (b.troop) return 'soldier'; const q = this.looks.find(([re]) => re.test(b.look)); if (q) return q[1]; if (b.crew) return 'crew'; const d = this.G.map.districtAt(b.pos.x, b.pos.z); return (!this.G.indoors && d && this.R.places[d.id]) || 'street'; }
    search(b) {
      const G = this.G, R = this.R, S = this.S, P = G.player, F = G.fight, K = R.kinds[this.kind(b)], X = (ST.CAST[b.look] || {}).extras || {}, got = []; b.searched = true;
      P.yaw = Math.atan2(b.pos.x - Math.sin(b.yaw) * 0.7 - P.pos.x, b.pos.z - Math.cos(b.yaw) * 0.7 - P.pos.z); P.arms = 'offer'; G.ticks.push(((t) => (dt) => { t -= dt; if (t > 0) return false; if (P.arms === 'offer') P.arms = null; return true; })(0.8));
      const cash = Math.random() < R.broke ? 0 : Math.round(K.cash[0] + (K.cash[1] - K.cash[0]) * Math.pow(Math.random(), 1.6)); if (cash) { G.pay(cash); got.push(money(cash)); }
      const arm = this.weapon((b.gun || b.club || {}).id || K.gun); if (arm) got.push(arm); b.arm(null);
      const wears = [X.chain === 1 ? 'chain' : X.chain === 2 ? 'bigchain' : '', X.headphones ? 'headphones' : '', X.necklace ? 'necklace' : '', X.plush ? 'plush' : '', X.earrings && Math.random() < 0.5 ? 'earrings' : ''].filter(Boolean); if (Math.random() < K.things) wears.push(pick(K.list));
      let eaten = 0, sells = 0; for (const k of wears) { const [name, price, food] = R.things[k], J = G.closet.jewels; if (food) { P.health = Math.min(100, P.health + food); eaten += food; got.push(`${name} (+${food} health)`); } else if (G.data.malls.queencentre.ice[k] && !J.includes(k)) { S.jewels = [...J, k]; got.push(R.home.replace('%s', name)); } else { if (price) { this.bag[k] = (this.bag[k] || 0) + 1; sells++; } got.push(name); } }
      G.sound.play(cash ? 'coin' : 'grab'); if (eaten) G.sound.play('eat'); G.stats.searched = (G.stats.searched || 0) + 1; G.ui.toast(got.length ? R.took.replace('%s', got.length > 1 ? `${got.slice(0, -1).join(', ')} and ${got[got.length - 1]}` : got[0]) : pick(R.none), 6);
      if (sells && !S.flags.fence) { S.flags.fence = 1; G.ticks.push(((t) => (dt) => { t -= dt; if (t > 0) return false; if (G.playing) G.ui.toast(R.tip, 7); return true; })(3)); } G.event('loot', b); G.dirty();
    }
    /** what they had in their hand, with whatever is left in it */
    weapon(id) {
      const F = this.G.fight, d = id && F.items[id], R = this.R; if (!d || d.slot === 'gadget') return ''; const word = d.name.replace(/^(A|Mom['’]s) /, '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()); const had = F.own(id), n = F.clip(id) ? Math.max(1, Math.round(F.clip(id) * (0.3 + Math.random() * 0.5))) : 0; if (had) { if (!n) return ''; F.give(id, { hold: false, quiet: true, rounds: n }); return R.rounds.replace('%n', n).replace('%s', word); }
      const home = !!this.S.equipped[d.slot]; F.give(id, { hold: false, quiet: true, home: true }); if (n) this.S.ammo[id] = [n, 0]; const name = `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`; return home ? R.home.replace('%s', name) : name;
    }

    // ---------------------------------------------------------------- the people who buy such things
    offer() { const B = this.bag, n = this.worth, q = this.R.sell; if (!n) return ''; const L = Object.keys(B).filter((k) => B[k] && this.R.things[k]).map((k) => this.R.things[k][0] + (B[k] > 1 ? ` ×${B[k]}` : '')); return `<div class="item hot" style="margin-bottom:12px"><div><b>${esc(q.title)}</b><span>${esc(L.join(', '))}</span></div><button class="small" data-loot>${esc(q.word)}<br>${money(n)}</button></div>`; }
    wire(again) { const b = document.querySelector('#panel [data-loot]'); if (b) b.onclick = () => { const G = this.G, n = this.worth; if (!n) return; this.S.loot = {}; G.pay(n); G.sound.play('till'); G.dirty(); G.store(true); G.ui.toast(`“${pick(this.R.sell.done)}”`, 5); again(); }; }
  }
  ST.Loot = Loot;
})();

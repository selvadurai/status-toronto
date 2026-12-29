/* Cheats. Type the word while playing, or put it in the Codes box in the pause menu. The words are in data/codes.json under cheats.
   A half-typed word hides its own letters from the game, and anything the first letters set off is put back. */
(function () {
  'use strict';
  const ST = window.ST;
  class Cheats {
    constructor(G) { this.G = G; this.R = G.data.codes.cheats; this.on = {}; this.buf = ''; this.at = 0; addEventListener('keydown', (e) => this.key(e), true); }
    get S() { return this.G.save; }
    /** switched-on cheats last until the game is left */
    clear() {}
    end() { if (this.on.jet) this.G.jet.wear(false); if (this.on.snow) this.snow(false); this.on = {}; this.buf = ''; this.G.traffic.none = false; }
    key(e) {
      const G = this.G, T = e.target, k = e.key && e.key.length === 1 ? e.key.toLowerCase() : ''; if (!G.playing || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !/[a-z0-9]/.test(k) || (T && /^(INPUT|TEXTAREA|SELECT)$/.test(T.tagName)) || (G.ui.panelOn && G.ui.panelOn !== 'pause')) return;
      const now = performance.now(), W = Object.keys(this.R.words); let b = now - this.at > 1600 ? k : this.buf + k; while (b && !W.some((w) => w.startsWith(b)) && !ST.TIMEWORD.test(b)) b = b.slice(1); this.at = now; if (b.length === 1) this.was = { hand: this.S.hand, phone: G.phone.on, map: G.maps.on, panel: G.ui.panelOn, stance: G.player.stance }; this.buf = b; if (b.length > 3 || (b.length > 2 && !/[wasd]/.test(k))) { e.preventDefault(); e.stopImmediatePropagation(); }
      if (/^time\d{1,4}/.test(b)) { clearTimeout(this.late); const go = () => { if (this.buf !== b || !G.playing || G.busy) return; const at = G.wait.read(b); this.back(); if (at === null || at < 0) { G.sound.play('no'); G.ui.toast(G.data.wait.set.wrong, 5); } else G.wait.set(at); }; if (/m$/.test(b)) go(); else this.late = setTimeout(go, 1100); }
      if (this.R.words[b]) { this.back(); this.use(b); }
    }
    /** the letters of the word also pressed keys: undo that */
    back() {
      const G = this.G; this.buf = ''; const u = this.was || {}; if (G.phone.on && !u.phone) G.phone.close(); if (G.maps.on && !u.map) G.ui.close(); if (G.ui.panelOn && !u.panel) { G.ui.shut(); G.setPaused(false); } if (this.S.hand !== u.hand) G.fight.equip(u.hand, true); G.player.stance = u.stance; G.controls.clear(); if (G.ui.panelOn === 'pause') { G.ui.shut(); G.setPaused(false); }
    }
    /** do what the word says */
    use(w) {
      const G = this.G, q = this.R.words[w], S = this.S; if (!q || !G.playing) return false; let line = q.text; if (q.toggle) { const on = (this.on[q.do] = !this.on[q.do]); line = on ? q.text : q.off; } if (this[q.do](!!this.on[q.do]) === false) return false; S.usedCheats = true; G.sound.play(q.toggle && !this.on[q.do] ? 'close' : 'passed'); G.ui.banner(q.toggle && !this.on[q.do] ? this.R.ended : this.R.title, q.name, line, 'done', 4.5); G.dirty(); G.store(true); G.event('cheat', w); return true;
    }
    ammo() {}
    lives(on) { if (on) this.G.player.health = 100; }
    cash() { this.G.pay(100000); }
    swag() { this.G.wear('swag'); }
    /** every weapon there is, full. The best of each kind goes in your hands, the rest go home */
    arms() {
      const G = this.G, F = G.fight, S = this.S, best = {}; for (const id in F.items) { const d = F.items[id]; if (['fists', 'snowball', 'sold_sign', 'chappal'].includes(id) || !d.slot) continue; if (!F.own(id)) S.armoury.push(id); if (F.clip(id)) S.ammo[id] = d.slot === 'throwable' ? [d.clip, 0] : [d.clip, Math.max(d.reserve || 0, d.clip * 4)]; if (d.special === 'breaks_after_15_hits') S.ammo[id] = 15; const n = d.damage || 0; if (!best[d.slot] || n > best[d.slot][1]) best[d.slot] = [id, n]; }
      for (const s in best) { if (S.equipped[s] || s === 'gadget') continue; const id = best[s][0]; S.armoury = S.armoury.filter((q) => q !== id); S.equipped[s] = id; } if (F.own('drone') === false) S.armoury.push('drone'); S.equipped.gadget = S.equipped.gadget || 'drone'; S.armoury = S.armoury.filter((q) => q !== S.equipped.gadget); S.items.chute = 1; F.shown = undefined;
    }
    stars() { const P = this.G.police; P.clear(); P.setStars(0); }
    coffee() { const G = this.G, P = G.player; G.stores.eat({ health: 15, fuel: 45 }); if (!P.car && !P.air) { P.char.hold(ST.makeCoffee(), 'L'); setTimeout(() => P.char && P.char.hold(null, 'L'), 5000); } }
    /** the garrison thinks you belong. If you are standing in the middle of it, it also puts the phone down */
    nomil(on) { const G = this.G, N = G.north, P = G.player; N.said = false; if (!on) return; for (const id of N.men) { const a = G.people.actors[id]; if (a && a.mad && !a.ko) N.ease(a); } if (N.at(P.pos)) { G.police.clear(); G.police.setStars(0); } }
    /** the dating app thinks you are somebody. So does the street */
    charm() { const G = this.G; this.S.flags.charm = this.S.day; if (this.S.match) this.S.match.dk = -1; G.match.wait = 6; G.phone.note('pyaar'); }
    /** the armoury door, for good, and its shelves are full again. The keypad in Mission 30 gives up too */
    vault() { this.S.flags.vault = 1; delete this.S.flags.raid; }
    /** something happens to you, now. Not in the middle of something else */
    fun() { const G = this.G, Q = G.surprise, car = !!G.player.car; if (Q.now || !Q.free) return false; for (let i = 0; i < 12; i++) if (Q.begin(Q.next(car))) return true; return false; }
    /** one rank up, with what comes with it */
    rise() { const K = this.G.rank, n = K.R.ranks.find((r) => r.at > K.mem.xp); if (!n) return false; K.add(n.at - K.mem.xp); }
    tank() { return this.G.army.gift('tank'); }
    fighter() { return this.G.army.gift('jet'); }
    snow(on) { const G = this.G, W = G.world; W.setSeason(on ? 'winter' : this.S.season); W.setWeather(on ? 'storm' : 'clear'); G.weatherT = on ? 240 : 120; }
    jet(on) { this.G.jet.wear(on); }
    traffic(on) { const T = this.G.traffic; T.none = on; if (on) T.clear(); }
    update() { const G = this.G; if (this.on.ammo) this.fill(); if (this.on.snow && !G.indoors && G.world.season !== 'winter') G.world.setSeason('winter'); }
    fill() { const F = this.G.fight, id = F.id, a = F.clip(id) ? F.ammo(id) : null; if (a) { a[0] = id === 'snowball' ? 10 : F.now.clip; F.reloadT = 0; } else if (F.now.special === 'breaks_after_15_hits') this.S.ammo[id] = 15; }
    /** cannot be WASTED. Can still be arrested */
    spare() { const G = this.G; if (!this.on.lives) return false; G.player.health = 100; if (G.boats.wet) G.boats.wet.t = 0; if (!G.sound.limit('spare', 9000)) { G.sound.play('chime'); G.ui.toast(ST.pick(this.R.spared), 4); } return true; }
  }
  ST.Cheats = Cheats;
})();

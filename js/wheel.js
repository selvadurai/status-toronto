/* The weapon wheel. Hold the button, time slows, point at a slice, let go. At home the same wheel is the armoury. Also the little picture of
   what is in your hand, and the crosshair. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp } = ST, $ = (id) => document.getElementById(id), PI = Math.PI, _v = new T.Vector3();
  const LIKE = { melee: 'cricket_bat', pistol: 'pistol_9mm', smg: 'micro_smg', shotgun: 'pump_shotgun', rifle: 'hunting_rifle', assault: 'ak_rifle', sniper: 'sniper_rifle', heavy: 'rocket_launcher', throwable: 'chappal', gadget: 'camera' };
  const set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  /** a fist, drawn by hand */
  const fist = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#2a170c'; g.fillStyle = '#c4732f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-34 + i * 17, -26 + (i === 0 || i === 3 ? 4 : 0), 17, 34, 8); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(-34, 0, 68, 26, 11); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-40, -6, 44, 17, 8); g.fill(); g.stroke(); g.fillStyle = '#8f2c3a'; g.beginPath(); g.roundRect(-26, 26, 52, 14, 4); g.fill(); g.stroke(); g.restore(); };

  class Wheel {
    constructor(G) {
      this.G = G; this.on = false; this.sel = 0; this.el = $('wheel'); this.cv = this.el.querySelector('canvas'); this.g = this.cv.getContext('2d'); const gun = $('gun'); let t = 0; this.from = null;
      gun.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { gun.setPointerCapture(e.pointerId); } catch (x) {} this.from = { x: e.clientX, y: e.clientY, id: e.pointerId, far: false }; clearTimeout(t); t = setTimeout(() => { if (this.from) { this.open(); this.from.held = true; } }, 200); });
      gun.addEventListener('pointermove', (e) => { const f = this.from; if (!f || !this.on) return; const x = e.clientX - f.x, y = e.clientY - f.y; if (Math.hypot(x, y) > 26) { f.far = true; this.point(x, y); } });
      const up = () => { clearTimeout(t); const f = this.from; this.from = null; if (!f) return; if (!f.held) G.fight.cycle(1); else if (f.far) this.close(true); }; gun.addEventListener('pointerup', up); gun.addEventListener('pointercancel', up);
      addEventListener('pointermove', (e) => { if (!this.on || this.from || this.arm) return; const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) > r.width * 0.12) this.point(x, y); });
      this.cv.addEventListener('click', (e) => { if (!this.on) return; const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) > r.width * 0.16) { const o = this.sel; this.point(x, y); if (this.arm) { if (o === this.sel) this.flick(1); } else this.close(true); } });
      this.el.querySelector('[data-more]').onclick = () => this.flick(1); this.el.querySelector('[data-less]').onclick = () => this.flick(-1); this.el.querySelector('[data-done]').onclick = () => this.close(true); this.bag = this.el.querySelector('.bag'); this.bag.children[0].onclick = () => { G.stores.mask(); this.carry(); }; this.bag.children[1].onclick = () => { G.stores.jar(); this.carry(); };
    }
    get slot() { return ST.Fight.SLOTS[this.sel]; }
    /** the two things that are not weapons: a mask and Mom's achaar */
    carry() { const I = this.G.save.items, k = this.G.controls, t = this.G.touch, [m, j] = this.bag.children; m.hidden = !I.mask || this.arm; j.hidden = !(I.achaar > 0) || this.arm; m.innerHTML = `${this.G.save.mask ? 'Mask off' : 'Mask on'}${t ? '' : ` <kbd>${k.name('mask')}</kbd>`}`; j.innerHTML = `Achaar ×${I.achaar}${t ? '' : ` <kbd>${k.name('jar')}</kbd>`}`; }
    /** what can go in a slice */
    list(slot) { const F = this.G.fight; if (!this.arm) return F.options(slot); const S = this.G.save, L = Object.values(F.items).filter((d) => d.slot === slot && d.id !== 'fists' && F.own(d.id)).map((d) => d.id); return L.length ? [...L, null] : []; }
    /** what each slice is showing */
    fill() { const F = this.G.fight; this.at = {}; for (const s of ST.Fight.SLOTS) { const L = this.list(s), cur = this.arm ? this.G.save.equipped[s] || null : F.now.slot === s ? F.id : this.G.save.equipped[s] && F.can(this.G.save.equipped[s]) ? this.G.save.equipped[s] : L[0]; this.at[s] = Math.max(0, L.indexOf(cur)); } }
    open(arm) {
      const G = this.G; if (this.on || !G.playing || (!arm && (G.paused || G.busy || G.locked || G.scene_ || G.phone.on || (G.indoors && !G.stores.now) || (G.dlg && G.dlg.lock) || (G.police && G.police.held)))) return; this.on = true; this.arm = !!arm; if (!arm) this.el.classList.remove('arm'); else { this.el.classList.add('arm'); G.setPaused(true); } this.sel = Math.max(0, ST.Fight.SLOTS.indexOf(G.fight.now.slot)); this.fill(); this.el.hidden = false; const d = this.el.querySelector('[data-done]'); d.textContent = arm ? 'Done' : 'Use this'; this.size(); this.draw(); this.carry(); G.sound.play('open', { v: 0.5 }); G.event('wheel');
    }
    close(use) {
      if (!this.on) return; const G = this.G, F = G.fight; this.on = false; this.el.hidden = true; if (this.arm) { this.arm = false; G.setPaused(false); F.shown = undefined; if (!F.own(F.id) || !(Object.values(G.save.equipped).includes(F.id) || F.id === 'fists' || F.id === 'snowball')) G.save.hand = 'fists'; G.store(true); G.sound.play('close'); return; } const id = this.list(this.slot)[this.at[this.slot]]; if (use && id) F.equip(id); else G.sound.play('close', { v: 0.4 });
    }
    point(x, y) { let a = Math.atan2(x, -y); if (a < 0) a += 2 * PI; const n = Math.round(a / (PI / 5)) % 10; if (n !== this.sel) { this.sel = n; this.G.sound.play('ui', { v: 0.5 }); this.draw(); } }
    flick(d) { const s = this.slot, L = this.list(s); if (L.length < 2) return; this.at[s] = (this.at[s] + d + L.length) % L.length; if (this.arm) { const S = this.G.save, id = L[this.at[s]], old = S.equipped[s]; if (old) S.armoury.push(old); delete S.equipped[s]; if (id) { S.armoury = S.armoury.filter((q) => q !== id); S.equipped[s] = id; } } this.G.sound.play('ui', { v: 0.5 }); this.draw(); }
    turn(d) { this.sel = (this.sel + d + 10) % 10; this.G.sound.play('ui', { v: 0.5 }); this.draw(); }
    size() { const side = innerHeight <= 520 && innerWidth > innerHeight, D = Math.min(620, innerWidth - 16, innerHeight - (side ? 12 : this.arm || document.body.classList.contains('istouch') ? 76 : 16)), r = Math.min(2, devicePixelRatio || 1); this.D = D; this.cv.width = this.cv.height = D * r; this.cv.style.width = this.cv.style.height = D + 'px'; this.g.setTransform(r, 0, 0, r, 0, 0); }
    /** make the drawings ahead of time, one at a time */
    warm() { const L = Object.values(LIKE); clearInterval(this.wt); this.wt = setInterval(() => { const id = L.pop(); if (!id) { clearInterval(this.wt); return; } ST.Arms.pic(id); }, 260); }
    draw() {
      const g = this.g, D = this.D, c = D / 2, R = c - 7, r = R * 0.43, F = this.G.fight, step = PI / 5; g.clearRect(0, 0, D, D); g.lineJoin = 'round';
      ST.Fight.SLOTS.forEach((s, i) => {
        const a = i * step - PI / 2, L = this.list(s), id = L[this.at[s]], on = i === this.sel, ok = !!id, out = on ? R : R - 9; g.beginPath(); g.arc(c, c, out, a - step / 2 + 0.018, a + step / 2 - 0.018); g.arc(c, c, r, a + step / 2 - 0.045, a - step / 2 + 0.045, true); g.closePath(); g.fillStyle = on ? (ok ? '#f3b429' : '#d9c9a3') : ok ? '#fbf1d8' : 'rgba(236,217,176,.55)'; g.fill(); g.lineWidth = on ? 6 : 4; g.strokeStyle = '#2a170c'; g.stroke();
        const m = (r + out) / 2 + 2, x = c + Math.cos(a) * m, y = c + Math.sin(a) * m, w = Math.min(130, D * 0.21), k = w / 240; if (id === 'fists') fist(g, x, y - 4, w / 118); else { const p = ST.Arms.pic(id || LIKE[s]); if (!ok) { g.globalAlpha = 0.22; g.filter = 'grayscale(1)'; } g.drawImage(p, x - w / 2, y - (130 * k) / 2 - 5, w, 130 * k); g.globalAlpha = 1; g.filter = 'none'; }
        g.fillStyle = '#2a170c'; g.textAlign = 'center'; g.textBaseline = 'middle'; const am = ok && id !== 'fists' && F.ammo(id), f = Math.max(10, D * 0.022); g.font = `900 ${f}px Grandstander, sans-serif`; if (am && am.length) g.fillText(am[1] ? `${am[0]} / ${am[1]}` : String(am[0]), x, y + w * 0.3); if (L.length > 1) { g.font = `900 ${f * 0.95}px Grandstander, sans-serif`; for (let q = 0; q < L.length; q++) { g.beginPath(); g.arc(x + (q - (L.length - 1) / 2) * 9, y - w * 0.33, q === this.at[s] ? 3.6 : 2.2, 0, 7); g.fill(); } }
      });
      g.beginPath(); g.arc(c, c, r - 9, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a170c'; g.stroke();
      const s = this.slot, L = this.list(s), id = L[this.at[s]], d = id && F.items[id], q = this.el.querySelector('.mid'), a = id && id !== 'fists' && F.ammo(id), bar = (n, v) => `<i>${n}</i><u><em style="width:${Math.round(clamp(v, 0.03, 1) * 100)}%"></em></u>`, W = (r - 12) * 2; q.style.width = q.style.height = W + 'px'; q.style.fontSize = Math.max(11, D * 0.0265) + 'px'; q.style.setProperty('--h', this.arm ? '-26px' : '0px');
      const reach = d && (d.range || d.reach || 1.2), names = this.G.data.armoury.slots; q.innerHTML = d ? `<b>${ST.esc(d.name)}</b><span>${a && a.length ? `${a[0]} in hand${a[1] ? `, ${a[1]} more` : ''}` : ST.esc(d.about || (s === 'gadget' ? this.G.data.unlocks.drone.about : names[s]))}</span><div>${s === 'gadget' ? '' : bar('Hurt', Math.sqrt((d.damage * (d.pellets || 1)) / 150))}${s === 'gadget' ? '' : bar('Reach', Math.sqrt(reach / 120))}${s === 'gadget' ? '' : bar('Speed', 0.22 / Math.max(0.16, d.speed || d.fireRate || 0.5))}</div>` : `<b>${names[s]}</b><span>${this.arm && L.length ? 'Left at home' : 'Nothing here yet'}</span>`; const more = L.length > 1; for (const k of ['more', 'less']) this.el.querySelector(`[data-${k}]`).hidden = !more;
    }

    // ---------------------------------------------------------------- top right of the screen
    hud() {
      const G = this.G, F = G.fight, id = F.id, b = $('gun'), c = b.querySelector('canvas'); if (this.pic !== id) { this.pic = id; const g = c.getContext('2d'); g.clearRect(0, 0, 200, 108); if (id === 'fists') fist(g, 100, 48, 1.05); else g.drawImage(ST.Arms.pic(id), 0, 0, 200, 108); } const a = id !== 'fists' && F.clip(id) ? F.ammo(id) : null, st = id === 'stick' ? G.save.ammo.stick : 0; set(b.querySelector('b'), a ? (F.reloadT > 0 ? '…' : String(a[0])) : st ? '×' + st : ''); set(b.querySelector('small'), a && a[1] ? '/ ' + a[1] : ''); b.hidden = (!!G.indoors && !G.stores.armed) || (G.player.car && !F.now.driveBy);
    }
    cross() {
      const A = this.G.army.aim; if (A && this.G.playing && !this.G.locked && !this.on && !this.G.photoOn) { const e = $('cross'); _v.copy(A.p).project(this.G.cam); e.hidden = _v.z >= 1; e.style.transform = `translate(${((_v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((-_v.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px)`; e.className = 'far' + (A.m ? ' on' : '') + (A.wait ? ' wait' : ''); return; }
      const G = this.G, F = G.fight, e = $('cross'), d = F.now, P = G.player, on = G.playing && !G.locked && !this.on && !G.photoOn && (F.marker > 0 || ((ST.Arms.isGun(d) || d.slot === 'throwable') && (F.aim || F.show > 0) && F.free)); if (e.hidden === on) e.hidden = !on; if (!on) return; const m = F.mark; let x = innerWidth / 2, y = innerHeight / 2; if (m && !m.gone) { _v.set(m.pos.x, m.pos.y + 1.15, m.pos.z).project(G.cam); if (_v.z < 1) { x = (_v.x * 0.5 + 0.5) * innerWidth; y = (-_v.y * 0.5 + 0.5) * innerHeight; } } else if (!F.aim && !(F.show > 0)) y -= 0; e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; e.className = (F.marker > 0 ? 'hit' : '') + (m ? ' on' : '');
    }
  }
  ST.Wheel = Wheel;
})();

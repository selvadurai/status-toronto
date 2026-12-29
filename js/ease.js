/* Comfort: every menu without a mouse, sounds as words, bigger text, and thumbs that swap sides.
   Words and sizes are in data/settings.json, under "ease". */
(function () {
  'use strict';
  const ST = window.ST, { clamp } = ST, $ = (id) => document.getElementById(id);
  const PICK = 'button, input, select, textarea, [tabindex="0"]', KEY = { Escape: 'Escape', Enter: 'Enter', Space: ' ', KeyE: 'e', KeyV: 'v', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight' };
  const WAY = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, GAMES = ['dance', 'jdance', 'strip', 'date', 'roll'];
  const seen = (e) => { if (e.disabled || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };

  class Ease {
    constructor(G) { this.G = G; this.R = G.data.settings.ease; this.box = $('caps'); this.caps = []; this.fake = false; this.dir = null; this.aimed = this.cruise = false; addEventListener('pointerdown', (e) => { if (e.isTrusted) this.keys(false); }, true); document.addEventListener('focusin', () => this.ring()); addEventListener('pointermove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.keys(false); }, true); }
    /** the settings that change the page itself */
    look() {
      const o = this.G.opt, b = document.body.classList, small = Math.min(innerWidth, innerHeight) <= 560, L = small ? this.R.sizes.phone : this.R.sizes.desk; document.documentElement.style.setProperty('--ui', L[o.ui || 0]); b.toggle('bigger', !!o.ui); b.toggle('southpaw', !!o.south); if (!o.caps) this.quiet();
    }

    // ---------------------------------------------------------------- menus without a mouse
    keys(on) { if (this.on === on) return; this.on = on; document.body.classList.toggle('keynav', on); }
    /** the thing on top of the screen that has buttons */
    root() { const G = this.G; for (const id of ['panel', 'map', 'date', 'phone', 'title']) { const e = $(id); if (e && !e.hidden && e.getClientRects().length && !(id === 'phone' && G.phone.calling)) return e; } return null; }
    list(root) { return [...root.querySelectorAll(PICK)].filter(seen); }
    /** remember a button, so the same one can be found after the menu is drawn again */
    mark(root) { const a = document.activeElement; if (!a || !root.contains(a) || a === root) return null; return { data: JSON.stringify(a.dataset), text: a.textContent, i: this.list(root).indexOf(a), page: this.page(root) }; }
    page(root) { const t = root.querySelector('h2, .bar'); return root.id + '|' + (t ? t.textContent : ''); }
    find(root, m) { const L = this.list(root); if (!m || !L.length) return null; const same = m.page === this.page(root), D = same ? L.filter((e) => JSON.stringify(e.dataset) === m.data && m.data !== '{}') : []; return D.find((e) => e.textContent === m.text) || (D.length === 1 && D[0]) || (same && L.find((e) => m.text && e.textContent === m.text)) || (m.i >= 0 && same && L[Math.min(m.i, L.length - 1)]) || null; }
    first(root) { const L = this.list(root); return (this.G.ui.panelOn === 'felt' && L.find((e) => e.matches('.big'))) || L.find((e) => e.closest('.body, .scroll, .home') && e.tagName === 'BUTTON') || L.find((e) => e.closest('.body, .scroll, .home')) || L.find((e) => !e.matches('[data-close], [data-x]')) || L[0]; }
    to(e) { if (!e) return false; e.focus({ preventScroll: true }); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; }
    /** go to the nearest button in a direction */
    move(code) {
      const root = this.root(), [dx, dy] = WAY[code]; this.keys(true); if (!root) return false; this.felt(root); const L = this.list(root), a = document.activeElement; if (!L.includes(a)) return this.to(this.find(root, this.last) || this.first(root));
      if (dx && a.type === 'range') { a.value = +a.value + dx * (+a.step || 1) * Math.max(1, Math.round((a.max - a.min) / (+a.step || 1) / 20)); a.dispatchEvent(new Event('input', { bubbles: true })); return true; } if (dx && a.tagName === 'SELECT') { this.turn(a, dx); return true; }
      if (a === this.felt(root)) { const S = this.spots(), n = this.near(S[this.spot] || S[0], S, dx, dy); if (n >= 0) { this.spot = n; this.ring(); this.G.sound.play('ui', { v: 0.5 }); return true; } }
      const i = this.near(a.getBoundingClientRect(), L.map((e) => (e === a ? null : e.getBoundingClientRect())), dx, dy), best = i >= 0 ? L[i] : null; if (best && best.tagName === 'CANVAS') { const S = this.spots(), r = a.getBoundingClientRect(), x = (r.left + r.right) / 2; let b = -1, m = 1e9; S.forEach((q, j) => { const d = Math.abs((q.left + q.right) / 2 - x) + Math.abs((dy < 0 ? q.bottom - r.top : r.bottom - q.top) || 0) * 0.8; if (d < m) { m = d; b = j; } }); this.spot = Math.max(0, b); }
      if (best) { this.last = null; return this.to(best); } if (dx) return false; const s = this.scroller(root); if (s && s.scrollHeight > s.clientHeight + 4) { const t = s.scrollTop; s.scrollTop += dy * 130; if (Math.abs(s.scrollTop - t) > 2) return true; } return root.querySelector('.felt') ? false : this.to(dy > 0 ? L[0] : L[L.length - 1]);
    }
    /** which box is next in a direction? -1 when there is none */
    near(r, L, dx, dy) {
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; let best = -1, bc = 1e9; L.forEach((q, i) => { if (!q || q === r) return; const ex = (q.left + q.right) / 2, ey = (q.top + q.bottom) / 2; if ((dx ? (ex - cx) * dx : (ey - cy) * dy) < 5) return; const main = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : dy > 0 ? q.top - r.bottom : r.top - q.bottom, gap = dx ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), off = dx ? Math.abs(ey - cy) : Math.abs(ex - cx); if (main < -(dx ? r.right - r.left : r.bottom - r.top) * 0.6 || (dx && gap > 4)) return; const c = Math.max(0, main) + gap * (dy ? 0.6 : 3) + off * 0.12; if (c < bc) { bc = c; best = i; } }); return best;
    }
    /** a card table is one picture. These are the places on it you can bet on */
    spots() { const A = ST.Felt.now, c = A && A.c; if (!A || !A.spots) return []; const r = c.getBoundingClientRect(), k = r.width / A.W, j = r.height / A.H; return A.spots().map((q) => ({ left: r.left + q.x * k, top: r.top + q.y * j, right: r.left + (q.x + q.w) * k, bottom: r.top + (q.y + q.h) * j })); }
    felt(root) { const c = this.G.ui.panelOn === 'felt' && root.querySelector('.felt canvas'); if (!c) return null; const on = this.spots().length > 0; if (on) c.tabIndex = 0; else c.removeAttribute('tabindex'); return on ? c : null; }
    /** the ring round the place you are pointing at */
    ring() {
      const root = this.root(), c = root && root.id === 'panel' && root.querySelector('.felt canvas'); if (!c) return; let e = c.parentNode.querySelector('.spot'); const on = this.on && document.activeElement === c && this.felt(root); if (!on) { if (e) e.remove(); return; } if (!e) { e = document.createElement('i'); e.className = 'spot'; c.parentNode.append(e); } const S = this.spots(), q = S[(this.spot = clamp(this.spot || 0, 0, S.length - 1))], o = c.parentNode.getBoundingClientRect(), z = this.G.opt.ui ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1 : 1; Object.assign(e.style, { left: (q.left - o.left) / z + 'px', top: (q.top - o.top) / z + 'px', width: (q.right - q.left) / z + 'px', height: (q.bottom - q.top) / z + 'px' });
    }
    scroller(root) { return [...root.querySelectorAll('.body, .scroll, .home')].find((e) => e.scrollHeight > e.clientHeight + 4) || root; }
    /** the next choice in a list */
    turn(s, d) { const n = s.options.length; s.selectedIndex = (s.selectedIndex + d + n) % n; s.dispatchEvent(new Event('change', { bubbles: true })); this.G.sound.play('ui'); }
    tap() { const a = document.activeElement; if (!a || a === document.body || !a.matches(PICK)) return false; if (a.tagName === 'CANVAS') { const q = this.spots()[this.spot || 0]; if (q) a.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: (q.left + q.right) / 2, clientY: (q.top + q.bottom) / 2 })); } else if (a.tagName === 'SELECT') this.turn(a, 1); else if (a.click) a.click(); else a.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }

    // ---------------------------------------------------------------- the gamepad
    /** the small games listen for keys, so the gamepad presses them. true: somebody used it */
    key(code, up, repeat) { const e = new KeyboardEvent(up ? 'keyup' : 'keydown', { code, key: KEY[code], bubbles: true, cancelable: true, repeat: !!repeat }); this.fake = true; try { (document.activeElement || document.body).dispatchEvent(e); } finally { this.fake = false; } return e.defaultPrevented; }
    /** q: what is pressed. Returns true when a menu or a small game took it all */
    pad(q, dt, menu) {
      const G = this.G, game = GAMES.some((id) => $(id)), map = menu && G.maps.on; if (this.enter && !q.b(0)) { this.enter = false; this.key('Enter', true); }
      if (!menu && !game) { if (this.dir) { this.key(this.dir, true); this.dir = null; } if (G.fair.on || G.tram.on) { if (q.X) this.key('KeyE'); if (q.Y) this.key('KeyV'); if (q.A) this.key('Space'); } return false; } this.keys(true);
      const root = this.root(), stick = !map && G.ui.panelOn !== 'puzzle', D = q.b(12) || (stick && q.y > 0.6) ? 'ArrowUp' : q.b(13) || (stick && q.y < -0.6) ? 'ArrowDown' : q.b(14) || (stick && q.x < -0.6) ? 'ArrowLeft' : q.b(15) || (stick && q.x > 0.6) ? 'ArrowRight' : null, go = (again) => { if (!this.key(D, false, again) && root) this.move(D); };
      if (D !== this.dir) { if (this.dir) this.key(this.dir, true); this.dir = D; this.dirT = 0.36; if (D) go(); } else if (D && (this.dirT -= Math.min(dt, 0.06)) <= 0) { this.dirT = 0.11; go(true); }
      if (map) this.sail(q, dt); else if (root) { const a = document.activeElement; if (!root.contains(a) || a === root) this.to(this.find(root, this.last) || this.first(root)); else this.last = this.mark(root); if (Math.abs(q.ly) > 0.2) this.scroller(root).scrollTop += q.ly * dt * 900; if (q.L || q.R) { const T = [...root.querySelectorAll('.tabs button')], i = T.findIndex((b) => b.classList.contains('on')); if (T.length) T[(i + (q.R ? 1 : -1) + T.length) % T.length].click(); } }
      if (q.A) { this.enter = true; if (!this.key('Enter') && !this.tap() && map) G.maps.tap(innerWidth / 2, innerHeight / 2); } if (q.B || q.S) { if (map && q.B && $('map').contains(document.activeElement)) document.activeElement.blur(); else if (!this.key('Escape')) G.ui.close(); } return true;
    }
    /** move the big map: a stick or the arrow keys, with a cross in the middle to point with */
    sail(q, dt) { const M = this.G.maps, V = M.v, z = (q.rt > 0.2 ? q.rt : 0) - (q.lt > 0.2 ? q.lt : 0); if (z) M.scale(1 + z * dt * 1.8, innerWidth / 2, innerHeight / 2); if (q.x || q.y) { V.x += (q.x * dt * 620) / V.k; V.z -= (q.y * dt * 620) / V.k; M.draw(); M.hover(innerWidth / 2, innerHeight / 2); } }
    /** a key was pressed while a menu is open. true: used */
    typed(e) {
      const G = this.G, k = e.code, a = document.activeElement, W = WAY[k]; if (G.maps.on && !$('map').contains(a)) { if (W) { this.keys(true); this.sail({ x: W[0], y: -W[1], rt: 0, lt: 0 }, 0.13); return true; } if (['Equal', 'NumpadAdd', 'Minus', 'NumpadSubtract'].includes(k)) { G.maps.scale(/Equal|Add/.test(k) ? 1.35 : 0.74, innerWidth / 2, innerHeight / 2); return true; } if (k === 'Enter' && !e.repeat) { this.keys(true); G.maps.tap(innerWidth / 2, innerHeight / 2); return true; } }
      if (k === 'Enter' && a && a.tagName === 'CANVAS' && !e.repeat) return this.tap(); if (!W || (a && a.type === 'range' && W[0])) return false; return this.move(k) || true;
    }

    // ---------------------------------------------------------------- tap once instead of holding
    /** aim and gas can be switches. Called with what is really held down */
    hold(I, dt) {
      const o = this.G.opt, car = this.G.player.car; if (o.aimTap && !car) { if (I.aim && !this.aimWas) this.aimed = !this.aimed; this.aimWas = I.aim; I.aim = this.aimed; } else this.aimed = this.aimWas = false;
      if (o.gasTap && car && !car.spec.air) { const g = I.gas > 0.4; if (g && !this.gasWas) this.cruise = !this.cruise; this.gasWas = g; if (I.brake > 0.3) this.cruise = false; if (this.cruise) I.gas = 1; else if (g) I.gas = 0; } else this.cruise = this.gasWas = false; if (this.lit !== (this.aimed ? 1 : 0) + (this.cruise ? 2 : 0)) { this.lit = (this.aimed ? 1 : 0) + (this.cruise ? 2 : 0); $('t-aim').classList.toggle('stay', this.aimed); $('t-gas').classList.toggle('stay', this.cruise); }
    }
    let() { this.aimed = this.cruise = this.aimWas = this.gasWas = false; }

    // ---------------------------------------------------------------- sounds as words
    /** a sound was played. Say so, and point at it */
    hear(k, o) {
      const G = this.G; if (!G.opt.caps || !G.playing) return; const W = this.R.sounds[k]; if (!W || (o.v !== undefined && o.v < 0.12)) return; let turn = null; if (o.x !== undefined) { const a = G.sound.at(o.x, o.z), c = G.focus, dx = o.x - c.x, dz = o.z - c.z, y = G.rig.yaw; if (a.v < 0.04) return; if (Math.hypot(dx, dz) > 4) turn = Math.round((Math.atan2(-dx * Math.cos(y) + dz * Math.sin(y), dx * Math.sin(y) + dz * Math.cos(y)) * 180) / Math.PI / 45) * 45; }
      let q = this.caps.find((c) => c.w === W); if (!q) { q = { w: W, e: document.createElement('span') }; q.e.innerHTML = '<i></i><b></b>'; q.e.lastChild.textContent = W; this.box.append(q.e); this.caps.push(q); while (this.caps.length > 4) this.caps.shift().e.remove(); } q.t = 2.2; q.e.firstChild.hidden = turn === null; if (turn !== null) q.e.firstChild.style.transform = `rotate(${turn}deg)`;
    }
    quiet() { for (const c of this.caps) c.e.remove(); this.caps.length = 0; }
    /** on a small screen the words go under whatever is already at the top */
    place() { if ((this.pt = (this.pt || 0) - 1) > 0 || !this.caps.length) return; this.pt = 6; const s = this.box.style; if (!this.G.touch || document.body.classList.contains('scene')) { s.top = s.bottom = ''; return; } let y = innerHeight * (innerWidth > innerHeight ? 0.16 : 0.27); for (const id of ['toasts', 'teach', 'radio']) { const r = $(id).getBoundingClientRect(); if (r.height && r.top < innerHeight * 0.6) y = Math.max(y, r.bottom + 8); } s.bottom = 'auto'; s.top = Math.round(y) + 'px'; }
    update(dt) { this.place(); for (let i = this.caps.length - 1; i >= 0; i--) { const c = this.caps[i]; c.t -= dt; c.e.classList.toggle('out', c.t < 0.35); if (c.t <= 0) { c.e.remove(); this.caps.splice(i, 1); } } }
  }
  ST.Ease = Ease;
})();

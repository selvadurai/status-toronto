/* Keyboard and mouse, thumbs, or a gamepad. Every key can be changed. */
(function () {
  'use strict';
  const ST = window.ST, { clamp } = ST, $ = (id) => document.getElementById(id);
  const KEYS = { up: ['KeyW', 'Forward, gas'], down: ['KeyS', 'Back, brake'], left: ['KeyA', 'Left'], right: ['KeyD', 'Right'], run: ['ShiftLeft', 'Run'], jump: ['Space', 'Jump, vault, climb'], hand: ['Space', 'Handbrake'], duck: ['KeyC', 'Crouch, crawl'], act: ['KeyE', 'Do it, get in, get out'], horn: ['KeyH', 'Horn'], phone: ['KeyP', 'Phone'], map: ['KeyM', 'Map'], yes: ['KeyY', 'Take an order'], no: ['KeyN', 'Turn an order down'], behind: ['KeyB', 'Look behind'], pause: ['Escape', 'Pause'] };
  const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }, NICE = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', Backspace: 'Bksp', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Quote: "'", Backslash: '\\' };
  const PADNAME = { act: 'X', jump: 'A', hand: 'A', duck: 'B', horn: 'B', run: 'LB', phone: 'Up', yes: 'Right', no: 'Left', map: 'View', pause: 'Menu', up: 'RT', down: 'LT' };

  class Controls {
    constructor(G) { this.G = G; this.down = new Set(); this.stick = null; this.look = null; this.touchOn = {}; this.runOn = false; this.pad = null; this.was = {}; this.bind(); this.labels(); }
    code(k) { return this.G.opt.keys[k] || KEYS[k][0]; }
    name(k, key) { if (this.pad && !key) return PADNAME[k] || k; const c = this.code(k); return NICE[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '); }
    list() { return Object.entries(KEYS).filter(([k]) => k !== 'pause').map(([k, v]) => [k, v[1]]); }
    listen(k, done) { this.catching = { k, done }; }
    reset() { this.G.opt.keys = {}; this.G.keepOpt(); this.labels(); }
    labels() { $('b-phone').querySelector('kbd').textContent = this.name('phone'); $('b-pause').querySelector('kbd').textContent = this.name('pause'); }
    /** the right words for how you are playing */
    lesson(id) { const L = this.G.data.lessons[id]; if (!L) return ''; return (this.pad ? L.pad : this.G.touch ? L.touch : L.key).replace(/\{(\w+)\}/g, (_, k) => this.name(k, true)); }
    is(k) { return this.down.has(this.code(k)) || (k === 'run' && this.down.has('ShiftRight') && this.code('run') === 'ShiftLeft') || Object.entries(ARROWS).some(([a, b]) => b === k && this.down.has(a)); }
    clear() { this.down.clear(); this.stick = this.look = null; this.touchOn = {}; $('stick').hidden = true; document.querySelectorAll('.pad.on').forEach((b) => b.id !== 't-run' && b.classList.remove('on')); }

    bind() {
      const G = this.G, c = $('view'), st = $('stick'), knob = st.firstElementChild, wake = () => G.sound.unlock();
      addEventListener('keydown', (e) => {
        if (this.catching) { e.preventDefault(); const q = this.catching; this.catching = null; if (e.code !== 'Escape') { G.opt.keys[q.k] = e.code; G.keepOpt(); this.labels(); } q.done(); return; } const T = e.target; if (T && (T.tagName === 'TEXTAREA' || (T.tagName === 'INPUT' && T.type !== 'range') || T.tagName === 'SELECT')) { if (e.code === 'Escape') T.blur(); return; } if (e.metaKey || e.ctrlKey || e.altKey) return; wake(); this.pad = null; const k = e.code, inMenu = G.ui.panelOn || G.maps.on || !G.playing;
        if (inMenu) { if (k === 'Escape' || (G.maps.on && k === this.code('map'))) { if (!e.repeat) G.ui.close(); } else if (['ArrowDown', 'ArrowUp'].includes(k) && !(T && T.type === 'range')) { e.preventDefault(); this.focus(k === 'ArrowDown' ? 1 : -1); } return; } if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); if (e.repeat) return; if (G.touch && !this.keyed) { this.keyed = true; G.touch = false; G.ui.touch(false); } this.down.add(k); this.press(Object.keys(KEYS).filter((q) => this.code(q) === k), k);
      });
      addEventListener('keyup', (e) => this.down.delete(e.code)); addEventListener('blur', () => this.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.clear(); G.hide(); } }); addEventListener('pagehide', () => G.hide()); c.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
      c.addEventListener('pointerdown', (e) => {
        wake(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (e.pointerType === 'touch' && !G.touch) { G.touch = true; this.keyed = false; G.ui.touch(); } if (!G.playing) return; if (G.phone.on && !G.phone.must) G.phone.close(); if (G.dlg && G.dlg.lock) { G.advance(); return; } try { c.setPointerCapture(e.pointerId); } catch (x) {}
        if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.46 && e.clientY > innerHeight * 0.3 && !this.stick && !G.photoOn) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; st.hidden = false; st.style.left = e.clientX + 'px'; st.style.top = e.clientY + 'px'; knob.style.transform = ''; return; } if (!this.look) this.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
      });
      c.addEventListener('pointermove', (e) => {
        const s = this.stick, l = this.look; if (s && s.id === e.pointerId) { let x = e.clientX - s.x, y = e.clientY - s.y; const d = Math.hypot(x, y), R = 52; s.far = d > R * 1.12; if (d > R) { x *= R / d; y *= R / d; } s.dx = x / R; s.dy = -y / R; knob.style.transform = `translate(${x}px, ${y}px)`; return; } if (l && l.id === e.pointerId) { const k = (e.pointerType === 'touch' ? 0.0062 : 0.0046) * G.opt.sens, dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY; G.turn(dx * k, dy * k * (G.opt.flip ? -1 : 1)); }
      }); const up = (e) => { if (this.stick && this.stick.id === e.pointerId) { this.stick = null; st.hidden = true; } if (this.look && this.look.id === e.pointerId) this.look = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', (e) => { e.preventDefault(); G.zoom(Math.sign(e.deltaY)); }, { passive: false });
      for (const [id, k, once] of [['t-jump', 'jump', 1], ['t-duck', 'duck', 1], ['t-gas', 'up'], ['t-brake', 'down'], ['t-hand', 'hand'], ['t-horn', 'horn', 1], ['t-out', 'act', 1]]) { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} this.touchOn[k] = true; if (once) this.press([k]); }); const off = () => { b.classList.remove('on'); this.touchOn[k] = false; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); } $('t-run').addEventListener('pointerdown', (e) => { e.preventDefault(); this.runOn = !this.runOn; $('t-run').classList.toggle('on', this.runOn); });
    }
    /** something was pressed just now */
    press(L, code) {
      const G = this.G, has = (k) => L.includes(k), car = G.player.car; if (code === 'Escape' || has('pause')) { if (G.photoOn) G.photo(false); else if (!G.ui.close()) G.ui.pause(); return; } if (G.busy) return; if (G.photoOn) { if (has('jump') || has('act')) G.snap(); return; } if (G.dlg && G.dlg.lock) { if (has('act') || has('jump') || code === 'Enter') G.advance(); return; }
      if (has('phone')) { G.phone.toggle(); return; } if (has('map')) { G.openMap(); return; } if (G.phone.on && G.phone.calling && (has('act') || code === 'Enter')) { G.phone.answer(); return; } if (has('yes')) G.jobs.take(); if (has('no')) G.jobs.pass(); if (has('act') || code === 'Enter') G.act(); if (car) { if (has('horn')) G.horn(); } else { if (has('jump')) G.I.jump = true; if (has('duck')) G.I.duck = true; } if (has('run') && G.opt.runHold) this.runOn = !this.runOn;
    }
    /** what the player is asking for, right now */
    read(dt) {
      const G = this.G, I = G.I, s = this.stick, t = this.touchOn; this.poll(dt); const p = this.gp || { x: 0, y: 0, lt: 0, rt: 0 }; I.x = clamp((this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0) + (s ? s.dx : 0) + p.x, -1, 1); I.y = clamp((this.is('up') ? 1 : 0) - (this.is('down') ? 1 : 0) + (s ? s.dy : 0) + p.y, -1, 1); I.run = (G.opt.runHold ? this.runOn : this.is('run')) || (G.touch && this.runOn) || !!(s && s.far) || !!p.run; I.steer = clamp((this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0) + (s ? Math.sign(s.dx) * Math.pow(Math.abs(s.dx), 1.4) : 0) + p.x, -1, 1); I.gas = Math.max(this.is('up') || t.up ? 1 : 0, p.rt); I.brake = Math.max(this.is('down') || t.down ? 1 : 0, p.lt); I.hand = (this.is('hand') && !!G.player.car) || !!t.hand || !!p.hand; I.behind = this.is('behind'); if (G.phone.on && G.touch) I.x = I.y = I.steer = 0;
    }
    poll(dt) {
      const G = this.G; let g = null; try { g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find((q) => q && q.connected && q.mapping === 'standard'); } catch (e) {} if (!g) { this.gp = null; return; } const dz = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84), b = (i) => g.buttons[i] && g.buttons[i].pressed, val = (i) => (g.buttons[i] ? g.buttons[i].value : 0), hit = (i) => { const n = b(i), o = this.was[i]; this.was[i] = n; return n && !o; }; if (g.buttons.some((q) => q.pressed) || g.axes.some((a) => Math.abs(a) > 0.4)) { if (!this.pad) { this.pad = true; G.sound.unlock(); this.labels(); } }
      this.gp = { x: dz(g.axes[0]), y: -dz(g.axes[1]), rt: val(7), lt: val(6), run: b(4) || b(10), hand: b(0) && !!G.player.car }; const lx = dz(g.axes[2]), ly = dz(g.axes[3]), menu = G.ui.panelOn || G.maps.on || !G.playing || (G.phone.on && !G.phone.calling); if ((lx || ly) && !menu) G.turn(lx * dt * 2.7 * G.opt.sens, ly * dt * 1.7 * G.opt.sens * (G.opt.flip ? -1 : 1));
      const A = hit(0), B = hit(1), X = hit(2), up = hit(12), dn = hit(13), le = hit(14), ri = hit(15), view = hit(8), st = hit(9); if (menu) { if (up || le) this.focus(-1); if (dn || ri) this.focus(1); if (A && document.activeElement && document.activeElement.click) document.activeElement.click(); if (B || st) G.ui.close(); return; }
      if (st) this.press(['pause'], 'Escape'); if (view) this.press(['map']); if (A) this.press(['jump']); if (X) this.press(['act']); if (B) this.press([G.player.car ? 'horn' : 'duck']); if (up) this.press(['phone']); if (ri) this.press(['yes']); if (le) this.press(['no']);
    }
    /** move between buttons without a mouse */
    focus(d) { const G = this.G, root = !$('panel').hidden ? $('panel') : !$('map').hidden ? $('map') : !$('phone').hidden ? $('phone') : $('title'), L = [...root.querySelectorAll('button, input, select, textarea')].filter((e) => !e.disabled && e.offsetParent); if (!L.length) return; const i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length].focus(); }
    /** light up touch buttons that do something here */
    pads() { const G = this.G; $('t-run').classList.toggle('on', this.runOn); }
  }
  ST.Controls = Controls;
})();

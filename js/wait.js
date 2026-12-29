/* Waiting, the way you do it in a wasteland: pick a time, stand still, and watch the sky go over.
   Also the clock code: put a time in the Codes box (or type time2230 while playing) and it is that time. The words are in data/wait.json. */
(function () {
  'use strict';
  const ST = window.ST, { esc, clamp, pick } = ST, $ = (id) => document.getElementById(id), DAY = 1440;
  const mod = (m) => ((Math.round(m) % DAY) + DAY) % DAY, say = (m) => { m = mod(m); const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  /** typed while playing: time2230, time7am */
  ST.TIMEWORD = /^t(i(m(e(\d{0,4}([ap]m?)?)?)?)?)?$/;

  class Wait {
    constructor(G) { this.G = G; this.R = G.data.wait; $('clock').addEventListener('click', () => { if (G.touch && G.playing && !G.busy && !G.paused && !G.ui.panelOn && !G.scene_) this.open(); }); }
    get now() { return this.G.world.hour * 60; }
    /** a word from the code box: minutes after midnight, -1 for a time that does not exist, null for something else */
    read(raw) {
      const w = raw.toLowerCase().replace(/[^a-z0-9]/g, ''), W = this.R.words, u = this.G.world.S ? this.G.world.S.up : [7, 19], q = w.replace(/^(time|clock)(?=.)/, '');
      if (Object.prototype.hasOwnProperty.call(W, q)) { const v = W[q]; return Math.round((v === 'up' ? u[0] : v === 'down' ? u[1] - 0.2 : v) * 60); }
      if (w === 'time' || w === 'clock') return -1; const m = /^(\d{1,4})([ap])?m?$/.exec(q); if (!m || (/m$/.test(q) && !m[2])) return null;
      const d = m[1], n = d.length > 2 ? +d.slice(0, -2) : +d, s = d.length > 2 ? +d.slice(-2) : 0; let h = n; if (s > 59 || h > 24 || (h === 24 && s)) return -1; if (m[2]) { if (h > 12 ? m[2] === 'a' : h < 1) return -1; if (h <= 12) h = (h % 12) + (m[2] === 'p' ? 12 : 0); } return mod(h * 60 + s);
    }
    /** the code: it is that time now, today */
    set(m) {
      const G = this.G, W = G.world, T = this.R.set; W.setHour(m / 60); G.save.hour = W.hour; if (G.body.b) G.body.b.at = G.save.day * 24 + W.hour; G.sound.play('passed'); G.ui.banner(T.small, say(m), pick(T.line), 'done', 3.2); G.dirty(); G.store(true); G.event('clock', m);
    }

    // ================================================================== may you?
    get why() {
      const G = this.G, P = G.player, c = P.car; if (G.missions.now) return 'mission'; if (G.police.stars || G.police.held) return 'stars';
      if (G.fight.tense > 0 || G.people.list.some((p) => (p.foe || p.mad) && !p.ko && !p.dead && !p.gone && Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z) < 35)) return 'fight';
      if (G.jobs.list.length) return 'food'; if (G.fares.now) return 'ride'; if (G.dating.date || G.dating.talk || G.match.her) return 'date'; if (P.swim) return 'water'; if (P.air || G.air.chute || G.jet.up || (c && c.aloft)) return 'air';
      if (c && Math.hypot(c.vel.x, c.vel.z) > 1.2) return 'moving'; if (G.locked || G.scene_ || G.dlg || P.busy || P.down > 0 || P.ridden || P.arms || G.photoOn || G.mog.run || G.mog.pal || G.stream.run || G.skate.run || G.hoops.run || G.chad.run || G.fishing.on || G.drill || G.spar || G.park.on || G.spa.now || G.surprise.now || G.homes.raid || G.streets.goal()) return 'busy'; return '';
    }

    // ================================================================== set the time
    open(back) {
      const G = this.G, R = this.R, no = this.why; if (no) { G.sound.play('no'); if (back) G.ui.close(true); G.setPaused(false); G.ui.toast(R.no[no], 4.5); return false; }
      const now = this.now, hour = Math.floor(now / 60) * 60; let left = hour + 60 - now; if (left < 10) left += 60; G.sound.play('ui'); G.setPaused(true);
      const p = G.ui.panel(R.title, `<div class="wtime"><p>${esc(R.now.replace('%t', say(now)))}</p><div class="wbig"><button type="button" data-m="-15" aria-label="${esc(R.less)}">−</button><b role="status"></b><button type="button" data-m="15" aria-label="${esc(R.more)}">+</button></div><p class="wlong"></p><input type="range" min="1" max="24" step="1" aria-label="${esc(R.slider)}"><div class="wchips">${R.chips.map(([n, h]) => `<button type="button" class="small" data-h="${h}">${esc(n)}</button>`).join('')}</div></div><div class="acts"><button class="big" data-y></button><button class="big alt" data-n>${esc(R.cancel)}</button></div>`, { thin: true, id: 'waiting', onClose: back || (() => G.setPaused(false)) });
      const r = p.querySelector('input'), big = p.querySelector('.wbig b'), long = p.querySelector('.wlong'), go = p.querySelector('[data-y]');
      const draw = () => { const t = say(now + left); big.textContent = t; long.textContent = `${this.long(left)} · ${now + left >= DAY ? R.tomorrow : R.today}`; go.textContent = R.go.replace('%t', t); r.value = clamp(Math.round((now + left - hour) / 60), 1, 24); r.setAttribute('aria-valuetext', t); };
      r.oninput = () => { left = clamp(hour + r.value * 60 - now, 5, DAY); draw(); };
      p.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { const d = +b.dataset.m, at = now + left; let t = d > 0 ? Math.floor(at / 15 + 1.0001) * 15 : Math.ceil(at / 15 - 1.0001) * 15; if (t - now < 5) t += 15; left = clamp(t - now, 5, DAY); G.sound.play('ui'); draw(); }));
      p.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => { let t = b.dataset.h * 60 - now; if (t < 5) t += DAY; left = t; G.sound.play('ui'); draw(); }));
      go.onclick = () => { G.ui.shut(); G.setPaused(false); this.pass(left); }; p.querySelector('[data-n]').onclick = () => G.ui.close(); draw(); go.focus({ preventScroll: true }); return true;
    }
    long(m) { m = Math.round(m); const h = Math.floor(m / 60), q = m % 60; return [h ? `${h} hour${h > 1 ? 's' : ''}` : '', q ? `${q} minute${q > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ') || '0 minutes'; }

    // ================================================================== and wait
    async pass(min) {
      const G = this.G, R = this.R, W = G.world, S = G.save, P = G.player; if (G.busy) return; const from = this.now, sec = Math.min(R.sec.most, R.sec.base + (min / 60) * R.sec.hour); let done = 0, t = 0, stop = false, beat = Math.floor(from / 60), held = true;
      G.busy = true; G.controls.clear(); P.vel.set(0, 0, 0); if (P.car) P.car.vel.set(0, 0, 0); G.ui.hud(false); document.body.classList.add('waiting');
      const e = document.createElement('div'); e.id = 'lapse'; e.innerHTML = `<div class="face"><i class="h"></i><i class="m"></i></div><b role="status"></b><span></span><small>${esc(G.touch && !G.controls.pad ? R.stoptouch : R.stop)}</small>`; document.body.append(e); const [h_, m_] = e.querySelectorAll('.face i'), txt = e.querySelector('b'), day = e.querySelector('span');
      const quit = (ev) => { if (ev.repeat) return; ev.preventDefault(); ev.stopPropagation(); if (t > 0.35) stop = true; }; addEventListener('keydown', quit, true); addEventListener('pointerdown', quit, true);
      const pad = () => { let on = false; try { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.buttons.some((b) => b.pressed)) on = true; } catch (x) { /* no pads here */ } if (on && !held && t > 0.35) stop = true; held = on; };
      const show = () => { const at = from + done, m = mod(at); W.setHour(m / 60); h_.style.transform = `rotate(${(at / 720) * 360}deg)`; m_.style.transform = `rotate(${(at / 60) * 360}deg)`; const s = say(at); if (txt.textContent !== s) txt.textContent = s; day.textContent = this.long(done); };
      try {
        show(); await new Promise((ok) => G.ticks.push((dt) => {
          if (!G.playing) { ok(); return true; } if (G.paused) return false; t += dt; pad(); const u = clamp(t / sec, 0, 1), was = done; done = stop ? done : min * u * u * (3 - 2 * u);
          S.day += Math.floor((from + done) / DAY + 1e-9) - Math.floor((from + was) / DAY + 1e-9); show(); const b = Math.floor((from + done) / 60 + 1e-6); if (b > beat) { beat = b; if (!G.sound.limit('wait_tick', 90)) G.sound.play('clack', { v: 0.35 }); } if (u < 1 && !stop) return false; ok(); return true;
        }));
      } finally { removeEventListener('keydown', quit, true); removeEventListener('pointerdown', quit, true); e.classList.add('out'); setTimeout(() => e.remove(), 400); document.body.classList.remove('waiting'); G.busy = false; G.controls.clear(); }
      if (!G.playing) return; G.ui.hud(true); const hr = done / 60, top = G.data.settings.heal[S.difficulty] || 60; if (P.health > 0) P.health = Math.max(P.health, Math.min(top, P.health + hr * R.heal)); if (hr >= 1) { G.high.stop(); G.club.tipsy = 0; } if (G.body.b.at !== undefined) { G.body.pass(Math.min(hr, G.body.R.nap)); G.body.b.at = S.day * 24 + W.hour; } G.weatherT -= hr * G.data.settings.clock; if (hr >= 2 && !G.indoors) { G.people.clear(); G.people.fill(); G.traffic.clear(); }
      G.sound.play('chime'); G.ui.toast(pick(R.says).replace('%n', this.long(done)), 5); G.dirty(); G.store(true); G.event('wait', hr);
    }
  }
  ST.Wait = Wait;
})();

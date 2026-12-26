/* The phone: work, map, messages, calls, camera and settings, all in one cracked screen. */
(function () {
  'use strict';
  const ST = window.ST, I = ST.ICONS, esc = ST.esc, money = ST.money, $ = (id) => document.getElementById(id);
  class Phone {
    constructor(G) { this.G = G; this.el = $('phone'); this.on = false; this.app = 'home'; this.roll = []; this.ping = {}; }
    get time() { const h = this.G.world.hour, H = Math.floor(h); return `${H % 12 || 12}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; }
    toggle() { if (this.on) { if (!this.calling) this.close(); } else this.open(); }
    open(app = 'home') { const G = this.G; if (!G.playing || G.paused || G.busy || (G.dlg && G.dlg.lock)) return; this.on = true; G.sound.play('open'); this.show(app); this.el.hidden = false; $('b-phone').classList.remove('ping'); G.event('phone'); if (G.player.car && Math.abs(G.player.car.speed) > 6 && !G.sound.limit('texting', 60000)) G.ui.toast('Phone while driving: $615 fine. Eyes up.'); if (!G.player.car) G.player.arms = 'phone'; }
    close() { if (this.must || !this.on) return; this.on = false; this.calling = null; this.el.hidden = true; this.el.className = ''; this.G.sound.play('close'); if (this.G.player.arms === 'phone') this.G.player.arms = null; }
    shut() { this.must = false; this.on = false; this.calling = null; this.el.hidden = true; this.el.className = ''; if (this.G.player.arms === 'phone') this.G.player.arms = null; }
    note(app) { this.ping[app] = 1; $('b-phone').classList.add('ping'); if (this.on && this.app === 'home') this.show('home'); }
    /** a message arrives */
    text(from, words, me) { const G = this.G; G.save.texts.push({ from, words, me: !!me }); if (G.save.texts.length > 40) G.save.texts.shift(); if (!me) { G.sound.play('buzz'); this.note('chat'); } if (this.on && this.app === 'chat') this.show('chat'); G.dirty(); }
    frame(title, body, cls = '') { this.el.innerHTML = `<div class="glass"><div class="stat"><span>${this.time}</span><span>LTE · 14%</span></div><div class="app"><div class="bar ${cls}"><button data-home aria-label="Back">‹</button>${esc(title)}</div><div class="scroll">${body}</div></div></div><button class="hang" aria-label="Put the phone away"></button>`; this.el.querySelector('[data-home]').onclick = () => { this.G.sound.play('ui'); this.show('home'); }; this.el.querySelector('.hang').onclick = () => this.close(); return this.el; }
    show(app) {
      const G = this.G; this.app = app; delete this.ping[app]; if (app === 'home') {
        const A = [['rydr', 'bag', 'Rydr'], ['map', 'map', 'Map'], ['chat', 'chat', 'Messages'], ['people', 'person', 'Contacts'], ['jobs', 'list', 'Missions'], ['camera', 'camera', 'Camera'], ['pics', 'park', 'Photos'], ['stats', 'stats', 'Stats'], ['set', 'gear', 'Settings']]; this.el.innerHTML = `<div class="glass"><div class="stat"><span>${this.time}</span><span>LTE · 14%</span></div><div class="home">${A.map(([k, i, n]) => `<button data-app="${k}" class="${this.ping[k] || (k === 'rydr' && this.nudge) ? 'ping' : ''}"><i>${I[i]}</i>${n}</button>`).join('')}</div></div><button class="hang" aria-label="Put the phone away"></button>`; this.el.querySelector('.hang').onclick = () => this.close();
        const go = { map: () => { this.leave(() => G.openMap()); }, camera: () => this.leave(() => G.photo(true)), stats: () => this.leave(() => G.ui.stats()), set: () => this.leave(() => G.ui.settings('play')) }; this.el.querySelectorAll('[data-app]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); const k = b.dataset.app; go[k] ? go[k]() : this.show(k); })); return;
      } this[app]();
    }
    leave(f) { if (this.must) { this.G.ui.toast('Later. Rydr first.'); return; } this.close(); f(); }
    rydr() {
      const G = this.G, J = G.jobs, s = G.save, ok = s.flags.rydr || G.missions.wants('online'); this.nudge = false; if (!ok) { this.frame('Rydr', '<p class="lead">Be your own boss.</p><p>Someone with a bike has to sign you up first. Ask your cousin.</p>', 'rydr'); return; }
      const L = J.list.map((o) => `<div class="item"><div><b>${esc(o.food)}</b><span>${o.got ? 'To ' + esc(o.who) : 'Pick up at ' + esc(o.place)}</span><span>“${esc(o.note)}”</span></div>${o.free ? `<button class="small" data-drop="${o.id}">Drop</button>` : ''}</div>`).join(''), e = this.frame('Rydr Eats', `<div class="rate">${s.rydr.rating.toFixed(2)} ★<small>${s.rydr.deliveries} deliveries · hello, ${esc(J.nick)}</small></div><button class="big ${J.online ? 'alt' : ''}" data-on>${J.online ? 'Go offline' : 'Go online'}</button>${J.online && !L ? '<p style="text-align:center;font-weight:700">Looking for hungry people…</p>' : ''}${L}<p style="font-size:14px">Take up to three orders at once. Hot food tips best. Snowstorms pay double.</p>`, 'rydr');
      e.querySelector('[data-on]').onclick = () => { J.setOnline(!J.online); G.sound.play(J.online ? 'order' : 'close'); if (J.online && this.must) { this.must = false; this.close(); } else this.show('rydr'); }; e.querySelectorAll('[data-drop]').forEach((b) => (b.onclick = () => { J.drop(b.dataset.drop); this.show('rydr'); }));
    }
    chat() { const T = this.G.save.texts, e = this.frame('Messages', T.length ? T.map((t) => `<div class="msg ${t.me ? 'me' : ''}">${t.me ? '' : `<b>${esc(t.from)}</b>`}${esc(t.words)}</div>`).join('') : '<p>No messages. Peaceful. Suspicious.</p>'), s = e.querySelector('.scroll'); s.scrollTop = s.scrollHeight; }
    people() {
      const G = this.G, L = [['mom', 'Mom', 'Always picks up'], ['cousin', 'Cousin', 'Can bring his car back']], e = this.frame('Contacts', L.map(([k, n, a]) => `<div class="item"><div><b>${n}</b><span>${a}</span></div><button class="small" data-call="${k}">Call</button></div>`).join('')); e.querySelectorAll('[data-call]').forEach((b) => (b.onclick = () => { this.close(); G.callOut(b.dataset.call); }));
    }
    jobs() { const G = this.G, M = G.data.missions.missions, done = G.save.missions, now = G.missions.now, e = this.frame('Missions', M.map((m) => { const d = done.includes(m.id), on = now && now.id === m.id; return `<div class="item ${on ? 'hot' : ''}"><div><b>${m.number}. ${esc(m.title)}</b><span>${d ? 'Done. ' + money(m.reward) + ' earned' : on ? 'Under way' : m.number === G.save.mission ? 'Look for the yellow !' : 'Not yet'}</span></div>${d && !now ? `<button class="small" data-again="${m.id}">Replay</button>` : ''}</div>`; }).join('') + '<div class="item"><div><b>3. Tuition Due</b><span>Arrives in the next milestone</span></div></div>'); e.querySelectorAll('[data-again]').forEach((b) => (b.onclick = () => { this.close(); G.missions.start(b.dataset.again, true); })); }
    pics() { this.frame('Photos', this.roll.length ? `<div class="pics">${this.roll.map((p) => `<img alt="A photo you took" src="${p}">`).join('')}</div>` : '<p>No photos yet. Open the camera and point it at something that is not your fault.</p>'); }

    /** the phone rings. Resolves when you pick up. */
    ring(who, name) { const G = this.G; this.calling = who; this.on = true; this.must = true; this.el.className = 'call'; this.el.hidden = false; this.el.innerHTML = `<div class="glass"><div class="callbox"><canvas width="160" height="160"></canvas><b>${esc(name)}</b><span>is calling</span><button class="big" data-ans>Answer${G.touch ? '' : ` <kbd>${G.controls.name('act')}</kbd>`}</button></div></div>`; this.el.querySelector('canvas').getContext('2d').drawImage(G.ui.face(who), 0, 0, 160, 160); this.el.querySelector('[data-ans]').onclick = () => this.answer(); G.sound.play('ring'); clearInterval(this.rt); this.rt = setInterval(() => !G.paused && G.sound.play('ring'), 1900); return new Promise((r) => (this.picked = r)); }
    answer() { if (!this.picked) return; clearInterval(this.rt); const f = this.picked; this.picked = null; this.shut(); if (!this.G.player.car) this.G.player.arms = 'call'; this.G.sound.play('goal'); f(); }
    quiet() { clearInterval(this.rt); this.picked = null; this.shut(); }
  }
  ST.Phone = Phone;
})();

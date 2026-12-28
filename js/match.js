/* Pyaar Pressure, the dating app, and everything around it: what you are worth on it (looks, status and money, honestly added up), who
   likes you back, whose number you have, where a date can go, and who walks up to you on the street or at your table
   once you are somebody. Every word and every number: data/match.json. The dates themselves: js/dating.js. The sofa: js/sofa.js. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, clamp, lerp, esc } = ST, PI = Math.PI, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), one = (n) => n.toFixed(1), hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const HOMES = ['basement', 'house', 'condo', 'loft', 'penthouse'];

  class Match {
    constructor(G) {
      this.G = G; const R = (this.R = G.data.match), D = G.data.dating, W = R.pools; this.t = 0; this.wait = 40; this.her = null; this.girls = []; this.pics = new Map(); this.tab = 0;
      // everybody here can be dated, called and stood up like anybody else in the game
      const n = (o, name) => JSON.parse(JSON.stringify(o).replaceAll('%n', name)); for (const id in R.into) if (D.people[id]) D.people[id].into = R.into[id];
      for (const q of R.people) { const own = n({ hi: W.hi, cold: W.cold, pickup: W.pickup, busy: W.busy, good: W.good, fine: W.fine, bad: W.bad, stood: W.stood, cops: W.cops, first: W.first, perk: R.perk }, q.name); D.people[q.id] = { ...own, night: q.look, likes: {}, spots: {}, rounds: [], no: ['No, thank you.'], ...q, soup: 1, dates: [...(q.dates || []), ...W.dates] }; }
      for (const k in R.sees) D.spots[k] = R.sees[k];
      this.app = R.people.filter((q) => !q.mog);
    }
    get S() { return this.G.save; }
    get people() { return this.G.data.dating.people; }
    get book() { return this.G.dating.book; }
    /** what the app remembers about you: deck, likes, matches you have not written to */
    get mem() { return (this.S.match = this.S.match || { dk: -1, deck: [], hot: [], out: {}, on: {}, soon: [], sent: 0, got: 0 }); }
    known(id) { const b = this.book[id]; return !!b && b.m !== undefined; }
    /** a code: today, everybody has good taste */
    get charm() { return this.S.flags.charm === this.S.day; }

    // ================================================================== what you are worth, out of ten. Three times
    scores() {
      const G = this.G, S = this.S, Q = this.R.score, st = G.mog.stats(), avg = (st.jaw + st.frame + st.eyes + st.fit) / 4, c = (v) => clamp(v, 0, 10), s = Q.status; let home = 0; for (const id in s.homes) if (id !== 'penthouse' ? G.homes.deed(id) : G.homes.mine(id)) home += s.homes[id];
      const b = s.bottles, spent = S.bottles || 0; return { looks: c((avg - Q.looks[0]) / Q.looks[1]), status: c(S.missions.length * s.mission + clamp(S.respect / s.respect[0], 0, s.respect[1]) + Math.min(s.homemax, home) + Math.min(s.mogmax, (S.flags.mog || 0) * s.mog) + (S.garage.length || (G.ride('car') || {}).since ? s.car : 0) + (S.flags.pr ? s.pr : 0) + (spent > b[0] ? Math.min(b[2], Math.log10(spent / b[0]) * b[1]) : 0)), money: c((Math.log10(Math.max(1, S.cash)) - Q.money[0]) * Q.money[1]) };
    }
    /** the same man is not the same number to everybody */
    value(q) { if (this.charm) return 11; const s = this.scores(), [a, b, c] = (q && q.want) || [1, 1, 1]; return (s.looks * a + s.status * b + s.money * c) / (a + b + c); }
    /** what it takes to say the name of the film out loud */
    nerve(id) { if (this.charm) return 100; const s = this.scores(), C = this.R.confidence, b = this.book[id] || {}; return Math.round(clamp(C.base + s.looks * C.looks + s.status * C.status + s.money * C.money + Math.min(C.mogmax, (this.S.flags.mog || 0) * C.mog) + (b.m || 0) * C.love, 0, 100)); }

    // ================================================================== numbers
    /** she put it in your phone herself */
    give(id, love, mute) { const b = (this.book[id] = this.book[id] || {}), M = this.mem; b.m = Math.max(b.m || 0, love); b.n = b.n || 0; delete b.wait; delete b.angry; delete M.on[id]; M.deck = M.deck.filter((k) => k !== id); M.soon = M.soon.filter((k) => k[0] !== id); const q = this.people[id]; if (!mute) this.G.sleep(6500).then(() => this.G.playing && this.known(id) && this.G.phone.text(q.name, q.first)); this.G.event('handle', id); this.G.dirty(); }

    // ================================================================== the pile of faces
    get key() { return this.S.day * (24 / this.R.deck.hours) + Math.floor(this.G.world.hour / this.R.deck.hours); }
    get next() { const h = (Math.floor(this.G.world.hour / this.R.deck.hours) + 1) * this.R.deck.hours; return h >= 24 ? 'midnight' : `${h % 12 || 12} ${h < 12 ? 'a.m.' : 'p.m.'}`; }
    /** ten people, three times a day. Mostly people about your size, plus a few to keep you humble */
    deal() {
      const M = this.mem, k = this.key, Q = this.R.deck; if (M.dk === k) return M; M.dk = k; const L = this.app.filter((q) => !this.known(q.id) && !M.on[q.id] && !(M.out[q.id] > k) && !M.soon.some((s) => s[0] === q.id)), v = (q) => this.value(q), r = new Map(L.map((q) => [q, Math.random() + (Math.abs(q.bar - v(q)) < Q.near ? 0 : 0.6)])), all = this.value(), fans = L.filter((q) => q.bar < v(q) - 0.4), n = all > 3.4 ? 1 + Math.floor((Math.min(all, 9.5) - 3.4) / 1.5) : 0;
      M.hot = fans.sort((a, b) => r.get(a) - r.get(b)).slice(0, n).map((q) => q.id); M.deck = [...M.hot, ...L.filter((q) => !M.hot.includes(q.id)).sort((a, b) => r.get(a) - r.get(b)).map((q) => q.id)].slice(0, Q.n); if (M.hot.length) { this.G.phone.note('pyaar'); if (!this.S.flags.hotfirst) { this.S.flags.hotfirst = 1; this.G.phone.text(this.R.text.name, this.R.text.first); } } this.G.dirty(); return M;
    }
    /** the thumb has spoken */
    swipe(id, yes) {
      const G = this.G, M = this.mem, q = this.people[id], X = this.R.text, hot = M.hot.includes(id); M.deck = M.deck.filter((k) => k !== id); M.hot = M.hot.filter((k) => k !== id); G.dirty(); if (!yes) { M.out[id] = this.key + 1; G.sound.play('swing', { v: 0.4 }); this.line = pick(X.passed); return this.page(); }
      M.sent++; const ok = hot || this.value(q) + (Math.random() * 2 - 1) * this.R.score.luck >= q.bar; if (!ok) { M.out[id] = this.key + this.R.deck.rest; G.sound.play('beep', { v: 0.4 }); this.line = pick(X.sent); return this.page(); }
      if (hot || this.charm || Math.random() < 0.6) { this.pair(id); this.hit(id); } else { M.soon.push([id, 20 + Math.random() * 45]); G.sound.play('beep', { v: 0.4 }); this.line = pick(X.sent); this.page(); }
    }
    pair(id) { const M = this.mem; M.on[id] = 1; M.got++; M.out[id] = 0; this.G.stats.matches = (this.G.stats.matches || 0) + 1; this.G.dirty(); }

    // ================================================================== her photo, taken by somebody who loves her
    photo(look, full) {
      const key = look + (full ? '+' : ''), C = this.pics; if (C.has(key)) return C.get(key); const W = 288, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H; if (C.size > 26) C.delete(C.keys().next().value); C.set(key, c); if (!ST.CAST[look]) return c;
      const G = this.G, gl = G.gl, rt = new T.WebGLRenderTarget(W, H), s = new T.Scene(), cam = new T.PerspectiveCamera(full ? 27 : 25, W / H, 0.1, 20), ch = new ST.Character(ST.CAST[look]), n = ST.night.value, h = hash(look); s.add(new T.HemisphereLight(0xffffff, 0xffe0b0, 2.3)); const l = new T.DirectionalLight(0xffffff, 1.8); l.position.set(-2, 3, 4); s.add(l, ch.root); ch.detail(true); ch.pose.arms = full ? ['hipsy', 'wave', 'cross'][h % 3] : ['hipsy', 'cross', 'swing'][h % 3]; ch.setFace(h % 4 ? 'happy' : 'smug'); for (let i = 0; i < 24; i++) ch.update(0.08);
      const p = ch.headPos(new T.Vector3()), side = h % 2 ? 1 : -1; if (full) { cam.position.set(side * 1.1, 1.2, 4.75); cam.lookAt(0, p.y * 0.55, 0); } else { cam.position.set(p.x + side * 0.55, p.y + 0.05, p.z + 2.15); cam.lookAt(p.x, p.y - 0.13, p.z); } ST.night.value = 0; s.background = new T.Color([0xf7b9c4, 0xa9cfdf, 0xf5d58a, 0xb9dcb0, 0xcdbbe8, 0xf3c29a][(h >> 3) % 6]); gl.setRenderTarget(rt); gl.clear(); gl.render(s, cam); const px = new Uint8Array(W * H * 4); gl.readRenderTargetPixels(rt, 0, 0, W, H, px); gl.setRenderTarget(null); ST.night.value = n;
      const g = c.getContext('2d'), d = g.createImageData(W, H), lut = this.lut || (this.lut = Uint8Array.from({ length: 256 }, (_, i) => { const x = i / 255; return 255 * (x < 0.0031 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); })); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; for (let i = 0; i < 3; i++) d.data[b + i] = lut[px[a + i]]; d.data[b + 3] = 255; } g.putImageData(d, 0, 0); ch.dispose(); rt.dispose(); return c;
    }
    paint(e) { e.querySelectorAll('canvas[data-look]').forEach((c) => c.getContext('2d').drawImage(this.photo(c.dataset.look, c.dataset.full === '1'), 0, 0, c.width, c.height)); }
    pic(look, cls = '', w = 288, h = 300) { return `<canvas class="${cls}" data-look="${look}" width="${w}" height="${h}"></canvas>`; }

    // ================================================================== the app
    frame(title, body, back) { const G = this.G, F = G.phone, e = F.frame(title, body, 'pyaar'); if (back) e.querySelector('[data-home]').onclick = () => { G.sound.play('ui'); back(); }; this.paint(e); return e; }
    page() {
      const G = this.G, X = this.R.text, M = this.deal(), on = Object.keys(M.on), n = on.length, tabs = `<div class="ptabs">${X.tabs.map((t, i) => `<button class="small ${this.tab === i ? 'on' : ''}" data-tab="${i}">${t}${i === 1 && n ? ` (${n})` : ''}</button>`).join('')}</div>`, e = this.frame(X.name, tabs + [() => this.card(M), () => this.list(M, on), () => this.mine(M)][this.tab]());
      e.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { this.tab = +b.dataset.tab; this.line = ''; G.sound.play('ui'); this.page(); })); e.querySelectorAll('[data-hi]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); this.chat(b.dataset.hi); })); e.querySelectorAll('[data-date]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); this.ask(b.dataset.date); }));
      const c = e.querySelector('.pcard:not(.me)'); if (!c) return; const id = c.dataset.id, q = this.people[id], cv = c.querySelector('canvas'), go = (yes) => { if (c.gone) return; c.gone = 1; c.classList.add(yes ? 'yes' : 'no'); setTimeout(() => G.phone.on && G.phone.app === 'pyaar' && this.swipe(id, yes), 230); }; e.querySelector('[data-like]').onclick = () => go(true); e.querySelector('[data-pass]').onclick = () => go(false);
      // a thumb works too
      let x0 = null, moved = 0; cv.onpointerdown = (ev) => { x0 = ev.clientX; moved = 0; cv.setPointerCapture && cv.setPointerCapture(ev.pointerId); }; cv.onpointermove = (ev) => { if (x0 === null) return; moved = ev.clientX - x0; c.style.transform = `translateX(${moved}px) rotate(${moved / 18}deg)`; }; cv.onpointerup = cv.onpointercancel = () => { if (x0 === null) return; x0 = null; c.style.transform = ''; if (Math.abs(moved) > 70) go(moved > 0); else if (Math.abs(moved) < 6) { const f = cv.dataset.full === '1' ? '0' : '1'; cv.dataset.full = f; this.paint(c); c.classList.toggle('full', f === '1'); c.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === +f)); } }; cv.setAttribute('aria-label', `${q.name}. Tap for the next photo, swipe right to like, left to pass`);
    }
    card(M) {
      const X = this.R.text, id = M.deck[0]; if (!id) return `<p class="lead">${esc(X.empty.replace('%t', this.next))}</p>${M.got ? '' : `<p>${esc(pick(X.nomatch))}</p>`}<button class="big" data-tab="2">${esc(X.seen)}</button>`; const q = this.people[id], w = q.want, top = w.indexOf(Math.max(...w)), chip = w[0] === w[1] && w[1] === w[2] ? '' : `<em>${esc(Object.values(X.card.wants)[top])}</em>`, km = 1 + (hash(id) % 23);
      return `<div class="pcard" data-id="${id}">${this.pic(q.look)}<span class="dots"><i class="on"></i><i></i></span>${M.hot.includes(id) ? `<b class="hot">${esc(X.hot)}</b>` : ''}<h3>${esc(q.name)}, ${q.age}</h3><span class="pjob">${esc(q.job)} · ${esc(X.card.away.replace('%d', km))}</span><p>${esc(q.bio)}</p><p class="ask"><b>${esc(q.ask[0])}</b>${esc(q.ask[1])}</p>${chip}</div><div class="thumbs"><button data-pass aria-label="Pass">✕</button><button data-like aria-label="Like">♥</button></div>${this.line ? `<p class="line">${esc(this.line)}</p>` : ''}`;
    }
    list(M, on) {
      const X = this.R.text, D = this.G.dating, row = (id, btn, sub) => { const q = this.people[id]; return `<div class="item">${this.pic(q.look, 'pthumb', 96, 100)}<div><b>${esc(q.name)}, ${q.age}</b><span>${esc(sub)}</span></div>${btn}</div>`; }, had = this.app.filter((q) => this.known(q.id));
      return on.map((id) => row(id, `<button class="small" data-hi="${id}">${esc(X.write)}</button>`, this.people[id].job)).join('') + had.map((q) => { const w = this.book[q.id].wait > this.S.day; return row(q.id, w ? '' : `<button class="small" data-date="${q.id}">${esc(X.call)}</button>`, w ? X.wait : D.perk(q.id) ? X.full : D.love(q.id)); }).join('') || `<p class="lead">${esc(pick(X.nomatch))}</p>`;
    }
    /** the truth, with bars */
    mine(M) {
      const G = this.G, X = this.R.text, s = this.scores(), low = Object.keys(s).sort((a, b) => s[a] - s[b])[0], v = this.value(), can = this.app.filter((q) => this.value(q) >= q.bar).length, bio = X.bios[clamp(Math.floor(this.S.missions.length / 8), 0, X.bios.length - 1)], beat = X.beat[clamp(Math.floor(v / 2), 0, X.beat.length - 1)];
      return `<div class="pcard me">${this.pic(G.look)}<h3>PJ</h3><p>${esc(bio)}</p></div>${Object.keys(X.names).map((k) => `<div class="pbar"><b>${X.names[k]}</b><i><u style="width:${Math.max(2, s[k] * 10)}%"></u></i><span>${one(s[k])}</span></div>`).join('')}<p class="lead">${esc(X.fans[0].replace('%d', can).replace('%t', this.app.length))}${can > 1 ? '' : ' ' + esc(X.fans[can + 1])}</p><p>${esc(beat)}. ${esc(pick(X.tips[low]))}</p><p>${M.sent} liked. ${M.got} matched.</p>`;
    }
    /** a firework, a small one */
    hit(id) { const G = this.G, X = this.R.text, q = this.people[id]; G.sound.play('passed'); this.line = ''; const e = this.frame(X.name, `<div class="phit"><b>${esc(X.match)}</b><div>${this.pic(G.look, 'pround', 144, 150)}${this.pic(q.look, 'pround', 144, 150)}</div><p>${esc(pick(X.matchsay))}</p></div><button class="big" data-w>${esc(X.write)}</button><button class="big alt" data-b>Later</button>`, () => this.page()); e.querySelector('[data-w]').onclick = () => { G.sound.play('ui'); this.chat(id); }; e.querySelector('[data-b]').onclick = () => { G.sound.play('ui'); this.page(); }; }
    /** the first message. There is no second first message */
    chat(id) {
      const G = this.G, X = this.R.text, q = this.people[id], M = this.mem, top = `<div class="msg"><b>${esc(q.name)}</b>${esc(q.ask[0])}: ${esc(q.ask[1])}</div>`, L = q.open.map((_, i) => i).sort(() => Math.random() - 0.5), e = this.frame(`${q.name}, ${q.age}`, `${top}<p>${esc(X.open)}</p>${L.map((i) => `<button class="big alt say" data-o="${i}">${esc(q.open[i][0])}</button>`).join('')}`, () => this.page());
      e.querySelectorAll('[data-o]').forEach((b) => (b.onclick = async () => {
        const [say, n, her] = q.open[+b.dataset.o]; if (!M.on[id]) return; delete M.on[id]; if (n > 0) this.give(id, n > 1 ? 34 : 24); else M.out[id] = this.key + 9; G.sound.play('ui'); const mine = `${top}<div class="msg me">${esc(say)}</div>`, open = () => G.phone.on && G.phone.app === 'pyaar'; this.frame(`${q.name}, ${q.age}`, `${mine}<div class="msg typing"><i></i><i></i><i></i></div>`, () => this.page()); await G.sleep(1300); if (!open()) return; G.sound.play(n > 0 ? 'chime' : 'thud', { v: 0.5 }); const f = this.frame(`${q.name}, ${q.age}`, `${mine}<div class="msg"><b>${esc(q.name)}</b>${esc(her)}</div><p class="lead">${esc((n > 0 ? X.number : X.gone).replace('%n', q.name))}</p>${n > 0 ? `<button class="big" data-d>${esc(X.call)}</button>` : ''}<button class="big alt" data-b>Back</button>`, () => this.page()); f.querySelector('[data-b]').onclick = () => { G.sound.play('ui'); this.tab = 1; this.page(); }; const d = f.querySelector('[data-d]'); if (d) d.onclick = () => { G.sound.play('ui'); this.ask(id); };
      }));
    }

    // ================================================================== where to take her
    /** every place a date can go. Some of them are written down, the rest are wherever there is food */
    spot(k) {
      const G = this.G, R = this.R, [kind, id] = k.split(':'), D = G.data.dating.spots; if (D[k]) return D[k]; if (kind === 'eat') {
        const p = G.map.places[id], x = R.extra.find((q) => q.id === id), st = G.data.stores.eats[id], stall = x ? x.stall : /^jerk/.test(st) ? 'jerk' : st, E = R.eats[stall]; if (!p || !E) return null; const m = !x && G.data.stores.eat[st] ? G.data.stores.eat[st].menu : null, price = x ? x.price : Math.round((m.reduce((n, f) => n + f.price, 0) / m.length) * 2.7), name = x ? x.name : p.name; return { name, place: id, where: name, price, hours: (x && x.hours) || p.hours || [0, 24], room: 'fortwo', theme: { name, color: E.color, dish: E.dish }, at: ['me', 'her'], sit: 1, cam: [0.8, 1.55, 2.8], wide: 74, enter: E.enter, lines: [E.line], opts: E.opts, tags: E.tags, cat: 'eat', bill: 1 };
      }
      if (kind === 'mine') { const h = G.homes.list[id]; return h && { name: R.plan.chill, place: h.place, where: h.name, price: 0, hours: [0, 24], tags: [], cat: 'chill', chill: id }; } if (kind === 'hers') { const q = this.people[id]; return { name: R.plan.chill, at0: this.address(id), where: `${q.name}’s place`, price: 0, hours: [0, 24], tags: [], cat: 'chill', chill: 'hers' }; } return null;
    }
    pl(s) { return s.at0 || this.G.map.places[s.place]; }
    /** she lives where she lives: always the same door */
    address(id) { const G = this.G, q = this.people[id], at = (h) => { const L = G.city.houses.filter((p) => { const d = G.map.districtAt(p.x, p.z); return d && d.id === h && !G.shut(p.x, p.z); }); return L.length ? L[hash(id) % L.length] : null; }, h = at(q.hood || 'brampton') || at('brampton'); return { door: { x: h.x, z: h.z }, yaw: h.yaw, hood: G.map.districtAt(h.x, h.z).name }; }
    like(q, k, s) { if (q.likes && q.likes[k] !== undefined) return q.likes[k]; const I = q.into || {}; return clamp((s.tags || []).reduce((n, t) => n + (I[t] || 0), 0), -2, 2); }
    /** what is open, how far it is, and what it costs */
    places(cat) {
      const G = this.G, R = this.R, D = G.data.dating.spots, L = cat === 'eat' ? ['skytable', 'coffee', ...Object.keys(G.data.stores.eats).filter((id) => id !== 'roastD').map((id) => 'eat:' + id), ...R.extra.map((x) => 'eat:' + x.id)] : ['aquarium', 'lookout', 'arena', ...Object.keys(R.sees)], out = []; let shut = 0;
      for (const k of L) { const s = D[k] || (k.includes(':') ? this.spot(k) : null); if (!s) continue; const p = this.pl(s); if (!p || !p.door) continue; if (G.shut(p.door.x, p.door.z)) { shut++; continue; } const d = G.map.districtAt(p.door.x, p.door.z); out.push({ k, s, d: hop(p.door, G.focus), open: G.dating.ready(k), hood: d ? d.name : '' }); } out.sort((a, b) => b.open - a.open || a.d - b.d); out.shut = shut; return out;
    }
    /** she picked up. Now say something with a place in it */
    ask(id) { const G = this.G, D = G.dating; if (D.date) { G.ui.toast(D.R.already, 5); return; } this.who = id; this.quote = pick(this.people[id].pickup); if (G.phone.on) G.phone.show('date'); else { G.phone.open('date'); if (!G.phone.on) G.ui.toast(D.R.already, 4); } }
    date() {
      const G = this.G, D = G.dating, X = this.R.plan, id = this.who, q = this.people[id], b = this.book[id]; if (!q || !b || b.m === undefined) { this.G.phone.show('people'); return; } const eat = this.places('eat').filter((p) => p.open).length, see = this.places('see').filter((p) => p.open).length, n = this.nerve(id), need = this.R.confidence.need, bold = n >= need, row = (k, t, sub, btn, on = 1) => `<div class="item"><div><b>${esc(t)}</b><span>${esc(sub)}</span></div><button class="small" data-k="${k}" ${on ? '' : 'disabled'}>${btn}</button></div>`, perk = D.perk(id);
      const e = this.frame(q.name, `<div class="pwho">${this.pic(q.look, 'pround', 144, 150)}<div><b>${esc(q.name)}</b><span>${D.love(id)}</span></div></div><p class="lead">“${esc(this.quote)}”</p><p>${esc(X.lead)}</p>${row('eat', X.eat, X.eatsub.replace('%d', eat), 'Choose')}${row('see', X.see, X.seesub.replace('%d', see), 'Choose')}${row('chill', X.chill, X.chillsub.replace('%c', n).replace('%d', need), 'Ask')}<div class="pbar"><b>Nerve</b><i><u style="width:${n}%"></u><em style="left:${need}%"></em></i><span>${n}</span></div>${this.said ? `<p class="line">${esc(this.said)}</p>` : ''}${bold ? '' : `<p>${esc(X.grow)}</p>`}${perk && q.soup ? row('soup', this.R.soup.ask, '', 'Yes', this.S.flags['soup_' + id] !== this.S.day) : ''}${id === 'maya' && perk ? row('fix', D.R.fixme, '', 'Yes') : ''}`, () => { this.said = ''; G.phone.show('people'); }); this.said = '';
      e.querySelectorAll('[data-k]').forEach((bt) => (bt.onclick = () => { const k = bt.dataset.k; G.sound.play('ui'); if (k === 'eat' || k === 'see') this.pickPlace(k); else if (k === 'chill') this.dare(id); else { G.phone.close(); if (k === 'fix') D.fix(true); else this.soup(id); } }));
    }
    pickPlace(cat) {
      const G = this.G, X = this.R.plan, L = this.places(cat), id = this.who, km = (d) => (d < 950 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`); const e = this.frame(cat === 'eat' ? X.eat : X.see, L.map((p) => { const poor = this.S.cash < (p.s.price || 0), why = !p.open ? (p.s.game ? 'No game tonight' : X.closed.replace('%h', p.s.hours[0])) : p.s.price ? `About ${money(p.s.price)} for two` : 'Free'; return `<div class="item"><div><b>${esc(p.s.name)}</b><span>${esc(`${p.hood} · ${km(p.d)} · ${why}`)}</span></div><button class="small" data-p="${p.k}" ${p.open && !poor ? '' : 'disabled'}>${X.go}</button></div>`; }).join('') + (L.shut ? `<p>And ${L.shut} more in parts of the map that are not open yet.</p>` : ''), () => this.date()); e.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { G.phone.close(); this.away(id); G.dating.plan(id, b.dataset.p); }));
    }
    /** Bollyflix and Chill. She can say no. She does, sometimes, and that is that */
    dare(id) {
      const G = this.G, X = this.R.plan, q = this.people[id], b = this.book[id], say = (t) => { this.said = t; this.date(); }; if (this.nerve(id) < this.R.confidence.need) { G.sound.play('no', { v: 0.5 }); return say(pick(X.shy)); } if (b.nope === this.S.day) return say(X.already); if (!b.n && !this.charm) { return say(X.first.replace('%n', q.name)); } if (b.m < (q.chill || 45) && !this.charm) { b.nope = this.S.day; b.m = Math.min(100, b.m + 2); G.sound.play('ding', { v: 0.4 }); G.dirty(); return say(`${pick(X.no)} ${X.took}`); }
      G.sound.play('chime'); const H = HOMES.filter((h) => G.homes.mine(h) && !G.homes.locked(h) && !G.shut(G.map.places[G.homes.list[h].place].door.x, G.map.places[G.homes.list[h].place].door.z)), hers = this.address(id), row = (k, t, sub) => `<div class="item"><div><b>${esc(t)}</b><span>${esc(sub)}</span></div><button class="small" data-p="${k}">${X.go}</button></div>`, e = this.frame(X.chill, `<div class="pwho">${this.pic(q.look, 'pround', 144, 150)}<div><b>${esc(q.name)}</b><span>${esc(pick(X.yes))}</span></div></div><p class="lead">${esc(X.where)}</p>${H.map((h) => row('mine:' + h, X.mine.replace('%p', G.homes.list[h].name), G.homes.list[h].about)).join('')}${row('hers:' + id, `${q.name}’s place`, hers.hood)}`, () => this.date()); e.querySelectorAll('[data-p]').forEach((bt) => (bt.onclick = () => { G.phone.close(); this.away(id); G.dating.plan(id, bt.dataset.p); }));
    }
    /** if she is standing right next to you, she goes ahead */
    away(id) { const G = this.G, f = G.mog.pal; if (f && f.g.id === id) { G.mog.part(null, true); G.ui.toast(this.R.plan.gone.replace('%n', this.people[id].name), 5); } }
    soup(id) { const G = this.G, X = this.R.soup, q = this.people[id]; if (this.S.flags['soup_' + id] === this.S.day) { G.ui.toast(X.have, 5); return; } this.S.flags['soup_' + id] = this.S.day; G.player.health = 100; G.body.fill(20); G.sound.play('eat'); G.ui.toast(pick(X.say).replace('%n', q.name), 6); G.dirty(); }

    // ================================================================== when they walk up to you
    fame() { const n = this.S.bottles || 0; return n > 500 ? Math.min(1, Math.log10(n / 500) * 0.4) : 0; }
    /** how long until the next one. Better number, bigger tables: shorter wait */
    gap() { const [a, b] = this.R.approach.every; return this.charm ? 25 : lerp(a, b, clamp((this.value() - this.R.approach.value) / 5, 0, 1)) * (1 - this.fame() * 0.4) * (0.8 + Math.random() * 0.4); }
    free(id) { return !this.known(id) && !this.mem.on[id] && !(this.book[id] && this.book[id].wait > this.S.day) && !this.girls.some((g) => g.id === id); }
    quiet() { const G = this.G, P = G.player; return G.playing && !G.paused && !G.busy && !G.locked && !G.missions.now && !G.police.stars && !G.phone.on && !G.dlg && !G.dating.date && !G.dating.talk && !G.mog.run && !G.mog.pal && !G.stream.run && !G.skate.run && !G.hoops.run && !G.chad.run && !G.fishing.on && !G.drill && !G.spar && !G.tower.up && !P.car && !P.air && !P.swim && !(P.down > 0); }
    street(dt) {
      const G = this.G, P = G.player, R = this.R.approach, X = this.R.street, N = this.her; if (!N) {
        if ((this.wait -= dt) > 0) return; this.wait = 5; if (G.indoors || !this.quiet() || (!this.charm && (this.S.mission < R.mission || this.value() + this.fame() < R.value))) return; const d = G.map.districtAt(P.pos.x, P.pos.z); if (!d || !R.districts.includes(d.id)) return; const L = this.app.filter((q) => this.free(q.id) && q.bar <= this.value(q) + 0.5 + this.fame()); if (!L.length) return; let at = null; for (let i = 0; i < 26 && !at; i++) { const a = Math.random() * PI * 2, r = 9 + Math.random() * 14, x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r, y = G.world.ground(x, z, P.pos.y); if (Math.abs(y - P.pos.y) > 0.6 || G.world.blocked(x, y + 0.8, z, 0.5) || G.map.inLake(x, z) || (G.sees(x, 1, z) && r < 19)) continue; let ok = true; for (let k = 0.15; k < 1; k += 0.12) if (G.world.blocked(lerp(x, P.pos.x, k), y + 0.8, lerp(z, P.pos.z, k), 0.35)) { ok = false; break; } if (ok) at = { x, z, y }; } if (!at) return;
        const q = pick(L.sort((a, b) => b.bar - a.bar).slice(0, 7)), a = G.people.actor('match_her', q.look, at.x, at.z, Math.atan2(P.pos.x - at.x, P.pos.z - at.z), { y: at.y }); a.wise = true; this.her = { id: q.id, a, t: 0, k: 0, on: false }; return;
      }
      const a = N.a, d = hop(a.pos, P.pos); if (N.talk) return; if (a.gone || a.ko || a.state === 'down' || a.state === 'flee' || d > 48 || P.car || G.indoors || G.missions.now || G.police.stars || (!N.on && N.t > 25)) { this.stroll(); return; } N.t += dt; if ((N.k -= dt) > 0) return; N.k = 0.25; if (d > (N.on ? 3.2 : 1.7)) { a.go(P.pos.x, P.pos.z, { speed: clamp(d * 0.6, 1.5, 4.4), near: 1.45 }); a.char.pose.arms = 'swing'; } else { a.state = 'idle'; a.face(P.pos.x, P.pos.z); if (!N.on) { N.on = true; N.t = 0; a.char.pose.arms = 'wave'; a.char.setFace('happy'); G.sound.play('chime', { v: 0.5 }); G.ui.bubble(a, pick(X.hello), 4); if (!this.S.flags.asked) { this.S.flags.asked = 1; G.ui.toast(X.hint, 6); } } else if (N.t > 1.8) a.char.pose.arms = 'hipsy'; } if (N.on && N.t > R.wait) { G.ui.toast(pick(X.left), 4); this.stroll(); }
    }
    /** she walks off into the rest of her evening */
    stroll() { const G = this.G, N = this.her; this.her = null; this.wait = this.gap(); if (!N) return; const a = N.a; if (a.gone) return; if (a.ko || a.state === 'down' || hop(a.pos, G.player.pos) > 40 || G.indoors) { if (G.people.actors.match_her === a && !a.ko) G.people.dismiss('match_her'); return; } const y = Math.atan2(a.pos.x - G.player.pos.x, a.pos.z - G.player.pos.z); a.go(a.pos.x + Math.sin(y) * 26, a.pos.z + Math.cos(y) * 26, { speed: 1.6 }); a.char.pose.arms = 'swing'; const t0 = G.time; G.ticks.push(() => { if (G.time - t0 < 11 && !a.gone) return false; if (G.people.actors.match_her === a) G.people.dismiss('match_her'); return true; }); }
    /** her line, your line, and maybe a number */
    async talk(g, rounds, extra) {
      const G = this.G, D = G.dating, X = this.R.street, q = this.people[g.id], a = g.a; if (D.talk || G.busy || g.talk) return; g.talk = 1; D.lock(true); a.char.pose.arms = 'talk'; a.ghost = true; D.frame(a); const pool = rounds.filter((r) => r !== this.lastR), r = (this.lastR = pick(pool)), sum = await D.rounds(g.id, [r], { actor: a }); D.shut(); D.lock(false); if (!a.gone) a.char.pose.arms = 'hipsy'; if (sum === null) return false; const n = sum + Math.max(-1, Math.min(1, D.bonus(g.id))); if (n < 1) { G.sound.play('no', { v: 0.5 }); G.ui.toast(X.nah, 5); return false; } if (extra !== undefined && this.value(q) + extra < q.bar) { G.sound.play('ding'); this.S.respect += 1; G.ui.toast(X.ride.replace('%n', q.name), 6); return false; }
      this.give(g.id, 24 + n * 6); G.sound.play('goal'); G.ui.banner(this.R.text.new, `${q.name}’s number`, X.won.replace('%n', q.name), 'done', 4.5); this.S.respect += 1; G.store(true); return true;
    }

    // ================================================================== at your table: the bigger the bottle, the bigger the crowd
    /** called when the sparklers have gone out */
    table(i, price) {
      const G = this.G, Q = G.club.here, X = this.R.street; if (!Q) return; this.S.bottles = (this.S.bottles || 0) + (Q.n || 0); Q.spent = (Q.spent || 0) + price; let n = 0; for (const [least, k] of X.tiers) if (Q.spent >= least) n = k; if (G.q.people < 12) n = Math.min(n, 5); this.seat(); const aim = 1.6 + Math.log10(Math.max(100, Q.spent)) * 1.4, far = (q) => Math.abs((q.mog ? 6 : q.bar) - aim) + (hash(q.id + this.S.day) % 7) * 0.4, o = G.rooms.spot(G.club.R.bottles.list[i].spot), base = o.yaw + PI, D = G.rooms.now.def, L = [...this.app, ...this.R.people.filter((q) => q.mog)].filter((q) => this.free(q.id) || !this.known(q.id)).sort((a, b) => far(a) - far(b)).slice(0, n + 3).sort(() => Math.random() - 0.5).slice(0, n); if (!L.length) return;
      L.forEach((q, j) => { const w = base + (j - (L.length - 1) / 2) * (L.length > 5 ? 0.52 : 0.62), r = 1.75 + (j % 2) * 0.95, x = clamp(o.x + Math.sin(w) * r, G.rooms.now.ox - D.w / 2 + 0.8, G.rooms.now.ox + D.w / 2 - 0.8), z = clamp(o.z + Math.cos(w) * r, -D.d / 2 + 0.8, D.d / 2 - 0.8), a = G.people.actor('match_t' + j, q.look, G.rooms.now.ox + (j - L.length / 2) * 0.8, 2 + (j % 3), 0, {}); a.ghost = true; a.char.setFace('happy'); const g = { id: q.id, a, x, z, at: 0 }; this.girls.push(g); G.sleep(300 + j * 650).then(() => { if (!this.girls.includes(g) || a.gone) return; a.go(x, z, { speed: 2.3, near: 0.3, then: () => { g.at = 1; a.char.pose.arms = ['hipsy', 'dance', 'cheer', 'wave'][j % 4]; a.char.pose.bounce = j % 2 ? 0.6 : 0; a.face(o.x, o.z); if (j < 3) G.ui.bubble(a, pick(X.hello), 3.5); } }); }); });
      G.sleep(1500).then(() => G.club.here === Q && G.ui.toast(L.length > 1 ? X.table[0].replace('%d', L.length) : X.table[1], 6)); if (this.S.bottles > 2000 && !this.S.flags.famed) { this.S.flags.famed = 1; G.sleep(9000).then(() => G.playing && G.ui.toast(X.fame, 7)); }
    }
    seat() { for (let j = 0; j < 9; j++) this.G.people.dismiss('match_t' + j); this.girls = []; }
    async sit(g) { const G = this.G, ok = await this.talk(g, this.R.street.club, 0.8 + Math.log10(1 + (G.club.here ? G.club.here.spent || 0 : 0) / 400)); if (ok === undefined) return; if (!ok && !g.a.gone) { this.girls = this.girls.filter((k) => k !== g); g.a.char.pose.arms = 'swing'; g.a.char.pose.bounce = 0; g.a.go(G.rooms.now.ox + (Math.random() - 0.5) * 6, 1 + Math.random() * 3, { speed: 1.8 }); } else g.done = 1; }

    // ================================================================== plumbing
    door(p) { const N = this.her; if (N && N.on && !N.talk && !this.G.player.car && hop(N.a.pos, p) < 2.7) return { label: this.R.street.label.replace('%n', this.people[N.id].name), run: async () => { const a = N.a; await this.talk(N, this.R.street.rounds); if (this.her === N) { G_wave(a); this.stroll(); } } }; return null; }
    inside(p) { if (!this.girls.length || !this.G.club.here) return null; let b = null, d = 1.7; for (const g of this.girls) { const e = hop(g.a.pos, p); if (!g.done && !g.talk && !g.a.ko && g.at && e < d) { d = e; b = g; } } return b ? { label: this.R.street.label.replace('%n', this.people[b.id].name), run: () => this.sit(b) } : null; }
    clear() { if (this.her) { this.G.people.dismiss('match_her'); this.her = null; this.wait = 30; } this.seat(); if (this.G.sofa) this.G.sofa.clear(); }
    update(dt) {
      const G = this.G; if (!G.playing || !dt) return; if (this.save !== this.S) { this.save = this.S; this.wait = 40; this.her = null; this.girls = []; } if (this.girls.length && !G.club.here) this.seat(); if (!G.paused) this.street(dt); if ((this.t -= dt) > 0) return; const step = 1 - this.t; this.t = 1; if (G.missions.now || G.busy) return; const M = this.mem; if (M.dk !== this.key) this.deal(); for (const s of M.soon) s[1] -= step; const s = M.soon.find((k) => k[1] <= 0); if (s) { M.soon = M.soon.filter((k) => k !== s); if (!this.known(s[0])) { this.pair(s[0]); G.phone.text(this.R.text.name, this.R.text.later.replace('%n', this.people[s[0]].name)); G.phone.note('pyaar'); if (G.phone.on && G.phone.app === 'pyaar' && this.tab === 1) this.page(); } }
    }
  }
  const G_wave = (a) => { if (a && a.char && !a.gone) a.char.pose.arms = 'wave'; };
  ST.Match = Match;
  Object.assign(ST.Phone.prototype, { pyaar() { this.G.match.page(); }, date() { this.G.match.date(); } });
})();

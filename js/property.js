/* Places you own: a door, a bed, a parking spot, a mortgage, and people who live in your basement and would like the heat on.
   Prices, rent and what everybody says are in data/properties.json. */
(function () {
  'use strict';
  const ST = window.ST, V3 = THREE.Vector3, { pick, Kit, clamp } = ST, PI = Math.PI, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = ST.money, esc = ST.esc, hex = (s) => (typeof s === 'string' ? parseInt(s.slice(1), 16) : s);

  class Homes {
    constructor(G) { this.G = G; this.R = G.data.properties; this.list = this.R.homes; this.cars = {}; this.signs = {}; this.t = 0; this.raid = null; }
    get S() { return this.G.save; }
    get day() { return this.G.data.settings.clock * 24; }
    did(m) { return this.S.missions.includes(m); }
    /** what the save knows about a place you bought */
    deed(id) { const p = this.S.properties[id]; return p && typeof p === 'object' ? p : null; }
    /** may you sleep here? */
    mine(id) { const h = this.list[id]; return !!h && (h.price ? !!this.deed(id) : !h.since || this.did(h.since)); }
    sold(id) { const h = this.list[id]; return !!h.price && this.did(h.since) && !this.deed(id) && this.freed(h); }
    /** some places come with people who have to leave first */
    freed(h) { return !h.clear || this.G.data.crews.crews[h.clear].turf.every((t, i) => this.G.streets.mine(h.clear + i)); }
    locked(id) { const d = this.deed(id); return !!d && (d.missed || 0) >= this.R.terms.locks; }
    clear() { for (const k in this.cars) { const v = this.cars[k]; if (v && !v.gone && v !== this.G.player.car) { const q = v; this.cars[k] = null; this.G.fleet.remove(q); } } this.cars = {}; this.raid = null; this.wet = null; this.eye = null; }
    /** which home is this room? */
    at(room) { return Object.keys(this.list).find((k) => this.list[k].room === room); }

    // ---------------------------------------------------------------- the front door
    door(p) {
      const G = this.G; if (G.missions.now || G.player.car) return null; const L = Object.keys(this.list).filter((id) => this.mine(id) && !this.locked(id) && hop(G.map.places[this.list[id].place].door, p) < 2.2); if (L.length > 1) return { label: 'Go in', run: () => G.ui.choice(this.R.floors, '', L.reverse().map((id) => [this.list[id].name, () => { G.setPaused(false); G.home(id); }])) }; for (const id in this.list) { const h = this.list[id], q = G.map.places[h.place].door; if (hop(q, p) > 2.2 || G.shut(q.x, q.z)) continue; if (this.mine(id)) return this.locked(id) ? { label: 'The locks were changed', run: () => this.bank(id) } : { label: 'Go in', run: () => G.home(id) }; if (this.sold(id)) return { label: 'For sale: ask Sunny', run: () => this.offer(id) }; if (h.wait && this.did(h.since) && !this.deed(id)) return { label: h.name, run: () => { G.sound.play('no'); G.ui.toast(h.wait, 6); } }; } return null;
    }
    /** things to do inside, apart from the bed */
    inside(id, near) { const h = this.list[id]; if (h.rent && near('tenants', 1.4)) return { label: h.rent.knock || 'Knock', run: () => this.knock(id) }; if (near('mail', 1.4)) { if (h.price) return { label: h.rent && h.rent.soft ? 'The books and the bank' : h.rent ? 'Rent and mortgage' : 'Mortgage and mail', run: () => this.mail(id) }; } return null; }

    // ---------------------------------------------------------------- buying, with help
    offer(id) {
      const G = this.G, h = this.list[id], T = this.R.terms, down = h.price * T.down, S = this.S, b = (n, k, t) => `<button class="big ${k === 'all' ? '' : 'alt'}" data-b="${k}" ${S.cash < n ? 'disabled' : ''}>${t}</button>`; const p = G.ui.panel(h.name, `<p class="lead">“${esc(pick(h.pitch))}”</p><p style="font-weight:700">Sunny Dhillon, your realtor, whether you like it or not</p><div class="stack">${h.gives.map((g) => `<div class="item"><div><b>${esc(g[0])}</b><span>${esc(g[1])}</span></div></div>`).join('')}</div><p style="margin-top:10px">You have ${money(S.cash)}. With the deposit, the bank takes ${money(h.pay)} a day until it is paid. A day is about twenty-five minutes.</p><div class="acts">${b(h.price, 'all', `Buy it: ${money(h.price)}`)}${b(down, 'down', `Buy with 20% down: ${money(down)}`)}</div>`, { thin: true, id: 'offer' });
      p.querySelectorAll('[data-b]').forEach((e) => (e.onclick = () => { const all = e.dataset.b === 'all'; G.ui.close(true); this.buy(id, all); }));
    }
    buy(id, all) {
      const G = this.G, h = this.list[id], n = all ? h.price : h.price * this.R.terms.down; if (this.S.cash < n || this.deed(id)) return; G.pay(-n); this.S.properties[id] = { owe: h.price - n, due: this.S.playTime + this.day, missed: 0, box: 0, mode: 'none', paid: this.S.playTime + this.day }; this.S.respect += 5; G.sound.play('passed'); G.ui.banner('Deed signed', h.name, all ? 'Paid in full. The paper says your cousin owns it.' : `${money(h.price - n)} to go. The paper says your cousin owns it.`, 'done', 5); G.store(true); setTimeout(() => G.playing && G.phone.text('Sunny Dhillon', h.after), 6000); G.maps.tv = null;
    }
    /** three payments behind: a man with a drill */
    bank(id) { const G = this.G, d = this.deed(id), h = this.list[id], n = Math.min(d.owe, h.pay * d.missed); G.ui.ask('The locks were changed', `Three payments behind. Pay ${money(n)} and the bank will “forget” the drill.`, `Pay ${money(n)}`, () => { G.setPaused(false); if (this.S.cash < n) { G.ui.toast('You do not have it. The door knows.'); return; } G.pay(-n); d.owe -= n; d.missed = 0; G.sound.play('coin'); G.ui.toast('The door opens. It does not look sorry.'); G.dirty(); }); }
    /** the rent box and the bank, on one sad page */
    mail(id) {
      const G = this.G, h = this.list[id], d = this.deed(id), R = h.rent, S = this.S; const rent = R ? `<h3>${esc(R.title || 'The basement')}</h3><div class="stack">${Object.entries(R.modes).map(([k, m]) => `<div class="item ${d.mode === k ? 'hot' : ''}"><div><b>${esc(m.name)}</b><span>${m.day ? money(m.day) + ' a day. ' : ''}${esc(m.about)}</span></div>${d.mode === k ? '' : `<button class="small" data-m="${k}">Choose</button>`}</div>`).join('')}</div><div class="acts"><button class="big" data-take ${d.box > 0 ? '' : 'disabled'}>Collect ${money(d.box)}</button></div><p style="margin-top:14px">${R.soft ? 'The safe holds three days of money.' : 'The box holds three days of rent. After that the tenants stop bothering.'}</p>` : ''; const p = G.ui.panel(h.name, `${rent}<h3>The bank</h3><p>${d.owe > 0 ? `You owe ${money(d.owe)}. ${money(h.pay)} leaves your account every day.${d.missed ? ` You have missed ${d.missed}.` : ''}` : 'Paid off. The bank sent a pen.'}</p>${d.owe > 0 ? `<div class="acts"><button class="big alt" data-p="${h.pay * 5}" ${S.cash >= Math.min(d.owe, h.pay * 5) ? '' : 'disabled'}>Pay ${money(Math.min(d.owe, h.pay * 5))}</button><button class="big alt" data-p="${d.owe}" ${S.cash >= d.owe ? '' : 'disabled'}>Pay it all: ${money(d.owe)}</button></div>` : ''}`, { id: 'mail', thin: true });
      p.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { d.mode = b.dataset.m; d.paid = S.playTime + this.day; const m = R.modes[d.mode]; G.sound.play('ui'); G.dirty(); if (m.toast) G.ui.toast(m.toast, 5); this.mail(id); })); const t = p.querySelector('[data-take]'); if (t) t.onclick = () => { G.pay(d.box); G.stats.rent = (G.stats.rent || 0) + d.box; d.box = 0; G.sound.play('till'); G.dirty(); this.mail(id); }; p.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { const n = Math.min(d.owe, +b.dataset.p); if (S.cash < n) return; G.pay(-n); d.owe -= n; d.missed = 0; G.sound.play(d.owe ? 'coin' : 'passed'); if (!d.owe) G.ui.toast('It is yours. It is your cousin’s, on paper. It is yours.', 5); G.dirty(); this.mail(id); }));
    }
    knock(id) { const G = this.G, d = this.deed(id), m = this.list[id].rent.modes[d.mode]; if (!this.list[id].rent.soft) G.sound.play('knock'); setTimeout(() => G.playing && G.ui.toast(pick(m.door), 5), 700); }

    // ---------------------------------------------------------------- days going by
    /** one day of rent in, one day of mortgage out */
    bills() {
      const G = this.G, S = this.S; for (const id in this.list) { const h = this.list[id], d = this.deed(id); if (!d) continue; if (d.owe > 0 && S.playTime >= d.due) { d.due = S.playTime + this.day; const n = Math.min(d.owe, h.pay); if (S.cash >= n) { G.pay(-n); d.owe -= n; d.missed = 0; G.ui.toast(d.owe ? `Mortgage on ${h.name}: −${money(n)}. ${money(d.owe)} to go.` : `${h.name} is paid off. The bank sent a pen.`, 5); } else { d.missed = (d.missed || 0) + 1; G.phone.text(this.R.terms.from, this.R.terms.late[Math.min(d.missed, this.R.terms.late.length) - 1]); } G.dirty(); }
        const m = h.rent && h.rent.modes[d.mode]; if (!m || !m.day || S.playTime < d.paid) continue; d.paid = S.playTime + this.day; const full = m.day * 3; if (d.box >= full) { G.phone.text('Bunty', h.rent.full || 'Your rent box is full. People are using it as a shelf.'); continue; } d.box = Math.min(full, d.box + m.day); if (m.respect) S.respect += m.respect; for (const k in m.feel || {}) S.relations[k] = (S.relations[k] || 0) + m.feel[k]; const t = pick(m.texts); G.phone.text(t[0], t[1]); if (t[2]) d.box += t[2]; const K = m.risk; if (K && Math.random() < K.odds) { d.box = 0; G.phone.text(K.from, K.text); G.ui.toast(K.toast, 7); if (!G.missions.now) G.police.atLeast(K.stars); } G.dirty();
        if (!this.raid && h.raid && (S.gangs[h.raid.crew] || 0) < 0 && Math.random() < h.raid.odds) this.trouble(id); }
    }
    /** somebody is at your house, and they did not bring food */
    trouble(id) { const G = this.G, r = this.list[id].raid; this.raid = { id, t: r.time, on: false }; G.sound.play('buzz'); G.phone.text(r.from, pick(r.texts)); G.ui.toast(r.toast, 7); }
    goal() { const r = this.raid; if (!r) return null; const h = this.list[r.id], q = this.G.map.places[h.place].door; const m = Math.max(0, Math.floor(r.t / 60)), s = String(Math.max(0, Math.floor(r.t % 60))).padStart(2, '0'); return { x: q.x, z: q.z, y: 0, r: 6, title: 'Trouble at home', text: r.on ? `Throw them out (${r.on.filter((p) => !p.ko && !p.gone && !p.out).length} left)` : `${h.raid.toast} ${m}:${s}` }; }
    raiding(dt) {
      const G = this.G, r = this.raid; if (!r) return; if (G.missions.now) { this.raid = null; return; } const h = this.list[r.id], q = G.map.places[h.place], P = G.player.pos; r.t -= dt; const over = (won) => { this.raid = null; const d = this.deed(r.id); if (won) { this.S.respect += 3; G.crews.rep(h.raid.crew, -3); G.sound.play('passed'); G.ui.banner('', 'HOUSE DEFENDED', 'The tenants clapped through the window.', 'done', 3.5); } else { d.box = 0; G.sound.play('failed'); G.ui.toast(h.raid.lost, 6); } G.dirty(); };
      if (!r.on) { if (r.t <= 0) { over(false); return; } if (!G.indoors && hop(q.door, P) < 48) r.on = h.raid.crewlooks.map((look, i) => { const a = (i - 1) * 2.4, s = Math.sin(q.yaw), c = Math.cos(q.yaw), x = q.door.x + a * c + s * 2.4, z = q.door.z - a * s + c * 2.4, m = new ST.Person(G, look, x, z, q.yaw, { voice: ST.voices[look] ? look : 'flower1' }); m.crew = true; m.keepUp = false; m.arm(h.raid.clubs[i]); m.rage({ hp: 42, power: 6, quit: 60 }); m.onOut = () => (m.out = true); G.people.list.push(m); return m; }); return; }
      const left = r.on.filter((m) => !m.ko && !m.out); if (!left.length) over(true); else if (left.some((m) => m.gone)) r.on = false; else if (hop(q.door, P) > 130) over(false);
    }

    // ---------------------------------------------------------------- the driveway
    bays() { const L = []; for (const id in this.list) if (this.mine(id)) (this.G.map.places[this.list[id].place].bays || []).forEach((b, i) => L.push({ key: id + i, id, i, ...b })); return L; }
    /** cars you leave in your driveway are there tomorrow */
    garage(now) {
      const G = this.G, S = this.S, P = G.player.pos, L = S.garage; for (const b of this.bays()) {
        const e = L.find((q) => q.bay === b.key), v = this.cars[b.key], far = Math.hypot(b.x - P.x, b.z - P.z);
        if (v && (v.gone || v.hp <= 0 || v.sunk)) { if (e) L.splice(L.indexOf(e), 1); delete this.cars[b.key]; G.dirty(); continue; } if (v && v !== G.player.car && hop(v.pos, P) > 420 && !G.sees(v.pos.x, 1, v.pos.z)) { delete this.cars[b.key]; G.strays.delete(v); G.fleet.remove(v); continue; }
        if (e && !v && far < 200 && (now || far > 60 || !G.sees(b.x, 1, b.z))) { G.clearSpot(b.x, b.z, 2.4); const c = (this.cars[b.key] = G.fleet.spawn(e.type, { x: b.x, z: b.z, yaw: b.yaw, color: e.color })); c.keep = true; c.roads = G.roads; c.garaged = b.key; if (e.mods) ST.tune(c, e.mods); }
        const out = v && v !== G.player.car && Math.hypot(v.pos.x - b.x, v.pos.z - b.z) > 14; if ((!v && !e) || out) { const c = G.fleet.list.find((q) => G.strays.has(q) && q !== G.player.car && (!q.bike || q.spec.motor) && !q.spec.boat && !q.spec.air && !q.spec.tank && !q.mine && !q.mission && !q.vendor && !q.garaged && !q.gone && q.hp > 0 && Math.abs(q.speed) < 0.3 && Math.hypot(q.pos.x - b.x, q.pos.z - b.z) < 2.7); if (c) { if (out) { v.garaged = null; v.keep = false; } this.keepCar(c, b.key); G.sound.play('goal'); G.ui.toast(`${c.spec.name}: parked at home. It lives here now.`, 4.5); } }
      }
    }
    keepCar(c, key) { c.keep = true; c.garaged = key; c.wanted = null; this.cars[key] = c; const e = { bay: key, type: c.id, color: c.color };  if (c.mods) e.mods = c.mods; this.S.garage = this.S.garage.filter((q) => q.bay !== key); this.S.garage.push(e); this.G.dirty(); }
    marks() { const out = []; for (const k in this.cars) { const v = this.cars[k]; if (v && !v.gone && v !== this.G.player.car) out.push({ x: v.pos.x, z: v.pos.z, icon: 'car', name: `Your ${v.spec.name}` }); } return out; }

    // ---------------------------------------------------------------- the car wash: nobody looks inside
    wash(P) { const M = this.G.map.places; let b = null, d = 1e9; for (const id in M) { const w = M[id].wash; if (!w || this.G.shut(w.x, w.z)) continue; const q = hop(w, P); if (q < d) { d = q; b = w; } } return b; }
    /** watch it from outside: the inside is mostly brush */
    look(v) { const G = this.G; if (G.rig.shotData) return; for (const s of [1, -1]) for (const u of [5, -5, 2.6, -2.6, 0]) { const p = v.at(u, s * 14), h = 2.9; if (G.world.blocked(p.x, h, p.z, 0.8)) continue; const from = new V3(p.x, v.pos.y + h, p.z), look = v.pos.clone(); look.y += 1.5; G.rig.shot({ from: () => from, look: () => look, sec: 9, fov: 48 }); this.eye = G.rig.shotData; return; } }
    unlook() { const G = this.G, e = this.eye; this.eye = null; if (e && G.rig.shotData === e) { G.rig.release(true); G.rig.behind(true); } }
    /** drive in, stop, wait for the brushes */
    washing(dt) {
      const G = this.G, v = G.player.car, R = this.R.wash; this.dry = (this.dry || 0) - dt; const W = this.wet; if (W) { W.t -= dt; if (G.player.car !== W.v) { this.wet = null; W.v.dead = false; this.unlook(); return; } W.v.vel.multiplyScalar(Math.exp(-9 * dt)); for (let i = 0; i < 2; i++) G.fx.puff(W.v.pos.x + (Math.random() - 0.5) * 3.4, 1 + Math.random() * 2, W.v.pos.z + (Math.random() - 0.5) * 5.4, 0, -0.8, 0, 0.16 + Math.random() * 0.2, 0.8, pick([0xffffff, 0xd8f0fa, 0xf7c9dc]), 1, 0.4); if (!G.sound.limit('scrub', 420)) G.sound.play('splash', { v: 0.5 }); if (W.t <= 0) { W.v.dead = false; this.wet = null; this.dry = 40; this.unlook(); const p = G.police, n = p.stars; if (n) { if (p.seen) { p.heat = Math.max(0, n - 1); p.setStars(n - 1); G.ui.toast(R.seen, 5); } else { p.clear(); G.sound.play('clear'); G.ui.toast(R.lost, 5); } } else G.ui.toast(pick(R.clean), 4); G.event('wash'); } return; }
      if (!v || v.bike || v.spec.air || this.dry > 0 || G.busy) return; const w = this.wash(v.pos); if (!w || hop(w, v.pos) > 2.6) return; if (Math.abs(v.speed) > 5) return; if (G.save.cash < R.price && !G.missions.now) { this.dry = 6; G.ui.toast(R.broke); return; } if (!G.missions.now && !G.police.stars && this.soap !== v) { this.dry = 20; v.vel.set(0, 0, 0); G.ui.buy(R.name, R.price, () => { this.soap = v; this.dry = 0; }); return; } this.soap = null; G.pay(-Math.min(G.save.cash, R.price)); this.wet = { v, t: 3.4 }; v.dead = true; this.look(v); G.sound.play('till'); G.ui.toast(R.start, 3);
    }

    // ---------------------------------------------------------------- signs on the lawn
    sign(id) {
      const G = this.G, h = this.list[id], p = G.map.places[h.place], q = p.sign || { x: p.door.x + 3.4, z: p.door.z + 1, yaw: p.yaw || 0 }, near = hop(q, G.player.pos) < 170, state = !h.price || !this.did(h.since) || (!this.deed(id) && !this.freed(h)) ? '' : this.deed(id) ? 'sold' : 'sale', old = this.signs[id]; if (old && (old.state !== state || !near)) { old.g.removeFromParent(); delete this.signs[id]; } if (!near || !state || this.signs[id]) return;
      const k = new Kit(), L = h.sign[state]; k.box(0, 0, 0, 0.12, 2.1, 0.12, 0xf7f2e4); k.box(0.62, 2.02, 0, 1.36, 0.1, 0.1, 0xf7f2e4); for (const s of [0.24, 1.1]) k.bar([s, 2.02, 0], [s, 1.86, 0], 0.012, 0x8d959b, { ol: 0.3 }); k.box(0.67, 0.86, 0, 1.2, 1, 0.06, 0xf3f1ea); for (const r of [0, PI]) k.sign(L, 0.67, 1.36, r ? -0.04 : 0.04, 1.14, 0.94, { bg: state === 'sold' ? '#2f7f4f' : '#b9242c', fg: '#ffffff', ry: r, border: 0 }); const g = k.build(); g.position.set(q.x, G.world.ground(q.x, q.z, 0), q.z); g.rotation.y = q.yaw; G.scene.add(g); this.signs[id] = { g, state };
    }

    update(dt) { const G = this.G; if (!G.playing) return; this.raiding(dt); this.washing(dt); this.t -= dt; if (this.t > 0) return; this.t = 1; if (!G.indoors) for (const id in this.list) this.sign(id); if (G.scene_ || G.busy) return; if (!G.missions.now) { this.bills(); if (!G.indoors) this.garage(); } }
  }

  /** things Rocky did to a car */
  ST.tune = (v, m) => { v.mods = m; v.top = (v.spec.top / 3.6) * (1 + (m.fast || 0) * 0.07); v.kick = 1 + (m.fast || 0) * 0.09; v.sticky = 1 + (m.grip || 0) * 0.14; if (m.tough) v.tough = 1 - m.tough * 0.25; if (v.bar) { v.bar.removeFromParent(); v.bar = null; } if (v.glow) { v.glow.removeFromParent(); v.glow = null; } if (v.wing) { v.wing.removeFromParent(); v.wing = null; } const [L, W, H] = v.spec.size; if (m.neon) { const g = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, L * 1.25).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: hex(m.neon), map: ST.glowTex || (ST.glowTex = ST.canvas(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.55, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); })), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -50 })); g.position.y = 0.05; g.renderOrder = 2; v.root.add(g); v.glow = g; } if (m.wing) { const k = new Kit(), w = W / 2; k.box(0, H + 0.06, -L / 2 + 0.4, W * 0.98, 0.07, 0.46, 0x2b2b30); for (const s of [-1, 1]) { k.box(s * w * 0.6, H * 0.62, -L / 2 + 0.44, 0.07, H * 0.42, 0.18, 0x2b2b30); k.box(s * w * 0.97, H - 0.06, -L / 2 + 0.4, 0.05, 0.28, 0.5, 0xc49a3a); } v.wing = k.build(); v.chassis.add(v.wing); } if (m.tough) { const k = new Kit(), w = W / 2, y = 0.36 + (v.spec.lift || 0); for (const s of [-1, 1]) { k.box(s * w * 0.5, y, L / 2 + 0.1, 0.08, 0.42, 0.1, 0x8d959b); k.box(0, y + (s > 0 ? 0.3 : 0.02), L / 2 + 0.12, W * (m.tough > 1 ? 0.98 : 0.74), 0.09, 0.1, 0x8d959b); } k.box(0, y, -L / 2 - 0.1, W * 0.9, 0.14, 0.12, 0x8d959b); v.bar = k.build(); v.chassis.add(v.bar); } v.horn = m.horn || null; return v; };
  ST.Homes = Homes;
})();

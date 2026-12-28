/* Two massage parlours: Happy Endings on Yonge Street and Release Me on Honeymoon Hill. You lie down, somebody with licensed hands fixes
   your back, and your health comes back. Everybody keeps their clothes on. Names, prices, stories and faces: data/spa.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { pick, Kit, g: Geo, SETS, shell, lerp, clamp, esc } = ST, PI = Math.PI, HALF = PI / 2, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), money = (n) => ST.money(n), hex = (c) => new T.Color(c).getHex(), IDS = ['spaT', 'spaN'];
  const DARK = 0x26232c, CREAM = 0xfff8e6, WOOD = 0x8a5a34, GOLD = 0xd9a83a;

  // ================================================================== on the roof
  const TOPS = {
    /** a story, open at the only page people remember */
    book(k, y, z, R) { k.at(0, y, z, 0, (q) => { for (const s of [-1, 1]) q.at(s * 2.05, 1.7, 0, -s * 0.22, (b) => { b.box(0, -1.5, -0.16, 4.3, 3, 0.16, hex(R.trim)); b.box(0, -1.38, 0, 4, 2.76, 0.2, CREAM); b.sign(R.book[s < 0 ? 0 : 1], 0, 0, 0.12, 3.7, 2.5, { bg: '#fff8e6', fg: '#4a2438', border: 0 }); }); q.box(0, 0.1, -0.5, 0.3, 3.2, 0.3, hex(R.trim)); q.box(1.2, 0.02, 0.24, 0.3, 1.3, 0.04, 0xc9302c); for (const s of [-1, 1]) q.bar([s * 2.4, 0, -1.6], [s * 2.4, 2.2, -0.6], 0.09, DARK); }); },
    /** the knot. Drivers slow down for it. It has a name */
    knot(k, y, z, R) { k.at(0, y + 2.1, z - 0.4, 0, (q) => { const at = (t) => { const r = 1.35 + 0.62 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), -0.62 * Math.sin(3 * t)]; }, n = 54; for (let i = 0; i < n; i++) { const a = at((i / n) * PI * 2), b = at(((i + 1) / n) * PI * 2); q.bar(a, b, 0.33, i % 2 ? 0xe0a03a : 0xc98a2a, { n: 9, ol: 0.5 }); q.ball(a[0], a[1], a[2], 0.33, 0xe0a03a, { lo: 1, ol: 0.4 }); } for (const s of [-1, 1]) q.bar([s * 1.2, -2.1, -0.4], [s * 1.1, -1.2, 0], 0.1, DARK); }); },
  };
  ST.City.prototype.spa = function (p, id) {
    const R = this.shops.spa.spas[id], ry = (p.yaw = ((p.yaw || 0) * PI) / 180), W = 14.4, D = 11, H = 6.4, wall = hex(R.wall), trim = hex(R.trim), glow = hex(R.neon); this.take(p.x, p.z, W + 0.8, D + 2, ry); this.door(id, p.x + Math.sin(ry) * (D / 2 + 0.1), p.z + Math.cos(ry) * (D / 2 + 0.1), ry, 1.1, 4);
    this.add(p.x, p.z, ry, (k) => { k.rbox(0, 0, 0, W, H, D, 0.5, wall); k.rbox(0, H - 0.3, 0, W + 0.6, 0.6, D + 0.6, 0.5, trim); k.box(0, H + 0.3, D / 2 - 1, 10, 0.3, 1.8, trim); TOPS[R.top](k, H + 0.6, D / 2 - 0.8, R); this.solid(k, 0, 0, W, D, H); }, (k) => {
      const f = D / 2; k.rbox(0, 3.7, f + 0.25, 12.6, 2, 0.5, 0.25, trim); k.sign(R.sign, 0, 4.98, f + 0.52, 11.8, 1.15, { bg: R.bg, fg: R.fg, edge: R.fg, glow: 1.1, border: 0 }); k.sign(R.sub, 0, 4.06, f + 0.52, 10.6, 0.5, { bg: R.bg, fg: '#ffffff', border: 0, glow: 0.5 }); for (const y of [3.66, 5.72]) k.box(0, y, f + 0.4, 12.8, 0.1, 0.4, glow, { glow: 1.8, ol: 0.3 });
      // two windows with the blinds down, which does not help the rumours
      for (const s of [-1, 1]) { k.box(s * 4.5, 0.7, f + 0.04, 4.3, 2.6, 0.2, trim); k.box(s * 4.5, 0.85, f + 0.12, 4, 2.3, 0.1, 0xffe2b8, { glow: 0.8, ol: 0.3 }); for (let i = 0; i < 9; i++) k.box(s * 4.5, 0.95 + i * 0.25, f + 0.2, 3.9, 0.1, 0.05, CREAM, { ol: 0.2 }); k.sign(R.posters[s < 0 ? 0 : 1], s * 4.5, 1.95, f + 0.26, 1.7, 1.7, { bg: '#fff8e6', fg: R.bg }); k.rbox(s * 2.75, 0, f + 0.9, 0.7, 0.55, 0.7, 0.1, trim); for (let i = 0; i < 5; i++) { const a = i * 1.26; k.bar([s * 2.75, 0.5, f + 0.9], [s * 2.75 + Math.cos(a) * 0.2, 1.7 + (i % 3) * 0.3, f + 0.9 + Math.sin(a) * 0.2], 0.045, 0x6a9a3a, { ol: 0.5 }); k.put(Geo.ball(1, 8, 6), 0x7fb04a, { p: [s * 2.75 + Math.cos(a) * 0.32, 1.5 + (i % 3) * 0.3, f + 0.9 + Math.sin(a) * 0.32], s: [0.22, 0.06, 0.12], r: [0, a, 0.5], ol: 0.4 }); } this.post(k, s * 2.75, f + 0.9, 0.42, 1); }
      k.box(0, 0, f + 0.05, 2.4, 3.1, 0.24, trim); k.box(0, 0.06, f + 0.16, 1.9, 2.7, 0.1, 0xfff0d8, { glow: 0.7, ol: 0.6 }); k.box(0.6, 1.1, f + 0.24, 0.08, 0.7, 0.08, GOLD, { ol: 0.4 }); k.sign(R.door, 0, 2.2, f + 0.23, 1.5, 0.34, { bg: R.bg, fg: '#ffffff', border: 0 }); k.rbox(0, 0.012, f + 1.5, 2.6, 0.04, 2.2, 0.1, hex(R.rug), { ol: 0.3 });
    });
  };

  // ================================================================== inside
  const TX = 4.3, TZ = -2.4, TOP = 0.78; // the table: where it stands, how high
  const plant = (k, B, x, z, s = 1) => { k.cyl(x, 0, z, 0.26 * s, 0.2 * s, 0.5 * s, WOOD, { n: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.bar([x, 0.45 * s, z], [x + Math.cos(a) * 0.3 * s, (1.3 + (i % 3) * 0.25) * s, z + Math.sin(a) * 0.3 * s], 0.03, 0x5a8a34, { ol: 0.5 }); k.put(Geo.ball(1, 8, 6), 0x6fa544, { p: [x + Math.cos(a) * 0.36 * s, (1.36 + (i % 3) * 0.25) * s, z + Math.sin(a) * 0.36 * s], s: [0.26 * s, 0.06, 0.14 * s], r: [0, -a, 0.4], ol: 0.5 }); } B.circ(x, z, 0.3 * s, 2); };
  const candle = (k, x, y, z, h, c) => { k.cyl(x, y, z, 0.055, 0.06, h, c, { n: 10, ol: 0.5 }); k.ball(x, y + h + 0.05, z, 0.035, 0xffc24a, { glow: 2.6, lo: 1, ol: 0 }); };
  const sparoom = (id) => ({
    name: id, w: 16, d: 13, h: 3.7, light: id === 'spaT' ? [1.06, 0.92, 0.86] : [0.9, 1, 0.97], spots: { door: [-3.6, 2.9, PI], exit: [-3.6, 6], desk: [-4.2, 0.4, -HALF], clerk: [-6.5, 0.4, HALF], table: [2.5, -0.9, 2.5], idle: [2.4, -3.6, 0.5], sit: [0.9, 5.55, PI] },
    build(k, B, g) {
      const R = ST.game.data.spa.spas[id], wall = hex(R.in), trim = hex(R.trim), glow = hex(R.neon), rug = hex(R.rug); this.name = R.title; shell(k, 16, 13, 3.7, wall, hex(R.floor), { ceil: 0xe9dccb, skirt: trim }); for (let i = -7; i < 8; i++) k.box(i, 0.002, 0, 0.03, 0.006, 13, 0x2a170c, { ol: 0 });
      k.box(0, 2.5, 0, 15.96, 0.1, 12.96, glow, { ol: 0, glow: 0.4 }); k.box(0, 2.48, 0, 15.9, 0.14, 12.9, wall, { ol: 0 }); for (const [x, z] of [[-5, 3.4], [-5, -3], [TX, TZ], [2, 4]]) { k.bar([x, 3.7, z], [x, 3.1, z], 0.02, DARK, { ol: 0.3 }); k.put(Geo.ball(1, 16, 10), 0xffe9c4, { p: [x, 2.95, z], s: [0.42, 0.3, 0.42], glow: 1.1, ol: 0.5 }); }
      // the way out, the desk, the price of peace
      for (const s of [-0.5, 0.5]) k.box(-3.6 + s, 0, 6.44, 0.95, 2.4, 0.08, 0xfff0d8, { glow: 0.5, ol: 0.6 }); k.sign('EXIT\n(slowly)', -3.6, 2.85, 6.4, 1.6, 0.6, { bg: '#2f7f4f', fg: '#ffffff', ry: PI }); k.rbox(-3.6, 0.006, 4.4, 2.2, 0.02, 2.6, 0.2, rug, { ol: 0.4 });
      k.rbox(-5.4, 0, 0.4, 0.8, 1.04, 3.2, 0.12, trim); k.rbox(-5.4, 1.04, 0.4, 1, 0.07, 3.4, 0.08, CREAM); B.box(-5.4, 0.4, 1, 3.4, 0, 1.2); candle(k, -5.3, 1.11, 1.7, 0.22, CREAM); candle(k, -5.45, 1.11, 1.5, 0.14, rug); k.at(-5.5, 1.11, -0.6, HALF + 0.3, (q) => { q.box(0, 0, 0, 0.5, 0.03, 0.34, DARK); q.box(0, 0.03, -0.17, 0.5, 0.34, 0.03, DARK); }); k.ball(-5.2, 1.16, 0.55, 0.08, GOLD, { lo: 1 }); k.sign('PLEASE RING.\nPLEASE STOP RINGING.', -4.96, 0.66, 0.4, 1.7, 0.44, { bg: '#fff8e6', fg: R.bg, ry: HALF });
      k.sign(R.sign, -7.94, 2.3, 0.4, 4.4, 0.9, { bg: R.bg, fg: R.fg, edge: R.fg, ry: HALF, glow: 0.6 }); for (let i = 0; i < 2; i++) { k.box(-7.7, 1.1 + i * 0.42, 0.4, 0.4, 0.05, 3.2, WOOD, { ol: 0.6 }); for (let j = 0; j < 9; j++) k.cyl(-7.68, 1.15 + i * 0.42, -0.95 + j * 0.34, 0.06, 0.07, 0.2 + ((i + j) % 3) * 0.05, [glow, 0xf3b429, 0x7fb04a, 0xf0792b][(i + j) % 4], { n: 9, ol: 0.5 }); }
      // somewhere to wait, with magazines from another government
      for (const x of [0.9, 2.3]) { k.rbox(x, 0.22, 5.75, 1.05, 0.24, 0.8, 0.1, rug); k.rbox(x, 0.4, 6.18, 1.05, 0.7, 0.2, 0.1, rug); for (const s of [-1, 1]) k.rbox(x + s * 0.52, 0.2, 5.8, 0.14, 0.5, 0.86, 0.06, trim); B.box(x, 5.95, 1.1, 0.8, 0, 0.9); } k.cyl(3.7, 0, 5.5, 0.36, 0.3, 0.5, WOOD, { n: 14 }); k.box(3.65, 0.5, 5.5, 0.34, 0.03, 0.26, 0xc9302c, { ol: 0.5 }); k.box(3.72, 0.53, 5.52, 0.34, 0.03, 0.26, 0x3f6fa8, { ol: 0.5, r: [0, 0.4, 0] }); B.circ(3.7, 5.5, 0.38, 0.6); k.sign(R.rules, 5.6, 1.75, 6.42, 2.3, 1.9, { bg: '#fff8e6', fg: '#2a170c', ry: PI });
      plant(k, B, -7.3, 5.6, 1.15); plant(k, B, 7.2, 5.4, 1.1); plant(k, B, -7.2, -5.7, 1.2); plant(k, B, 7.2, -5.8, 1);
      // a fountain. One fish. He is the manager
      k.rbox(-4.2, 0, -5.4, 3.4, 0.55, 1.5, 0.3, 0x8d9299); k.rbox(-4.2, 0.5, -5.4, 3, 0.06, 1.1, 0.25, 0x5fb4c8, { glow: 0.35, ol: 0.3 }); for (let i = 0; i < 3; i++) k.put(Geo.ball(1, 10, 8), [0x6b7078, 0x8d9299, 0x7a7f86][i], { p: [-4.9 + i * 0.7, 0.62 + (i % 2) * 0.1, -5.7], s: [0.34 - i * 0.03, 0.24, 0.3] }); B.box(-4.2, -5.4, 3.5, 1.6, 0, 1); k.sign('PLEASE DO NOT FEED THE FISH.\nHE IS THE MANAGER.', -4.2, 1.9, -6.42, 3.2, 0.62, { bg: '#fff8e6', fg: '#2a170c' });
      const f = new Kit(); f.put(Geo.ball(1, 12, 8), 0xf0792b, { s: [0.2, 0.09, 0.08] }); f.put(Geo.cone(0.08, 0.16, 6), 0xf0792b, { p: [-0.24, 0, 0], r: [0, 0, -HALF], ol: 0.6 }); f.ball(0.12, 0.05, 0.05, 0.02, DARK, { lo: 1, ol: 0 }); this.fish = f.build(); g.add(this.fish);
      // a screen between the waiting and the groaning
      for (let i = 0; i < 4; i++) k.at(0.75 + (i % 2) * 0.16, 0, -5.8 + i * 1.12, HALF + (i % 2 ? 0.28 : -0.28), (q) => { q.box(0, 0.08, 0, 1.12, 2.1, 0.06, WOOD); q.box(0, 0.2, 0, 0.96, 1.86, 0.08, i % 2 ? rug : CREAM, { ol: 0.3 }); }); B.box(0.8, -4.1, 0.4, 4.4, 0, 2.2);
      // the table
      k.rbox(TX, 0.004, TZ, 3.8, 0.02, 4, 0.4, rug, { ol: 0.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(TX + a * 0.32, 0, TZ + b * 0.75, 0.09, TOP - 0.16, 0.09, WOOD); k.box(TX, 0.22, TZ, 0.6, 0.05, 1.5, WOOD, { ol: 0.6 }); k.rbox(TX, TOP - 0.18, TZ, 0.86, 0.18, 1.96, 0.1, CREAM); k.rbox(TX, TOP - 0.16, TZ + 1.2, 0.42, 0.12, 0.42, 0.12, trim); B.box(TX, TZ + 0.1, 0.9, 2.3, 0, 1); for (let i = 0; i < 3; i++) k.rbox(TX, 0.27 + i * 0.09, TZ - 0.3, 0.5, 0.085, 0.5, 0.05, [CREAM, rug, 0xffffff][i], { ol: 0.5 });
      k.box(7.6, 0, -2.4, 0.7, 0.85, 3, WOOD); k.box(7.6, 0.85, -2.4, 0.8, 0.05, 3.1, CREAM); B.box(7.6, -2.4, 0.8, 3.1, 0, 1); for (let i = 0; i < 5; i++) candle(k, 7.55 + (i % 2) * 0.12, 0.9, -3.6 + i * 0.3, 0.1 + ((i * 7) % 4) * 0.06, i % 2 ? rug : CREAM); for (let i = 0; i < 3; i++) k.cyl(7.6, 0.9, -1.9 + i * 0.32, 0.07, 0.08, 0.24, [0xf3b429, glow, 0x7fb04a][i], { n: 10 }); k.sign(R.wallsign, TX, 2.25, -6.42, 4.8, 1, { bg: R.bg, fg: R.fg, edge: R.fg }); k.sign('VOLUME OF WHALE: 3', 7.94, 1.7, -2.4, 1.9, 0.36, { bg: '#24507a', fg: '#ffffff', ry: -HALF });
      k.put(Geo.ball(1, 18, 12), rug, { p: [TX, TOP + 0.02, TZ - 0.6], s: [0.4, 0.1, 0.36] }); k.put(Geo.cyl(0.065, 0.065, 0.62, 12), CREAM, { p: [TX, TOP + 0.06, TZ + 0.5], r: [0, 0, HALF], ol: 0.6 });
    },
    tick(dt) { const d = this.def, t = ST.game.time, a = t * 0.5; if (d.fish) { d.fish.position.set(-4.2 + Math.cos(a) * 1.05, 0.6, -5.3 + Math.sin(a) * 0.3); d.fish.rotation.y = -a - HALF + Math.sin(t * 6) * 0.12; } },
  });
  for (const id of IDS) SETS[id] = sparoom(id);

  // ================================================================== who works there, and what they do to you
  ST.Spa = class {
    constructor(G) { this.G = G; this.R = G.data.spa; this.cast = []; this.here = null; this.now = null; this.newsT = 0; }
    get S() { return this.G.save; }
    get g() { return this.R.spas[this.here]; }
    at(n) { return this.G.rooms.spot(n); }
    actor(id, q, spot) { const G = this.G, p = this.at(spot), a = G.people.actor('sp_' + id, q.look, p.x, p.z, p.yaw, {}); this.cast.push('sp_' + id); a.act = q; return a; }
    fill() { const g = this.g, c = this.actor('clerk', g.clerk, 'clerk'), w = this.actor('guest', g.guest, 'sit'), r = w.char.root; c.char.pose.arms = 'hipsy'; w.step = (dt) => { const P = w.char.pose; P.sit = w.char.sit = 1; P.hip = -1.45; P.knee = 1.45; P.speed = 0; P.arms = 'phone'; w.pos.y = 0; r.position.set(w.pos.x, 0.17, w.pos.z - 0.12); r.rotation.y = w.yaw; w.t -= dt; }; w.face = () => {}; this.actor('hands', g.therapist, 'idle').char.pose.arms = 'hipsy'; }
    empty() { for (const id of this.cast) this.G.people.dismiss(id); this.cast = []; }
    clear() { if (this.now) this.up(true); this.empty(); this.here = null; }

    // ---------------------------------------------------------------- in and out
    async enter(id) { const G = this.G; if (G.busy) return; if (G.police.stars) { G.sound.play('no'); G.ui.toast(this.R.stars, 4); return; } G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { G.rooms.enter(id, 'door'); this.here = id; this.fill(); }, 180); G.busy = false; G.sound.play('ding', { v: 0.4 }); }
    async out() { const G = this.G, q = G.map.places[this.here]; if (G.busy) return; G.busy = true; G.sound.play('door'); await G.ui.wipe('', '', () => { this.clear(); G.rooms.leave(); G.player.warp(q.door.x, q.door.z, q.yaw || 0); G.rig.behind(true); G.settle(); }, 180); G.busy = false; G.store(true); }
    door(p) { const G = this.G; if (G.player.car || G.missions.now) return null; for (const id of IDS) { const q = G.map.places[id]; if (q && q.door && hop(q.door, p) < 2.4) return { label: `Go in: ${q.name}`, run: () => this.enter(id) }; } return null; }
    inside(p) {
      const G = this.G, R = this.R; if (!this.here || this.now || G.missions.now) return null; const near = (n, r) => hop(this.at(n), p) < r; if (near('exit', 1.5)) return { label: R.out, run: () => this.out() }; if (near('desk', 1.6)) return { label: R.label, run: () => this.menu() }; if (near('table', 1.4)) return { label: R.label, run: () => this.menu() };
      for (const id of this.cast) { const a = G.people.actors[id]; if (a && a.act && a.act.say && hop(a.pos, p) < 1.9) return G.quarters.chat(a); } return null;
    }

    // ---------------------------------------------------------------- the menu: every price is on a Buy button
    menu() {
      const G = this.G, R = this.R, g = this.g, S = this.S, h = Math.round(G.player.health), F = S.flags, n = (F.spa = F.spa || {}), hi = !n[this.here] ? g.hello[0] : pick(g.hello.slice(1)); G.sound.play('ding', { v: 0.6 }); G.setPaused(true);
      const gives = (m) => [m.health >= 100 ? R.all : R.gives.replace('%h', m.health), R.min.replace('%m', m.min), m.tough ? R.tough.replace('%m', m.tough / 60) : ''].filter(Boolean).join(', ');
      const p = G.ui.panel(g.title, `<p class="lead">“${esc(hi)}”</p><div class="stack">${g.menu.map((m, i) => `<div class="item"><div><b>${esc(m.name)}</b><span><strong>${esc(gives(m))}.</strong> ${esc(m.about)}</span></div><button class="small" data-m="${i}" ${S.cash < m.price ? 'disabled' : ''}>Buy<br>${money(m.price)}</button></div>`).join('')}</div><p style="margin-top:12px;font-weight:700">${esc(R.health.replace('%h', h).replace('%c', money(S.cash)))}${h >= 100 ? '<br>' + esc(R.fine) : S.cash < g.menu[0].price ? '<br>' + esc(R.poor.replace('%p', money(g.menu[0].price - S.cash))) : ''}</p>`, { thin: true, id: 'spa', onClose: () => G.setPaused(false) });
      p.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { const m = g.menu[+b.dataset.m]; if (S.cash < m.price) return; G.ui.shut(); G.setPaused(false); G.pay(-m.price); G.sound.play('till'); n[this.here] = (n[this.here] || 0) + 1; this.start(m); }));
    }

    // ---------------------------------------------------------------- behind the door: the camera stays out, the imagination does the rest
    async start(m) {
      const G = this.G, P = G.player; if (G.busy || this.now) return; const g = this.g, h = P.health, to = Math.min(100, Math.max(h, m.health >= 100 ? 100 : h + m.health)), all = g.talk.map((say, i) => i), L = []; while (all.length > m.lines) all.splice(Math.floor(Math.random() * all.length), 1); for (const i of all) L.push({ say: g.talk[i], sec: 3.3 }); if (g.cue) L.push({ who: g.cue[0], say: g.cue[1], sec: 2 }); L.push({ say: pick(g.ends), sec: 4.8, end: 1 });
      const N = (this.now = { m, L, i: -1, t: 0, T: 0, all: L.reduce((x, l) => x + l.sec, 0), h, to }); P.vel.set(0, 0, 0); G.locked = true; G.fight.shown = undefined; G.ui.hud(false); G.sound.play('door');
      const e = (this.e = document.createElement('div')); e.id = 'spa'; e.style.setProperty('--bg', g.bg); e.style.setProperty('--fg', g.fg); e.innerHTML = `<div class="hang"><i></i><b>${esc(g.hang[0])}</b><span>${esc(g.hang[1])}</span></div><p></p><div class="bar"><b>♥</b><span><i></i></span><em></em></div><button class="quit" type="button">${esc(this.R.skip)}${G.touch ? '' : ` <kbd>${esc(G.controls.name('act'))}</kbd>`}</button>`; document.body.append(e); this.line = e.querySelector('p'); this.fillb = e.querySelector('.bar i'); this.num = e.querySelector('em'); e.querySelector('.quit').onclick = () => this.finish(); void e.offsetWidth; e.classList.add('in'); this.next(); this.tick(0); if (N.i < 0) this.finish();
    }
    next() { const N = this.now, g = this.g, l = N.L[++N.i]; if (!l) { this.finish(); return; } N.t = 0; this.line.innerHTML = `<b>${esc(l.end ? g.last : l.who || g.therapist.name)}</b> ${esc(l.say)}`; this.line.className = l.end ? 'end' : ''; void this.line.offsetWidth; this.line.classList.add('pop'); this.G.sound.play(l.end ? 'ding' : g.noise, { v: 0.4 }); }
    tick(dt) { const N = this.now, P = this.G.player; N.t += dt; N.T += dt; P.health = Math.max(P.health, lerp(N.h, N.to, clamp(N.T / N.all, 0, 1))); this.fillb.style.width = P.health + '%'; this.num.textContent = Math.round(P.health); if (N.t > N.L[N.i].sec) this.next(); }
    /** the door opens. The world has moved on by an hour and so has your spine */
    finish() {
      const G = this.G, N = this.now, R = this.R, t = N && N.m.tough; if (!N) return; this.up(); const h = G.world.hour + N.m.min / 60; if (h >= 24) this.S.day++; G.world.setHour(h % 24); G.sound.play('door'); G.ui.toast((t ? R.afterTough.replace('%m', t / 60) : pick(R.after)).replace('%h', Math.round(G.player.health)), 6); G.store(true);
    }
    up() {
      const G = this.G, P = G.player, N = this.now; if (!N) return; this.now = null; P.health = Math.max(P.health, N.to); if (N.m.tough) P.tough = Math.max(P.tough || 0, N.m.tough); const e = this.e; this.e = null; e.classList.remove('in'); setTimeout(() => e.remove(), 450);
      if (this.here && G.rooms.now) { const q = this.at('table'); P.warp(q.x, q.z, q.yaw); G.rig.behind(true); } P.char.setFace('happy'); P.faceT = 5; G.fight.shown = undefined; G.locked = false; G.ui.hud(true); G.controls.clear(); G.dirty();
    }

    update(dt) {
      const G = this.G, S = this.S, X = this.R.news, F = S.flags; if (this.now && dt) this.tick(dt); if (F.spanews || !G.playing || !dt || !S.missions.includes(X.since) || G.player.health > X.below || G.missions.now || G.indoors || G.busy || G.scene_ || (G.dlg && G.dlg.lock) || G.phone.on || G.police.stars || G.player.down > 0 || G.locked) return; if ((this.newsT += dt) < 4) return; F.spanews = 1; if (!(F.spa && F.spa.spaT)) { G.phone.text(X.from, X.words); G.phone.text(X.from, X.reply, true); G.ui.toast(X.toast, 7); } G.maps.know(['spaT']); G.store(true);
    }
  };
})();

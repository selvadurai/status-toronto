/* Act 3, second half, part one: the back rooms of the casino, a vault that is a slot machine, and the steps that Missions 27 to 29
   add to the kit. The words are in data/missions.json and data/heist.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: G3, Kit, shell, SETS, clamp, pick, esc } = ST, PI = Math.PI, HALF = PI / 2, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const wrapM = (k, f) => { const o = M[k]; M[k] = function (...a) { return f.call(this, o, ...a); }; };
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  /** a brick of money, and a rack of them */
  const brick = (k, x, y, z, r = 0) => { k.rbox(x, y, z, 0.34, 0.12, 0.2, 0.02, 0x7fae72, { r: [0, r, 0], ol: 0.5 }); k.box(x, y + 0.005, z, 0.1, 0.125, 0.21, 0xf7f2e4, { r: [0, r, 0], ol: 0 }); };
  ST.moneybag = () => { const k = new Kit(); k.rbox(0, 0, 0, 0.62, 0.42, 0.36, 0.14, 0x3a4a5a); k.box(0, 0.36, 0, 0.5, 0.03, 0.05, 0xc49a3a, { ol: 0.4 }); for (const s of [-1, 1]) k.bar([s * 0.16, 0.38, 0], [s * 0.08, 0.6, 0], 0.025, 0x26262b); brick(k, 0.12, 0.38, 0.04, 0.4); return k.build(); };

  // ---------------------------------------------------------------- behind the count room door
  SETS.countroom = {
    name: 'Staff only', w: 34, d: 24, h: 3.5, light: [0.82, 0.86, 0.98], cover: true,
    spots: { door: [-15, 9.8, HALF], back: [-15.6, 9.8], vat: [9.8, -1.5, PI], vin: [9.8, -4.6, PI], vault: [9.8, -7], dock: [14.8, 9.4, HALF], dockin: [13, 9.4, -HALF], doug: [12.4, 6.6, PI], g1: [-6, 0], g2: [4, 7] },
    cams: [[-4.6, 11.6, PI - 0.5, 0.7, 0.7], [2.8, -0.4, 0.2, 0.8, 0.6], [16.4, 3, -HALF, 0.6, 0.8]],
    build(k, W, g) {
      const wallc = 0xb7bcc6, trim = 0x5a4a6a; shell(k, 34, 24, 3.5, wallc, 0x6b6f78, { ceil: 0xd4d6da, skirt: trim }); for (let x = -14; x <= 14; x += 7) for (const z of [-7, 0.5, 8]) k.box(x, 3.4, z, 2.8, 0.08, 0.6, 0xe6f0ff, { glow: 1.15, ol: 0.4 });
      const wall = (x, z, w, d) => { k.box(x, 0, z, w, 3.5, d, wallc, { ol: 0.6 }); k.box(x, 0, z, w + 0.05, 0.16, d + 0.05, trim, { ol: 0.3 }); W.box(x, z, w, d, 0, 9); }, stripe = (x, z, w) => k.box(x, 0.004, z, w, 0.008, 0.12, 0xf3b429, { ol: 0 });
      // laundry carts full of bathrobes: low enough to duck behind
      const cart = (x, z, ry) => { k.at(x, 0, z, ry, (q) => { q.rbox(0, 0.24, 0, 2.1, 0.86, 1, 0.1, 0x7d95ad); q.rbox(0, 0.98, 0, 2.2, 0.12, 1.1, 0.05, 0x5a6f86); for (let i = 0; i < 7; i++) q.ball(-0.75 + i * 0.25, 1.1 + (i % 3) * 0.07, (i % 2 ? 0.16 : -0.14), 0.3, [0xf3b8c8, 0xfffaf0, 0xf7d5de][i % 3], { s: [1, 0.6, 1], lo: 1 }); for (const u of [-0.8, 0.8]) for (const v of [-0.36, 0.36]) q.ball(u, 0.12, v, 0.11, 0x26262b, { lo: 1 }); }); W.box(x, z, ry % PI ? 1.1 : 2.2, ry % PI ? 2.2 : 1.1, 0, 1.36); };
      const crates = (x, z, n) => { for (let i = 0; i < n; i++) k.box(x + (i % 2 ? 0.05 : -0.04), i * 0.46, z, 1.1, 0.44, 0.9, i % 2 ? 0xc49a5a : 0xb48a4a, { ol: 0.7 }); W.box(x, z, 1.2, 1, 0, n * 0.46); };
      // the corridor along the front, then the staff side, then the vault in its corner
      wall(-10.4, 4.6, 13.2, 0.3); wall(1.6, 4.6, 4.6, 0.3); wall(11.6, 4.6, 5, 0.3); k.sign('STAFF ONLY\nYou look like staff', -9.4, 2.4, 4.78, 3.2, 0.9, { bg: '#24587c', fg: '#ffffff' }); k.sign('LAUNDRY\nROBES ONLY. ALWAYS ROBES.', -2.2, 2.5, 11.84, 3.6, 0.9, { bg: '#e58aa5', fg: '#2a170c', ry: PI });
      cart(-9, 9.2, 0); cart(-2, 8, HALF); cart(5.4, 9.6, 0.0); crates(8.6, 6.4, 3); crates(-12.6, 6.2, 2); stripe(0, 6, 30);
      // a break room with four minutes in it
      k.rbox(-10, 0.72, -1.4, 3.4, 0.1, 1.5, 0.05, 0xd9c9a0); for (const s of [-1.4, 1.4]) k.box(-10 + s, 0, -1.4, 0.12, 0.72, 1.2, 0x5d6a66); W.box(-10, -1.4, 3.5, 1.6, 0, 1.3); for (const [x, z] of [[-11.2, 0.2], [-9, 0.2], [-10.2, -3]]) { k.cyl(x, 0, z, 0.24, 0.28, 0.48, 0x8f2c3a); k.cyl(x, 0.48, z, 0.28, 0.28, 0.08, 0xb9242c); } k.cyl(-10.6, 0.82, -1.3, 0.09, 0.08, 0.14, 0xfffaf0); k.rbox(-9.4, 0.82, -1.5, 0.5, 0.08, 0.36, 0.03, 0xe58aa5); k.sign('BREAK ROOM\nBreaks are 4 minutes. The microwave needs 5.', -11, 2.4, 4.42, 4, 0.8, { bg: '#fbf1d8', fg: '#8f2c3a', ry: PI });
      k.at(-15.9, 0, -2, HALF, (q) => { for (let i = 0; i < 5; i++) { q.rbox(-2.4 + i * 1.2, 0, 0, 1.1, 2.2, 0.7, 0.04, i % 2 ? 0x6f7f95 : 0x7d8da3); for (let j = 0; j < 3; j++) q.box(-2.4 + i * 1.2, 1.7 + j * 0.12, 0.36, 0.6, 0.03, 0.01, 0x4a5666, { ol: 0 }); } }); W.box(-15.9, -2, 0.9, 6.2, 0, 2.2); k.sign('DOUG\nDOUG\nDOUG (OLD)', -15.5, 1.3, -2, 0.7, 0.6, { bg: '#fbf1d8', fg: '#2a170c', ry: HALF });
      cart(-4.4, -3.4, 0.0); cart(-3.6, 1.8, HALF); crates(1.6, -6.4, 3); crates(3.6, 2.2, 2); crates(-7.4, -8.8, 3); k.rbox(-13, 0, -10.8, 3.6, 1.1, 1.2, 0.08, 0x8d9299); k.sign('LOST CHIPS\n(poker) (also potato)', -13, 2, -11.84, 3.2, 0.9, { bg: '#fbf1d8', fg: '#2f5a3f' }); W.box(-13, -10.8, 3.7, 1.3, 0, 1.2);
      k.sign('DAYS SINCE SOMEBODY WON:\n214', -2, 2.4, -11.84, 4.6, 1.1, { bg: '#26232c', fg: '#ffd24a', edge: '#ff5a7a' }); k.sign('EMPLOYEE OF THE MONTH:\nTHE HOUSE', 7, 2.4, 4.42, 3.4, 0.8, { bg: '#fbf1d8', fg: '#24587c', ry: PI });
      // the vault: two walls of steel, one round door
      const st = 0x7d8890, V = (x, z, w, d) => { k.box(x, 0, z, w, 3.5, d, st, { ol: 0.7 }); W.box(x, z, w, d, 0, 9); }; V(5, -7.6, 0.6, 8.6); V(6.6, -3.2, 3.6, 0.6); V(14.2, -3.2, 5.6, 0.6); k.box(9.9, 2.75, -3.2, 3, 0.75, 0.6, st, { ol: 0.7 }); for (let i = 0; i < 6; i++) { k.ball(5.4 + i * 0.5, 0.5, -2.88, 0.05, 0xc9d2d6, { lo: 1, ol: 0.4 }); k.ball(12.2 + i * 0.7, 3.1, -2.88, 0.05, 0xc9d2d6, { lo: 1, ol: 0.4 }); } k.sign('VAULT\nPlease play responsibly', 14.2, 2.2, -2.86, 3.4, 1, { bg: '#26232c', fg: '#ffd24a', edge: '#ffd24a' });
      const d = new Kit(); d.put(G3.cyl(1.36, 1.36, 0.34, 40), 0x9aa6ae, { p: [1.3, 1.4, 0], r: [HALF, 0, 0] }); d.put(G3.cyl(1.12, 1.12, 0.06, 36), 0x5d6870, { p: [1.3, 1.4, 0.19], r: [HALF, 0, 0], ol: 0.5 }); d.box(1.3, 1.24, 0.24, 1.5, 0.66, 0.1, 0x8f1f2c); for (let i = 0; i < 3; i++) d.box(0.82 + i * 0.48, 1.32, 0.3, 0.42, 0.5, 0.03, 0xfff6dc, { glow: 0.9, ol: 0.4 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; d.ball(1.3 + Math.cos(a) * 1.24, 1.4 + Math.sin(a) * 1.24, 0.2, 0.06, 0xffe2a0, { glow: 1.8, lo: 1, ol: 0.3 }); } d.bar([2.5, 1.3, 0.3], [2.62, 2, 0.4], 0.05, 0xc9d2d6); d.ball(2.62, 2.05, 0.41, 0.12, 0xc9302c, { lo: 1 }); const door = (this.vdoor = d.build()); door.position.set(8.5, 0, -3.02); g.add(door); this.vbox = W.box(9.9, -3.2, 2.9, 0.6, 0, 9);
      // money, on shelves, like soup
      this.piles = []; const rack = (x, z, ry) => { k.at(x, 0, z, ry, (q) => { for (const y of [0.3, 0.95, 1.6]) q.box(0, y, 0, 2.2, 0.06, 0.6, 0x5d6870); for (const u of [-1.08, 1.08]) q.box(u, 0, 0, 0.07, 2.2, 0.6, 0x5d6870); }); W.box(x, z, ry % PI ? 0.7 : 2.3, ry % PI ? 2.3 : 0.7, 0, 2.2); const m = new Kit(); for (let y = 0; y < 3; y++) for (let i = 0; i < 10; i++) brick(m, -0.85 + (i % 5) * 0.42, 0.37 + y * 0.65 + ((i / 5) | 0) * 0.12, (i % 2 ? 0.06 : -0.06), 0); const o = m.build(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); const s = Math.sin(ry), c = Math.cos(ry); this.piles.push({ m: o, x: x + s * 1.1, z: z + c * 1.1 }); };
      rack(7.2, -11.4, 0); rack(10.2, -11.4, 0); rack(13.2, -11.4, 0); rack(16.2, -8.8, -HALF); rack(16.2, -5.6, -HALF); rack(5.8, -8.6, HALF); k.rbox(10.6, 0, -7.6, 1.6, 0.8, 0.9, 0.06, 0x8d9299); k.sign('COUNTED: YES\nCORRECTLY: MOSTLY', 10.6, 0.5, -7.13, 1.3, 0.4, { bg: '#fbf1d8', fg: '#2a170c' }); W.box(10.6, -7.6, 1.7, 1, 0, 1); k.sign('THE HOUSE THANKS YOU', 10.4, 2.7, -11.84, 5, 0.7, { bg: '#26232c', fg: '#ffd24a' });
      // the way out
      k.box(16.94, 0, 9.4, 0.12, 2.9, 3.6, 0x6b777d); for (let i = 0; i < 6; i++) k.box(16.86, 0.2 + i * 0.44, 9.4, 0.06, 0.05, 3.4, 0x4a4f57, { ol: 0 }); k.sign('LOADING DOCK\nMoney in. Money in. Money in.', 16.8, 3.16, 9.4, 3, 0.5, { bg: '#f3b429', fg: '#26262b', ry: -HALF }); k.box(-16.94, 0, 9.8, 0.12, 2.5, 1.7, 0x5d6a66); k.sign('CASINO FLOOR\n(smile)', -16.84, 2.9, 9.8, 1.9, 0.5, { bg: '#2f7f5a', fg: '#ffffff', ry: HALF });
      this.eyes = this.cams.map(([x, z, yaw]) => { const q = new Kit(); q.rbox(0, 0, 0.12, 0.2, 0.2, 0.44, 0.05, 0xf3f1ea); q.put(G3.cyl(0.08, 0.08, 0.08, 14), 0x26262b, { p: [0, 0.1, 0.36], r: [HALF, 0, 0] }); q.ball(0.07, 0.17, 0.33, 0.02, 0xff3b2f, { glow: 2, lo: 1, ol: 0 }); const m = q.build(); m.position.set(x, 2.7, z); m.rotation.order = 'YXZ'; m.rotation.x = 0.42; m.rotation.y = yaw; g.add(m); return m; }); this.open(ST.game && ST.game.missions.vaultOpen);
    },
    open(on) { this.want = on ? 1 : 0; this.swing = this.want; this.vdoor.rotation.y = -this.swing * 1.9; this.vbox.off = !!on; for (const p of this.piles) p.m.visible = true; },
    tick(dt) { const D = this.def; if (D.swing !== D.want) { D.swing = clamp(D.swing + Math.sign(D.want - D.swing) * dt * 0.6, 0, 1); D.vdoor.rotation.y = -ST.smooth(0, 1, D.swing) * 1.9; } },
  };

  // ---------------------------------------------------------------- the lock. It is exactly what it looks like
  const SYM = { loonie(c, s) { c.fillStyle = '#d9a21f'; c.beginPath(); for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; c.lineTo(Math.cos(a) * s, Math.sin(a) * s); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2a170c'; c.font = `900 ${s}px Lexend, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$1', 0, s * 0.06); },
    leaf(c, s) { c.fillStyle = '#c9302c'; c.beginPath(); for (const [x, y] of [[0, -1], [0.22, -0.55], [0.5, -0.7], [0.42, -0.25], [0.95, -0.3], [0.7, 0.1], [0.85, 0.35], [0.2, 0.5], [0.1, 0.45], [0.1, 1], [-0.1, 1], [-0.1, 0.45], [-0.2, 0.5], [-0.85, 0.35], [-0.7, 0.1], [-0.95, -0.3], [-0.42, -0.25], [-0.5, -0.7], [-0.22, -0.55]]) c.lineTo(x * s, y * s); c.closePath(); c.fill(); c.stroke(); },
    goose(c, s) { c.fillStyle = '#6b5a48'; c.beginPath(); c.ellipse(-0.15 * s, 0.35 * s, 0.7 * s, 0.45 * s, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#26262b'; c.beginPath(); c.ellipse(0.5 * s, -0.15 * s, 0.17 * s, 0.62 * s, 0.2, 0, 7); c.fill(); c.beginPath(); c.arc(0.62 * s, -0.7 * s, 0.25 * s, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0.55 * s, -0.6 * s, 0.13 * s, 0, 7); c.fill(); },
    donut(c, s) { c.fillStyle = '#e58aa5'; c.beginPath(); c.arc(0, 0, s * 0.88, 0, 7); c.arc(0, 0, s * 0.32, 0, 7, true); c.fill('evenodd'); c.beginPath(); c.arc(0, 0, s * 0.88, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.32, 0, 7); c.stroke(); c.lineWidth *= 1.2; for (let i = 0; i < 7; i++) { const a = i * 0.9; c.strokeStyle = ['#fffaf0', '#f3b429', '#5fb3e0'][i % 3]; c.beginPath(); c.moveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); c.lineTo(Math.cos(a + 0.2) * s * 0.7, Math.sin(a + 0.2) * s * 0.7); c.stroke(); } },
    boot(c, s) { c.fillStyle = '#7c4522'; c.beginPath(); for (const [x, y] of [[-0.5, -0.9], [0.15, -0.9], [0.2, 0.15], [0.85, 0.4], [0.85, 0.8], [-0.5, 0.8]]) c.lineTo(x * s, y * s); c.closePath(); c.fill(); c.stroke(); } };
  const STRIP = ['goose', 'loonie', 'donut', 'leaf', 'boot', 'goose', 'leaf', 'donut'];
  ST.PUZZLES.reels = (G, D, hard) => ST.puzzle(G, D.title, G.controls.pad || !G.touch ? G.controls.help(D.help) : D.touch, `<div class="reels"><canvas></canvas></div><p class="qsay" aria-live="polite">${esc(D.start)}</p><div class="acts"><button class="big" data-stop>${esc(D.stop)}</button></div>`, (A) => {
    const c = A.p.querySelector('canvas'), x = c.getContext('2d'), say = A.p.querySelector('.qsay'), know = !!G.save.flags.gossip, R = [0, 1, 2].map((i) => ({ y: i * 2.7, v: (know && i === 2 ? 2.2 : 3.1 + i * 0.9) * Math.sqrt(hard), on: true, wob: 0 })); let at = 0, miss = 0, wait = 0; const N = STRIP.length;
    const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.max(240, r.width * d); c.height = Math.max(120, r.height * d); }; fit(); A.on(window, 'resize', fit); A.reels = R;
    const hit = () => { if (wait > 0 || at > 2) return; const q = R[at], k = ((q.y % N) + N) % N, n = Math.round(k) % N, off = Math.abs(k - Math.round(k)); if (STRIP[n] === 'loonie' && off < 0.36) { q.on = false; q.y = Math.round(q.y); q.ok = true; at++; G.sound.play('thud', { v: 0.7 }); G.sound.play('coin'); say.textContent = D.good[Math.min(at - 1, 2)]; if (at > 2) { G.sound.play('star5'); A.end(1100); } } else { miss++; q.wob = 0.6; wait = 0.55; G.sound.play('no'); say.textContent = pick(D.miss); if (miss > 3 && q.v > 2.4) q.v *= 0.82; } };
    A.stop = hit; A.p.querySelector('[data-stop]').onclick = hit; A.on(c, 'pointerdown', (e) => { e.preventDefault(); hit(); }); A.key = (e) => { if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat) hit(); return true; };
    return (dt) => {
      wait -= dt; const W = c.width, H = c.height, w = W / 3.3, u = H / 2.3; for (const q of R) { if (q.on) q.y -= q.v * dt; q.wob = Math.max(0, q.wob - dt); } x.fillStyle = '#26232c'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const q = R[i], cx = W / 2 + (i - 1) * w * 1.06, l = cx - w / 2; x.save(); x.beginPath(); x.rect(l, H * 0.04, w, H * 0.92); x.clip(); x.fillStyle = q.ok ? '#fff1b8' : i === at ? '#fffaf0' : '#d8cfbd'; x.fillRect(l, 0, w, H); const b = Math.floor(q.y); for (let j = b - 1; j <= b + 2; j++) { const s = STRIP[((j % N) + N) % N], y = H / 2 + (j - q.y) * u; x.save(); x.translate(cx + Math.sin(q.wob * 40) * q.wob * 14, y); x.lineWidth = Math.max(2, u * 0.05); x.strokeStyle = '#2a170c'; x.lineJoin = 'round'; SYM[s](x, u * 0.33); x.restore(); } const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(30,15,20,.6)'); g.addColorStop(0.28, 'rgba(30,15,20,0)'); g.addColorStop(0.72, 'rgba(30,15,20,0)'); g.addColorStop(1, 'rgba(30,15,20,.6)'); x.fillStyle = g; x.fillRect(l, 0, w, H); x.restore(); x.lineWidth = i === at ? H * 0.03 : H * 0.014; x.strokeStyle = i === at ? '#f3b429' : '#7a6a58'; x.strokeRect(l, H * 0.04, w, H * 0.92); }
      x.strokeStyle = '#c9302c'; x.lineWidth = H * 0.016; x.setLineDash([H * 0.05, H * 0.03]); x.beginPath(); x.moveTo(0, H / 2 - u * 0.5); x.lineTo(W, H / 2 - u * 0.5); x.moveTo(0, H / 2 + u * 0.5); x.lineTo(W, H / 2 + u * 0.5); x.stroke(); x.setLineDash([]);
    };
  });

  // ---------------------------------------------------------------- steps
  wrapM('done', function (old) { const d = this.now.def; if (d.bags) { const n = this.G.save.flags[d.bags[0]] || 0; this.now.def = { ...d, reward: d.reward + n * d.bags[1] }; } old.call(this); this.vaultOpen = false; });
  wrapM('restore', function (old, s, all) { this.vaultOpen = !!s.vault; old.call(this, s.casino ? { ...s, cast: null, player: null } : s, all); const G = this.G; if (s.casino) { if (!G.indoors || !G.casino.here || all) G.casino.enter(s.casino[0], { mission: 1, now: true, ...(s.casino[1] || {}) }); if (all && s.player) { const p = this.pos(s.player); G.player.warp(p.x, p.z, p.yaw, 0); G.rig.behind(true); } if (s.cast) this.putCast(s.cast, true); } if (s.room === 'countroom') SETS.countroom.open(!!s.vault); if (all && s.stars) { this.now.cops = true; G.police.atLeast(s.stars); } });
  // a mission without police can still ask for some, until they are lost
  wrapM('do_wanted', function (old, s) { this.now.cops = true; return old.call(this, s); });
  wrapM('do_lose', async function (old, s) { const run = this.now; run.cops = true; await old.call(this, s); run.cops = false; });
  wrapM('halt', function (old) { const G = this.G; if (G.casino && G.casino.here && G.casino.here.mission) G.casino.clear(); if (G.border) G.border.gambit = null; old.call(this); });
  const B = ST.Border.prototype, booth = B.booth; B.booth = function (side) { const g = this.gambit; if (g && side === 'us' && !this.wait) { this.gambit = null; this.say(this.R[side].title, g, () => this.open(side, ''), 'Drive on'); return; } booth.call(this, side); };

  Object.assign(M, {
    /** over the bridge, by whatever the player thinks of. Remembers how it went in flags[s.flag]: hot or clean. */
    async do_cross(s) {
      const G = this.G, P = G.player, B = G.border, gate = B.gates.us.gate; B.gambit = s.gambit || null; if (s.lines) G.chat(s.lines); let hot = false, near = false; const from = B.land; if (from === 'us') B.land = 'ca';
      await this.until(() => { const v = this.cars[s.car]; if (this.heard.ranborder || this.heard.borderfail) hot = true; if (B.land === 'us' && P.pos.x > gate.x + 6) return true; if (P.car !== v && !hot) { if (!v || v.gone) this.bring(s.car); else G.setGoal({ x: v.pos.x, z: v.pos.z, y: 0, r: 2, text: 'Get back in', car: v }); return false; } if (!near && Math.abs(P.pos.x - gate.x) < 60 && Math.abs(P.pos.z - gate.z) < 40) { near = true; if (s.near) G.ui.toast(s.near, 7); } G.setGoal({ x: gate.x - 6, z: gate.z + 6, y: 0, r: 4, text: s.text, flat: true }); return false; });
      B.gambit = null; G.setGoal(null); G.save.flags[s.flag] = hot || G.police.stars > 1 ? 'hot' : 'clean'; G.sound.play('goal');
    },
    /** the casino floor, by day or by night */
    async do_casino(s) { const G = this.G; G.busy = true; await this.wipe(s.say || '', s.sub || '', () => { for (const id in G.people.actors) G.people.dismiss(id); if (s.hour) G.world.setHour(s.hour); G.casino.enter(s.at || 'door', { mission: 1, now: true, ...(s.o || {}) }); G.rig.behind(true); if (s.cast) this.putCast(s.cast, true); }, 700); G.busy = false; },
    /** look at a few things without looking like it */
    async do_clues(s) {
      const G = this.G, P = G.player, L = s.list.map((q) => ({ ...q, p: this.pos(q.at) })); let busy = false; for (const q of L) if (q.known && G.save.flags[q.known]) { q.got = true; G.ui.toast(q.knew, 6); }
      G.offerAct = () => { if (busy || P.busy) return null; const q = L.filter((o) => !o.got && hop(o.p, P.pos) < (o.r || 2.2)).sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0]; return q ? { label: q.label, run: () => { busy = true; q.got = true; G.sound.play('grab'); const done = () => { busy = false; }; if (q.lines) G.talk(q.lines).then(done); else { G.ui.toast(q.say, 6); done(); } } } : null; };
      try { await this.until(() => { const R = L.filter((o) => !o.got), q = R.sort((a, b) => hop(a.p, P.pos) - hop(b.p, P.pos))[0]; if (!q) return !busy; if (!busy) G.setGoal({ x: q.p.x, z: q.p.z, y: 0, r: 1.4, text: `${s.text} (${L.length - R.length} of ${L.length})`, flat: true }); return false; }); } finally { G.offerAct = null; } G.setGoal(null); G.sound.play('goal');
    },
    /** open the round door */
    async do_vault() { const D = SETS.countroom, G = this.G; this.vaultOpen = true; D.want = 1; D.vbox.off = true; G.sound.play('door'); G.shake = 0.3; G.sound.play('thud'); await this.sleep(1.6); },
    /** fill bags until the clock or the arms give up. Leaving early is allowed. Each bag is heavier than the last. */
    async do_bags(s) {
      const G = this.G, P = G.player, D = G.rooms.now.def, ox = G.rooms.now.ox, F = G.save.flags, L = D.piles.map((q) => ({ m: q.m, x: ox + q.x, z: q.z })), exit = this.pos(s.exit); let t = s.time * G.hard.time, n = 0, busy = 0, cur = null, out = false, late = false; F[s.flag] = 0; if (s.lines) G.chat(s.lines);
      G.offerAct = () => { if (busy > 0) return null; const q = L.find((o) => !o.got && hop(o, P.pos) < 1.7); return q ? { label: s.label, run: () => { cur = q; busy = 1.15; P.arms = 'offer'; G.sound.play('grab'); } } : null; };
      try {
        await this.until((dt) => {
          t -= dt; if (busy > 0) { P.vel.x = P.vel.z = 0; busy -= dt; if (busy <= 0) { P.arms = null; cur.got = true; cur.m.visible = false; n++; F[s.flag] = n; if (n === 1) P.hold(ST.moneybag(), 'bagR'); P.slow = Math.max(0.55, 1 - n * 0.075); G.sound.play('trunk'); G.fx.burst(cur.x, 1.2, cur.z, 10, { size: 0.12, color: 0x7fae72, speed: 2, up: 2 }); G.ui.toast(s.more[n - 1], 4); } }
          this.meter(s.name, `${clock(Math.max(0, t))} · ${n} of ${L.length}`, t / (s.time * G.hard.time), t < 12); if (t <= 0 && !late) { late = true; G.ui.toast(s.late, 5); G.sound.play('alarm'); } if (late) out = true; const left = L.filter((o) => !o.got).sort((a, b) => hop(a, P.pos) - hop(b, P.pos))[0]; if (!left || late) { G.setGoal({ x: exit.x, z: exit.z, y: 0, r: 1.4, text: s.leave, flat: true }); } else G.setGoal({ x: left.x, z: left.z, y: 0, r: 0.9, text: n >= s.min ? s.enough : s.text, flat: true }); return hop(exit, P.pos) < 1.8 && (n >= s.min || late);
        });
      } finally { G.offerAct = null; P.arms = null; this.meter(); } G.setGoal(null); G.sound.play('goal'); if (!n) { this.fail(s.fail); throw STOP; } G.save.flags[s.flag + 'late'] = out ? 1 : 0; G.dirty();
    },
    /** somebody makes a noise somewhere else, for a while */
    async do_act(s) { const G = this.G, a = G.people.actors[s.id]; if (!a) return; a.char.pose.arms = s.arms || 'point'; a.char.pose.bounce = 1; a.solidGuy = false; const run = this.now; let n = 0, i = 0; G.ticks.push((dt) => { if (this.now !== run && (!this.now || this.now.dead || this.now.id !== run.id || !G.people.actors[s.id])) return true; if (!G.people.actors[s.id] || run.dead) return true; n -= dt; if (n <= 0) { n = 5.2; if (hop(a.pos, G.player.pos) < 60) G.ui.bubble(a, s.say[i++ % s.say.length], 4.4); } return false; }); },
    /** light hands on the player's things */
    async do_unhold() { const P = this.G.player; P.hold(null); P.slow = 0; },
  });
})();

/* The end of the story: the penthouse, a tower with a pool on the roof, a man in a gold helicopter, two endings and a third one for people who
   collect lost cards. Words and numbers live in data/finale.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: G3, Kit, clamp, lerp, pick, wrap, damp, smooth } = ST, esc = ST.esc, SETS = ST.SETS, shell = ST.shell, PI = Math.PI, HALF = PI / 2, V3 = T.Vector3, STOP = ST.STOP, M = ST.Missions.prototype, hop = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const GOLD = 0xf0b429, INKY = 0x26232c, CREAM = 0xfbf1d8, WHITE = 0xfaf6ec, PINK = 0xd8577a;

  // ---------------------------------------------------------------- unit PH. Nobody lives here, it is an investment
  SETS.penthouse = {
    name: 'The penthouse', w: 28, d: 19, h: 4.8, light: [1, 0.94, 0.86], cover: true,
    spots: { door: [9, 7.2, PI], exit: [9, 8.4], lift: [9, 7.6, PI], sunny: [0, -6.4, 0], closer: [-3.4, -4.6, 0.3], a: [-5, 1.4, 0.9], b: [4.6, -5.4, 0.2], c: [-9.6, 3.2, 1.2], d: [11.4, -3.6, 0], e: [-1.5, 5.6, 1.4], f: [6.6, -1.4, 0], courier: [8.2, 6.8, PI], seat: [6.4, 5.4, PI], bed: [-10, -5.2, HALF], closet: [-12.2, 1.2, -HALF], chest: [-12, 4, -HALF], mail: [12.4, 3.4, HALF] },
    build(k, W, g) {
      shell(k, 28, 19, 4.8, 0xf3ede0, 0xd9d3c8, { open: 'n', ceil: 0xfbf6ea, skirt: GOLD }); for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2) k.box(i * 2.1, 0.002, j * 2.1, 2.1, 0.012, 2.1, 0xc4bba9, { ol: 0 }); W.box(0, -9.6, 28, 0.4);
      // the whole lake, the whole city, and nobody home
      for (let i = 0; i <= 7; i++) k.box(-14 + i * 4, 0, -9.5, 0.16, 4.8, 0.18, 0x35353b, { ol: 0.5 }); k.box(0, 0, -9.5, 28, 0.2, 0.2, 0x35353b); k.box(0, 4.6, -9.5, 28, 0.2, 0.2, 0x35353b); const tex = ST.canvas(1536, 640, ST.skyview); tex.colorSpace = T.SRGBColorSpace; const v = new T.Mesh(new T.CylinderGeometry(26, 26, 22, 36, 1, true, HALF + 0.45, PI - 0.9), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false })); v.position.set(0, 3, 3); g.add(v); k.sign('LAKE VIEW\n(this one is real)', -10.5, 3.5, -9.36, 3, 0.8, { bg: '#24304a', fg: '#ffd24a' });
      // the elevator with one button
      k.box(9, 0, 9.42, 3, 3.4, 0.16, GOLD); for (const s of [-1, 1]) k.box(9 + s * 0.62, 0.05, 9.32, 1.16, 2.9, 0.1, s > 0 ? 0xf7d78a : 0xf2cc70, { ol: 0.6 }); k.sign('PH', 9, 3.14, 9.28, 0.8, 0.36, { bg: '#26232c', fg: '#ffb43a', ry: PI });
      // a table with the city on it. Every little tower has a little flag
      k.rbox(0, 0, -1.2, 6, 0.95, 3.6, 0.14, 0x5a3a26); k.rbox(0, 0.95, -1.2, 6.3, 0.09, 3.9, 0.14, 0x8fae7a); for (let i = 0; i < 26; i++) { const x = -2.7 + (i % 9) * 0.68, z = -2.6 + ((i / 9) | 0) * 1.35 + (i % 2) * 0.22, h = 0.3 + ST.hash2(i, 4) * 0.8; k.box(x, 1.04, z, 0.34, h, 0.34, [0xf7f2e4, 0xbfe0ea, 0xf0b429][i % 3], { win: [3, 0.1, 0.12] }); k.bar([x, 1.04 + h, z], [x, 1.3 + h, z], 0.012, INKY, { ol: 0.3 }); k.box(x + 0.08, 1.2 + h, z, 0.16, 0.1, 0.012, 0xc9302c, { ol: 0.3 }); } k.sign('THE CITY (sold)', 0, 0.52, 0.62, 2.6, 0.4, { bg: '#c9302c', fg: '#ffffff' }); W.box(0, -1.2, 6.2, 3.8, 0, 1.4);
      // the sofas are bus benches. He would like you to sit on him
      const bench = (x, z, ry, t) => { k.at(x, 0, z, ry, (q) => { for (const s of [-1, 1]) q.box(s * 1.2, 0, 0, 0.12, 0.46, 0.6, 0x4a4f57); q.rbox(0, 0.44, 0.05, 3, 0.12, 0.66, 0.05, 0x7a4a26); q.rbox(0, 0.56, -0.3, 3, 0.9, 0.12, 0.05, GOLD); q.sign(t, 0, 1, -0.22, 2.7, 0.7, { bg: '#f0b429', fg: '#ffffff', edge: '#d8577a' }); q.sign(t, 0, 1, -0.38, 2.7, 0.7, { bg: '#f0b429', fg: '#ffffff', edge: '#d8577a', ry: PI }); }); W.box(x, z, 3.1, 0.9, ry, 1.45); };
      bench(-7.4, 0.2, 2.5, 'SUNNY DHILLON\nI CRIED FOR THIS SOFA'); bench(-5.4, 4.4, 0.5, 'SUNNY DHILLON\nSIT ON ME!'); bench(8.6, -5.8, -0.7, 'SUNNY DHILLON\nTHE BUS IS NOT COMING'); k.rbox(-7, 0.01, 2.6, 6, 0.03, 5, 0.6, PINK, { ol: 0.4 }); k.rbox(-7, 0.3, 2.7, 1.8, 0.1, 1.1, 0.1, GOLD); k.cyl(-7, 0, 2.7, 0.4, 0.3, 0.3, INKY); W.box(-7, 2.7, 1.8, 1.1, 0, 0.42); for (let i = 0; i < 11; i++) k.cyl(-2.6 + (i % 4) * 0.8, 0.014, 2.2 + ((i / 4) | 0) * 0.85, 0.34, 0.34, 0.01, 0x9a8f7c, { ol: 0, n: 18 }); // where eleven barrels stood
      // the kitchen, for photographs
      k.rbox(4.8, 0, 2.6, 4.4, 1, 1.4, 0.1, INKY); k.rbox(4.8, 1, 2.6, 4.7, 0.09, 1.6, 0.1, WHITE); W.box(4.8, 2.6, 4.6, 1.5, 0, 1.1); k.cyl(3.7, 1.09, 2.6, 0.34, 0.3, 0.05, 0xd9dfe2); for (let i = 0; i < 7; i++) k.cyl(3.7 + Math.cos(i * 0.9) * 0.2 * (i > 0), 1.14, 2.6 + Math.sin(i * 0.9) * 0.2 * (i > 0), 0.08, 0.08, 0.03, 0xb9794a, { ol: 0.5 }); k.sign('OPEN HOUSE\nCookies: display only', 5.4, 1.36, 2.6, 1, 0.4, { bg: '#fbf1d8', fg: '#c9302c' }); k.sign('OPEN HOUSE\nCookies: display only', 5.4, 1.36, 2.58, 1, 0.4, { bg: '#fbf1d8', fg: '#c9302c', ry: PI }); for (let i = 0; i < 5; i++) { const x = 6.6 + Math.cos(i * 1.3) * 0.34, z = 2.6 + Math.sin(i * 1.3) * 0.3; k.bar([6.6, 1.1, 2.6], [x, 2.5 + (i % 2) * 0.3, z], 0.008, INKY, { ol: 0.2 }); k.ball(x, 2.7 + (i % 2) * 0.3, z, 0.24, [0xc9302c, GOLD, PINK][i % 3], { lo: 1 }); }
      // paperwork: cover, in every sense
      for (const [x, z, t] of [[-1.2, 6.8, 'DEPOSITS\n(never returned)'], [11.6, -1.2, 'REPAIRS\n(empty)'], [-10.6, 6.6, 'SMALL PRINT\nA to Z']]) { for (let i = 0; i < 3; i++) k.box(x - 0.8 + i * 0.8, 0, z, 0.76, 1.3, 0.6, [0x8d959b, 0x7d868c][i % 2]); for (let i = 0; i < 9; i++) k.box(x - 0.8 + (i % 3) * 0.8, 0.12 + ((i / 3) | 0) * 0.4, z - 0.31, 0.6, 0.32, 0.03, 0xb9c0c4, { ol: 0.4 }); k.sign(t, x, 1.06, z - 0.34, 1.3, 0.36, { bg: '#fbf1d8', fg: '#2a170c', ry: PI }); k.sign(t, x, 0.8, z + 0.32, 1.6, 0.5, { bg: '#fbf1d8', fg: '#2a170c' }); W.box(x, z, 2.5, 0.7, 0, 1.3); }
      k.rbox(5.4, 0, -7.4, 3, 0.75, 2.4, 0.4, WHITE); k.cyl(5.4, 0.7, -7.4, 0.95, 0.95, 0.06, 0x7fd0dc, { glow: 0.3, n: 24 }); for (let i = 0; i < 8; i++) k.ball(5.4 + Math.cos(i * 2.1) * 0.6, 0.76, -7.4 + Math.sin(i * 1.4) * 0.6, 0.12, 0xffffff, { ol: 0.3 }); W.box(5.4, -7.4, 3, 2.4, 0, 0.8);
      // every key in the city, on one wall
      k.box(13.94, 0.7, 3.4, 0.08, 2.9, 5, 0x5a3a26); for (let i = 0; i < 84; i++) { const z = 1.2 + (i % 14) * 0.34, y = 1.1 + ((i / 14) | 0) * 0.38; k.ball(13.86, y + 0.1, z, 0.045, GOLD, { ol: 0.3 }); k.box(13.86, y - 0.12, z, 0.02, 0.2, 0.035, i % 5 ? 0xd9dfe2 : GOLD, { ol: 0.3 }); } k.sign('ALL THE KEYS', 13.88, 3.86, 3.4, 3, 0.5, { bg: '#26232c', fg: '#ffd24a', ry: -HALF });
      // a round bed on a round step, a closet, a chest
      k.cyl(-10.4, 0, -5.4, 2.5, 2.6, 0.16, GOLD, { n: 34 }); k.cyl(-10.4, 0.16, -5.4, 1.7, 1.75, 0.44, WHITE, { n: 30 }); k.cyl(-10.4, 0.56, -5.4, 1.62, 1.68, 0.16, PINK, { n: 30 }); for (const s of [-1, 1]) k.rbox(-11.5, 0.68, -5.4 + s * 0.5, 0.5, 0.2, 0.8, 0.09, 0xffffff); W.circ(-10.7, -5.4, 1.6, 0.7); k.rbox(-13.5, 0, 1.2, 0.9, 3, 2.6, 0.06, WHITE); for (const s of [-1, 1]) k.box(-13.04, 0.1, 1.2 + s * 0.62, 0.05, 2.8, 1.16, 0xe9e4d6, { ol: 0.6 }); W.box(-13.5, 1.2, 0.9, 2.6, 0, 3); k.rbox(-13.4, 0, 4, 0.7, 0.5, 1.3, 0.06, 0x7a4a26); k.rbox(-13.4, 0.48, 4, 0.76, 0.18, 1.36, 0.08, 0x8f5a30); W.box(-13.4, 4, 0.8, 1.4, 0, 0.66);
      // himself, in oils. Later, something better
      const art = (t, bg, fg) => { const q = new Kit(); q.box(0, 0, 0, 5.4, 3, 0.1, INKY); q.sign(t, 0, 1.5, 0.07, 5.1, 2.7, { bg, fg, border: 0 }); const m = q.build({ ink: ST.mat.inkThin }); m.position.set(-3.6, 1.5, 9.42); m.rotation.y = PI; g.add(m); return m; }; this.his = art('SUNNY DHILLON\nPortrait of a man\nwho cried for you', '#d8577a', '#ffffff'); this.ours = art('WASHROOM\nFOR EVERYBODY', '#f0792b', '#ffffff'); this.ours.visible = false; k.sign('BATHROOM 11 OF 11', 3.4, 2.5, 9.44, 1.8, 0.4, { bg: '#fbf1d8', fg: '#2a170c', ry: PI }); k.box(3.4, 0, 9.44, 1.1, 2.2, 0.08, 0x5a3a26);
      for (const [x, z] of [[-7, 2.6], [0, -1.2], [5, 2.6], [-10, -5]]) { k.bar([x, 4.8, z], [x, 4.1, z], 0.02, INKY, { ol: 0.3 }); k.put(G3.ring(1, 0.09), GOLD, { p: [x, 4.05, z], r: [HALF, 0, 0], s: [0.7, 0.7, 0.7] }); for (let i = 0; i < 6; i++) k.ball(x + Math.cos(i * 1.05) * 0.7, 4.14, z + Math.sin(i * 1.05) * 0.7, 0.1, 0xfff2cc, { glow: 2, ol: 0.3 }); }
    },
    tick() { const d = this.def, G = window.G, on = G.save.missions.includes('m32') || (G.missions.now && G.save.flags.ph === 1); d.his.visible = !on; d.ours.visible = !!on; },
  };

  Object.assign(ST.Scenes.prototype, {
    /** unit 3104, three years later */
    async neighbour(s) {
      const G = this.G, R = G.rooms.now, P = G.player, D = R.def, ox = R.ox, L = s.lines, out = { hold: true, cam: 'none', noSkip: true }, stop = () => { if (!G.missions.now || G.missions.now.dead) throw STOP; }; this.over = false; let b = G.people.actors.bro; if (!b) { const h = G.rooms.spot('hidden'); b = G.people.actor('bro', 'bro', h.x, h.z, h.yaw, { y: 0, floor: 0 }); } b.ghost = true; G.locked = true; document.body.classList.add('scene'); P.lookAt = { x: ox - 4, z: -3.3 }; const him = () => this.shot({ from: [ox - 1.05, 1.62, -2.85], to: [ox - 1.2, 1.6, -2.95], look: [ox - 2.5, 1.42, -3.45], sec: 6, fov: 40 }), you = () => this.shot({ from: [ox - 1.75, 1.5, -3.95], to: [ox - 1.65, 1.5, -3.85], look: [P.pos.x, 1.36, P.pos.z], sec: 6, fov: 42 });
      try { await G.sleep(400); D.open = 1; G.sound.play('door'); this.shot({ from: [ox + 0.75, 1.72, -2.35], to: [ox + 0.45, 1.66, -2.6], look: [ox - 3.6, 1.35, -3.6], sec: 5, fov: 50 }); b.go(ox - 2.35, -3.3, { speed: 1.3 }); await G.sleep(900); stop(); for (const l of L) { const who = (G.data.dialogue.lines[l] || [])[0]; if (who === 'pankaj') you(); else him(); await G.talk([l], out); stop(); } D.open = 0; await G.sleep(300); G.sound.play('door'); await G.sleep(500); } finally { D.open = 0; G.people.dismiss('bro'); P.lookAt = null; G.locked = false; document.body.classList.remove('scene'); G.rig.release(true); }
    },
  });
  Object.assign(M, {
    /** wake up here from now on */
    /** somebody leaves while you were looking at the soup */
    async do_vanish(s) { const G = this.G; if (s.sound) G.sound.play(s.sound); if (s.shake) G.shake = s.shake; const p = G.people.actors[s.id]; if (p) { G.fx.burst(p.pos.x, 1.2, p.pos.z, 14, { size: 0.2, color: 0xf0b429, speed: 3 }); G.people.dismiss(s.id); } await this.sleep(0.6); },
    async do_home(s) { const G = this.G; G.homes.last = s.id; G.dirty(); },
  });
})();

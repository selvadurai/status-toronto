/* The closet at home. Every place you can sleep in has one: open it, try on anything you own in front of a mirror, and keep what you like.
   The clothes, and what the closet says, are in data/clothing.json. Jewellery comes from data/malls.json. */
(function () {
  'use strict';
  const ST = window.ST, T = THREE, { pick, Kit, esc } = ST, PI = Math.PI, HALF = PI / 2, FOV = 40, TAN = Math.tan((FOV * PI) / 360);
  const CLOTH = [0x3f6fa8, 0xf0792b, 0xf3f1ea, 0x8f2c3a, 0x26262b, 0x2f7f8f, 0xf3b429, 0x6b4a86, 0x4f5a3a, 0xb9242c, 0x8fc2dc];

  /** an open wardrobe: a rail of clothes, shoes below, a curtain to one side. x, z is the middle of it, ry the way it faces */
  ST.closet = (k, W, x, z, w = 1.6, ry = 0, o = {}) => {
    const h = o.h || 2.1, wood = o.wood || 0x8a5a3c, dark = o.dark || 0x5a3a26, D = 0.62;
    k.at(x, 0, z, ry, (q) => {
      q.box(0, 0, -D / 2 + 0.03, w, h, 0.06, dark, { ol: 0.4 }); for (const s of [-1, 1]) q.box(s * (w / 2 - 0.035), 0, 0, 0.07, h, D, wood); q.box(0, h - 0.07, 0, w + 0.08, 0.1, D + 0.06, wood); q.box(0, 0, 0.01, w - 0.1, 0.09, D - 0.04, wood, { ol: 0.6 }); q.box(0, 0.4, 0, w - 0.14, 0.05, D - 0.1, wood, { ol: 0.6 });
      const y = h - 0.24, n = Math.floor((w - 0.5) / 0.155), x0 = -w / 2 + 0.36; q.bar([-w / 2 + 0.07, y, 0], [w / 2 - 0.07, y, 0], 0.018, 0xc9d2d6, { ol: 0.5 });
      for (let i = 0; i < n; i++) { const u = x0 + i * 0.155, c = CLOTH[(i * 4 + (o.seed || 0)) % CLOTH.length], l = Math.min(y - 0.6, 0.72 + (i % 3) * 0.16); q.bar([u, y + 0.02, 0], [u, y - 0.1, 0], 0.01, 0xc9d2d6, { ol: 0 }); q.rbox(u, y - 0.1 - l, 0.02, 0.11, l, 0.42, 0.05, c, { ol: 0.7 }); if (i % 2) q.rbox(u, y - 0.1 - l * 0.7, 0.25, 0.09, l * 0.66, 0.1, 0.04, c, { ol: 0.5 }); }
      for (let i = 0; i < 5; i++) q.cyl(-w / 2 + 0.11 + i * 0.045, 0.1, D / 2 - 0.02 + (i % 2) * 0.03, 0.036, 0.046, h - 0.2, o.cloth || 0xc9872c, { n: 8, ol: 0.5 }); // the curtain, pulled aside for good
      for (let i = 0, m = Math.floor((w - 0.3) / 0.34); i < m; i++) for (const s of [-1, 1]) q.put(ST.g.ball(1, 10, 7), CLOTH[(i * 5 + 2) % CLOTH.length], { p: [-w / 2 + 0.42 + i * 0.34 + s * 0.07, 0.14, 0.08], s: [0.055, 0.055, 0.13], ol: 0.6 });
      if (o.sign) q.sign(o.sign, 0, h + 0.2, D / 2 + 0.05, Math.min(w, 1.2), 0.32, { bg: '#fbf1d8', fg: '#2a170c' });
    });
    if (W) { const side = Math.abs(Math.sin(ry)) > 0.7; W.box(x, z, side ? D : w, side ? w : D, 0, h); }
  };

  /** looking at yourself while a menu is open. Puts the camera in front of you, in whatever part of the screen the menu left free.
      o: y is the height to look at, w and h the size in metres that has to fit, near and far the limits */
  ST.mirror = (G, id, o) => {
    const cam = G.cam, P = G.player, keep = [cam.position.clone(), cam.fov]; G.inMirror = true;
    const aim = () => {
      const e = document.querySelector('#panel .panel'); if (!e || G.ui.panelOn !== id) return; const r = e.getBoundingClientRect(), X = innerWidth, Y = innerHeight;
      const A = [[0, r.left, 0, Y], [r.right, X, 0, Y], [0, X, 0, r.top], [0, X, r.bottom, Y]].map(([a, b, c, d]) => ({ x: (a + b) / 2, y: (c + d) / 2, k: Math.min((b - a) / o.w, (d - c) / o.h) })).sort((a, b) => b.k - a.k)[0], D = Math.min(o.far, Math.max(o.near, Y / (Math.max(o.min || 60, A.k) * 2 * TAN)));
      cam.fov = FOV; cam.position.set(P.pos.x, o.y, P.pos.z + D); cam.rotation.set(0, 0, 0); cam.setViewOffset(X, Y, X / 2 - A.x, Y / 2 - A.y, X, Y); // slides the picture, so the camera never has to go through the floor
    };
    addEventListener('resize', aim); return { aim, end() { G.inMirror = false; removeEventListener('resize', aim); cam.position.copy(keep[0]); cam.fov = keep[1]; cam.clearViewOffset(); cam.updateProjectionMatrix(); } };
  };

  class Closet {
    constructor(G) { this.G = G; this.R = G.data.clothing.closet; this.O = G.data.clothing.outfits; }
    /** what hangs in it: what came in the suitcase, and everything you ever bought, won or kept */
    get clothes() { const O = this.O; return [...new Set([...Object.keys(O).filter((k) => O[k].own), ...this.G.save.wardrobe])].filter((k) => O[k]); }
    get jewels() { const S = this.G.save, I = this.G.data.malls.queencentre.ice; return [...new Set([...(S.jewels || []), ...(S.ice || [])])].filter((k) => I[k] && I[k][3]); }
    /** the corner with the mirror. It stands next to the room, where nobody walks */
    nook() {
      if (this.set) return this.set; const k = new Kit(), g = new T.Group(); k.box(0, -0.1, 4, 26, 0.1, 13, 0x9a6a44, { ol: 0 }); for (let x = -12; x < 12.5; x += 0.7) k.box(x, 0, 4, 0.03, 0.006, 13, 0x7c5232, { ol: 0 }); k.box(0, 0, -1.5, 26, 8, 0.1, 0xd9b98a, { ol: 0 }); for (let x = -12.25; x < 12.5; x += 0.7) k.box(x, 0, -1.44, 0.3, 8, 0.02, 0xcfa974, { ol: 0 }); k.box(0, 0, -1.42, 26, 0.2, 0.06, 0x7a4a26, { ol: 0.4 });
      k.rbox(0, 0.1, -1.36, 1.66, 2.5, 0.12, 0.05, 0xc49a3a); k.box(0, 0.22, -1.29, 1.42, 2.26, 0.03, 0xcfe6ee, { glow: 0.25, ol: 0.5 }); for (const [x, w] of [[-0.54, 0.1], [-0.4, 0.04]]) k.put(ST.g.box(1, 1, 1), 0xe9f5f9, { p: [x, 2.06, -1.27], s: [w, 0.6, 0.01], r: [0, 0, -0.3], ol: 0 });
      ST.closet(k, null, -2.05, -1.1, 2.1, 0, { h: 2.5 }); ST.closet(k, null, 2.05, -1.1, 2.1, 0, { h: 2.5, seed: 3 }); k.cyl(0, 0, 0, 0.95, 0.98, 0.03, 0x8f2c3a, { n: 30, ol: 0.5 }); k.cyl(0, 0.03, 0, 0.78, 0.78, 0.008, 0xd9a441, { n: 30, ol: 0 }); for (const s of [-1, 1]) k.ball(s * 0.98, 2.3, -1.3, 0.09, 0xffe2a0, { glow: 2.4, ol: 0.5 });
      g.add(k.build()); g.userData.keep = true; this.G.scene.add(g); return (this.set = g);
    }
    /** look first, then decide. Nothing changes until you press the button */
    open() {
      const G = this.G, S = G.save, R = this.R, O = this.O, I = G.data.malls.queencentre.ice, P = G.player, room = G.rooms.now, mine = this.clothes, jewels = this.jewels; let face = 0; const on = () => (S.ice || []).filter((k) => jewels.includes(k)), want = { id: S.outfit, ice: on() }, same = () => want.id === S.outfit && want.ice.slice().sort().join() === on().sort().join();
      const was = [P.pos.x, P.pos.y, P.pos.z, P.yaw], g = this.nook(), M = ST.mirror(G, 'closet', { y: 0.98, w: 1.5, h: 2.3, near: 3, far: 11, min: 40 }); g.position.set(room.ox + 120, 0, 0); g.visible = true; room.g.visible = false; P.vel.set(0, 0, 0); P.pos.set(room.ox + 120, 0.04, 0); P.yaw = P.head = 0; P.char.pose.speed = 0; P.char.pose.arms = 'swing'; P.root.position.copy(P.pos); G.ui.hud(false); document.getElementById('toasts').textContent = ''; G.sound.play('open');
      const show = () => { G.outfit = O[want.id]; G.mall.tryIce = want.ice; G.dress(); P.root.rotation.set(0, face, 0); P.char.update(0.4); };
      const leave = () => { M.end(); G.outfit = O[S.outfit] || O.student; G.mall.tryIce = null; G.dress(); g.visible = false; room.g.visible = true; P.pos.set(was[0], was[1], was[2]); P.yaw = P.head = was[3]; P.root.position.copy(P.pos); P.root.rotation.set(0, was[3], 0); G.rig.behind(true); G.ui.hud(true); G.setPaused(false); };
      const hex = (c) => '#' + (typeof c === 'number' ? c : 0x8d9299).toString(16).padStart(6, '0'), dot = (id) => { const c = ST.CAST[O[id].look]; return `<i style="background:linear-gradient(${hex(c.top.color)} 58%, ${hex(c.bottom.color)} 58%)"></i>`; }, lead = pick(R.lead);
      const draw = () => {
        const o = O[want.id], got = same(), cold = S.season === 'winter' ? ` ${o.warm >= 0.6 ? R.warm : R.cold}` : '';
        const p = G.ui.panel(R.title, `<p class="lead">${esc(lead)}</p><div class="chips">${mine.map((id) => `<button data-w="${id}" class="${id === want.id ? 'on' : ''}" aria-pressed="${id === want.id}">${dot(id)}<span>${esc(O[id].name)}</span></button>`).join('')}</div>${jewels.length ? `<h3>${esc(R.top)}</h3><div class="chips">${jewels.map((k) => `<button data-i="${k}" class="${want.ice.includes(k) ? 'on' : ''}" aria-pressed="${want.ice.includes(k)}"><span>${esc(I[k][0])}</span></button>`).join('')}</div>` : ''}<p class="hintline">${esc(R.shops)}</p><div class="wearbar"><div class="cutsum"><b>${esc(o.name)}</b><span>${esc(o.about + cold)}</span></div><div class="acts duo"><button class="big" data-buy ${got ? 'disabled' : ''}>${esc(got ? R.same : R.wear)}</button><button class="big alt" data-turn>${esc(R.turn)}</button><button class="big alt" data-no>${esc(got ? R.close : R.no)}</button></div></div>`, { thin: true, clear: true, id: 'closet', onClose: leave }); p.classList.add('side', 'chair', 'closet');
        const again = () => { G.sound.play('ui'); show(); draw(); }; p.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { want.id = b.dataset.w; again(); }));
        p.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { const k = b.dataset.i, part = Object.keys(I[k][3]); want.ice = want.ice.includes(k) ? want.ice.filter((q) => q !== k) : [...want.ice.filter((q) => !Object.keys(I[q][3]).some((a) => part.includes(a))), k]; again(); }));
        p.querySelector('[data-turn]').onclick = () => { face += HALF; G.sound.play('ui'); show(); }; p.querySelector('[data-no]').onclick = () => G.ui.close();
        p.querySelector('[data-buy]').onclick = () => { if (same()) return; S.jewels = jewels.slice(); S.ice = want.ice.slice(); G.wear(want.id); G.dirty(); G.sound.play('grab'); G.ui.close(true); }; M.aim();
      };
      show(); draw(); const now = document.querySelector('#panel .chips .on'); if (now) { now.focus({ preventScroll: true }); now.scrollIntoView({ block: 'nearest' }); }
    }
  }
  ST.Closet = Closet;
})();

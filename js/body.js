/* Your body. Eat too much and you get fat, too little and you get skinny, lift and your arms arrive. The numbers, the shapes and every
   line are in data/body.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, pick, esc } = ST, $ = (id) => document.getElementById(id), r1 = (n) => Math.round(n * 10) / 10;

  class Body {
    constructor(G) { this.G = G; this.R = G.data.body; this.t = 0; this.shown = 0; }
    get S() { return this.G.save; }
    /** what the save knows. Older saves get an ordinary body. */
    get b() { const S = this.S; if (!S.body || !Number.isFinite(S.body.kg)) S.body = { ...this.R.start }; return S.body; }
    get band() { const k = this.b.kg; return this.R.bands.find((q) => k < q.to); }
    get step() { return this.band.step; }
    get arms() { const m = this.b.mus; return this.R.muscle.steps.filter((q) => m >= q).length; }

    // ---------------------------------------------------------------- what it looks like
    /** the same clothes, on the body you have now */
    shape(look) {
      const f = this.step, m = this.arms; if (!f && !m) return look; const k = `${look}_b${f}m${m}`; if (ST.CAST[k]) return k; const c = ST.CAST[look]; if (!c) return look; const A = this.R.shapes[f], M = this.R.muscle, add = (v, a, b) => v + a + b * m;
      ST.CAST[k] = { ...c, key: k, torsoR: c.torsoR.map((r, i) => add(r, A.r[i], M.r[i])), limb: add(c.limb, A.limb, M.limb), shoulder: add(c.shoulder, A.shoulder, M.shoulder), hipW: add(c.hipW, A.hip, 0), flat: (c.flat || 0.84) + A.flat, head: { ...c.head, cheek: (c.head.cheek || 0) + A.cheek } }; return k;
    }
    /** put it on, if it changed. The first time only sets the mark */
    check(quiet) {
      const G = this.G, b = this.b, f = this.step, was = b.step, m = this.arms, had = b.arms; b.step = f; b.arms = m; G.dress(); if (quiet || was === undefined) return; const q = this.band; if (f !== was) { G.ui.toast(q.say, 6); G.sound.play(Math.abs(f) < Math.abs(was) ? 'chime' : 'thud', { v: 0.4 }); if (q.text && !(b.told || []).includes(f)) { b.told = [...(b.told || []), f]; G.sleep(6000).then(() => G.playing && this.step === f && G.phone.text(q.from, q.text)); } } else if (m > (had || 0)) { G.ui.toast(this.R.say.best, 6); G.sound.play('passed', { v: 0.6 }); }
    }

    // ---------------------------------------------------------------- food in, food out
    /** n: how filling it was, on the same scale as health */
    fill(n) {
      if (!(n > 0)) return; const b = this.b, R = this.R, was = b.food, f = was + Math.max(3, n * R.fill), over = Math.max(0, f - 100); b.food = Math.min(100, f); b.warned = 0; this.shown = 7; if (over > 2) { const k = over * R.over; b.kg = clamp(b.kg + k, R.min, R.max); if (k >= 0.3) this.G.ui.toast(pick(R.say.over).replace('%k', r1(k).toFixed(1)), 4); this.check(); } else if (f > 92 && was <= 92) this.G.ui.toast(R.say.stuffed, 4); this.G.dirty();
    }
    /** exercise: food and kilograms go, strength comes. A tired body learns less */
    train(o) {
      const S = this.S, b = this.b, R = this.R; if (b.day !== S.day) { b.day = S.day; b.sets = 0; } const fresh = b.sets < 4 ? 1 : b.sets < 7 ? 0.5 : 0.2; b.sets++; const kg = Math.min(Math.max(0, b.kg - R.min), (o.kg || 0) * (b.kg > 80 ? 1.25 : b.kg < 62 ? 0.4 : 0.8)), mus = Math.min(100 - b.mus, (o.mus || 0) * fresh * (b.mus > 76 ? 0.6 : 1)); b.kg -= kg; b.mus += mus; b.food = Math.max(0, b.food - (o.food || 0)); this.shown = 7; this.check(); this.G.dirty(); return { kg, mus, tired: fresh < 1 };
    }
    /** hours pass. Missions do not count */
    pass(h) {
      const b = this.b, R = this.R, S = this.S; const food = b.food; b.food = Math.max(0, food - (h * 100) / R.empty); const dry = food > 0 ? Math.max(0, h - (food / 100) * R.empty) : h; if (dry > 0) b.kg = Math.max(R.min, b.kg - dry * R.starve); if (b.day !== undefined && S.day > b.day + 1) b.mus = Math.max(0, b.mus - h * R.soft * 0.25);
      if (b.food < R.low && (b.warned || 0) < 1) { b.warned = 1; this.shown = 9; this.G.ui.toast(R.say.hungry, 6); } else if (b.food <= 0 && b.warned < 2) { b.warned = 2; this.shown = 9; this.G.ui.toast(R.say.empty, 6); } this.check();
    }

    // ---------------------------------------------------------------- what it does
    get feet() { const b = this.b, k = b.kg, m = this.G.missions.now ? 0.55 : 1; return 1 - m * (k > 84 ? Math.min(0.24, (k - 84) * 0.0062) : k < 58 ? 0.05 : 0) + (k > 60 && k < 84 ? b.mus * 0.0004 : 0); }
    get punch() { const b = this.b; return (b.kg < 58 ? 0.8 : b.kg < 65 ? 0.9 : b.kg > 95 ? 1.12 : 1) + b.mus * 0.0055; }
    get skin() { const b = this.b; return (b.kg < 58 ? 1.18 : b.kg < 65 ? 1.08 : b.kg > 95 ? 0.88 : 1) - b.mus * 0.0016; }
    get effects() { const E = this.R.app.effects, L = [], q = (v, a, b, x, y) => { if (v > a) L.push(E[x]); else if (v < b) L.push(E[y]); }; q(this.feet, 1.015, 0.97, 'fast', 'slow'); q(this.punch, 1.1, 0.95, 'hard', 'weak'); q(1 / this.skin, 1.06, 0.96, 'tough', 'frail'); return L.length ? L : [E.none]; }

    // ---------------------------------------------------------------- showing it
    /** a small full-length picture of you */
    figure(w = 150, h = 230) {
      const G = this.G, k = G.look, rt = new T.WebGLRenderTarget(w * 2, h * 2, { samples: 4 }), s = new T.Scene(), cam = new T.PerspectiveCamera(24, w / h, 0.1, 20), C = new ST.Character(ST.CAST[k]), n = ST.night.value; s.add(new T.HemisphereLight(0xffffff, 0xffe0b0, 2.3)); const l = new T.DirectionalLight(0xffffff, 1.8); l.position.set(-2, 3, 4); s.add(l, C.root); C.detail(true); C.pose.arms = this.arms > 1 ? 'flex' : 'swing'; for (let i = 0; i < 30; i++) C.update(0.04); C.root.rotation.y = -0.45; cam.position.set(0, 1.05, 4.85); cam.lookAt(0, 0.9, 0); ST.night.value = 0; s.background = new T.Color(0xa9cfdf);
      const gl = G.gl, W = w * 2, H = h * 2; gl.setRenderTarget(rt); gl.clear(); gl.render(s, cam); const px = new Uint8Array(W * H * 4); gl.readRenderTargetPixels(rt, 0, 0, W, H, px); gl.setRenderTarget(null); ST.night.value = n; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), G2 = (v) => { const x = v / 255; return 255 * (x < 0.0031 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; d.data[b] = G2(px[a]); d.data[b + 1] = G2(px[a + 1]); d.data[b + 2] = G2(px[a + 2]); d.data[b + 3] = 255; } g.putImageData(d, 0, 0); C.dispose(); rt.dispose(); return c.toDataURL('image/jpeg', 0.85);
    }
    bar(name, k, say, cls = '') { return `<div class="bbar"><b>${esc(name)}<em>${esc(say)}</em></b><i class="${cls}"><u style="width:${clamp(k, 0, 1) * 100}%"></u></i></div>`; }
    page(phone) {
      const b = this.b, R = this.R, A = R.app, M = R.muscle, q = this.band, tip = b.food <= 4 ? 'hungry' : b.food > 92 ? 'full' : q.step < 0 ? 'thin' : q.step > 0 ? 'fat' : 'ok'; phone.frame(A.title, `<p class="lead">${esc(A.lead)}</p><div class="bfig"><img alt="You, right now" src="${this.figure()}"><div><strong>${r1(b.kg).toFixed(1)} kg</strong><span>${esc(q.name)}</span><span>${this.effects.map(esc).join('<br>')}</span></div></div>${this.bar('Weight', (b.kg - R.min) / (R.max - R.min), q.name, 'kg')}${this.bar('Stomach', b.food / 100, b.food > 92 ? 'Full' : b.food < R.low ? 'Hungry' : 'Fine', b.food < R.low ? 'low' : b.food > 92 ? 'top' : '')}${this.bar('Strength', b.mus / 100, M.names[this.arms], 'arm')}<p>${esc(A.tips[tip])}</p>`);
    }
    hud(dt) { const e = $('belly'); if (!e) return; this.shown = Math.max(0, this.shown - dt); const b = this.b, low = b.food < this.R.low, on = this.shown > 0 || low; if (e.hidden === on) e.hidden = !on; if (!on) return; const u = e.lastElementChild.firstElementChild, w = Math.round(b.food) + '%'; if (u.style.width !== w) u.style.width = w; const c = low ? 'low' : b.food > 92 ? 'top' : ''; if (e.className !== c) e.className = c; }
    /** a code for a body */
    gift(v) { Object.assign(this.b, v.body); this.shown = 9; this.S.usedCheats = true; this.check(true); this.G.dirty(); }

    update(dt) {
      const G = this.G, b = this.b; this.hud(dt); if ((this.t -= dt) > 0) return; this.t = 1; const now = this.S.day * 24 + G.world.hour, h = b.at === undefined ? 0 : now - b.at; b.at = now; if (b.step === undefined) this.check(true); if (G.missions.now || G.busy || h <= 0) return; const P = G.player, run = !P.car && Math.hypot(P.vel.x, P.vel.z) > 5 ? 1.7 : 1; this.pass(Math.min(h, this.R.nap) * run);
    }
    clear() {}
  }
  ST.Body = Body;
})();

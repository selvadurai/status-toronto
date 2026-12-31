/* The arranger: keeps the cards on the screen out of each other's way. The style sheet says where a card would like to be; if
   something is already there (the mission card, the buttons, another card) it moves to the nearest free place. */
(() => {
  'use strict';
  const ST = window.ST, $ = (id) => document.getElementById(id), GAP = 5;
  // what must stay readable, and how much it matters
  const FIXED = [['#minibox', 2], ['#place', 2], ['#clock', 1.5], ['#stars', 2.5], ['#cash', 2.5], ['#tr .ic', 3], ['#rank', 1], ['#gun', 1.5], ['#goal', 2.5], ['#orders > *', 1.5], ['#offer', 3], ['#speed', 1.5], ['#radio', 0.8], ['#till', 3], ['#prompt', 4], ['#sub', 4], ['#skip', 3], ['#pads .pad', 4]];
  const LOOSE = [['meter', 3], ['teach', 4], ['slip', 1], ['toasts', 0]]; // these can move, the first one chooses first
  const TEXT = new Set(['#place', '#clock', '#cash']);
  const shown = (e) => { if (!e || e.hidden || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const over = (a, b) => { const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); return w > 0 && h > 0 ? w * h : 0; };

  class Tidy {
    constructor(G) { this.G = G; this.t = 0; this.set = {}; }
    update(dt) { if ((this.t -= dt) > 0) return; this.t = 0.12; this.now(); }
    rect(e, text) { let b; if (text) { const r = (this.range = this.range || document.createRange()); r.selectNodeContents(e); b = r.getBoundingClientRect(); } else b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; }
    now() {
      const live = LOOSE.filter(([id]) => { const e = $(id); return id === 'toasts' ? e.children.length && shown(e) : shown(e); }); for (const [id] of LOOSE) if (this.set[id] && !live.some((q) => q[0] === id)) this.move(id, 0, 0, 0);
      if (!live.length) return; const W = innerWidth, H = innerHeight, B = [];
      for (const [q, w] of FIXED) for (const e of document.querySelectorAll(q)) if (shown(e)) { const b = this.rect(e, TEXT.has(q)); if (b.r - b.l > 2) B.push({ l: b.l - GAP, t: b.t - GAP, r: b.r + GAP, b: b.b + GAP, w }); }
      if (!this.G.indoors) B.push({ l: W / 2 - 38, r: W / 2 + 38, t: H * 0.46, b: H * 0.74, w: 0.12 }); // the hero
      for (const [id, w] of live) { const b = this.put(id, B, W, H); B.push({ l: b.l - GAP, t: b.t - GAP, r: b.r + GAP, b: b.b + GAP, w }); }
    }
    /** find the best place for one card: as near as possible to where it wants to be, on top of as little as possible */
    put(id, B, W, H) {
      const e = $(id), old = this.set[id]; if (old) { e.style.translate = ''; e.style.width = ''; } const a = this.rect(e), w = a.r - a.l, h = a.b - a.t, cost = (q) => { let c = 0; for (const b of B) c += over(q, b) * b.w; return c; };
      if (!cost(a)) { this.set[id] = null; return a; }
      // the free strip between what is on the left and what is on the right, near the top
      let L = 8, R = W - 8; for (const b of B) if (b.w >= 1 && b.t < 70) { if (b.r < W * 0.55) L = Math.max(L, b.r); else if (b.l > W * 0.45) R = Math.min(R, b.l); }
      const tries = [[a.l, w]]; if (W > H && R - L > 190) { const n = Math.min(w, R - L - 6); tries.push([(L + R - n) / 2, n]); } if (W < H && w > W * 0.62) tries.push([8, W - 100]);
      let P = W; for (const b of B) { if (b.w === 4 && b.t > H * 0.5 && b.l > W * 0.4) P = Math.min(P, b.l); if (b.w < 2 || b.b - b.t < 30) continue; if (b.l - w > 6) tries.push([b.l - w, w]); if (b.r + w < W - 6) tries.push([b.r, w]); } /* beside one of the big cards */ if (P < W && P > 235) tries.push([8, Math.min(w, P - 10)]); // beside the thumb buttons
      let best = null; for (const [x, n] of tries) { const k = n < w - 2 ? Math.ceil((h * w) / n / 4) * 4 : h; for (let y = GAP; y + k <= H - 6; y += 4) { const q = { l: x, r: x + n, t: y, b: y + k }, d = cost(q) + Math.abs(y - a.t) * 5 + Math.abs(x + n / 2 - (a.l + a.r) / 2) * 5 + (w - n) * 4; if (!best || d < best.d) best = { d, q, n, dx: x + n / 2 - (a.l + a.r) / 2, dy: y - a.t }; } }
      if (!best) return a; this.move(id, best.dx, best.dy, best.n < w - 2 ? best.n : 0); return best.q;
    }
    move(id, x, y, w) { const e = $(id), z = parseFloat(getComputedStyle(e).zoom) || 1; if (!x && !y && !w) { e.style.translate = ''; e.style.width = ''; this.set[id] = null; return; } this.set[id] = 1; e.style.translate = `${(x / z).toFixed(1)}px ${(y / z).toFixed(1)}px`; e.style.width = w ? `${(w / z).toFixed(0)}px` : ''; }
  }
  ST.Tidy = Tidy;
})();

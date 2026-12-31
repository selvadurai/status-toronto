/* People. One builder, many looks: every character is a single rigidly-skinned toon mesh with an ink outline and a drawn face, moved
   by code, with no model files. Adapted from The Adventures of Yhellio, with adult proportions: small heads, long legs. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { part, g: G, clamp, lerp, damp, curve, css } = ST;
  const V3 = T.Vector3, PI = Math.PI;
  const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), blend = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t).getHex();

  // ---------- head surface (shared by skull, hair, beard, face and glasses) ----------
  const soft = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k);
  const headPoint = (H, az, el, off = 0) => {
    const ce = Math.cos(el), y = soft(Math.sin(el), 0.92);
    const wide = 1 + H.cheek * Math.exp(-Math.pow((y + 0.38) / 0.45, 2)) + (H.jaw ? H.jaw * Math.exp(-Math.pow((y + 0.72) / 0.24, 2)) : 0);
    return [soft(Math.sin(az) * ce, 0.94) * (H.rx * wide + off), y * (H.ry + off), Math.cos(az) * ce * (H.rz * (1 + (wide - 1) * 0.5) + off)];
  };

  // ---------- hair: a shell over the skull whose lower edge is the hairline ----------
  const saw = (az, n, skew) => { const f = (((az * n) / (2 * PI)) % 1 + 1) % 1; return f < skew ? f / skew : (1 - f) / (1 - skew); };
  const HAIR = {
    // Pankaj: parted on one side, combed by someone who was told there would be photographs
    side: { line: (a, s) => curve(s * a, [[-PI, -0.42], [-1.95, -0.1], [-1.5, 0.12], [-1.2, 0.1], [-0.85, 0.24], [0.28, 0.82], [0.72, 0.6], [1.05, 0.18], [1.2, 0.08], [1.5, 0.12], [1.95, -0.1], [PI, -0.42]]), vol: 0.075 },
    short: { line: (a, s) => curve(a, [[0, 0.66], [0.8, 0.56], [1.05, 0.14], [1.28, 0.06], [1.5, 0.2], [1.95, 0], [PI, -0.36]]) - saw(s * a, 13, 0.35) * curve(a, [[0, 0.16], [1, 0.1], [PI, 0.08]]), vol: 0.05, tufts: 5 },
    fade: { line: (a) => curve(a, [[0, 0.72], [0.8, 0.66], [1.2, 0.42], [PI, 0.3]]), vol: 0.05 },
    slick: { line: (a) => curve(a, [[0, 0.76], [0.8, 0.62], [1.1, 0.3], [1.5, 0.12], [1.95, -0.05], [PI, -0.4]]), vol: 0.085 },
    curly: { line: (a) => curve(a, [[0, 0.56], [1, 0.42], [1.35, 0.2], [1.9, 0.1], [PI, -0.24]]), vol: 0.03, curls: true },
    bald: { line: (a) => curve(a, [[0, 1.5], [1.1, 1.3], [1.4, 0.3], [PI, 0.2]]), vol: 0.02 },
    bob: { line: (a, s) => curve(a, [[0, 0.5], [0.62, 0.4], [0.9, -0.1], [1.1, -0.72], [PI, -0.86]]) - saw(s * a, 15, 0.5) * curve(a, [[0, 0.12], [0.8, 0.06], [PI, 0.07]]), vol: 0.065, flare: 0.13 },
    long: { line: (a, s) => curve(a, [[0, 0.7], [0.5, 0.5], [0.9, 0.08], [1.15, -0.5], [1.5, -0.8], [PI, -0.95]]) - (s > 0 ? 0 : 0.1) * Math.max(0, 1 - a), vol: 0.07, flare: 0.1, tail: 1 },
    bun: { line: (a) => curve(a, [[0, 0.68], [0.8, 0.52], [1.15, 0.12], [1.5, 0.05], [1.9, -0.1], [PI, -0.4]]), vol: 0.05, bun: 1 },
    beehive: { line: (a, s) => curve(a, [[0, 0.72], [0.5, 0.56], [0.9, 0.14], [1.15, -0.3], [1.5, -0.5], [PI, -0.6]]), vol: 0.09, hive: 1 },
    diva: { line: (a, s) => curve(a, [[0, 0.7], [0.5, 0.5], [0.85, 0.06], [1.1, -0.6], [1.5, -0.9], [PI, -1]]), vol: 0.13, flare: 0.2, tail: 1, waves: 1 },
    braid: { line: (a) => curve(a, [[0, 0.7], [0.7, 0.5], [1.1, 0.08], [1.5, -0.1], [1.9, -0.3], [PI, -0.6]]), vol: 0.055, braid: 1 },
  };
  const hairParts = (H, style, color, add, lo) => {
    const S = HAIR[style], cols = lo ? 36 : 72, rows = 7, light = blend(color, 0x9a6a44, 0.22);
    add(ST.surface((u, v) => {
      const az = (u * 2 - 1) * PI, a = Math.abs(az), lim = Math.min(S.line(a, az < 0 ? -1 : 1), 1.5);
      const j = v * rows, last = j > rows - 0.5, t = Math.min(1, j / (rows - 1)), el = lerp(PI / 2, lim, Math.pow(t, 0.9));
      const flare = S.flare ? S.flare * clamp((0.1 - el) / 0.8, 0, 1) * clamp((a - 0.7) / 0.5, 0, 1) : 0;
      return headPoint(H, az, el, last ? -0.012 : S.vol * (1 - 0.3 * Math.pow(t, 5)) + flare + 0.012);
    }, cols, rows), color, { top: light });
    for (let i = 0, n = S.tufts || 0; i < n; i++) {
      const k = i / (n - 1), p = new V3().fromArray(headPoint(H, lerp(-2.2, 1.5, k), 1.12 + (i % 2) * 0.22, S.vol * 0.4)), d = p.clone().normalize(); d.x += -0.35 + k * 0.5; d.normalize(); p.addScaledVector(d, 0.05);
      add(G.cone(1, 1, 7), color, { m: new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d), new V3(0.1, 0.15, 0.08)), top: light, ol: 0.9 });
    }
    if (S.curls) { const r = ST.seeded(9); for (let i = 0; i < (lo ? 26 : 44); i++) { const az = r() * 2 * PI - PI, el = lerp(S.line(Math.abs(az), 1), 1.5, Math.pow(r(), 1.3)); add(G.blob(1, 1), color, { p: headPoint(H, az, el, 0.03), s: 0.085 + r() * 0.03, top: light, ol: 0.7 }); } }
    if (S.bun) add(G.blob(1, 2), color, { p: [0, H.ry * 0.75, -H.rz * 1.05], s: 0.15, top: light });
    if (S.hive) [1.14, 1.2, 1.16, 1.02, 0.76].forEach((w, i) => add(G.ball(1, 16, 10), color, { p: [0, H.ry * (0.72 + i * 0.34), -H.rz * (0.2 + i * 0.04)], s: [H.rx * w, 0.13, H.rz * w * 0.96], top: light, ol: 0.8 })); // wigs with a building permit
    if (S.waves) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(G.blob(1, 1), color, { p: [s * H.rx * (1.06 + (i % 2) * 0.16), H.ry * (0.5 - i * 0.42), -H.rz * (0.1 + (i % 3) * 0.16)], s: 0.15 + (i % 2) * 0.03, top: light, ol: 0.7 }); for (let i = 0; i < 5; i++) add(G.blob(1, 1), color, { p: [(i - 2) * 0.13, H.ry * (1.1 - Math.abs(i - 2) * 0.08), -0.02 - (i % 2) * 0.08], s: 0.16, top: light, ol: 0.7 }); }
    if (S.tail) add(G.ball(1, 14, 10), color, { p: [0, -H.ry * 0.95, -H.rz * 0.62], s: [H.rx * 0.95, 0.34, 0.17], top: light });
    if (S.braid) for (let i = 0; i < 6; i++) add(G.blob(1, 1), color, { p: [(i % 2 ? 0.02 : -0.02), -H.ry * 0.55 - i * 0.12, -H.rz * 1.0 - 0.03 + i * 0.015], s: [0.095 - i * 0.007, 0.09, 0.08 - i * 0.006], top: light, ol: 0.8 });
  };

  // ---------- faces, drawn like the comic ----------
  const FW = 512, FH = 400, INK = '#3a1f10';
  const drawFace = (g, o) => {
    const line = (w, f, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); f(); g.stroke(); };
    const EX = 100, EY = 172, cx = FW / 2;
    // cheeks
    for (const s of [-1, 1]) {
      const x = cx + s * 172, y = 246, gr = g.createRadialGradient(x, y, 6, x, y, 50);
      gr.addColorStop(0, `rgba(238,92,52,${o.cheek})`); gr.addColorStop(1, 'rgba(238,92,52,0)');
      g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120);
    }
    if (o.hollow) for (const s of [-1, 1]) { g.save(); g.globalAlpha = 0.34; g.fillStyle = o.deep; g.beginPath(); g.moveTo(cx + s * 196, 236); g.quadraticCurveTo(cx + s * 128, 262, cx + s * 98, 306); g.quadraticCurveTo(cx + s * 150, 300, cx + s * 200, 286); g.fill(); g.restore(); }
    if (o.gels) for (const s of [-1, 1]) { g.fillStyle = '#f5c518'; g.beginPath(); g.ellipse(cx + s * EX, EY + 50, 38, 17, s * 0.14, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
    // nose
    line(6, () => { g.arc(cx, 214, 11, 0.25, PI * 0.85); }, o.deep);
    // eyes
    const eye = (s) => {
      const x = cx + s * EX, k = (o.eyes === 'wink' ? (s > 0 ? 'closed' : 'open') : o.eyes);
      if (k === 'closed') line(11, () => g.arc(x, EY + 16, 31, PI * 1.13, PI * 1.87));
      else if (k === 'shut') line(11, () => g.arc(x, EY - 8, 28, PI * 0.15, PI * 0.85));
      else if (k === 'squint') line(11, () => { g.moveTo(x + s * 26, EY - 22); g.lineTo(x - s * 20, EY + 2); g.lineTo(x + s * 26, EY + 24); });
      else if (k === 'cross') line(12, () => { for (const q of [-1, 1]) { g.moveTo(x - 25, EY - 25 * q); g.lineTo(x + 25, EY + 25 * q); } });
      else if (k === 'spiral') line(7, () => { for (let a = 0; a < 15; a += 0.3) g.lineTo(x + Math.cos(a) * a * 2.4, EY + Math.sin(a) * a * 2.4); });
      else {
        const mean = k === 'mean', wide = k === 'wide', heavy = k === 'tired', big = o.lash ? 1.08 : 1;
        g.save();
        g.fillStyle = '#fffaf0';
        g.beginPath(); g.ellipse(x, EY, (wide ? 38 : 33) * big, (wide ? 42 : 36) * big, 0, 0, 7); g.fill();
        g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.clip();
        const px = x - s * (mean ? 8 : 5), r = wide ? 11 : mean ? 14 : 24 * big;
        g.fillStyle = '#2c160b';
        g.beginPath(); g.ellipse(px, EY + (mean ? 9 : 4), r, r * 1.16, 0, 0, 7); g.fill();
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(px - r * 0.34, EY - r * 0.36, r * 0.34, 0, 7); g.fill();
        if (!mean && !wide) { g.beginPath(); g.arc(px + r * 0.36, EY + r * 0.6, r * 0.16, 0, 7); g.fill(); }
        if (mean) { // heavy eyelid
          g.fillStyle = o.lid;
          g.beginPath(); g.moveTo(x - 60, EY - 60); g.lineTo(x + 60, EY - 60);
          g.lineTo(x + 60, EY - 6 - s * 11); g.lineTo(x - 60, EY - 6 + s * 11); g.fill();
        }
        if (heavy) { g.fillStyle = o.lid; g.fillRect(x - 60, EY - 60, 120, 56); }
        g.restore();
        if (heavy) { line(11, () => { g.moveTo(x - 36, EY - 4); g.lineTo(x + 36, EY - 4); }); line(6, () => g.arc(x, EY + 22, 30, PI * 0.25, PI * 0.75), o.deep); }
        else if (mean) line(11, () => { g.moveTo(x - 36, EY - 6 + s * 6.6); g.lineTo(x + 36, EY - 6 - s * 6.6); });
        else line(12, () => g.ellipse(x, EY, 34 * big, 37 * big, 0, PI * 1.12, PI * 1.88));
        if (o.lash) line(8, () => { g.moveTo(x + s * 32, EY - 14); g.lineTo(x + s * 48, EY - 26); });
      }
    };
    eye(-1); eye(1);
    // brows
    const by = 108, bw = o.lash ? 10 : 17;
    for (const s of [-1, 1]) {
      const x = cx + s * (EX + 2), b = o.brow;
      if (b === 'angry') line(bw + 2, () => { g.moveTo(x - s * 40, by + 24); g.quadraticCurveTo(x, by - 4, x + s * 40, by - 8); });
      else if (b === 'sad') line(bw, () => { g.moveTo(x - s * 36, by - 14); g.quadraticCurveTo(x, by - 10, x + s * 38, by + 12); });
      else line(bw, () => { const l = b === 'up' ? -14 : b === 'sly' && s > 0 ? -16 : 0; g.moveTo(x - s * 36, by + 4 + l); g.quadraticCurveTo(x, by - 20 + l, x + s * 38, by + 2 + l); });
    }
    // mouth
    const my = 288, open = (w, h, teeth = true) => {
      g.save();
      g.beginPath(); g.moveTo(cx - w, my - 14); g.quadraticCurveTo(cx, my + 2, cx + w, my - 14);
      g.bezierCurveTo(cx + w * 0.95, my + h * 1.1, cx - w * 0.95, my + h * 1.1, cx - w, my - 14); g.closePath();
      g.fillStyle = '#8c1f1c'; g.fill(); g.save(); g.clip();
      g.fillStyle = '#ee6a58'; g.beginPath(); g.ellipse(cx, my + h * 0.82, w * 0.62, h * 0.46, 0, 0, 7); g.fill();
      if (teeth) { g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(cx - w, my - 18); g.quadraticCurveTo(cx, my - 2, cx + w, my - 18); g.lineTo(cx + w * 0.8, my + 4); g.quadraticCurveTo(cx, my + 17, cx - w * 0.8, my + 4); g.fill(); }
      if (o.gap) { g.fillStyle = '#8c1f1c'; g.fillRect(cx + 9, my - 12, 17, 28); }
      g.restore(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
    };
    if (o.lips) { g.strokeStyle = '#' + o.lips.toString(16).padStart(6, '0'); g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (o.mouth === 'grin' || o.mouth === 'laugh' || o.mouth === 'yell') { const w = o.mouth === 'grin' ? 58 : 66, h = w; g.lineWidth = 26; g.moveTo(cx - w, my - 14); g.quadraticCurveTo(cx, my + 2, cx + w, my - 14); g.bezierCurveTo(cx + w * 0.95, my + h * 1.1, cx - w * 0.95, my + h * 1.1, cx - w, my - 14); } else if (o.mouth === 'smile') { g.lineWidth = 27; g.arc(cx, my - 34, 46, PI * 0.24, PI * 0.76); } else if (o.mouth === 'smirk') { g.lineWidth = 25; g.moveTo(cx - 36, my + 7); g.quadraticCurveTo(cx + 10, my + 14, cx + 40, my - 12); } else if (o.mouth === 'flat' || o.mouth === 'frown') { g.lineWidth = 25; g.moveTo(cx - 26, my + 3); g.quadraticCurveTo(cx, my + 7, cx + 28, my + 1); } g.stroke(); }
    if (o.mouth === 'grin') open(58, 58);
    else if (o.mouth === 'laugh') open(70, 82);
    else if (o.mouth === 'yell') open(62, 74);
    else if (o.mouth === 'smile') line(10, () => g.arc(cx, my - 34, 46, PI * 0.18, PI * 0.82));
    else if (o.mouth === 'smirk') { line(10, () => { g.moveTo(cx - 46, my + 6); g.quadraticCurveTo(cx + 14, my + 16, cx + 54, my - 22); }); line(8, () => g.arc(cx + 58, my - 24, 9, -1.2, 1.6)); }
    else if (o.mouth === 'grit') { g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(cx - 52, my - 20, 104, 36, 16); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); line(5, () => { g.moveTo(cx - 48, my - 2); g.lineTo(cx + 48, my - 2); for (const d of [-24, 0, 24]) { g.moveTo(cx + d, my - 18); g.lineTo(cx + d, my + 14); } }); }
    else if (o.mouth === 'talk') open(40, 40);
    else if (o.mouth === 'flat') line(10, () => { g.moveTo(cx - 34, my + 2); g.quadraticCurveTo(cx, my + 6, cx + 36, my); });
    else if (o.mouth === 'frown') line(10, () => g.arc(cx, my + 44, 46, PI * 1.22, PI * 1.78));
    else if (o.mouth === 'o') { g.fillStyle = '#8c1f1c'; g.beginPath(); g.ellipse(cx, my + 4, 22, 28, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
    else if (o.mouth === 'wobble') line(10, () => { for (let i = 0; i <= 24; i++) g.lineTo(cx - 48 + i * 4, my + 4 + Math.sin(i * 0.95) * 9 - Math.sin((i / 24) * PI) * 14); });
    // tears
    if (o.tears) for (const s of [-1, 1]) {
      const x = cx + s * (EX + 12);
      g.fillStyle = 'rgba(111,208,247,.95)';
      g.beginPath(); g.moveTo(x - 16, EY + 26); g.lineTo(x + 16, EY + 26); g.quadraticCurveTo(x + 28, FH - 60, x + 24, FH); g.lineTo(x - 22, FH); g.quadraticCurveTo(x - 24, FH - 60, x - 16, EY + 26); g.fill();
      line(5, () => { g.moveTo(x - 4, EY + 44); g.lineTo(x - 6, FH - 40); }, '#fff');
    }
    if (o.plaster) { g.save(); g.translate(cx - 168, 232); g.rotate(-0.5); g.fillStyle = '#f7dcae'; g.beginPath(); g.roundRect(-38, -15, 76, 30, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e0b478'; g.fillRect(-14, -12, 28, 24); g.restore(); }
    if (o.stache) line(6, () => { for (let i = -5; i <= 5; i++) if (i) { g.moveTo(cx + i * 9, 246); g.lineTo(cx + i * 10.5, 256); } }, '#5d3a24');
  };
  const EXPR = {
    stone: { brow: 'sly', eyes: 'mean', mouth: 'flat' }, happy: { brow: 'up', eyes: 'open', mouth: 'grin' }, calm: { brow: 'flat', eyes: 'open', mouth: 'smile' },
    wink: { brow: 'sly', eyes: 'wink', mouth: 'grin' }, aim: { brow: 'sly', eyes: 'wink', mouth: 'smirk' },
    laugh: { brow: 'up', eyes: 'closed', mouth: 'laugh' }, hurt: { brow: 'sad', eyes: 'squint', mouth: 'wobble' },
    sad: { brow: 'sad', eyes: 'shut', mouth: 'wobble', tears: true }, mean: { brow: 'angry', eyes: 'mean', mouth: 'smirk' },
    grit: { brow: 'angry', eyes: 'mean', mouth: 'grit' }, yell: { brow: 'angry', eyes: 'mean', mouth: 'yell' },
    talk: { brow: 'flat', eyes: 'open', mouth: 'talk' }, talkw: { brow: 'sad', eyes: 'open', mouth: 'talk' }, worry: { brow: 'sad', eyes: 'open', mouth: 'frown' }, talkt: { brow: 'flat', eyes: 'tired', mouth: 'talk' }, tired: { brow: 'flat', eyes: 'tired', mouth: 'flat' },
    smug: { brow: 'sly', eyes: 'tired', mouth: 'smirk' }, cold: { brow: 'sad', eyes: 'open', mouth: 'grit' }, shiver: { brow: 'sad', eyes: 'squint', mouth: 'grit' },
    shock: { brow: 'up', eyes: 'wide', mouth: 'o' }, dizzy: { brow: 'sad', eyes: 'spiral', mouth: 'wobble' }, dead: { brow: 'flat', eyes: 'cross', mouth: 'flat' },
    blink: { brow: 'flat', eyes: 'shut', mouth: 'smile' }, blinkg: { brow: 'up', eyes: 'shut', mouth: 'grin' },
  };
  const faceCache = {};
  /** fine: nearly full size, also for somebody from the crowd, for when they come up close. Only the last few of those are kept */
  const fineOnes = [];
  const faceTexture = (spec, name, fine) => {
    const f = spec.face || {}, small = !spec.crowd ? 1 : fine ? 0.85 : 0.4, key = (spec.crowd ? (fine ? 'f' : 'c') : '') + name + '|' + JSON.stringify(f) + spec.skin; if (faceCache[key]) return faceCache[key];
    if (small === 0.85) { fineOnes.push(key); if (fineOnes.length > 28) { const o = fineOnes.shift(); faceCache[o].dispose(); delete faceCache[o]; } }
    return (faceCache[key] = ST.canvas(FW * small, FH * small, (g, w) => { g.scale(w / FW, w / FW); drawFace(g, { ...(EXPR[name] || EXPR.calm), ...f, cheek: spec.beard ? 0.4 : 0.62, deep: css(shade(spec.skin, 0.62)), lid: css(shade(spec.skin, 0.86)) }); }));
  };

  /** chunky white basketball low-tops: a thick flat sole, a square toe, a padded collar. No logo on them: they are nobody's */
  const lowtop = (put, F, fy, k) => {
    const c = F.color, line = F.line || shade(c, 0.8), sole = F.sole || 0xfffaf0, W = 0.077 * k, L = 0.15 * k, z0 = 0.05;
    const at = (a, w, l, y, z) => { const cs = Math.cos(a), sn = Math.sin(a), zz = soft(sn, 0.66) * l; return [soft(cs, 0.66) * w * (zz < 0 ? 1 - 0.14 * (zz / -l) : 1), fy + y, z + zz]; }; // a rounded-square slice, narrower at the heel
    const row = (R, t) => { const i = Math.min(R.length - 2, Math.floor(t)), f = t - i; return R[i].map((v, n) => lerp(v, R[i + 1][n], f)); };
    const stack = (R, col, o) => put(ST.surface((u, v) => at(u * 2 * PI, ...row(R, v * (R.length - 1))), 28, R.length - 1), col, o);
    // the sole: thick and flat, with one line round it
    stack([[0.001, 0.001, -0.055, z0], [W * 0.98, L * 0.98, -0.055, z0], [W * 1.03, L * 1.02, -0.047, z0], [W * 1.03, L * 1.02, -0.014, z0], [W * 0.98, L * 0.98, -0.009, z0], [0.001, 0.001, -0.009, z0]], sole, { ol: 0.8 });
    stack([[W * 1.045, L * 1.03, -0.018, z0], [W * 1.045, L * 1.03, -0.0125, z0]], line, { ol: 0 }); stack([[W * 1.045, L * 1.03, -0.046, z0], [W * 1.045, L * 1.03, -0.0425, z0]], line, { ol: 0 });
    // the upper: low at the toe, up to the ankle at the back
    const U = [[W * 0.94, L * 0.94, -0.012, z0], [W * 0.955, L * 0.945, 0.006, z0], [W * 0.92, L * 0.9, 0.018, z0 - 0.002], [W * 0.84, L * 0.74, 0.032, z0 - 0.018], [W * 0.77, L * 0.55, 0.05, z0 - 0.04], [W * 0.7, L * 0.43, 0.072, z0 - 0.054], [W * 0.55, L * 0.32, 0.075, z0 - 0.054], [0.001, 0.001, 0.075, z0 - 0.054]]; stack(U, c, { ol: 0.9 });
    const up = (y) => { let i = 0; while (i < 4 && U[i + 1][2] < y) i++; return i + clamp((y - U[i][2]) / (U[i + 1][2] - U[i][2]), 0, 1); }, on = (a, y, out = 0.0022) => { const q = row(U, up(y)); return at(a, q[0] + out, q[1] + out, y, q[3]); };
    const seam = (f, a0, a1, w = 0.0022) => put(ST.surface((u, v) => { const a = lerp(a0, a1, u); return on(a, f((u * 2 - 1)) + (v - 0.5) * 2 * w); }, 22, 1), line, { ol: 0 });
    seam((t) => 0.027 - 0.03 * t * t, PI * 0.14, PI * 0.86); seam((t) => 0.05 - 0.056 * Math.pow(Math.abs(t), 1.6), PI * 1.1, PI * 1.9); // toe and heel panels
    put(G.ring(1, 0.17, 6, 18), c, { p: [0, fy + 0.073, z0 - 0.054], r: [PI / 2 - 0.12, 0, 0], s: [W * 0.68, L * 0.43, 0.07], ol: 0.5 }); // the padded collar
    const top = (z) => { for (let i = 5; i > 1; i--) { const a = U[i][3] + U[i][1], b = U[i - 1][3] + U[i - 1][1]; if (z <= b) return lerp(U[i][2], U[i - 1][2], clamp((z - a) / (b - a), 0, 1)); } return U[1][2]; };
    put(G.pill(0.027, 0.04, 4, 8), c, { p: [0, fy + top(z0 + 0.012) + 0.012, z0 + 0.012], r: [-0.75, 0, 0], s: [1, 1, 0.4], ol: 0.6 }); // the tongue
    for (let i = 0; i < 5; i++) { const z = z0 + 0.022 + i * 0.0145; put(G.pill(0.0052, 0.046 - i * 0.003, 2, 6), line, { p: [0, fy + top(z) + 0.0035, z], r: [0, 0, PI / 2], ol: 0.35 }); } // the laces
    if (F.tag) { const z = z0 + 0.0935; put(G.box(0.022, 0.006, 0.01), F.tag, { p: [0, fy + top(z) + 0.004, z], r: [0.45, 0, 0], ol: 0.4 }); } // the little metal tag on them
  };

  // ---------- body builder ----------
  const BONES = ['root', 'pelvis', 'hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR'];
  const PARENT = { pelvis: 'root', hips: 'pelvis', spine: 'pelvis', head: 'spine', armL: 'spine', foreL: 'armL', armR: 'spine', foreR: 'armR', legL: 'hips', shinL: 'legL', legR: 'hips', shinR: 'legR' };
  const built = {};
  const build = (S) => {
    if (built[S.key]) return built[S.key];
    const H = S.head, hs = S.headScale, foot = 0.055, hipY = foot + S.leg, tH = S.torsoH, kr = S.limb, sh = S.shoulder, thigh = S.leg * 0.47, X = S.extras || {}, lo = S.crowd;
    const at = {
      root: [0, 0, 0], pelvis: [0, hipY, 0], hips: [0, 0, 0], spine: [0, 0, 0], head: [0, tH - 0.025, 0],
      armL: [sh, tH - 0.085, 0], foreL: [0, -S.armU, 0], armR: [-sh, tH - 0.085, 0], foreR: [0, -S.armU, 0],
      legL: [S.hipW, -0.02, 0], shinL: [0, -thigh, 0], legR: [-S.hipW, -0.02, 0], shinR: [0, -thigh, 0],
    };
    const world = {}; for (const b of BONES) { const p = PARENT[b]; world[b] = p ? at[b].map((v, i) => v + world[p][i]) : at[b].slice(); }
    const parts = [], add = (bone, geo, color, o = {}) => {
      const w = world[bone], q = part(geo, color, { ...o, bone: BONES.indexOf(bone) });
      if (q.m) q.m = new T.Matrix4().makeTranslation(...w).multiply(q.m); else q.p = q.p.map((v, i) => v + w[i]);
      parts.push(q); return q;
    };
    // torso
    const [rHem, rBelly, rChest, rTop] = S.torsoR, flat = S.flat || 0.84, seg = lo ? 16 : 24;
    const prof = (y) => curve(y / tH, [[-0.08, rHem * 1.04], [0.3, rBelly], [0.7, rChest], [0.9, rTop], [1, rTop * 0.5]]);
    const pts = [new T.Vector2(0.001, -0.08 * tH)]; for (let i = 0; i <= 10; i++) { const y = lerp(-0.08, 1, i / 10) * tH; pts.push(new T.Vector2(prof(y), y)); } pts.push(new T.Vector2(0.001, tH));
    const top = S.top, sleeve = top.sleeves || top.color;
    add('spine', new T.LatheGeometry(pts, seg), top.color, { s: [1, 1, flat] });
    const wrapPatch = (y0, y1, a0, a1, off, color, o = {}) => add('spine', ST.surface((u, v) => { const y = lerp(y0, y1, v) * tH, a = (u * 2 - 1) * lerp(a0, a1, v), r = prof(y) + off; return [Math.sin(a) * r, y, Math.cos(a) * r * flat]; }, 10, 8), color, { ol: 0, ...o });
    const loop = (y, off, h, color, o = {}) => add('spine', G.ring(1, 0.06, 6, lo ? 18 : 26), color, { p: [0, y * tH, 0], r: [PI / 2, 0, 0], s: [prof(y * tH) + off, (prof(y * tH) + off) * flat, h / 0.06], ol: 0.4, ...o });
    if (top.vneck) wrapPatch(0.99, 0.6, 0.78, 0.01, 0.007, top.vneck);
    if (top.shirt) wrapPatch(0.98, -0.02, 0.42, 0.3, 0.006, top.shirt);
    if (top.collar) add('spine', G.ring(rTop * 0.5, 0.022, 6, 18), top.collar, { p: [0, tH - 0.012, 0.012], r: [PI / 2 + 0.2, 0, 0], ol: 0.5 });
    else add('spine', G.ring(rTop * 0.52, 0.015, 6, 18), shade(top.color, 0.8), { p: [0, tH - 0.015, 0.01], r: [PI / 2 + 0.16, 0, 0], ol: 0.3 });
    if (top.trim) loop(-0.03, 0.002, 0.02, top.trim);
    if (top.band) { const [y, h, c, edge] = top.band; loop(y, 0.003, h, c, { ol: 0.2 }); if (edge) for (const q of [-1, 1]) loop(y + (q * (h + 0.004)) / tH, 0.004, 0.011, edge, { ol: 0 }); }
    if (X.sling) { const c = X.sling; add('spine', ST.surface((u, v) => { const a = (u * 2 - 1) * PI, y = tH * (0.5 + 0.43 * Math.sin(a)) + (v - 0.5) * 0.034, r = prof(y) + 0.013; return [Math.sin(a) * r, y, Math.cos(a) * r * flat]; }, lo ? 20 : 34, 1), c, { ol: 0 }); add('spine', G.box(0.045, 0.13, 0.17), c, { p: [-prof(tH * 0.1) - 0.028, tH * 0.1, 0.01], ol: 0.7 }); }
    if (top.puffer) for (const y of [0.02, 0.2, 0.38, 0.56, 0.74]) add('spine', G.ring(1, 0.3, 7, seg), top.color, { p: [0, y * tH + 0.02, 0], r: [PI / 2, 0, 0], s: [prof(y * tH) * 0.9, prof(y * tH) * 0.9 * flat, 0.165], ol: 0.7 });
    if (top.zip) wrapPatch(0.92, -0.04, 0.05, 0.05, top.puffer ? 0.055 : 0.008, top.zip);
    if (top.hivis) { loop(0.24, 0.006, 0.026, 0xdfe6e8); loop(0.62, 0.006, 0.026, 0xdfe6e8); }
    if (top.coat) { // a long coat: hangs from the waist
      const L = top.coat; add('spine', new T.LatheGeometry([[rHem * 0.9, 0.12], [rHem * 1.12, 0], [rHem * 1.28, -L * 0.5], [rHem * 1.42, -L], [rHem * 1.2, -L]].map((q) => new T.Vector2(q[0], q[1])).reverse(), seg), top.color, { s: [1, 1, flat * 1.12] });
    }
    if (X.hood) { add('spine', G.ring(rTop * 0.72, 0.045, 8, 20), X.hood === 1 ? top.color : X.hood, { p: [0, tH - 0.012, -0.03], r: [PI / 2 + 0.34, 0, 0], ol: 0.7 }); if (X.hood === 1) for (const t of [-1, 1]) add('spine', G.pill(0.007, 0.1, 3, 5), 0xf3e9d5, { p: [t * 0.04, tH - 0.13, rChest * flat + 0.012], ol: 0.3 }); }
    add('spine', G.cyl(0.062, 0.068, 0.1, 12, true), S.skin, { p: [0, tH + 0.0, 0], ol: 0 });
    // arms
    const pf = top.puffer ? 1.22 : 1, sl = kr * 1.45 * pf;
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1, short = top.short;
      add('arm' + s, G.pill(kr, S.armU, 3, 10), S.skin, { p: [0, -S.armU / 2, 0], ol: short ? 1 : 0 });
      add('arm' + s, G.ball(sl * 1.04, 14, 10), sleeve, { p: [0, 0, 0] });
      add('arm' + s, G.cyl(sl, sl * 1.0, S.armU * (short ? 0.62 : 0.98), 14), sleeve, { p: [0, -S.armU * (short ? 0.31 : 0.49), 0] });
      if (!short) {
        add('fore' + s, G.ball(sl * 0.98, 12, 8), sleeve, { ol: 0.6 });
        add('fore' + s, G.cyl(sl * 0.98, sl * 0.8, S.armF * 0.86, 14), sleeve, { p: [0, -S.armF * 0.43, 0] });
        add('fore' + s, G.ring(sl * 0.72, 0.013, 6, 16), top.cuff || shade(sleeve, 1.12), { p: [0, -S.armF * 0.87, 0], r: [PI / 2, 0, 0], ol: 0.3 });
      } else add('fore' + s, G.pill(kr * 0.95, S.armF, 3, 10), S.skin, { p: [0, -S.armF * 0.5, 0] });
      const hand = X.gloves || S.skin;
      add('fore' + s, G.ball(kr * 1.22, 12, 9), hand, { p: [0, -S.armF - 0.02, 0], s: [0.86, 1.08, 1] });
      add('fore' + s, G.pill(kr * 0.4, kr * 0.6, 3, 7), hand, { p: [-sx * kr * 0.72, -S.armF - 0.005, kr * 0.72], r: [0.7, 0, sx * 0.6], ol: 0.8 });
      if (s === 'L' && X.watch) { // a big one, on the outside of the wrist
        const r = kr * (short ? 1.14 : 1.32), y = -S.armF + 0.012, x = r + 0.009, Z = [0, 0, -PI / 2]; add('foreL', G.cyl(r, r, 0.03, 18), X.watch, { p: [0, y, 0], ol: 0.6 }); for (const t of [-1, 1]) add('foreL', G.ring(r, 0.0055, 5, 18), shade(X.watch, 0.78), { p: [0, y + t * 0.009, 0], r: [PI / 2, 0, 0], ol: 0 });
        add('foreL', G.cyl(0.036, 0.038, 0.022, 18), X.watch, { p: [x, y, 0], r: Z, ol: 0.7 }); add('foreL', G.ring(0.031, 0.006, 6, 18), shade(X.watch, 1.25), { p: [x + 0.011, y, 0], r: [0, PI / 2, 0], ol: 0 }); add('foreL', G.cyl(0.027, 0.027, 0.004, 16), X.dial || 0x17352a, { p: [x + 0.0125, y, 0], r: Z, ol: 0 });
        add('foreL', G.box(0.003, 0.021, 0.005), 0xfffaf0, { p: [x + 0.0155, y + 0.009, 0], ol: 0 }); add('foreL', G.box(0.003, 0.005, 0.016), 0xfffaf0, { p: [x + 0.0155, y, 0.007], ol: 0 }); add('foreL', G.ball(0.0085, 8, 6), X.watch, { p: [x, y, 0.04], ol: 0.4 });
      }
      if (s === 'R' && X.kada) add('foreR', G.ring(kr * (short ? 1.12 : 1.3), 0.0085, 6, 20), 0xe6ecf1, { p: [0, -S.armF + 0.006, 0], r: [PI / 2 + 0.12, 0, 0], ol: 0.5 });
    }
    // hips and legs
    const B = S.bottom, w = rHem * 0.55, shin = S.leg - thigh, legR = Math.max(kr * 1.1, 0.05), wide = B.wide || 1;
    add('hips', G.ball(1, 18, 10), B.color, { s: [rHem * 0.97, 0.1, rHem * flat * 0.98], p: [0, -0.015, 0] });
    if (B.belt) add('hips', G.ring(1, 0.06, 6, 24), B.belt, { p: [0, 0.03, 0], r: [PI / 2, 0, 0], s: [rHem * 1.02, rHem * 1.02 * flat, 0.35], ol: 0.3 });
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1, dress = B.kind === 'dress' || !!B.short, col = B.short ? S.skin : dress ? B.legs || S.skin : B.color; if (B.short) add('leg' + s, G.cyl(w * 0.92 * wide, w * 0.98 * wide, thigh * 0.92, 14), B.color, { p: [sx * 0.003, -thigh * 0.46 + 0.03, 0] });
      if (B.cargo) { add('leg' + s, G.box(0.03, 0.12, 0.1), shade(B.color, 0.93), { p: [sx * (w * 0.97 * wide), -thigh * 0.6, 0], ol: 0.6 }); add('leg' + s, G.box(0.036, 0.034, 0.108), B.color, { p: [sx * (w * 0.97 * wide), -thigh * 0.6 + 0.055, 0], ol: 0.6 }); }
      add('leg' + s, G.cyl(w * 0.86 * (dress ? 0.7 : wide), w * 0.8 * (dress ? 0.7 : wide), thigh + 0.03, 14), col, { p: [sx * 0.003, -thigh / 2 + 0.03, 0] });
      add('shin' + s, G.ball(w * 0.8 * (dress ? 0.7 : wide), 12, 8), col, { ol: 0.15 });
      add('shin' + s, G.cyl(w * 0.8 * (dress ? 0.7 : wide), w * 0.72 * (dress ? 0.7 : wide), shin - 0.07, 14), col, { p: [0, -(shin - 0.07) / 2, 0] });
      const fy = -shin, k = S.foot || 1, F = S.feet;
      const sr = F.kind === 'court' ? Math.min(legR * 1.1, w * 0.66) : legR * 1.1; if (F.sock) add('shin' + s, G.cyl(sr, sr, 0.08, 12), F.sock, { p: [0, fy + 0.085, 0], ol: 0.6 });
      if (F.heel) add('shin' + s, G.cyl(0.016, 0.02, 0.075, 8), F.color, { p: [0, fy - 0.045, -0.052], ol: 0.6 });
      if (F.kind === 'boots') add('shin' + s, G.cyl(w * 0.8, w * 0.72, 0.2, 14), F.color, { p: [0, fy + 0.13, 0.004] });
      if (F.kind === 'court') { lowtop((geo, col, o) => add('shin' + s, geo, col, o), F, fy, k); continue; }
      add('shin' + s, G.ball(1, 14, 10), F.color, { p: [0, fy + 0.018, 0.045], s: [0.069 * k, 0.064, 0.128 * k] });
      add('shin' + s, G.ball(1, 14, 8), F.sole || 0xfffaf0, { p: [0, fy - 0.026, 0.05], s: [0.075 * k, 0.029, 0.139 * k], ol: 0.7 });
    }
    if (B.kind === 'dress') { const l = S.leg * (B.len || 0.7); add('hips', new T.LatheGeometry((B.fit ? [[rHem * 0.97, 0.06], [rHem * 1.1, -l * 0.3], [rHem * 1.09, -l * 0.62], [rHem * 1.04, -l], [rHem * 0.9, -l]] : [[rHem * 0.96, 0.05], [rHem * 1.08, -l * 0.4], [rHem * 1.28, -l], [rHem * 1.05, -l]]).map((q) => new T.Vector2(q[0], q[1])).reverse(), 20), B.color, { s: [1, 1, flat * 1.05] }); }
    // head: modelled big, then scaled down to an adult size
    const hy = H.ry * hs * 0.95, HM = new T.Matrix4().makeScale(hs, hs, hs).setPosition(0, hy, 0);
    const ph = (geo, color, o = {}) => add('head', geo, color, { ...o, m: o.m ? HM.clone().multiply(o.m) : HM.clone() });
    ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, PI / 2 - v * PI), lo ? 20 : 30, lo ? 14 : 20), S.skin);
    if (!X.hijab) for (const s of [-1, 1]) {
      const ex = H.rx * (1 + H.cheek * 0.4);
      ph(G.ball(1, 12, 9), S.skin, { p: [s * (ex + 0.02), -0.045, -0.02], s: [0.056, 0.088, 0.07] });
      ph(G.ball(1, 10, 8), shade(S.skin, 1.18), { p: [s * (ex + 0.044), -0.045, 0.006], s: [0.034, 0.054, 0.042], ol: 0 });
    }
    if (S.beard) { // short beard, painted onto the jaw
      const tone = blend(S.skin, S.beard.color, S.beard.full ? 0.92 : 0.66);
      ph(ST.surface((u, v) => { const a = (u * 2 - 1) * 1.62, t = curve(Math.abs(a), [[0, -0.27], [0.24, -0.25], [0.42, -0.5], [0.62, -0.56], [0.9, -0.36], [1.12, -0.06], [1.32, 0.16], [1.62, 0.24]]); return headPoint(H, a, lerp(t, -1.42, v), v < 0.02 ? 0.002 : S.beard.full ? 0.03 + v * 0.05 : 0.009); }, lo ? 24 : 40, 7), tone, { ol: S.beard.full ? 0.7 : 0.2 });
    }
    if (S.stache) for (const t of [-1, 1]) ph(G.ball(1, 10, 8), S.stache, { p: headPoint(H, t * 0.17, -0.31, 0.012), s: [0.09, 0.032, 0.03], r: [0, t * 0.17, t * -0.24], ol: 0.5 });
    if (X.hijab) ph(ST.surface((u, v) => { const az = (u * 2 - 1) * PI, a = Math.abs(az), el = lerp(PI / 2, curve(a, [[0, 0.62], [0.75, 0.42], [1.0, -0.1], [1.12, -0.8], [1.3, -1.2], [PI, -1.25]]), v); return headPoint(H, az, el, 0.07 + 0.02 * Math.sin(v * 9)); }, 40, 12), X.hijab, {});
    else hairParts(H, S.hair.style, S.hair.color, ph, lo);
    if (X.glasses) {
      const gw = 0.128, gh = 0.104, r = X.thick ? 0.02 : 0.012, rim = [];
      for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * PI; rim.push(new V3(soft(Math.cos(a), 0.55) * gw, soft(Math.sin(a), 0.55) * gh, 0)); }
      const ring = new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 40, r, 6, true);
      for (const s of [-1, 1]) {
        const p = headPoint(H, s * 0.43, 0.02, 0.045); ph(ring, X.glasses, { p, r: [0, s * 0.3, 0], ol: 0.4 });
        if (X.shades) ph(G.ball(1, 14, 8), X.shades, { p, r: [0, s * 0.3, 0], s: [gw * 0.98, gh * 0.98, 0.012], ol: 0 });
        const a = new V3(...headPoint(H, s * 0.84, 0.07, 0.035)), b = new V3(s * (H.rx * (1 + H.cheek * 0.3) + 0.026), 0.03, 0), d = b.clone().sub(a);
        ph(G.pill(r * 0.9, 1, 3, 6), X.glasses, { m: new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()), new V3(1, d.length(), 1)), ol: 0.4 });
      }
      ph(G.pill(r * 0.9, 0.05, 3, 6), X.glasses, { p: [0, 0.03, H.rz + 0.05], r: [0, 0, PI / 2], ol: 0.4 });
    }
    if (X.mask) { // a ski mask: wool everywhere but a slot for the eyes
      const m = X.mask, up = (v) => lerp(PI / 2, 0.25, v), dn = (v) => lerp(-0.17, -PI / 2 + 0.15, v); ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, up(v), 0.05), 30, 8), m, {}); ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, dn(v), 0.05), 30, 9), m, {});
      ph(ST.surface((u, v) => headPoint(H, 0.86 + u * (2 * PI - 1.72), lerp(0.27, -0.19, v), 0.05), 26, 4), m, {}); if (X.maskHoles) for (const s of [0]) ph(G.ring(0.075, 0.018, 6, 16), X.maskHoles, { p: headPoint(H, s, -0.42, 0.05), s: [1, 0.55, 1], ol: 0.3 });
    }
    if (X.facemask) { const c = X.facemask; ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * 1.15, lerp(-0.1, -0.95, v) - Math.pow(Math.abs(u * 2 - 1), 3) * 0.02, 0.045 + 0.035 * (1 - Math.abs(u * 2 - 1))), 18, 8), c, {}); for (const s of [-1, 1]) ph(ST.surface((u, v) => headPoint(H, s * lerp(1.1, 1.75, u), lerp(-0.12, -0.2, v), 0.035), 6, 2), c, { ol: 0.3 }); }
    if (X.toque) {
      const c = X.toque === 1 ? 0xb9242c : X.toque;
      ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(PI / 2, 0.42, v), 0.1 + 0.07 * (1 - v)), 30, 7), c, {});
      ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(0.56, 0.28, v) - Math.abs(u * 2 - 1) * 0.22, 0.11 + Math.sin(v * PI) * 0.035), 30, 4), X.toqueTrim || shade(c, 0.82), {});
      if (X.pom !== 0) ph(G.blob(1, 1), 0xf7f2e4, { p: [0, H.ry + 0.2, 0], s: 0.085 });
    }
    if (X.crown) { // a gold band, eight points, and a stone on every second one
      const c = X.crown, R = (a) => headPoint(H, a, 0.62, 0.075), n = 8; ph(ST.surface((u, v) => { const a = (u * 2 - 1) * PI, p = R(a), w = 0.045 + 0.085 * Math.pow(Math.abs(Math.cos((a * n) / 2)), 1.6); return [p[0] * (1 + v * 0.06), p[1] + v * w * 1.35 - 0.02, p[2] * (1 + v * 0.06)]; }, 64, 2), c, {}); ph(ST.surface((u, v) => { const a = (1 - u * 2) * PI, p = R(a), w = 0.045 + 0.085 * Math.pow(Math.abs(Math.cos((a * n) / 2)), 1.6); return [p[0] * (0.97 + v * 0.06), p[1] + v * w * 1.35 - 0.02, p[2] * (0.97 + v * 0.06)]; }, 64, 2), c, { ol: 0 });
      for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, p = R(a); ph(G.ball(1, 8, 6), c, { p: [p[0] * 1.07, p[1] + 0.165, p[2] * 1.07], s: 0.024, ol: 0.5 }); ph(G.ball(1, 8, 6), i % 2 ? 0xd3323a : 0x2f8f6a, { p: [p[0] * 1.035, p[1] + 0.03, p[2] * 1.035], s: 0.024, ol: 0.4 }); }
    }
    if (X.hardhat) { ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(PI / 2, 0.4, v), 0.12), 28, 7), X.hardhat, {}); ph(ST.surface((u, v) => { const a = (u * 2 - 1) * PI, p = headPoint(H, a, 0.4, 0.12 + v * (0.05 + 0.09 * Math.max(0, Math.cos(a)))); return [p[0], p[1] - v * 0.02, p[2]]; }, 28, 1), X.hardhat, {}); ph(G.box(1, 1, 1), X.hardhat, { p: [0, H.ry + 0.1, 0], s: [0.09, 0.07, H.rz * 1.5], ol: 0.4 }); }
    if (X.antlers) for (const s of [-1, 1]) { const c = X.antlers, y = H.ry; ph(G.ball(1, 12, 8), c, { p: [s * H.rx * 1.35, y + 0.16, 0], s: [0.24, 0.06, 0.15], r: [0, 0, s * 0.5] }); for (let i = 0; i < 3; i++) ph(G.pill(0.035, 0.16, 3, 6), c, { p: [s * (H.rx * 1.1 + i * 0.12), y + 0.3 + i * 0.04, 0], r: [0, 0, -s * 0.15], ol: 0.5 }); }
    if (X.mortar) { const c = X.mortar; ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(PI / 2, 0.5, v), 0.095), 28, 6), c, {}); ph(G.box(1, 1, 1), c, { p: [0, H.ry + 0.13, 0], s: [H.rx * 2.3, 0.03, H.rx * 2.3], r: [0, PI / 4, 0] }); ph(G.ball(0.03, 8, 6), 0xf0b429, { p: [0, H.ry + 0.16, 0], ol: 0.4 }); ph(G.pill(0.012, 0.2, 3, 5), 0xf0b429, { p: [H.rx * 1.3, H.ry + 0.03, 0.12], ol: 0.4 }); ph(G.box(1, 1, 1), 0xf0b429, { p: [H.rx * 1.3, H.ry - 0.1, 0.12], s: [0.045, 0.09, 0.045], ol: 0.4 }); }
    if (X.cap || X.visor) {
      const c = X.cap || X.visor;
      if (X.cap) ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(PI / 2, 0.38, v), 0.095), 30, 7), c, {});
      else ph(ST.surface((u, v) => headPoint(H, (u * 2 - 1) * PI, lerp(0.62, 0.34, v) - Math.abs(u * 2 - 1) * 0.1, 0.1), 30, 3), c, {});
      ph(G.ball(1, 18, 8), c, { p: [0, H.ry * 0.46, H.rz + 0.12], s: [0.25, 0.03, 0.22], r: [0.2, 0, 0] });
    }
    if (X.turban) {
      ph(ST.surface((u, v) => { const az = (u * 2 - 1) * PI, a = Math.abs(az), el = lerp(PI / 2, curve(a, [[0, 0.56], [0.7, 0.34], [1.3, 0.02], [PI, -0.32]]), v); return headPoint(H, az, el, 0.05 + 0.1 * Math.sin(Math.min(1, v * 1.1) * 2.6) + Math.sin(v * 26 + az * 2.2) * 0.009); }, 40, 14), X.turban, { top: blend(X.turban, 0xffffff, 0.16) });
      ph(G.ball(1, 14, 8), X.turban, { p: [0, H.ry * 1.18, 0.02], s: [H.rx * 0.62, 0.1, H.rz * 0.62] });
    }
    if (X.mouthtape) ph(ST.surface((u, v) => headPoint(H, lerp(-0.23, 0.23, u), lerp(-0.42, -0.6, v), 0.012), 8, 4), 0xf7f2e4, { ol: 0.4 });
    if (X.headset) { ph(G.ring(H.rx + 0.07, 0.018, 6, 22, PI), 0x232126, { p: [0, 0.02, 0], ol: 0.4 }); ph(G.cyl(0.075, 0.075, 0.05, 12), 0x232126, { p: [H.rx + 0.07, -0.03, 0], r: [0, 0, PI / 2], ol: 0.5 }); ph(G.pill(0.012, 0.2, 3, 5), 0x232126, { p: [H.rx - 0.02, -0.16, 0.2], r: [1.1, 0.5, 0], ol: 0.4 }); }
    if (X.earrings) for (const s of [-1, 1]) ph(G.ball(0.03, 8, 6), X.earrings, { p: [s * (H.rx + 0.05), -0.16, 0.01], ol: 0.6 });
    if (X.headphones) { ph(G.ring(H.rx + 0.1, 0.028, 6, 22, PI), X.headphones, { p: [0, 0.03, 0], ol: 0.5 }); for (const s of [-1, 1]) ph(G.cyl(0.1, 0.1, 0.07, 14), X.headphones, { p: [s * (H.rx + 0.08), -0.04, 0], r: [0, 0, PI / 2], ol: 0.6 }); }
    if (X.scarf) { add('spine', G.ring(rTop * 0.56, 0.04, 7, 18), X.scarf, { p: [0, tH + 0.005, 0.01], r: [PI / 2 + 0.14, 0, 0], ol: 0.7 }); add('spine', G.box(0.075, 0.24, 0.03), X.scarf, { p: [0.055, tH * 0.72, rChest * flat + 0.02], r: [0, 0, 0.08], ol: 0.6 }); }
    if (X.furhood) add('spine', G.ring(rTop * 0.82, 0.06, 7, 16), X.furhood, { p: [0, tH + 0.0, -0.02], r: [PI / 2 + 0.36, 0, 0], ol: 0.6 });
    if (X.tie) { add('spine', G.box(0.045, 0.27, 0.014), X.tie, { p: [0, tH * 0.66, rChest * flat + 0.01], r: [0.03, 0, 0], ol: 0.4 }); }
    if (X.apron) add('spine', ST.surface((u, v) => { const y = lerp(0.8, -0.42, v) * tH, a = (u * 2 - 1) * lerp(0.5, 1.15, Math.min(1, v * 1.8)), r = (y < 0 ? rHem * 1.08 : prof(y)) + 0.014; return [Math.sin(a) * r, y, Math.cos(a) * r * flat]; }, 12, 8), X.apron, { ol: 0.5 });
    if (X.badge) add('spine', G.box(0.075, 0.035, 0.012), X.badge, { p: [0.08, tH * 0.72, rChest * flat + 0.004], r: [0, 0.35, 0], ol: 0.3 });
    if (X.necklace) { add('spine', G.ring(rTop * 0.6, 0.009, 6, 24), X.necklace, { p: [0, tH - 0.05, 0.03], r: [PI / 2 + 0.62, 0, 0], ol: 0.4 }); add('spine', G.ball(0.017, 8, 6), X.necklace, { p: [0, tH - 0.115, rChest * flat * 0.86], ol: 0.4 }); }
    if (X.chain === 3) { // links you can count from across the street
      let yS = tH; while (yS > tH * 0.8 && prof(yS) < rTop * 0.66) yS -= 0.002; const rx = rTop * 0.66, off = 0.011, walk = [], drop = 0.165; // over the shoulders, then down the chest, always on the shirt
      for (let i = 0; i <= 160; i++) { const a = (i / 160) * 2 * PI - PI, c = Math.cos(a), x = Math.sin(a) * rx; if (c > 0) { const y = yS - drop * Math.pow(c, 1.35), r = prof(y); walk.push(new V3(x * (1 + off / rx), y + off * (1 - c), (Math.sqrt(Math.max(0, r * r - x * x)) + off * c) * flat)); } else walk.push(new V3(x * (1 + off / rx), yS + off - c * 0.012, c * rx * flat)); }
      const len = [0]; for (let i = 1; i <= 160; i++) len.push(len[i - 1] + walk[i].distanceTo(walk[i - 1])); const all = len[160], N = Math.round(all / 0.0305 / 2) * 2, path = (n) => { const q = (((n / N) % 1) + 1) % 1 * all; let k = 1; while (k < 160 && len[k] < q) k++; return walk[k - 1].clone().lerp(walk[k], (q - len[k - 1]) / Math.max(1e-6, len[k] - len[k - 1])); };
      for (let i = 0; i < N; i++) { const p = path(i), d = path(i + 0.5).sub(path(i - 0.5)).normalize(), out = new V3(p.x * 0.6, p.z > 0.02 ? 0.1 : 0.8, p.z).normalize(), side = d.clone().cross(out).normalize(), m = new T.Matrix4().makeBasis(d, side, d.clone().cross(side)); m.multiply(new T.Matrix4().makeRotationX(i % 2 ? 0.5 : -0.5)).multiply(new T.Matrix4().makeScale(1.3, 1, 1)).setPosition(p); add('spine', G.ring(0.0135, 0.0068, 5, 9), i % 2 ? 0xf5c518 : 0xffd84d, { m, ol: 0.45 }); }
    } else if (X.chain === 2) { add('spine', G.ring(rTop * 0.92, 0.021, 6, 26), 0xf5c518, { p: [0, tH - 0.1, rChest * flat * (top.puffer ? 0.62 : 0.42)], r: [PI / 2 + 0.72, 0, 0], ol: 0.7 }); add('spine', G.cyl(0.05, 0.05, 0.02, 14), 0xf5c518, { p: [0, tH * 0.6, rChest * flat + (top.puffer ? 0.09 : 0.03)], r: [PI / 2, 0, 0], ol: 0.7 }); } else if (X.chain) add('spine', G.ring(rTop * 0.84, 0.016, 6, 26), 0xf5c518, { p: [0, tH - 0.075, rChest * flat * (top.puffer ? 0.6 : 0.4)], r: [PI / 2 + 0.66, 0, 0], ol: 0.6 });
    if (X.plush) { // first prize: far too big. in front (hugged) or on the back (1)
      const c = X.plush[0], s = X.plush[1] ? -1 : 1, z = s * (rChest * flat + 0.21), x = s > 0 ? 0.13 : 0, y = tH * (s > 0 ? 0.34 : 0.5), pl = shade(c, 1.35), q = (geo, col, o) => add('spine', geo, col, o); q(G.ball(1, 14, 10), c, { p: [x, y, z], s: [0.25, 0.27, 0.2] }); q(G.ball(1, 12, 8), pl, { p: [x, y - 0.02, z + s * 0.08], s: [0.16, 0.19, 0.15], ol: 0.4 }); q(G.ball(1, 14, 10), c, { p: [x + (s > 0 ? 0.12 : 0), y + 0.36, z + 0.02], s: [0.21, 0.19, 0.19] });
      const hx = x + (s > 0 ? 0.12 : 0), hy = y + 0.36, hz = z + 0.02; for (const t of [-1, 1]) { q(G.ball(1, 8, 6), c, { p: [hx + t * 0.15, hy + 0.16, hz], s: [0.075, 0.085, 0.04], ol: 0.7 }); q(G.ball(0.026, 8, 6), 0x26262b, { p: [hx + t * 0.075, hy + 0.04, hz + s * 0.18], ol: 0 }); q(G.ball(1, 10, 8), c, { p: [x + t * 0.22, y + 0.08, z + s * 0.06], s: [0.08, 0.15, 0.08], r: [0, 0, t * 0.7], ol: 0.7 }); q(G.ball(1, 10, 8), c, { p: [x + t * 0.13, y - 0.27, z + s * 0.05], s: [0.09, 0.14, 0.1], ol: 0.7 }); } q(G.ball(1, 10, 8), pl, { p: [hx, hy - 0.05, hz + s * 0.17], s: [0.09, 0.07, 0.07], ol: 0.5 }); q(G.ball(0.03, 8, 6), 0x26262b, { p: [hx, hy - 0.02, hz + s * 0.24], ol: 0 });
    }
    if (X.balloon) { const x = -sh - 0.1, y0 = tH * 0.72, y1 = tH + 0.95; add('spine', G.pill(0.006, y1 - y0, 3, 4), 0xf7f2e4, { p: [x, (y0 + y1) / 2, 0.24], ol: 0 }); add('spine', G.ball(1, 14, 12), X.balloon, { p: [x, y1 + 0.24, 0.24], s: [0.22, 0.27, 0.22] }); for (const t of [-1, 1]) add('spine', G.ball(1, 8, 6), X.balloon, { p: [x + t * 0.17, y1 + 0.46, 0.24], s: [0.1, 0.12, 0.05], ol: 0.7 }); }
    if (X.snack) { // in the right hand, for people who stand like they hold a cup
      const y = -S.armF - 0.03, z = 0.07; if (X.snack === 'cake') { add('foreR', G.cyl(0.15, 0.13, 0.02, 16), 0xf7f2e4, { p: [0, y - 0.06, z], r: [PI / 2 - 0.3, 0, 0], ol: 0.6 }); add('foreR', G.ring(0.075, 0.035, 6, 14), 0xc98a3c, { p: [0, y - 0.095, z], r: [-0.3, 0, 0], ol: 0.6 }); add('foreR', G.ball(1, 10, 6), 0xfffaf0, { p: [0, y - 0.115, z], s: [0.07, 0.03, 0.07], ol: 0 }); } else if (X.snack === 'dog') { add('foreR', G.pill(0.045, 0.62, 5, 10), 0xc97a2c, { p: [0, y - 0.12, z + 0.1], r: [1.1, 0, 0], ol: 0.7 }); add('foreR', G.pill(0.012, 0.62, 3, 6), 0xf3b429, { p: [0, y - 0.075, z + 0.115], r: [1.1, 0, 0], ol: 0 }); } else { add('foreR', G.ball(1, 14, 12), X.snack, { p: [0, y - 0.2, z + 0.22], s: [0.17, 0.2, 0.17], ol: 0.7 }); add('foreR', G.pill(0.012, 0.3, 3, 5), 0xf7f2e4, { p: [0, y - 0.05, z + 0.08], r: [0.9, 0, 0], ol: 0 }); }
    }
    if (X.straps) { // backpack
      const c = X.straps; add('spine', G.ball(1, 14, 10), c, { p: [0, tH * 0.55, -rChest * flat - 0.075], s: [0.16, 0.24, 0.12] }); add('spine', G.ball(1, 12, 8), shade(c, 0.8), { p: [0, tH * 0.4, -rChest * flat - 0.16], s: [0.11, 0.1, 0.05] });
      for (const t of [-1, 1]) { add('spine', G.box(0.036, tH * 0.32, 0.02), c, { p: [t * rChest * 0.72, tH * 0.72, rChest * flat * 0.76], r: [-0.1, t * 0.55, t * -0.04], ol: 0.7 }); add('spine', G.ring(0.075, 0.018, 6, 12, PI), c, { p: [t * rChest * 0.68, tH * 0.87, 0], r: [0, PI / 2, 0], s: [1.45, 1.1, 1.2], ol: 0.6 }); }
    }
    if (X.rydr) { // the big orange cube
      const z = -rChest * flat - 0.2; add('spine', G.box(0.42, 0.44, 0.34), 0xf0792b, { p: [0, tH * 0.52, z] }); add('spine', G.box(0.435, 0.05, 0.355), 0xc95f1a, { p: [0, tH * 0.52 + 0.17, z], ol: 0.4 }); add('spine', G.box(0.43, 0.03, 0.35), 0xf7f2e4, { p: [0, tH * 0.52 - 0.15, z], ol: 0 });
      for (const t of [-1, 1]) { add('spine', G.box(0.036, tH * 0.34, 0.02), 0xc95f1a, { p: [t * rChest * 0.72, tH * 0.71, rChest * flat * 0.78], r: [-0.1, t * 0.55, 0], ol: 0.7 }); add('spine', G.ring(0.08, 0.018, 6, 12, PI), 0xc95f1a, { p: [t * rChest * 0.68, tH * 0.87, 0], r: [0, PI / 2, 0], s: [1.45, 1.1, 1.2], ol: 0.6 }); }
    }
    if (X.lanyard) { const z = Math.max(rChest, prof(tH * 0.36)) * flat; for (const t of [-1, 1]) { const a = new V3(t * 0.072, tH * 0.95, z * 0.66), b = new V3(t * 0.014, tH * 0.54, z + 0.03), d = b.clone().sub(a); add('spine', G.pill(0.0085, d.length(), 3, 6), X.lanyard, { m: new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()), new V3(1, 1, 1)), ol: 0.45 }); } add('spine', G.box(0.112, 0.138, 0.01), 0xfff6dc, { p: [0, tH * 0.415, z + 0.034], ol: 0.6 }); }

    const geo = ST.merge(parts, true);
    const faceGeo = ST.surface((u, v) => { const p = headPoint(H, (u * 2 - 1) * 0.95, lerp(0.62, -0.86, v), S.beard && S.beard.full ? 0.02 : 0.014); return [p[0] * hs, p[1] * hs + hy, p[2] * hs]; }, 20, 16);
    return (built[S.key] = { geo, at, faceGeo, hipY, headY: hipY + tH + hy, top: hipY + tH + hy + H.ry * hs, tags: [X.lanyard && ['id', 0, tH * 0.415, Math.max(rChest, prof(tH * 0.36)) * flat + 0.0405, 0.106, 0.132, 0], X.rydr && ['rydr', 0, tH * 0.52, -rChest * flat - 0.372, 0.36, 0.2, PI]].filter(Boolean) });
  };
  const TAGS = {
    id: () => ST.canvas(212, 264, (g) => {
      g.fillStyle = '#fff6dc'; g.fillRect(0, 0, 212, 264); g.fillStyle = '#24587c'; g.fillRect(0, 0, 212, 58); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `900 21px ${ST.FONT}`; g.fillText('LAKESHORE GLOBAL', 106, 27); g.font = `700 14px ${ST.FONT}`; g.fillText('INSTITUTE OF EXCELLENCE', 106, 47);
      g.fillStyle = '#c87a3c'; g.fillRect(18, 74, 78, 88); g.fillStyle = '#3f2817'; g.fillRect(18, 74, 78, 28); g.lineWidth = 5; g.strokeStyle = '#1b1210'; g.strokeRect(27, 108, 26, 18); g.strokeRect(61, 108, 26, 18); g.fillStyle = '#7a4a26'; g.fillRect(26, 138, 62, 24);
      g.fillStyle = '#2a170c'; g.textAlign = 'left'; g.font = `900 27px ${ST.FONT}`; g.fillText('DAHIYA,', 16, 200); g.fillText('PANKAJ', 16, 230); g.font = `700 15px ${ST.FONT}`; g.fillText('STUDENT', 106, 96); g.fillText('No refunds', 106, 118); for (let i = 0; i < 26; i++) g.fillRect(16 + i * 7, 240, 1 + ((i * 7) % 4), 16);
    }),
    rydr: () => ST.canvas(256, 142, (g) => { g.fillStyle = '#f0792b'; g.fillRect(0, 0, 256, 142); g.textAlign = 'center'; g.font = `900 84px ${ST.FONT}`; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#2a170c'; g.strokeText('RYDR', 128, 84); g.fillStyle = '#fff6dc'; g.fillText('RYDR', 128, 84); g.font = `900 34px ${ST.FONT}`; g.fillText('EATS', 128, 126); }),
  };
  const tagTex = {};

  ST.faceOf = faceTexture;

  // ---------- two-bone IK, everything in the spine's space ----------
  const DOWN = new V3(0, -1, 0), d1 = new V3(), d2 = new V3(), d3 = new V3(), d4 = new V3(), d5 = new V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion();
  const ik = (arm, fore, target, a, b, pole) => {
    d1.copy(target).sub(arm.position); const L = clamp(d1.length(), 0.05, a + b - 0.002); d1.normalize();
    d2.copy(pole).addScaledVector(d1, -pole.dot(d1)).normalize();
    const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), s = Math.sqrt(1 - c * c);
    d3.copy(d1).multiplyScalar(a * c).addScaledVector(d2, a * s); d1.multiplyScalar(L).sub(d3).normalize(); d3.normalize();
    q1.setFromUnitVectors(DOWN, d3); q2.setFromUnitVectors(DOWN, d1); arm.quaternion.copy(q1); fore.quaternion.copy(q1.invert().multiply(q2));
  };

  // ---------- the character ----------
  const RAISED = new Set(['up', 'cheer', 'wave', 'dance', 'call']), BIGHAIR = new Set(['long', 'curly', 'diva', 'beehive', 'marge', 'bob', 'braid']);
  let blinkSeed = 0;
  class Character {
    constructor(spec) {
      this.root = new T.Group(); this.b = {}; this.faceMat = new T.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: 0xfffaf2 });
      this.mat = ST.toon(); this.held = {};
      this.ph = Math.random() * 6; this.t = Math.random() * 10; this.handL = new V3(0.3, 0.05, 0.05); this.handR = new V3(-0.3, 0.05, 0.05); this.poleL = new V3(0.7, -0.4, -0.7); this.poleR = new V3(-0.7, -0.4, -0.7);
      Object.assign(this, { sit: 0, air: 0, lean: 0, twist: 0, run: 0, squash: 0, down: 0, crouch: 0, crawl: 0, tilt: 0, shiver: 0 }); this.nextBlink = 1 + (blinkSeed++ % 5) * 0.6;
      /* What the owner wants this character to do. */
      this.pose = { speed: 0, back: 1, legYaw: 0, arms: 'swing', sit: 0, knee: 1.15, air: 0, lean: 0, headYaw: 0, headPitch: 0, bounce: 0, twist: 0, crouch: 0, crawl: 0, down: 0, climb: 0, tilt: 0, shiver: 0 };
      this.dress(spec);
    }
    /** put on a different look: same bones, new clothes */
    dress(spec) {
      const held = { ...this.held }; if (this.mesh) { for (const s in held) held[s].removeFromParent(); this.mesh.removeFromParent(); this.line.removeFromParent(); this.mesh.skeleton.dispose(); }
      this.spec = spec; const B = (this.built = build(spec));
      const bones = BONES.map((n) => { const b = new T.Bone(); b.position.fromArray(B.at[n]); this.b[n] = b; return b; });
      for (const n of BONES) if (PARENT[n]) this.b[PARENT[n]].add(this.b[n]);
      this.b.legL.rotation.order = this.b.legR.rotation.order = 'YXZ';
      this.mesh = new T.SkinnedMesh(B.geo, this.mat); this.line = new T.SkinnedMesh(B.geo, ST.mat.inkThin); this.mesh.add(this.b.root); this.mesh.updateMatrixWorld(true);
      const sk = new T.Skeleton(bones); this.mesh.bind(sk, new T.Matrix4()); this.line.bind(sk, new T.Matrix4());
      this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = this.line.boundingSphere = new T.Sphere(new V3(0, 0.9, 0), 1.9);
      this.root.add(this.mesh, this.line); this.line.visible = this.inked !== false;
      this.faceMesh = new T.Mesh(B.faceGeo, this.faceMat); this.faceMesh.renderOrder = 2; this.b.head.add(this.faceMesh);
      this.boom = null; if (spec.extras && spec.extras.boom && ST.boomhat) { this.boom = ST.boomhat(); this.boom.position.y = B.top - B.headY + (B.headY - B.hipY - spec.torsoH) + 0.045; this.b.head.add(this.boom); }
      for (const [k, x, y, z, w, h, ry] of B.tags) { const m = new T.Mesh(new T.PlaneGeometry(w, h), ST.toon({ vertexColors: false, map: tagTex[k] || (tagTex[k] = TAGS[k]()) })); m.position.set(x, y, z); m.rotation.y = ry; this.b.spine.add(m); }
      for (const s in held) this.hold(held[s], s);
      const f = this.face; this.face = null; this.setFace(f || spec.mood || 'calm');
    }
    setFace(name) { if (this.face === name) return; this.face = name; this.faceMat.map = faceTexture(this.spec, name, this.fine); this.faceMat.needsUpdate = true; }
    /** put something in a hand (L or R) or on the back (B). null empties it. */
    hold(mesh, side = 'R') { if (this.held[side]) this.held[side].removeFromParent(); delete this.held[side]; if (!mesh) return; this.held[side] = mesh; const b = side === 'B' ? this.b.spine : this.b['fore' + side]; b.add(mesh); if (side !== 'B') { mesh.position.set(0, -this.spec.armF - 0.03, 0.03); } }
    /** cheaper drawing for people far away */
    detail(near, face) { if (this.spec.crowd && face !== undefined && !!this.fine !== face) { this.fine = face; const f = this.face; this.face = null; this.setFace(f); } this.inked = near; this.line.visible = near; this.faceMesh.visible = near || !this.spec.crowd; }
    get height() { return this.built.top * this.root.scale.y; }
    headPos(out) { return this.b.head.getWorldPosition(out).setY(out.y + 0.2); }
    update(dt) {
      const P = this.pose, b = this.b, S = this.spec, D = this.built, tH = S.torsoH, v = Math.abs(P.speed); this.t += dt;
      const A0 = curve(v, [[0, 0], [1.4, 0.42], [3.5, 0.66], [7, 0.98]]); this.run = damp(this.run, clamp(v / 4.2, 0, 1), 10, dt); this.amp = damp(this.amp || 0, A0, 12, dt);
      this.ph += v > 0.1 ? (dt * 2 * PI * v * P.back) / (4 * (S.leg + 0.05) * Math.sin(Math.max(0.3, A0)) * (1 + 0.35 * clamp((v - 2) / 4, 0, 1))) * (1 + P.crawl * 0.6) : 0;
      for (const k of ['sit', 'crouch', 'crawl', 'tilt', 'shiver']) this[k] = damp(this[k], P[k], 9, dt);
      this.air = damp(this.air, P.air, 16, dt); this.down = damp(this.down, P.down, P.down ? 11 : 4.5, dt); this.lean = damp(this.lean, P.lean, 10, dt); this.twist = damp(this.twist, P.twist, 14, dt);
      const free = (1 - this.sit) * (1 - this.air) * (1 - this.down), r = this.run * free, s = Math.sin(this.ph), c = Math.cos(this.ph), idle = 1 - this.run, A = this.amp * free, cr = this.crouch * (1 - this.crawl), cw = this.crawl, dn = this.down;
      const breathe = Math.sin(this.t * 2.4) * 0.5 + 0.5, hop = P.bounce ? Math.abs(Math.sin(this.t * 6.5)) * P.bounce : 0, shk = this.shiver * Math.sin(this.t * 52) * 0.012;
      b.root.position.y = hop * 0.22; b.root.position.x = shk; b.root.rotation.y = P.turn || 0;
      let py = D.hipY - S.leg * (1 - Math.cos(A * 0.8)) * 0.55 * Math.abs(s) + r * Math.abs(c) * 0.035 - idle * breathe * 0.006 - cr * S.leg * 0.33 + (P.up || 0);
      py = lerp(py, 0.2, cw); py = lerp(py, 0.12, this.sit); py = lerp(py, 0.17, dn); b.pelvis.position.y = py;
      b.pelvis.rotation.set(cw * 1.34 - dn * 1.5, 0, r * s * 0.04 + this.tilt); b.hips.rotation.y = ST.dampAngle(b.hips.rotation.y, P.legYaw, 12, dt) + 0;
      const K = 0.35 * r + this.amp * 0.95 * free, kick = P.climb * Math.sin(this.t * 9);
      const legs = (side, q, qc) => {
        const sg = side === 'L' ? 1 : -1, L = b['leg' + side], N = b['shin' + side];
        let hx = -q * A * 0.92 + 0.08 * r - cr * 0.92 - P.climb * (0.7 + sg * kick * 0.6), kx = Math.max(0, -qc) * K + 0.05 * r + cr * 1.75 + P.climb * (1.2 + sg * kick * 0.5);
        hx = lerp(hx, sg > 0 ? -0.95 : 0.3, this.air); kx = lerp(kx, sg > 0 ? 1.25 : 0.8, this.air); hx = lerp(hx, 0.08 - q * 0.18 * this.run, cw); kx = lerp(kx, 0.12 + Math.max(0, q) * 0.5 * this.run, cw); { const ped = P.pedal === undefined ? 0 : 1, a = (P.pedal || 0) + (sg > 0 ? 0 : PI); hx = lerp(hx, (P.hip === undefined ? -1.42 : P.hip) - ped * Math.sin(a) * 0.3, this.sit); kx = lerp(kx, P.knee + ped * (Math.sin(a) * 0.25 + Math.cos(a) * 0.22), this.sit); } hx = lerp(hx, -0.12 * sg, dn); kx = lerp(kx, 0.25 + 0.2 * sg, dn);
        if (P.step) { hx += P.step[sg > 0 ? 0 : 2]; kx += P.step[sg > 0 ? 1 : 3]; }
        L.rotation.set(hx, sg * (0.06 + this.sit * (P.spread === undefined ? 0.16 : P.spread) + cr * 0.25 + cw * 0.2), sg * (dn * 0.2 + (P.wide || 0))); N.rotation.x = kx;
      };
      legs('L', s, -c); legs('R', -s, c);
      b.spine.rotation.set(this.lean + clamp(v - 2, 0, 5) * 0.045 * free + idle * breathe * 0.012 + cr * 0.5 - cw * 0.12 + this.shiver * 0.16, this.twist + (P.arms === 'swing' ? r * s * 0.16 : 0), 0);
      b.spine.scale.set(1 + this.squash * 0.1, 1 - this.squash * 0.1 + breathe * idle * 0.008, 1 + this.squash * 0.1); this.squash = damp(this.squash, 0, 7, dt);
      b.head.rotation.set(-this.lean * 0.7 - P.headPitch - cr * 0.42 - cw * 1.0 + dn * 0.25, P.headYaw - this.twist * 0.5 + this.shiver * Math.sin(this.t * 47) * 0.03, Math.sin(this.t * 1.7) * 0.02 * idle - this.tilt * 0.6 + (dn > 0.5 ? Math.sin(this.t * 5) * 0.16 : 0));

      // hands
      const L = d4, R = d5, sh = S.shoulder, reach = S.armU + S.armF, t = this.t; let rate = 16;
      this.poleL.set(0.5, -0.3, -0.85); this.poleR.set(-0.5, -0.3, -0.85);
      const rest = (H, sg) => H.set(sg * Math.max(sh + 0.055, S.torsoR[1] + S.limb * 1.2), tH - 0.085 - reach * 0.965, 0.03);
      rest(L, 1); rest(R, -1);
      switch (cw > 0.5 ? 'crawl' : dn > 0.5 ? 'down' : P.arms) {
        case 'swing': case 'bagR': case 'bagL': {
          const w = 0.14 * this.run + 0.2 * r, up = clamp((v - 2) / 3.5, 0, 1) * free; const y = lerp(tH - 0.085 - reach * 0.965, tH * 0.38, up);
          L.set(sh + 0.055 - up * 0.02, y - (1 - up) * 0 + up * s * -0.08, 0.03 - s * w + up * 0.1); R.set(-sh - 0.055 + up * 0.02, y + up * s * 0.08, 0.03 + s * w + up * 0.1); rate = 24;
          if (P.arms === 'bagR') rest(R, -1).z = -0.12; if (P.arms === 'bagL') rest(L, 1).z = -0.12; break;
        }
        case 'crawl': L.set(0.16, tH + 0.24 + s * 0.12, 0.1); R.set(-0.16, tH + 0.24 - s * 0.12, 0.1); this.poleL.set(1, 0, 0.2); this.poleR.set(-1, 0, 0.2); break;
        case 'down': L.set(sh + 0.3, tH * 0.75, -0.02); R.set(-sh - 0.26, tH * 1.05, -0.02); this.poleL.set(0, -1, -0.2); this.poleR.set(0, -1, -0.2); break;
        case 'wheel': L.set(0.15, tH * 0.56 + (P.steer || 0) * 0.07, 0.36); R.set(-0.15, tH * 0.56 - (P.steer || 0) * 0.07, 0.36); this.poleL.set(0.8, -0.9, 0); this.poleR.set(-0.8, -0.9, 0); break;
        case 'bars': L.set(0.26, tH * 0.5, 0.36 - (P.steer || 0) * 0.08); R.set(-0.26, tH * 0.5, 0.36 + (P.steer || 0) * 0.08); this.poleL.set(1, -0.6, -0.2); this.poleR.set(-1, -0.6, -0.2); break;
        case 'grip': q1.copy(b.spine.quaternion).invert(); L.set(P.grip[0], P.grip[1] - py, P.grip[2]).applyQuaternion(q1); R.set(-P.grip[0], P.grip[1] - py, P.grip[2]).applyQuaternion(q1); this.poleL.set(1, -0.4, -0.4); this.poleR.set(-1, -0.4, -0.4); rate = 30; break;
        case 'lap': L.set(sh * 0.5, 0.1, 0.24); R.set(-sh * 0.5, 0.1, 0.24); break;
        case 'phone': R.set(-0.1, tH * 0.72, 0.3); this.poleR.set(-0.7, -1, 0); break;
        case 'salute': R.set(-0.13, tH + 0.3, 0.16); this.poleR.set(-1, 0.1, 0.1); break;
        case 'call': R.set(-0.17, tH + 0.17, 0.07); this.poleR.set(-1, -0.7, 0.2); break;
        case 'cup': R.set(-0.1, tH * 0.72, 0.28); this.poleR.set(-0.7, -1, 0); break;
        case 'hold': L.set(0.14, tH * 0.48, 0.32); R.set(-0.14, tH * 0.48, 0.32); this.poleL.set(1, -0.8, -0.2); this.poleR.set(-1, -0.8, -0.2); break;
        case 'rod': { const l = P.lift || 0, a = P.crank || 0; L.set(0.05, tH * (0.6 + l * 0.3), 0.47); R.set(-0.07 + Math.cos(a) * 0.035, tH * (0.46 + l * 0.22) + Math.sin(a) * 0.045, 0.27); this.poleL.set(1, -0.7, -0.1); this.poleR.set(-1, -0.6, -0.4); rate = 26; break; }
        case 'offer': R.set(-0.08, tH * 0.62, 0.46); L.set(0.08, tH * 0.62, 0.46); break;
        case 'cheer': L.set(sh + 0.16, tH + 0.36 + Math.sin(t * 13) * 0.05, 0.08); R.set(-sh - 0.16, tH + 0.36 - Math.sin(t * 13) * 0.05, 0.08); this.poleL.set(1, 0, 0.1); this.poleR.set(-1, 0, 0.1); break;
        case 'climb': L.set(0.15, tH + 0.3 + kick * 0.12, 0.24); R.set(-0.15, tH + 0.3 - kick * 0.12, 0.24); this.poleL.set(1, -0.4, 0); this.poleR.set(-1, -0.4, 0); rate = 26; break;
        case 'slam': R.set(-0.2, -0.02, 0.36); L.set(0.2, -0.02, 0.36); rate = 30; break;
        case 'talk': R.set(-0.2 - Math.sin(t * 2.7) * 0.07, tH * 0.55 + Math.sin(t * 4.1) * 0.06, 0.3); this.poleR.set(-1, -0.6, -0.3); if (Math.sin(t * 0.9) > 0.2) { L.set(0.22 + Math.sin(t * 3.3) * 0.06, tH * 0.5 + Math.cos(t * 3.7) * 0.06, 0.28); this.poleL.set(1, -0.6, -0.3); } break;
        case 'tuck': L.set(0.1, tH * 0.72, 0.3); R.set(-0.1, tH * 0.72, 0.3); this.poleL.set(1, -0.7, 0); this.poleR.set(-1, -0.7, 0); break;
        case 'grabR': R.set(-0.24, -0.3, 0.2); L.set(sh + 0.34, tH * 1.08, -0.04); this.poleL.set(0.4, -1, 0); this.poleR.set(-1, -0.2, 0); break;
        case 'grabL': L.set(0.24, -0.3, 0.2); R.set(-sh - 0.34, tH * 1.08, -0.04); this.poleL.set(1, -0.2, 0); this.poleR.set(-0.4, -1, 0); break;
        case 'wide': L.set(sh + 0.3, tH * 0.8, 0.2); R.set(-sh - 0.3, tH * 0.8, 0.2); this.poleL.set(0.4, -1, 0); this.poleR.set(-0.4, -1, 0); break;
        case 'point': R.set(-sh - 0.22, tH * 0.92, 0.38); break;
        case 'hipsy': R.set(-sh - 0.01, 0.08, 0.05); L.set(sh + 0.01, 0.08, 0.05); this.poleL.set(1, 0, -0.4); this.poleR.set(-1, 0, -0.4); break;
        case 'cross': R.set(0.12, tH * 0.6, 0.2); L.set(-0.12, tH * 0.52, 0.22); this.poleL.set(1, -0.7, 0.1); this.poleR.set(-1, -0.7, 0.1); break;
        case 'paddle': L.set(sh + 0.08, tH * (0.86 + 0.14 * Math.sin(t * 5)), 0.36 + Math.cos(t * 5) * 0.2); R.set(-sh - 0.08, tH * (0.86 - 0.14 * Math.sin(t * 5)), 0.36 - Math.cos(t * 5) * 0.2); break;
        case 'flail': L.set(sh + 0.24, tH * 0.95 + Math.sin(t * 24) * 0.16, 0.16); R.set(-sh - 0.24, tH * 0.95 + Math.cos(t * 24) * 0.16, 0.16); rate = 30; break;
        case 'hands': L.set(0.2, tH * 1.1, 0.26); R.set(-0.2, tH * 1.1, 0.26); this.poleL.set(1, -0.5, 0); this.poleR.set(-1, -0.5, 0); break;
        case 'fiddle': L.set(0.3, tH * 0.98, 0.42); this.poleL.set(0.6, -1, 0); R.set(0.02 + Math.sin(t * 5) * 0.16, tH * 0.98, 0.34 - Math.sin(t * 5) * 0.05); this.poleR.set(-1, -0.4, 0); break;
        case 'wave': R.set(-sh - 0.2 + Math.sin(t * 8) * 0.07, tH + 0.26, 0.09); this.poleR.set(-1, -0.35, 0); break;
        case 'fist': R.set(-0.2, tH + 0.04 + Math.sin(t * 14) * 0.06, 0.34); this.poleR.set(-1, -0.7, 0); break;
        case 'facepalm': R.set(-0.05, tH + 0.18, 0.2); this.poleR.set(-0.8, -0.8, 0.4); break;
        // fighting
        case 'guard': L.set(0.12, tH * 0.98 + Math.sin(t * 7) * 0.012, 0.29); R.set(-0.15, tH * 0.92 - Math.sin(t * 7) * 0.012, 0.23); this.poleL.set(0.6, -1, -0.1); this.poleR.set(-0.6, -1, -0.1); rate = 22; break;
        case 'cock': L.set(0.12, tH * 0.98, 0.27); R.set(-0.27, tH * 0.86, -0.02); this.poleR.set(-0.7, -0.4, -1); rate = 26; break;
        case 'jabR': R.set(-0.03, tH * 0.98, reach * 0.94); L.set(0.13, tH * 0.98, 0.2); rate = 46; break;
        case 'jabL': L.set(0.03, tH * 0.98, reach * 0.94); R.set(-0.13, tH * 0.94, 0.2); rate = 46; break;
        case 'ready': R.set(-0.24, tH * 0.52 + Math.sin(t * 3) * 0.01, 0.26); this.poleR.set(-0.7, -0.8, -0.5); break;
        case 'wind': R.set(-0.33, tH + 0.2, -0.1); this.poleR.set(-1, 0.1, -0.3); rate = 28; break;
        case 'hit': R.set(0.16, tH * 0.42, 0.4); this.poleR.set(-0.8, -0.2, -0.2); rate = 38; break;
        case 'ready2': R.set(-0.14, tH * 0.44, 0.26); L.set(-0.04, tH * 0.54, 0.34); this.poleL.set(1, -0.6, 0); this.poleR.set(-1, -0.6, -0.2); break;
        case 'wind2': R.set(-0.3, tH * 1.1, -0.02); L.set(-0.18, tH * 1.16, 0.12); this.poleL.set(0.7, -0.4, 0.8); this.poleR.set(-1, 0, -0.3); rate = 26; break;
        case 'hit2': R.set(0.2, tH * 0.44, 0.36); L.set(0.3, tH * 0.5, 0.28); this.poleR.set(-0.8, -0.2, 0); rate = 36; break;
        case 'block': R.set(-0.05, tH * 1.04, 0.32); L.set(0.09, tH * 0.86, 0.3); this.poleL.set(1, -0.5, 0); this.poleR.set(-1, -0.5, 0); rate = 26; break;
        case 'aim1': R.set(-0.05, tH * 0.93 + (P.aimY || 0) * 0.4, reach * 0.97); L.set(0.01, tH * 0.89 + (P.aimY || 0) * 0.4, reach * 0.88); this.poleR.set(-0.5, -1, 0); this.poleL.set(0.6, -1, 0); rate = 30; break;
        case 'aim2': R.set(-0.11, tH * 0.78, 0.17); L.set(-0.02, tH * 0.84 + (P.aimY || 0) * 0.3, 0.44); this.poleR.set(-1, -0.5, -0.4); this.poleL.set(0.8, -1, 0.1); rate = 26; break;
        case 'low2': R.set(-0.19, tH * 0.36, 0.17); L.set(0.13, tH * 0.56, 0.3); this.poleR.set(-1, -0.2, -0.5); this.poleL.set(1, -0.8, 0); break;
        case 'throw0': R.set(-0.26, tH + 0.17, -0.2); L.set(0.2, tH * 0.9, 0.36); this.poleR.set(-1, -0.1, -0.4); rate = 22; break;
        case 'throw1': R.set(-0.02, tH * 0.8, reach * 0.93); L.set(sh + 0.05, tH * 0.4, -0.08); rate = 40; break;
        case 'cuffed': R.set(-0.05, tH * 0.2, -0.24); L.set(0.05, tH * 0.2, -0.24); this.poleL.set(1, 0, -0.6); this.poleR.set(-1, 0, -0.6); break;
        case 'up': L.set(sh + 0.1, tH + 0.2, 0.06); R.set(-sh - 0.1, tH + 0.2, 0.06); this.poleL.set(1, -0.3, 0); this.poleR.set(-1, -0.3, 0); break;
        case 'flex': L.set(sh + 0.13, tH + 0.17 + Math.sin(t * 2.2) * 0.012, 0.07); R.set(-sh - 0.13, tH + 0.17 + Math.sin(t * 2.2) * 0.012, 0.07); this.poleL.set(1, 0.12, 0); this.poleR.set(-1, 0.12, 0); break;
        case 'jaw': R.set(-0.07, tH + 0.07 + Math.sin(t * 1.6) * 0.025, 0.2); this.poleR.set(-1, -0.5, 0.2); L.set(sh + 0.01, 0.08, 0.05); this.poleL.set(1, 0, -0.4); break;
        case 'collar': L.set(0.09, tH * 0.86, 0.22); R.set(-0.09, tH * 0.86, 0.22); this.poleL.set(1, -0.2, 0.2); this.poleR.set(-1, -0.2, 0.2); break;
        case 'curl': { const l = P.lift || 0; for (const [H, g] of [[L, 1], [R, -1]]) H.set(g * (sh + 0.045), lerp(tH - 0.085 - reach * 0.93, tH - 0.13, l), 0.08 + Math.sin(l * PI) * 0.2 + l * 0.08); this.poleL.set(0.3, -1, -0.5); this.poleR.set(-0.3, -1, -0.5); rate = 30; break; }
        case 'drib': { const g = P.side || -1, l = P.lift || 0, H = g > 0 ? L : R, O = g > 0 ? R : L; H.set(g * (sh + 0.1), lerp(-0.08, tH * 0.34, l), 0.32); O.set(-g * (sh + 0.17), tH * 0.62, 0.25); this.poleL.set(1, -0.7, -0.4); this.poleR.set(-1, -0.7, -0.4); rate = 38; break; }
        case 'shoot': { const l = P.lift || 0; R.set(-0.1, lerp(tH * 0.55, tH + 0.27, l), lerp(0.33, 0.2, l)); L.set(0.13, lerp(tH * 0.55, tH + 0.24, l), lerp(0.33, 0.22, l)); this.poleL.set(1, -0.6, 0.2); this.poleR.set(-0.7, -0.6, 0.5); rate = 34; break; }
        case 'follow': R.set(-0.04, tH + reach * 0.84, 0.24); L.set(0.22, tH + 0.2, 0.2); this.poleL.set(1, -0.5, 0); this.poleR.set(-1, -0.2, 0.2); rate = 38; break;
        case 'dunk': R.set(-0.08, tH + reach * 0.92, 0.2); L.set(sh + 0.26, tH * 0.8, 0.12); this.poleL.set(0.6, -1, 0); this.poleR.set(-1, 0, 0.2); rate = 30; break;
        case 'reach': R.set(-0.02, tH * 0.34, reach * 0.95); L.set(sh + 0.24, tH * 0.72, 0.1); this.poleL.set(0.4, -1, 0); rate = 38; break;
        case 'press': { const l = P.lift || 0, y = tH - 0.05; for (const [H, g] of [[L, 1], [R, -1]]) H.set(g * (sh + 0.09), y, lerp(0.12, reach * 0.9, l)); this.poleL.set(1, -0.5, -0.4); this.poleR.set(-1, -0.5, -0.4); rate = 30; break; }
        case 'think': R.set(-0.045, tH + 0.035, 0.21); L.set(-0.1, tH * 0.56, 0.2); this.poleL.set(1, -0.7, 0.1); this.poleR.set(-0.8, -1, 0.1); break;
        // somebody else is telling the hands where to go (js/jester.js)
        case 'free': L.set(P.hl[0], tH + P.hl[1], P.hl[2]); R.set(P.hr[0], tH + P.hr[1], P.hr[2]); this.poleL.set(...(P.pl || [1, -0.3, -0.3])); this.poleR.set(...(P.pr || [-1, -0.3, -0.3])); rate = P.rate || 20; break;
        case 'dance': L.set(sh + 0.06 + Math.sin(t * 9) * 0.08, tH + 0.2 + Math.abs(Math.sin(t * 9)) * 0.14, 0.1); R.set(-sh - 0.06 + Math.sin(t * 9) * 0.08, tH + 0.2 + Math.abs(Math.cos(t * 9)) * 0.14, 0.1); this.poleL.set(1, 0, 0.1); this.poleR.set(-1, 0, 0.1); rate = 26; break;
      }
      if (RAISED.has(P.arms) && BIGHAIR.has(S.hair && S.hair.style)) { // big hair: arms go up in front of it, not through it
        if (P.arms === 'call') R.x += 0.05; else if (P.arms !== 'wave') { L.x += 0.09; L.z += 0.2; this.poleL.set(1, -0.55, 0.75); } R.x -= 0.09; R.z += 0.2; this.poleR.set(-1, -0.55, 0.75);
      }
      if (P.air > 0.5 && P.arms === 'swing') { L.set(sh + 0.24, tH * 0.72, 0.06); R.set(-sh - 0.24, tH * 0.72, 0.06); }
      const f = 1 - Math.exp(-rate * dt); this.handL.lerp(L, f); this.handR.lerp(R, f);
      ik(b.armL, b.foreL, this.handL, S.armU, S.armF, this.poleL); ik(b.armR, b.foreR, this.handR, S.armU, S.armF, this.poleR);
      const gun = this.held.B; if (gun && gun.userData.gun) { const a = P.arms === 'aim2' ? 1 : 0; this.gunUp = damp(this.gunUp === undefined ? a : this.gunUp, a, 18, dt); const u = this.gunUp; gun.position.set(lerp(-0.13, -0.11, u), lerp(tH * 0.44, tH * 0.83, u), lerp(0.2, 0.2, u)); gun.rotation.set(lerp(-0.45, -(P.aimY || 0), u), lerp(1.05, 0, u), 0); gun.visible = this.down < 0.5; }

      // mouth moves while speaking; blink on relaxed faces
      if (this.talking > 0) { this.talking -= dt; const open = Math.sin(this.t * 17) + Math.sin(this.t * 11.3) > 0.1; this.setFace(open ? this.talkFace[0] : this.talkFace[1]); if (this.talking <= 0) this.setFace(this.mood || S.mood || 'calm'); return; }
      this.nextBlink -= dt;
      if (this.nextBlink < 0) {
        if (this.face === 'calm' || this.face === 'happy') { this.unblink = this.face; this.setFace(this.face === 'calm' ? 'blink' : 'blinkg'); this.nextBlink = 0.12; }
        else { if (this.unblink && this.face.startsWith('blink')) this.setFace(this.unblink); this.nextBlink = 1.6 + Math.random() * 3.4; }
      }
    }
    /** move the mouth for a while. mood is the face to finish on. */
    speak(sec, mood = 'calm') { this.talking = sec; this.mood = mood; this.talkFace = { happy: ['happy', 'calm'], calm: ['talk', 'calm'], laugh: ['laugh', 'happy'], mean: ['yell', 'mean'], grit: ['yell', 'grit'], sad: ['worry', 'sad'], worry: ['talkw', 'worry'], shock: ['shock', 'worry'], tired: ['talkt', 'tired'], smug: ['happy', 'smug'], cold: ['shiver', 'cold'] }[mood] || ['talk', 'calm']; }
    dispose() { this.root.removeFromParent(); this.mat.dispose(); this.faceMat.dispose(); this.mesh.skeleton.dispose(); }
  }

  /** Turn data/people.json into finished looks. */
  ST.loadCast = (data) => {
    const num = (o) => { if (typeof o === 'string' && o[0] === '#') return parseInt(o.slice(1), 16); if (Array.isArray(o)) return o.map(num); if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = num(o[k]); return r; } return o; };
    const D = num(data), base = D.builds, cast = {};
    const make = (key, p) => { if (p.like && !cast[p.like]) make(p.like, D.cast[p.like]); const like = p.like ? cast[p.like] : null, b = base[p.build || 'man']; cast[key] = { ...(like || b), ...p, head: { ...(like ? like.head : b.head), ...(p.head || {}) }, face: { ...((like || b).face || {}), ...(p.face || {}) }, key }; };
    for (const k in D.cast) make(k, D.cast[k]);
    // passers-by, mixed from lists
    const C = D.crowd, n = C.count; for (let i = 0; i < n; i++) {
      const f = i % 2 === 1, at = (l, m, a = 0) => l[(i * m + a) % l.length];
      for (const [name, X] of [['winter', C], ...Object.entries(C.seasons || {}).map(([k, v]) => [k, { ...C, ...v }])]) make(name + i, { build: f ? at(['woman', 'woman2'], 1) : at(['man', 'big', 'slim'], 1), skin: at(C.skins, 3, 1), hair: { style: at(f ? C.hairF : C.hairM, 1), color: at(C.hairs, 7, 2) }, top: at(X.tops, 5, 1), bottom: at(X.bottoms, 3), feet: at(X.feet, 1), extras: at(X.extras, 3, 2), ...(!f && i % 4 === 0 ? { beard: { color: at(C.hairs, 7, 2) } } : {}), mood: i % 3 ? 'calm' : 'tired', crowd: true }); cast['walk' + i] = cast['winter' + i];
    }
    /** passers-by dress for the weather */
    ST.crowdSeason = (name) => { for (let i = 0; i < n; i++) cast['walk' + i] = cast[name + i] || cast['winter' + i]; };
    ST.CAST = cast; ST.voices = D.voices; return cast;
  };
  /** the same person with a ski mask on */
  ST.masked = (look, color = 0x26262b) => { const k = look + '_mask'; if (ST.CAST[k]) return ST.CAST[k]; const c = ST.CAST[look], { toque, cap, visor, headset, headphones, turban, scarf, crown, ...rest } = c.extras || {}; return (ST.CAST[k] = { ...c, key: k, hair: { style: 'bald', color: 0x1d1512 }, beard: null, stache: null, extras: { ...rest, mask: color } }); };
  /** Pankaj without the glasses. The kada stays. */
  ST.grown = (look) => { const k = look + '_2'; if (!ST.CAST[k]) { const c = ST.CAST[look], { glasses, thick, lanyard, straps, ...rest } = c.extras || {}; ST.CAST[k] = { ...c, key: k, extras: rest }; } return k; };
  ST.Character = Character; ST.faceTexture = faceTexture;

  /** the suitcase everyone in Sonipat signed off on */
  /** a coffee, and the donuts it came with */
  ST.makeCoffee = () => { const k = new ST.Kit(); k.cyl(0, -0.06, 0.04, 0.045, 0.035, 0.13, 0xf7f2e4); k.cyl(0, -0.02, 0.04, 0.048, 0.043, 0.045, 0x8f2c3a, { ol: 0 }); k.cyl(0, 0.07, 0.04, 0.05, 0.05, 0.02, 0x6b4226); return k.build(); };
  ST.makeDonuts = () => { const k = new ST.Kit(); k.box(0, -0.12, 0.05, 0.3, 0.09, 0.22, 0xf3b429); k.box(0, -0.03, 0.05, 0.31, 0.02, 0.23, 0x6b4226); return k.build(); };
  ST.makeSuitcase = () => {
    const c = 0x4b4d5b, P = [part(G.box(0.4, 0.62, 0.25), c, { p: [0, 0.4, 0] })];
    for (const y of [0.24, 0.4, 0.56]) P.push(part(G.box(0.415, 0.028, 0.265), 0x35363f, { p: [0, y, 0], ol: 0.4 }));
    for (const x of [-1, 1]) { P.push(part(G.box(0.03, 0.3, 0.03), 0x232126, { p: [x * 0.085, 0.84, -0.06], ol: 0.7 })); for (const z of [-1, 1]) P.push(part(G.cyl(0.035, 0.035, 0.05, 10), 0x232126, { p: [x * 0.14, 0.045, z * 0.08], r: [0, 0, PI / 2], ol: 0.6 })); }
    P.push(part(G.box(0.22, 0.045, 0.04), 0x232126, { p: [0, 0.99, -0.06], ol: 0.7 }));
    const m = ST.inked(P, { ink: ST.mat.inkThin, mat: ST.mat.car }), leaf = new T.Mesh(new T.PlaneGeometry(0.15, 0.15), ST.toon({ vertexColors: false, map: ST.leafTexture() })); leaf.position.set(0.07, 0.48, 0.1335); m.add(leaf); return m;
  };
  let leafTex; ST.leafTexture = () => leafTex || (leafTex = ST.canvas(128, 128, (g) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, 128, 128); ST.drawLeaf(g, 64, 66, 46, '#d0201f'); g.strokeStyle = '#2a170c'; g.lineWidth = 5; g.strokeRect(2, 2, 124, 124); }));
  /** a maple leaf */
  ST.drawLeaf = (g, x, y, r, c) => {
    const P = [[0, -1], [0.17, -0.66], [0.4, -0.78], [0.32, -0.28], [0.56, -0.48], [0.64, -0.32], [0.98, -0.38], [0.86, -0.08], [1, 0.02], [0.46, 0.4], [0.52, 0.58], [0.07, 0.5], [0.09, 1], [-0.09, 1], [-0.07, 0.5]];
    g.fillStyle = c; g.beginPath(); for (const [a, b] of P) g.lineTo(x + a * r, y + b * r); for (const [a, b] of P.slice(1, 11).reverse()) g.lineTo(x - a * r, y + b * r); g.closePath(); g.fill();
  };
})();

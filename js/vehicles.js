/* Things with wheels: how they look and how they drive. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, damp, wrap, g: G, part, merge } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2;
  const hex = (s) => parseInt(s.slice(1), 16), soft = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k), shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex();
  const GLASS = 0x2c4456, TRIM = 0x232126;

  // ---------------------------------------------------------------- shapes
  /** a rounded tube through sections [along, bottom, top, half width] */
  const loft = (S, sq = 0.42, n = 22) => ST.surface((u, v) => {
    const f = v * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), t = f - i, a = S[i], b = S[i + 1], q = (k) => lerp(a[k], b[k], t), ang = u * PI * 2, c = soft(Math.cos(ang), sq), s = soft(Math.sin(ang), sq);
    return [q(3) * c, (q(1) + q(2)) / 2 + ((q(2) - q(1)) / 2) * s, q(0)];
  }, n, S.length - 1, true);
  /** rounded upright rings [height, half width, z from, z to] */
  const house = (S, sq = 0.4, n = 24) => ST.surface((u, v) => {
    const f = v * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), t = f - i, a = S[i], b = S[i + 1], q = (k) => lerp(a[k], b[k], t), ang = u * PI * 2;
    return [q(1) * soft(Math.cos(ang), sq), q(0), (q(2) + q(3)) / 2 + ((q(3) - q(2)) / 2) * soft(Math.sin(ang), sq)];
  }, n, S.length - 1, false);
  ST.loft = loft;
  const box = (x, y, z, w, h, d, c, o = {}) => part(G.box(1, 1, 1), c, { p: [x, y, z], s: [w, h, d], ...o });
  const lamp = (x, y, z, w, h, c, glow) => part(G.ball(1, 10, 8), c, { p: [x, y, z], s: [w, h, 0.05], glow, ol: 0.5 });

  const BODY = {
    car(S, c) { return carlike(S, c, false); }, pickup(S, c) { return carlike(S, c, true); },
    van(S, c) {
      const [L, W, H] = S.size, l = L / 2, w = W / 2, y = 0.3, P = [part(house([[y, w * 0.6, -l + 0.3, l - 0.3], [y + 0.02, w * 0.97, -l + 0.03, l - 0.05], [y + 0.25, w, -l, l], [H * 0.4, w, -l, l - 0.05], [H * 0.5, w * 0.99, -l, l - 0.62], [H * 0.93, w * 0.93, -l + 0.05, l - 1.62], [H * 0.985, w * 0.84, -l + 0.16, l - 1.78], [H, 0.01, -0.6, -0.6]], 0.24, 30), c)];
      P.push(part(ST.surface((u, v) => [lerp(-w * 0.78, w * 0.78, u), lerp(H * 0.89, H * 0.54, v), lerp(l - 1.53, l - 0.71, v) + 0.035], 4, 3, true), GLASS, { ol: 0 }));
      for (const s of [-1, 1]) P.push(box(s * w * 0.965, H * 0.7, l - 1.75, 0.05, H * 0.26, 0.85, GLASS, { ol: 0.3, r: [0, 0, s * 0.06] }), part(G.cyl(0.42, 0.42, 0.03, 18), 0x17151b, { p: [s * (w - 0.002), 0.36, l * 0.62], r: [0, 0, HALF], ol: 0 }), part(G.cyl(0.42, 0.42, 0.03, 18), 0x17151b, { p: [s * (w - 0.002), 0.36, -l * 0.62], r: [0, 0, HALF], ol: 0 }), box(s * (w + 0.09), H * 0.6, l - 1.15, 0.17, 0.22, 0.1, TRIM, { ol: 0.7 })); trim(P, S, l, w, y); P.push(box(0, H * 0.55, -l - 0.01, 0.03, H * 0.7, 0.02, shade(c, 0.6), { ol: 0 })); return P;
    },
    truck(S) {
      const [L, W, H] = S.size, l = L / 2, w = W / 2, c = S.cab ? parseInt(S.cab.slice(1), 16) : [0xb9242c, 0x2b5a80, 0x3f5a48, 0xf0792b][(Math.random() * 4) | 0], P = [];
      P.push(part(G.rbox(W, H - 0.95, L - 3.6, 0.22), 0xf3f1ea, { p: [0, (H - 0.95) / 2 + 0.95, -1.75] })); P.push(box(0, 0.86, -1.6, W * 0.7, 0.2, L - 3.4, 0x4a4f57)); for (const s of [-1, 1]) P.push(box(s * (w + 0.01), H * 0.62, -1.75, 0.02, 0.5, L - 4.2, c, { ol: 0 }));
      P.push(part(loft([[l - 2.9, 0.5, H * 0.86, 0.02], [l - 2.9, 0.5, H * 0.86, w * 0.92], [l - 1.4, 0.5, H * 0.84, w * 0.92], [l - 0.9, 0.5, H * 0.5, w * 0.86], [l - 0.1, 0.5, H * 0.44, w * 0.8], [l, 0.6, H * 0.38, w * 0.7], [l, 0.7, H * 0.3, 0.02]], 0.36), c)); P.push(part(ST.surface((u, v) => [lerp(-w * 0.74, w * 0.74, u), lerp(H * 0.8, H * 0.52, v), lerp(l - 1.36, l - 0.92, v) + 0.03], 4, 3, true), GLASS, { ol: 0 })); for (const s of [-1, 1]) { P.push(box(s * w * 0.925, H * 0.65, l - 1.95, 0.03, 0.7, 0.8, GLASS, { ol: 0.3 })); P.push(part(G.cyl(0.09, 0.09, 2, 8), 0xc9d2d6, { p: [s * w * 0.9, H * 0.75, l - 3] })); }
      lights(P, l, w * 0.8, 1.02, 0.17); tails(P, -l + 0.03, w * 0.86, 0.95); P.push(box(0, 0.58, l - 0.02, W * 0.86, 0.3, 0.16, 0xc9d2d6)); P.push(box(0, 1.05, l + 0.0, W * 0.44, 0.5, 0.06, 0xc9d2d6, { ol: 0.5 })); return P;
    },
    bus(S, c) {
      const [L, W, H] = S.size, l = L / 2, w = W / 2, P = [part(G.rbox(W, H - 0.35, L, 0.45), c, { p: [0, (H - 0.35) / 2 + 0.35, 0] }), part(G.rbox(W - 0.1, 0.12, L - 0.2, 0.4), 0xf3f1ea, { p: [0, H + 0.04, 0] })];
      for (const s of [-1, 1]) { P.push(box(s * (w + 0.005), H * 0.62, -0.1, 0.03, H * 0.34, L - 1.2, GLASS, { win: { style: 5, nx: 1, nz: 8, ny: 1, seed: 3 }, ol: 0.3 })); P.push(box(s * (w + 0.008), H * 0.32, 0, 0.02, 0.16, L - 0.8, 0xf3f1ea, { ol: 0 })); } P.push(box(0, H * 0.6, l + 0.005, W * 0.86, H * 0.4, 0.03, GLASS, { ol: 0.3 }), box(0, H * 0.9, l + 0.02, W * 0.66, 0.28, 0.04, 0xffb43a, { glow: 1.3, ol: 0.3 }), box(0, H * 0.62, -l - 0.005, W * 0.7, H * 0.26, 0.03, GLASS, { ol: 0.3 })); lights(P, l, w * 0.8, 0.8, 0.14); tails(P, -l, w * 0.84, 0.9); return P;
    },
    tram(S, c) {
      const [L, W, H] = S.size, l = L / 2, w = W / 2, P = []; for (const z of [-1, 1]) P.push(part(G.rbox(W, H - 0.55, l - 0.35, 0.5), c, { p: [0, (H - 0.55) / 2 + 0.25, z * (l / 2 + 0.17)] }), part(G.rbox(W - 0.2, 0.22, l - 0.6, 0.45), 0xf3f1ea, { p: [0, H - 0.2, z * (l / 2 + 0.17)] })); P.push(part(G.rbox(W * 0.9, H - 0.7, 1, 0.2), 0x35353b, { p: [0, H / 2, 0] }));
      for (const s of [-1, 1]) for (const z of [-1, 1]) { P.push(box(s * (w + 0.005), H * 0.6, z * (l / 2 + 0.17), 0.03, H * 0.34, l - 1.5, GLASS, { win: { style: 5, nx: 1, nz: 5, ny: 1, seed: 5 }, ol: 0.3 })); P.push(box(s * (w + 0.008), H * 0.34, z * (l / 2 + 0.17), 0.02, 0.24, l - 0.6, 0xf3f1ea, { ol: 0 })); }
      for (const z of [-1, 1]) P.push(box(0, H * 0.58, z * (l + 0.005), W * 0.76, H * 0.4, 0.03, GLASS, { ol: 0.3 }), box(0, H * 0.86, z * (l + 0.02), W * 0.5, 0.26, 0.04, 0xffb43a, { glow: 1.3, ol: 0.3 })); P.push(part(G.cyl(0.05, 0.05, 1.9, 6), 0x35353b, { p: [0, H + 0.6, -1], r: [0.7, 0, 0] }), box(0, H + 1.3, -1.7, 1.3, 0.06, 0.12, 0x35353b)); lights(P, l, w * 0.7, 0.75, 0.13); tails(P, -l, w * 0.76, 0.75); return P;
    },
    plow(S, c) {
      const [L, W, H] = S.size, l = L / 2, w = W / 2, P = [box(0, 0.8, -0.2, W * 0.6, 0.3, L - 1, 0x35353b)]; P.push(part(loft([[l - 2.9, 0.7, H * 0.94, 0.02], [l - 2.9, 0.7, H * 0.94, w * 0.92], [l - 1.6, 0.7, H * 0.92, w * 0.92], [l - 1.2, 0.7, H * 0.56, w * 0.86], [l - 0.5, 0.7, H * 0.5, w * 0.8], [l - 0.45, 0.8, H * 0.4, 0.02]], 0.34), c)); P.push(part(ST.surface((u, v) => [lerp(-w * 0.74, w * 0.74, u), lerp(H * 0.88, H * 0.6, v), lerp(l - 1.58, l - 1.22, v) + 0.03], 4, 3, true), GLASS, { ol: 0 }));
      P.push(part(G.rbox(W * 0.96, 1.5, L - 3.6, 0.2), 0x8d9299, { p: [0, 1.75, -1.6] }), part(G.ball(1, 14, 8), 0xe9e3d4, { p: [0, 2.35, -1.6], s: [w * 0.8, 0.5, (L - 4) / 2], ol: 0.6 })); P.push(part(ST.surface((u, v) => { const a = lerp(-0.5, 1.25, v); return [lerp(-w * 1.18, w * 1.18, u), 0.12 + Math.sin(a) * 0.62 + 0.34, l + 0.52 - Math.cos(a) * 0.5]; }, 6, 7), 0xf3b429), part(ST.surface((u, v) => { const a = lerp(-0.5, 1.25, v); return [lerp(-w * 1.18, w * 1.18, u), 0.12 + Math.sin(a) * 0.62 + 0.34, l + 0.46 - Math.cos(a) * 0.5]; }, 6, 7, true), 0xb98418, { ol: 0 }));
      P.push(part(G.cyl(0.14, 0.16, 0.22, 10), 0xffa82a, { p: [0, H * 0.94 + 0.1, l - 2.3], glow: 2.4 })); lights(P, l - 0.46, w * 0.7, 1.35, 0.13); tails(P, -l + 0.2, w * 0.8, 1.1); for (const s of [-1, 1]) P.push(box(s * w * 0.925, H * 0.72, l - 2.2, 0.03, 0.6, 0.8, GLASS, { ol: 0.3 })); return P;
    },
    bike() {
      const P = [], bar = (a, b, r, c) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(); P.push(part(G.cyl(r, r, L, 7), c, { m: new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), ol: 0.6 })); }, c = 0x2f7f8f, k = 0x35353b;
      bar([0, 0.34, -0.56], [0, 0.4, -0.05], 0.028, c); bar([0, 0.4, -0.05], [0, 0.9, -0.24], 0.032, c); bar([0, 0.4, -0.05], [0, 0.82, 0.38], 0.045, c); bar([0, 0.34, -0.56], [0, 0.72, -0.2], 0.022, c); bar([0, 0.95, 0.34], [0, 0.34, 0.6], 0.03, k); bar([0, 0.95, 0.34], [0, 1.06, 0.3], 0.026, k); bar([-0.29, 1.08, 0.22], [0, 1.07, 0.32], 0.02, k); bar([0.29, 1.08, 0.22], [0, 1.07, 0.32], 0.02, k); P.push(part(G.ball(1, 12, 8), k, { p: [0, 0.95, -0.26], s: [0.11, 0.045, 0.15] }), box(0, 0.62, 0.17, 0.09, 0.34, 0.11, 0xf0792b, { r: [-0.72, 0, 0], ol: 0.6 }));
      bar([0, 0.72, -0.35], [0, 0.72, -0.78], 0.02, k); bar([0, 0.34, -0.56], [0, 0.72, -0.7], 0.018, k); P.push(part(G.ball(0.055, 10, 8), 0xfff2cc, { p: [0, 0.95, 0.44], glow: 2 }), part(G.ball(0.035, 8, 6), 0xff3b2f, { p: [0, 0.7, -0.8], glow: 1.6 })); P.push(part(G.cyl(0.09, 0.09, 0.05, 12), k, { p: [0, 0.38, -0.05], r: [0, 0, HALF] })); for (const s of [-1, 1]) P.push(box(s * 0.12, 0.38 - s * 0.14, -0.05 + s * 0.02, 0.1, 0.025, 0.07, k, { ol: 0.5 })); return P;
    },
  };
  const lights = (P, z, x, y, r) => { for (const s of [-1, 1]) P.push(lamp(s * x, y, z, r * 1.25, r, 0xfff2cc, 1.7)); };
  const tails = (P, z, x, y) => { for (const s of [-1, 1]) P.push(lamp(s * x, y, z, 0.15, 0.1, 0xb01c1c, 0.8)); };
  const trim = (P, S, l, w, y) => { P.push(box(0, y + 0.12, l - 0.03, w * 1.8, 0.16, 0.14, 0x3b3a3d, { ol: 0.6 }), box(0, y + 0.14, -l + 0.03, w * 1.8, 0.18, 0.14, 0x3b3a3d, { ol: 0.6 }), box(0, y + 0.18, -l - 0.05, 0.42, 0.16, 0.02, 0xf3f1ea, { ol: 0.4 })); lights(P, l - 0.02, w * 0.72, y + 0.36, 0.13); tails(P, -l + 0.0, w * 0.76, y + 0.42); };
  const carlike = (S, c, bed) => {
    const [L, W, H] = S.size, l = L / 2, w = W / 2, y = 0.26 + (S.lift || 0), belt = y + (H - y) * 0.52, hood = belt - 0.05, zf = l - S.hood, zr = -l + S.trunk, P = [];
    P.push(part(loft([[-l, y + 0.2, belt - 0.24, 0.02], [-l, y + 0.1, belt - 0.12, w * 0.86], [-l + 0.12, y + 0.02, belt - 0.03, w * 0.95], [zr, y, belt, w], [0, y, belt, w], [zf, y, belt, w], [l - 0.5, y, hood - 0.05, w * 0.97], [l - 0.12, y + 0.02, hood - 0.16, w * 0.9], [l, y + 0.1, hood - 0.26, w * 0.8], [l, y + 0.18, hood - 0.34, 0.02]], 0.36, 26), c));
    // cabin: glass all round, painted roof and pillars
    const t = 0.02, rf = zf - 0.62, rr = bed ? zr + 0.12 : S.trunk < 0.3 ? zr + 0.3 : zr + 0.52, cw = w * 0.92, rw = w * 0.76; P.push(part(house([[belt - 0.04, cw, zr + t, zf + 0.06], [H - 0.06, rw, rr, rf], [H - 0.05, 0.01, (rr + rf) / 2, (rr + rf) / 2]]), GLASS, { ol: 0.5 }));
    P.push(part(house([[H - 0.1, rw * 1.03, rr - 0.03, rf + 0.03], [H - 0.02, rw * 0.98, rr, rf], [H, rw * 0.8, rr + 0.2, rf - 0.2], [H + 0.005, 0.01, (rr + rf) / 2, (rr + rf) / 2]]), c));
    const post = (x0, z0, x1, z1, r) => { const A = new V3(x0, belt - 0.05, z0), B = new V3(x1, H - 0.06, z1), d = B.clone().sub(A), q = d.length(); for (const s of [-1, 1]) { const a = A.clone(), b = B.clone(); a.x *= s; b.x *= s; const e = b.clone().sub(a); P.push(part(G.box(1, 1, 1), c, { m: new T.Matrix4().compose(a.add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), e.normalize()), new V3(0.06, q, r)), ol: 0 })); } };
    post(cw * 0.93, zf - 0.05, rw * 0.94, rf - 0.06, 0.09); post(cw * 0.93, zr + 0.12, rw * 0.94, rr + 0.08, 0.13); post(cw + 0.012, (zf + zr) / 2 + 0.02, rw + 0.012, (rf + rr) / 2, 0.1);
    if (bed) P.push(box(0, belt - 0.02, (zr - l) / 2 - 0.02, W * 0.82, 0.08, S.trunk - 0.36, 0x2b2a2e, { ol: 0 }));
    for (const s of [-1, 1]) { for (const z of [l * 0.62, -l * 0.6]) P.push(part(G.cyl(0.41 + (S.lift || 0) * 0.4, 0.41 + (S.lift || 0) * 0.4, 0.03, 18), 0x17151b, { p: [s * (w - 0.002), 0.34 + (S.lift || 0) * 0.4, z], r: [0, 0, HALF], ol: 0 })); P.push(box(s * (w + 0.09), belt + 0.06, zf - 0.22, 0.17, 0.12, 0.1, c, { ol: 0.7 })); P.push(box(s * (w + 0.004), belt - 0.17, (zf + zr) / 2 - 0.12, 0.02, 0.035, 0.18, TRIM, { ol: 0 }), box(s * (w + 0.002), (belt + y) / 2 + 0.02, (zf + zr) / 2 + 0.02, 0.012, (belt - y) * 0.74, 0.025, shade(c, 0.6), { ol: 0 })); }
    trim(P, S, l, w, y); P.push(box(0, y + 0.36, l - 0.0, w * 0.86, 0.13, 0.05, TRIM, { ol: 0.3 }));
    if (S.extra === 'taxi') P.push(part(G.rbox(0.62, 0.2, 0.24, 0.08), 0xfff2cc, { p: [0, H + 0.1, (rf + rr) / 2 + 0.2], glow: 1.6 }));
    if (S.extra === 'spoiler') { P.push(box(0, H + 0.02, -L / 2 + 0.5, w * 1.9, 0.07, 0.42, 0x2b2b30)); for (const s of [-1, 1]) P.push(box(s * w * 0.6, H - 0.22, -L / 2 + 0.5, 0.07, 0.26, 0.2, 0x2b2b30), box(s * w * 0.6, H + 0.05, -L / 2 + 0.5, 0.16, 0.06, 0.44, 0x8d9299, { ol: 0 })); }
    if (S.extra === 'police') { P.push(part(G.rbox(1.1, 0.13, 0.26, 0.08), TRIM, { p: [0, H + 0.07, (rf + rr) / 2 + 0.1] }), box(-0.3, H + 0.13, (rf + rr) / 2 + 0.1, 0.42, 0.1, 0.22, 0xff3b2f, { glow: 1.6 }), box(0.3, H + 0.13, (rf + rr) / 2 + 0.1, 0.42, 0.1, 0.22, 0x3b7fff, { glow: 1.6 })); for (const s of [-1, 1]) P.push(box(s * (w + 0.003), y + 0.3, 0, 0.012, 0.16, L * 0.62, 0x1f3a5f, { ol: 0 })); }
    if (S.old) { P.push(box(w * 0.5, belt - 0.035, l - 0.8, 0.5, 0.012, 0.4, 0x8f6a50, { ol: 0 }), box(-w - 0.003, y + 0.34, -l * 0.25, 0.012, 0.2, 0.5, 0x8a5b4a, { ol: 0 }), part(G.ball(1, 10, 6), 0xf0792b, { p: [0, belt + 0.02, zr + 0.42], s: [0.12, 0.05, 0.06], ol: 0.4 })); }
    return P;
  };
  ST.BODY = BODY;
  const WHEELS = (S) => { if (S.wheels) return S.wheels; const [L, W] = S.size, l = L / 2, w = W / 2, lift = (S.lift || 0) * 0.4; switch (S.body) { case 'bike': return [[0, -0.56, 0.33, 0], [0, 0.6, 0.33, 1]]; case 'truck': return [[-1, 1], [1, 1]].flatMap(([s]) => [[s * w * 0.84, l - 0.95, 0.5, 1], [s * w * 0.84, -l + 1, 0.5, 0], [s * w * 0.84, -l + 2.15, 0.5, 0], [s * w * 0.84, l - 3.2, 0.5, 0]]); case 'bus': return [-1, 1].flatMap((s) => [[s * w * 0.88, l - 2.4, 0.47, 1], [s * w * 0.88, -l + 2.6, 0.47, 0]]); case 'tram': return [-1, 1].flatMap((s) => [[s * w * 0.6, l - 1.8, 0.33, 0], [s * w * 0.6, l - 3.4, 0.33, 0], [s * w * 0.6, -l + 1.8, 0.33, 0], [s * w * 0.6, -l + 3.4, 0.33, 0]]); case 'plow': return [-1, 1].flatMap((s) => [[s * w * 0.84, l - 1.15, 0.52, 1], [s * w * 0.84, -l + 1.3, 0.52, 0]]); case 'van': return [-1, 1].flatMap((s) => [[s * (w - 0.035), l * 0.62, 0.35, 1], [s * (w - 0.035), -l * 0.62, 0.35, 0]]); default: return [-1, 1].flatMap((s) => [[s * (w - 0.035), l * 0.62, 0.34 + lift, 1], [s * (w - 0.035), -l * 0.6, 0.34 + lift, 0]]); } };

  const _p = new V3();
  const geos = {}, bodyGeo = (id, S, c) => { const k = id + c; return geos[k] || (geos[k] = merge(BODY[S.body](S, c))); };
  const MAX = 72;

  /** Shared wheels, headlight beams and brake lights for every vehicle, drawn together. */
  class Fleet {
    constructor(scene, world, data, fx) {
      this.scene = scene; this.w = world; this.data = data; this.fx = fx; this.list = [];
      const tyre = merge([part(G.cyl(1, 1, 0.62, 20), 0x232126, { r: [0, 0, HALF] }), ...[-1, 1].flatMap((s) => [part(G.cyl(0.62, 0.62, 0.03, 16), 0xb9c0c4, { p: [s * 0.32, 0, 0], r: [0, 0, HALF], ol: 0.2 }), part(G.box(0.03, 0.3, 1.1), 0x7d838c, { p: [s * 0.335, 0, 0], ol: 0 }), part(G.box(0.03, 1.1, 0.3), 0x7d838c, { p: [s * 0.335, 0, 0], ol: 0 })])]);
      const spokes = []; for (let i = 0; i < 6; i++) spokes.push(part(G.box(0.02, 1.8, 0.025), 0xc9d2d6, { r: [(i * PI) / 6, 0, 0], ol: 0 })); const thin = merge([part(G.ring(0.92, 0.08, 8, 28), 0x232126, { r: [0, HALF, 0] }), part(G.cyl(0.1, 0.1, 0.24, 8), 0x8d9299, { r: [0, 0, HALF], ol: 0.4 }), ...spokes]);
      const inst = (g, m, n, ink) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; scene.add(i); if (ink) { const l = new T.InstancedMesh(g, ink, n); l.instanceMatrix = i.instanceMatrix; l.frustumCulled = false; l.count = 0; scene.add(l); i.line = l; } return i; };
      this.tyres = inst(tyre, ST.mat.car, MAX * 5, ST.mat.inkCar); this.tyres.castShadow = true; this.thin = inst(thin, ST.mat.car, 40, ST.mat.inkThin);
      const tex = ST.canvas(64, 128, (g) => { const q = g.createRadialGradient(32, 100, 2, 32, 74, 62); q.addColorStop(0, 'rgba(255,240,200,.8)'); q.addColorStop(0.5, 'rgba(255,232,180,.3)'); q.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 128); g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 64, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.3, '#000'); e.addColorStop(0.7, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, 64, 128); const u = g.createLinearGradient(0, 100, 0, 128); u.addColorStop(0, '#000'); u.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = u; g.fillRect(0, 0, 64, 128); });
      this.beam = inst(new T.PlaneGeometry(1, 1).rotateX(-HALF).rotateY(PI), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), MAX); this.beam.renderOrder = 3;
      this.brake = inst(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xff2a1a }), MAX * 2);
    }
    spawn(id, o = {}) { const v = new Vehicle(this, id, o); this.list.push(v); return v; }
    remove(v) { const i = this.list.indexOf(v); if (i >= 0) this.list.splice(i, 1); v.free(); }
    /** nearest vehicle to a point, by the distance to its side */
    nearest(x, z, y, r, test) { let b = null, bd = r; for (const v of this.list) { if (Math.abs(v.pos.y - y) > 2 || (test && !test(v))) continue; const d = v.gap(x, z); if (d < bd) { bd = d; b = v; } } return b; }
    /** draw wheels and lights for everything near the camera */
    draw(cam) {
      let n = 0, k = 0, b = 0, r = 0; const m = this._m || (this._m = new T.Matrix4()), q = this._q || (this._q = new T.Matrix4()), night = ST.night.value;
      for (const v of this.list) {
        const d = Math.hypot(v.pos.x - cam.x, v.pos.z - cam.z); const inIt = d < 9 && cam.y < v.pos.y + v.spec.size[2] + 0.2 && v.gap(cam.x, cam.z) < 0.25; /* a bus drove through the camera */ v.mesh.visible = d < 420 && !inIt; v.line.visible = d < 120 && !inIt; if (d > 260) continue; v.root.updateMatrixWorld();
        const M = v.bike ? this.thin : this.tyres, max = v.bike ? 40 : MAX * 5; for (const [x, z, R, st] of v.wheels) { const i = v.bike ? k : n; if (i >= max) break; m.makeRotationX(v.spin / R); if (st) m.premultiply(q.makeRotationY(-v.steer * 0.5)); m.scale(_p.set(v.bike ? R * (v.spec.fat || 1) : R * (R > 0.4 ? 0.62 : 0.58), R, R)); m.setPosition(x, R, z); m.premultiply(v.chassis.matrixWorld); M.setMatrixAt(i, m); if (v.bike) k++; else n++; }
        const lit = (night > 0.2 || this.w.grey > 0.6) && (v.driver || v.on) && !v.spec.air; if (lit && d < 140) { const L = v.spec.size[0] / 2, f = v.bike ? 6 : 11; m.makeScale(v.bike ? 2.6 : v.spec.size[1] * 2.6, 1, f); m.setPosition(0, 0.1, L + f / 2 - 0.1); m.premultiply(v.root.matrixWorld); this.beam.setMatrixAt(b++, m); }
        if (v.braking && !v.bike && !v.spec.air && d < 160) { const [L, W, H] = v.spec.size, big = H > 2.6; for (const s of [-1, 1]) { m.makeScale(0.17, 0.11, 0.05); m.setPosition(s * W * 0.38, big ? 0.95 : 0.26 + (v.spec.lift || 0) + 0.42, -L / 2 - 0.03); m.premultiply(v.chassis.matrixWorld); this.brake.setMatrixAt(r++, m); } }
      }
      for (const [i, c] of [[this.tyres, n], [this.thin, k], [this.beam, b], [this.brake, r]]) { i.count = c; i.instanceMatrix.needsUpdate = true; if (i.line) i.line.count = c; } this.beam.material.opacity = clamp(night + this.w.grey * 0.4, 0, 0.85);
    }
  }

  class Vehicle {
    constructor(fleet, id, o) {
      const S = (this.spec = fleet.data.types[id]), paints = S.paint || fleet.data.paint; this.fleet = fleet; this.w = fleet.w; this.id = id; this.bike = !!S.bike; this.open = !!(S.bike || S.boat || S.cart); this.color = o.color !== undefined ? o.color : hex(paints[(Math.random() * paints.length) | 0]);
      this.root = new T.Group(); this.chassis = new T.Group(); this.root.add(this.chassis); this.geo = bodyGeo(id, S, this.color); this.mesh = new T.Mesh(this.geo, ST.mat.car); this.line = new T.Mesh(this.geo, this.bike ? ST.mat.inkThin : ST.mat.inkCar); this.mesh.castShadow = this.mesh.receiveShadow = true; this.chassis.add(this.mesh, this.line);
      if (!this.open || S.cart) { const s = new T.Mesh(G.box(1, 0.02, 1), Vehicle.shadowMat || (Vehicle.shadowMat = new T.MeshBasicMaterial({ color: 0x1a1420, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -40 }))); s.scale.set(S.size[1] * 0.95, 1, S.size[0] * 0.95); s.position.y = 0.03; s.renderOrder = 1; this.root.add(s); this.shade = s; } if (S.air) ST.airframe(this); if (S.tank) ST.turret(this);
      this.wheels = WHEELS(S); this.pos = new V3(); this.yaw = 0; this.vel = new V3(); this.spin = 0; this.steer = 0; this.vy = 0; this.hp = 100; this.lean = 0; this.pitch = 0; this.roll = 0; this.av = 0; this.top = S.top / 3.6; this.driver = null; this.on = false; this.hurt = 0; this.hw = S.size[1] / 2; this.hl = S.size[0] / 2;
      const n = Math.max(2, Math.ceil(S.size[0] / S.size[1])); this.circles = Array.from({ length: this.bike ? 1 : n }, (_, i) => (this.bike ? 0 : lerp(-this.hl + this.hw * 0.92, this.hl - this.hw * 0.92, i / (n - 1)))); fleet.scene.add(this.root); if (o.x !== undefined) this.place(o.x, o.z, o.yaw || 0, o.y);
    }
    place(x, z, yaw, y) { this.pos.set(x, y === undefined ? this.w.ground(x, z, 0) : y, z); this.yaw = yaw; this.vel.set(0, 0, 0); this.vy = 0; this.steer = 0; this.sync(); }
    get speed() { return this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw); }
    get kmh() { return Math.abs(this.speed) * 3.6; }
    /** a point in the car's own space, in the world */
    at(x, z, out = new V3()) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return out.set(this.pos.x + x * c + z * s, this.pos.y, this.pos.z - x * s + z * c); }
    gap(x, z) { const dx = x - this.pos.x, dz = z - this.pos.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw), u = Math.abs(dx * c - dz * s) - this.hw, v = Math.abs(dx * s + dz * c) - this.hl; return Math.hypot(Math.max(0, u), Math.max(0, v)); }

    /** a new colour. It also fixes the dents, or at least covers them. */
    repaint(c) { if (this.own) { this.own.dispose(); this.own = null; } this.color = c; this.geo = bodyGeo(this.id, this.spec, c); this.mesh.geometry = this.line.geometry = this.geo; }
    /** drive for one step. gas and turn run from -1 to 1. */
    drive(dt, gas, turn, hand, o = {}) {
      if (this.spec.boat) { this.sail(dt, gas, turn, hand); return; }
      const S = this.spec, W = this.w, s = Math.sin(this.yaw), c = Math.cos(this.yaw), f = this.vel.x * s + this.vel.z * c;
      const road = this.pos.y > 0.4 || W.map.onRoad(this.pos.x, this.pos.z, 0) || W.paved(this.pos.x, this.pos.z), off = S.off || 0, slick = lerp(W.grip, 1, 0.45) * (W.weather === 'storm' ? 0.82 : 1) * (road ? 1 : lerp(0.72, 0.96, off)) * (o.grip || 1); this.road = road;
      const top = this.top * (road ? 1 : lerp(0.42, 0.84, off)) * (this.hp < 25 ? 0.6 : 1) * (o.boost || 1), rev = -Math.min(9, this.top * 0.35); let a = 0; this.braking = false;
      if (this.sunk) gas = 0;
      if (gas > 0) a = f < -0.5 ? ((this.braking = true), 14 * slick) : S.accel * (this.kick || 1) * gas * (0.35 + 0.65 * slick) * Math.max(0, 1 - Math.pow(Math.max(0, f) / top, 1.6)); else if (gas < 0) a = f > 0.6 ? ((this.braking = true), -15 * slick * -gas) : -S.accel * 0.7 * Math.max(0, 1 - f / rev);
      a -= f * (road ? 0.12 : lerp(0.5, 0.2, off)) + (gas === 0 ? Math.sign(f) * Math.min(Math.abs(f) * 2, 1.6) : 0); if (hand) { a -= Math.sign(f) * Math.min(Math.abs(f) * 4, 7 * slick); this.braking = true; } if (f > top) a -= (f - top) * 1.2;
      let nf = f + a * dt; if (gas < 0 && f > 0.6 && nf < 0) nf = 0; if (Math.abs(nf) < 0.05 && gas === 0) nf = 0;
      const v = Math.abs(nf), max = lerp(0.62, this.bike ? 0.2 : 0.085, clamp(v / (this.top * 0.72), 0, 1)); this.steer = damp(this.steer, turn, turn === 0 ? 9 : 5.5, dt);
      const yr = ((nf / (this.bike ? 1.15 : S.size[0] * 0.62)) * (1 - Math.min(0.7, (this.up || 0) * 1.6))) * Math.tan(this.steer * max) * -1, hold = S.grip * (this.sticky || 1) * slick * (hand ? 0.22 : 1); // turning right is a smaller yaw here
      this.av = damp(this.av, hand ? yr * 1.7 : yr, hand ? 3 : 9, dt); this.yaw = wrap(this.yaw + this.av * dt);
      const s2 = Math.sin(this.yaw), c2 = Math.cos(this.yaw), vx = this.vel.x + (nf - f) * s, vz = this.vel.z + (nf - f) * c, f2 = vx * s2 + vz * c2; let l2 = vx * c2 - vz * s2; this.slip = Math.abs(l2); l2 *= Math.exp(-hold * dt); this.vel.x = f2 * s2 + l2 * c2; this.vel.z = f2 * c2 - l2 * s2; this.spin += f2 * dt;
      this.pitch = damp(this.pitch, clamp(-a * 0.0045, -0.05, 0.06), 6, dt); this.roll = damp(this.roll, this.bike ? clamp(-this.av * f2 * 0.075, -0.6, 0.6) : S.cart ? clamp(this.av * f2 * 0.024, -0.2, 0.2) : clamp(this.av * f2 * 0.0062, -0.075, 0.075), 6, dt); this.move(dt);
    }
    /** move, fall, and bump into things that do not move */
    move(dt) {
      if (this.spec.boat) { this.float(dt); return; }
      const p = this.pos, W = this.w; p.x += this.vel.x * dt; p.z += this.vel.z * dt;
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw); let hit = 0;
      for (const o of this.circles) {
        _p.set(p.x + s * o, p.y, p.z + c * o); const x = _p.x, z = _p.z, col = W.resolve(_p, this.hw * 0.98, p.y + 0.1, 1.4); if (!col) continue;
        const dx = _p.x - x, dz = _p.z - z, L = Math.hypot(dx, dz); if (L < 1e-5) continue; const nx = dx / L, nz = dz / L, vn = this.vel.x * nx + this.vel.z * nz;
        if (col.soft && vn < -1.5) { W.onKnock && W.onKnock(col, -nx, -nz, this); this.vel.multiplyScalar(this.bike ? 0.95 : 0.975); continue; }
        if (col.knock && vn < (this.spec.tank ? -1 : -5.5) && !this.bike) { W.onKnock && W.onKnock(col, -nx, -nz, this); this.vel.multiplyScalar(this.spec.tank ? 0.97 : 0.72); hit = Math.max(hit, -vn * 0.6); this.dent(x - nx * this.hw, z - nz * this.hw, 0.1); continue; }
        p.x += dx; p.z += dz; if (vn < 0) { const e = 1.22; this.vel.x -= vn * nx * e; this.vel.z -= vn * nz * e; this.vel.multiplyScalar(0.985); this.av += clamp((nx * c - nz * s) * -vn * Math.sign(o || 1) * 0.05, -1.4, 1.4); hit = Math.max(hit, -vn); if (vn < -4) this.dent(x - nx * this.hw, z - nz * this.hw, clamp(-vn * 0.014, 0.04, 0.24)); }
      }
      if (hit > 2.5) this.bump(hit, 'wall');
      const g = W.ground(p.x, p.z, p.y); if (p.y > g + 0.25 || this.vy > 0) { this.vy -= 20 * dt; p.y += this.vy * dt; if (p.y <= g) { p.y = g; if (this.vy < -7) this.bump(-this.vy * 0.8, 'ground'); this.vy = 0; } } else { this.tiltTo = clamp((g - p.y) * 0.4, -0.2, 0.2); p.y = damp(p.y, g, 16, dt); this.vy = 0; }
      if (g < -3 && p.y < -1.3) { this.sunk = true; this.vel.multiplyScalar(Math.exp(-2.5 * dt)); p.y = Math.max(p.y, -2.6); }
      this.sync();
    }
    /** something hit us, or we hit it. v: metres per second. */
    bump(v, what, other) { const n = performance.now(); if (n - (this.last || 0) < 120) return; this.last = n; if (v > 5) this.hp = Math.max(0, this.hp - (v - 4) * (this.bike ? 0.6 : 1.3) * (this.tough || 1)); this.hurt = Math.max(this.hurt, v); this.onBump && this.onBump(v, what, other); this.fleet.onBump && this.fleet.onBump(this, v, what, other); }
    /** push the bodywork in around a point */
    dent(x, z, deep) {
      if (this.bike) return; if (!this.own) { this.own = this.geo.clone(); this.mesh.geometry = this.line.geometry = this.own; } const s = Math.sin(this.yaw), c = Math.cos(this.yaw), dx = x - this.pos.x, dz = z - this.pos.z, lx = dx * c - dz * s, lz = dx * s + dz * c, P = this.own.attributes.position, a = P.array, R = 0.95;
      for (let i = 0; i < a.length; i += 3) { const u = a[i] - lx, v = a[i + 2] - lz, d = Math.hypot(u, v); if (d > R) continue; const k = (1 - d / R) * deep * (0.6 + 0.8 * ST.hash2(Math.round(a[i] * 40), Math.round(a[i + 2] * 40))); a[i] = clamp(a[i] - Math.sign(a[i]) * k * Math.min(1, Math.abs(lx) / this.hw + 0.2), -this.hw * 1.1, this.hw * 1.1); a[i + 2] -= Math.sign(lz) * k * Math.min(1, Math.abs(lz) / this.hl); a[i + 1] -= k * 0.12; } P.needsUpdate = true;
    }
    fix() { this.hp = 100; if (this.own) { this.own.dispose(); this.own = null; this.mesh.geometry = this.line.geometry = this.geo; } }
    sync() { this.root.position.copy(this.pos); this.root.rotation.y = this.yaw; const C = this.chassis; C.rotation.set(this.pitch - (this.slope || 0) - (this.up || 0), 0, this.roll); if (this.up > 0) { const z = this.wheels[0][1]; C.position.set(0, -z * Math.sin(this.up), z - z * Math.cos(this.up)); } else if (this.bike) C.position.set(0, 0, 0); else C.position.y = this.rattle ? Math.sin(performance.now() * 0.05) * 0.006 : 0; }
    free() { this.root.removeFromParent(); if (this.own) this.own.dispose(); if (this.rider) this.rider.dispose(); this.gone = true; }
    /** two vehicles overlap: push them apart and share the speed */
    static clash(a, b) {
      const dx0 = b.pos.x - a.pos.x, dz0 = b.pos.z - a.pos.z, far = a.hl + b.hl + 1; if (dx0 * dx0 + dz0 * dz0 > far * far || Math.abs(a.pos.y - b.pos.y) > 2.4) return 0;
      const R = a.hw + b.hw, sa = Math.sin(a.yaw), ca = Math.cos(a.yaw), sb = Math.sin(b.yaw), cb = Math.cos(b.yaw); let deep = 0, nx = 0, nz = 0, px = 0, pz = 0, oa = 0;
      for (const i of a.circles) for (const j of b.circles) { const ax = a.pos.x + sa * i, az = a.pos.z + ca * i, bx = b.pos.x + sb * j, bz = b.pos.z + cb * j, dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz) || 0.01; if (R * 0.98 - d > deep) { deep = R * 0.98 - d; nx = dx / d; nz = dz / d; px = ax + nx * a.hw; pz = az + nz * a.hw; oa = i; } } if (!deep) return 0;
      const ma = a.fixed ? 1e9 : a.spec.mass, mb = b.fixed ? 1e9 : b.spec.mass, k = mb / (ma + mb); a.pos.x -= nx * deep * k; a.pos.z -= nz * deep * k; b.pos.x += nx * deep * (1 - k); b.pos.z += nz * deep * (1 - k);
      const vn = (a.vel.x - b.vel.x) * nx + (a.vel.z - b.vel.z) * nz; if (vn <= 0) return 0.01; const j = (1.25 * vn) / (1 / ma + 1 / mb); a.vel.x -= (j / ma) * nx; a.vel.z -= (j / ma) * nz; b.vel.x += (j / mb) * nx; b.vel.z += (j / mb) * nz;
      const spin = (v, q) => clamp(((px - v.pos.x) * nz - (pz - v.pos.z) * nx) * q * 0.05, -2, 2); a.av += spin(a, vn * k); b.av -= spin(b, vn * (1 - k)); if (vn > 3) { const q = clamp(vn * 0.013, 0.03, 0.22); a.dent(px, pz, q); b.dent(px, pz, q); a.bump(vn * Math.min(1, k * 1.6), 'car', b); b.bump(vn * Math.min(1, (1 - k) * 1.6), 'car', a); } return vn;
    }
  }
  ST.Fleet = Fleet; ST.Vehicle = Vehicle;
})();

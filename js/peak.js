/* Chad Mountain: the hill itself. One big shape for the forest, and one long ribbon for every run, so the jumps are exact. The same table of
   heights draws the ribbon and holds up your feet. Where everything goes: data/chad.json. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, smooth, g: Geo, Kit } = ST, V3 = T.Vector3, PI = Math.PI, HALF = PI / 2, SH = 22, hex = (s) => parseInt(s.slice(1), 16);
  const curve = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x < L[i][0]) { const a = L[i - 1], b = L[i], t = (x - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], t); } return L[L.length - 1][1]; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = ST.hash2; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const cap = { value: 1 }; // how much snow is left on the mountain

  class Peak {
    constructor(map, R) {
      this.map = map; this.R = R; const Z = R.size; this.ox = map.X(R.at[0]); this.oz = map.Z(R.at[1]); this.C = Z.cell; this.U = Z.u; this.V = Z.v; this.nu = Math.round((Z.u * 2) / Z.cell); this.nv = Math.round((Z.v + 20) / Z.cell); this.runs = [];
      this.box = { x0: this.ox - Z.u + 14, x1: this.ox + Z.u - 14, z0: this.oz - Z.edge, z1: this.oz + 60 };
      for (const id in R.runs) this.runs.push(this.trace(id, R.runs[id])); this.field(); for (const r of this.runs) this.table(r); this.index();
    }
    u(x) { return x - this.ox; } v(z) { return this.oz - z; }
    // ---------------------------------------------------------------- the lines down the hill
    trace(id, D) {
      const pts = D.pts, P = [], n = pts.length, at = (i) => pts[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.4); for (let j = 0; j < m; j++) { const t = j / m, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); P.push([f(0), f(1)]); } } P.push(pts[n - 1].slice());
      // the same line, a point every two metres
      const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L[L.length - 1], N = Math.round(len / 2), step = len / N, S = []; let k = 0; for (let i = 0; i <= N; i++) { const s = Math.min(len, i * step); while (k < P.length - 2 && L[k + 1] < s) k++; const t = (s - L[k]) / (L[k + 1] - L[k] || 1); S.push({ u: lerp(P[k][0], P[k + 1][0], t), v: lerp(P[k][1], P[k + 1][1], t) }); }
      for (let i = 0; i <= N; i++) { const a = S[Math.max(0, i - 2)], b = S[Math.min(N, i + 2)], l = Math.hypot(b.u - a.u, b.v - a.v) || 1; S[i].tu = (b.u - a.u) / l; S[i].tv = (b.v - a.v) / l; } for (let i = 0; i <= N; i++) { const a = S[Math.max(0, i - 6)], b = S[Math.min(N, i + 6)]; S[i].bend = (a.tu * b.tv - a.tv * b.tu) / (12 * step); }
      const r = { id, D, S, step, len, N, half: D.half, top: D.from === 'mid' ? curve(this.R.ridge, pts[0][1]) : this.R.size.top }; this.profile(r); return r;
    }
    /** how high the middle of the run is at every step, and where the jumps stand */
    profile(r) {
      const Q = r.D.drop, all = Q.reduce((a, q) => a + q[0], 0), k = r.len / all, g = []; let s = 0; r.jumps = []; for (const q of Q) { const e = s + q[0] * k; g.push([s, e, q[1] / 100]); if (q[2]) r.jumps.push({ s: e, h: q[2], r: q[3], t: q[4] || 0, kind: q[5] || '' }); s = e; } g[g.length - 1][1] = 1e9;
      const grade = (x) => { for (const q of g) if (x < q[1]) return q[2]; return 0; }, G = []; for (let i = 0; i <= r.N; i++) { let t = 0; for (let j = -7; j <= 7; j++) t += grade(clamp(i * r.step + j, 0, r.len)); G.push(t / 15); } const raw = [0]; for (let i = 1; i <= r.N; i++) raw.push(raw[i - 1] + ((G[i] + G[i - 1]) / 2) * r.step); const f = r.top / raw[r.N]; r.steep = f; r.h = raw.map((q) => r.top - q * f);
    }
    /** a jump, seen from the side. x: metres past the lip */
    bump(j, x) {
      const { h, r, t, kind } = j; if (kind === 'whoops') { if (x < -30 || x > 0) return 0; return h * (0.5 - 0.5 * Math.cos(((x + 30) / 7.5) * PI * 2)); } if (x < -r) return 0; if (x <= 0) return h * Math.pow((x + r) / r, 1.65); if (!kind) return x < 0.35 ? h * (1 - x / 0.35) : 0;
      const down = h * 4.6; if (kind === 'table') return x < t ? h : x < t + down ? h * (1 - smooth(0, 1, (x - t) / down)) : 0; if (x < 0.35) return h * (1 - x / 0.35); if (x < t - 4) return 0; if (x < t) return h * 0.92 * ((x - t + 4) / 4); return x < t + down ? h * 0.92 * (1 - smooth(0, 1, (x - t) / down)) : 0;
    }
    near(r, u, v) { let b = 1e9, k = 0; for (let i = 0; i <= r.N; i += 3) { const q = r.S[i], d = (q.u - u) ** 2 + (q.v - v) ** 2; if (d < b) { b = d; k = i; } } return { d: Math.sqrt(b), i: k }; }
    // ---------------------------------------------------------------- the big shape
    field() {
      const { nu, nv, C } = this, R = this.R, n = (nu + 1) * (nv + 1), H = (this.H = new Float32Array(n)), low = (this.low = new Uint8Array(n)), [pu, pv, pr] = R.size.plateau, top = R.size.top; this.D = new Float32Array(n);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i * C - this.U, v = j * C - 20, a = j * (nu + 1) + i, rough = (noise(u / 85 + 9, v / 85 + 3) - 0.5) * 26 + (noise(u / 31 + 40, v / 31) - 0.5) * 9; let h = curve(R.ridge, v) * (1 - smooth(150, 448, Math.abs(u))); h = Math.max(0, h + rough * clamp(h / 45, 0, 1)); let w = 0, sum = 0, near = 1e9; for (const r of this.runs) { const q = this.near(r, u, v), e = Math.max(0, q.d - r.half); near = Math.min(near, q.d - r.half); const k = Math.exp(-((e / 46) ** 2)); w += k; sum += k * (r.h[q.i] - h); if (q.d < r.half + SH - 14.3 && q.i > 3 && q.i < r.N - 6) low[a] = 1; } h += sum / Math.max(1, w);
        const p = Math.hypot(u - pu, v - pv); h = lerp(top, h, smooth(pr, pr + 46, p)); H[a] = v <= 0 || Math.abs(u) > this.U - 4 || v > this.V - 16 ? 0 : Math.max(0, h); this.D[a] = near;
      }
    }
    /** the big shape without the runs, exactly as its triangles are drawn */
    bulk(u, v) {
      const { C, nu, nv, H } = this, a = clamp((u + this.U) / C, 0, nu - 0.001), b = clamp((v + 20) / C, 0, nv - 0.001), i = a | 0, j = b | 0, f = a - i, g = b - j, k = j * (nu + 1) + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + nu + 1], h11 = H[k + nu + 2]; return f + g < 1 ? h00 + (h10 - h00) * f + (h01 - h00) * g : h11 + (h01 - h11) * (1 - f) + (h10 - h11) * (1 - g);
    }
    /** heights across and along one run */
    table(r) {
      const cols = new Set([0]); for (let d = 0; d <= r.half + 0.01; d += r.half < 8 ? 1.5 : 2.8) cols.add(d).add(-d); for (const e of [r.half, r.half + 3, r.half + 8, r.half + 14, r.half + SH]) cols.add(e).add(-e); r.cols = [...cols].sort((a, b) => a - b);
      const rows = new Set(); for (let i = 0; i <= r.N; i++) rows.add(+(i * r.step).toFixed(2)); for (const j of r.jumps) { const E = j.kind === 'whoops' ? [] : j.kind === 'table' ? [0, j.t] : j.kind === 'gap' ? [0, 0.35, j.t - 4, j.t] : [0, 0.35]; for (const e of E) rows.add(+(j.s + e).toFixed(2)); for (let x = j.kind === 'whoops' ? -30 : -j.r; x < 0; x += 1) rows.add(+(j.s + x).toFixed(2)); } r.rows = [...rows].filter((s) => s >= 0 && s <= r.len + 0.01).sort((a, b) => a - b).filter((s, i, L) => !i || s - L[i - 1] > 0.12);
      const nc = r.cols.length, T0 = (r.T = new Float32Array(r.rows.length * nc)), wide = r.half; r.rows.forEach((s, a) => {
        const q = this.on(r, s), h = q.h, B = r.jumps.map((j) => this.bump(j, s - j.s)).reduce((x, y) => x + y, 0), end = Math.min(smooth(0, 7, s), 1 - smooth(r.len - 20, r.len - 6, s)), tilt = -clamp(q.bend * (r.D.bank ? 17 : 6), -0.42, 0.42) /* corners lean inwards */; r.cols.forEach((d, b) => {
          const e = Math.abs(d), u = q.u - q.tv * d, v = q.v + q.tu * d, G = this.bulk(u, v); let y = h + tilt * d + B * (r.D.bank ? 1 : 1 - smooth(wide - 5.6, wide - 2.8, e)); if (r.D.bank) y += 0.9 * Math.pow(Math.min(1.3, e / wide), 4) * (B > 0.4 ? 0.3 : 1); y = lerp(G, y, end); y = Math.max(y, lerp(G + 0.05, y, smooth(10, 20, s) * (1 - smooth(r.len - 28, r.len - 16, s)))); T0[a * nc + b] = lerp(y, G, smooth(wide, wide + SH, e)) - (e > wide + SH - 0.1 ? 0.12 : 0);
        });
      });
    }
    /** the middle of the run, s metres from the top */
    on(r, s) { const a = clamp(s / r.step, 0, r.N - 0.001), i = a | 0, t = a - i, p = r.S[i], q = r.S[i + 1]; return { u: lerp(p.u, q.u, t), v: lerp(p.v, q.v, t), tu: lerp(p.tu, q.tu, t), tv: lerp(p.tv, q.tv, t), bend: lerp(p.bend, q.bend, t), h: lerp(r.h[i], r.h[i + 1], t) }; }
    /** the same in the world: { x, z, y, yaw } with d metres to the side */
    spot(id, s, d = 0) { const r = this.run(id), q = this.on(r, s), x = this.ox + q.u - q.tv * d, z = this.oz - q.v - q.tu * d; return { x, z, y: this.height(x, z) || 0, yaw: Math.atan2(q.tu, -q.tv) }; }
    run(id) { return this.runs.find((r) => r.id === id); }
    // ---------------------------------------------------------------- where am I?
    index() {
      this.cells = new Map(); const K = 20; for (const r of this.runs) { const R = r.half + SH + 15; for (let i = 0; i <= r.N; i++) { const q = r.S[i]; for (let a = Math.floor((q.u - R) / K); a <= (q.u + R) / K; a++) for (let b = Math.floor((q.v - R) / K); b <= (q.v + R) / K; b++) { if (Math.hypot((a + 0.5) * K - q.u, (b + 0.5) * K - q.v) > R + 2) continue; const k = a * 4096 + b, c = this.cells.get(k) || this.cells.set(k, []).get(k), e = c.find((m) => m.r === r && i - m.b < 30); if (e) e.b = i; else c.push({ r, a: i, b: i }); } } }
    }
    /** the closest run: { r, s, d } with d to the left of the way down, or null in the forest */
    where(x, z) {
      const u = x - this.ox, v = this.oz - z, L = this.cells.get(Math.floor(u / 20) * 4096 + Math.floor(v / 20)); if (!L) return null; let best = null; for (const m of L) {
        const S = m.r.S; let b = 1e9, k = m.a; for (let i = m.a; i <= m.b; i++) { const d = (S[i].u - u) ** 2 + (S[i].v - v) ** 2; if (d < b) { b = d; k = i; } } for (const i of [k - 1, k]) { if (i < 0 || i >= m.r.N) continue; const p = S[i], q = S[i + 1], du = q.u - p.u, dv = q.v - p.v, ll = du * du + dv * dv, t = clamp(((u - p.u) * du + (v - p.v) * dv) / ll, 0, 1), eu = u - p.u - du * t, ev = v - p.v - dv * t, d = Math.hypot(eu, ev), e = d - m.r.half; if (d > m.r.half + SH) continue; if (!best || e < best.e - 1e-6) best = { r: m.r, s: (i + t) * m.r.step, d: Math.sign(-eu * dv + ev * du) * d, e }; }
      } return best;
    }
    in(x, z) { const u = x - this.ox, v = this.oz - z; return v > 0 && v < this.V && u > -this.U && u < this.U; }
    /** how high the mountain is here. null: not on it */
    height(x, z) {
      const u = x - this.ox, v = this.oz - z; if (v <= -8 || v >= this.V || u <= -this.U || u >= this.U) return null; const w = this.where(x, z); if (!w) { const h = this.bulk(u, v); return h > 0.01 ? h : null; } const r = w.r, L = r.rows, C = r.cols, nc = C.length; let a = 0, b = L.length - 2; while (a < b) { const m = (a + b + 1) >> 1; if (L[m] <= w.s) a = m; else b = m - 1; } let c = 0; while (c < nc - 2 && C[c + 1] < w.d) c++; const f = clamp((w.s - L[a]) / (L[a + 1] - L[a]), 0, 1), g = clamp((w.d - C[c]) / (C[c + 1] - C[c]), 0, 1), k = a * nc + c, h = lerp(lerp(r.T[k], r.T[k + 1], g), lerp(r.T[k + nc], r.T[k + nc + 1], g), f); return h > 0.01 ? h : null;
    }

    // ---------------------------------------------------------------- what it looks like
    static mat() {
      const m = new T.MeshToonMaterial({ gradientMap: ST.ramp, vertexColors: true }); m.onBeforeCompile = (s) => {
        s.uniforms.uCap = cap; /* paint on the lip, with a hard edge */ s.vertexShader = 'attribute vec4 way; varying vec4 vWay; varying vec3 vW; varying float vFlat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWay = way; vW = position; vFlat = normal.y;');
        s.fragmentShader = `varying vec4 vWay; varying vec3 vW; varying float vFlat; uniform float uCap; ${ST.NOISE}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          float ink = step(.5, vWay.y), a = gn(vW.xz * .5) * .6 + gn(vW.xz * 1.7) * .4, b = gn(vW.xz * .035 + 7.), far = length(vViewPosition), fine = 1. - smoothstep(26., 70., far), ski = step(.5, vWay.x) * step(vWay.x, 1.5), mud = step(1.5, vWay.x), e = vWay.z;
          vec3 c = diffuseColor.rgb * (.94 + .11 * step(.52, a) - .05 * step(a, .3));
          c = mix(c, vec3(.49, .66, .3) * (.95 + .08 * step(.5, fract(vWay.w / 14.))), ski * step(e, .5 + a * .5) * (1. - ink));
          float rut = step(.62, fract(vWay.z * 1.5 + gn(vec2(vWay.w * .12, 3.)) * .7)); vec3 dirt = mix(vec3(.55, .36, .2), vec3(.66, .46, .27), step(.5, a)) - .06 * rut * fine; c = mix(c, dirt, mud * step(e, .92 + a * .5) * (1. - ink));
          vec3 sn = mix(vec3(.80, .86, .97), vec3(.90, .93, .99), step(.42, b * .6 + a * .4)) - .05 * step(a, .28);
          vec3 cord = vec3(.93, .955, 1.) - vec3(.055, .045, .02) * step(.55, fract(vWay.z * 14.)) * fine - .02 * step(.5, fract(vWay.w / 18.)); sn = mix(sn, cord, ski * step(e, .75 + a * .4));
          float lie = smoothstep(.0, .12, uCap * (1.12 + ski * .5 * step(e, 1.2)) - (a * .55 + b * .45)) * max(smoothstep(.5, .66, vFlat + (a - .5) * .12), ski * step(e, 1.2)); c = mix(c, sn, lie * step(.02, uCap) * (1. - ink * .94)); diffuseColor.rgb = c;`);
      }; m.customProgramCacheKey = () => 'st-peak'; return m;
    }
    build(scene, q) {
      const g = (this.group = new T.Group()), mat = (this.mat = Peak.mat()), col = new T.Color(), R = this.R; g.name = 'peak'; const add = (pos, colr, way, idx) => { const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); o.setAttribute('way', new T.Float32BufferAttribute(way, 4)); o.setIndex(idx); o.computeVertexNormals(); const m = new T.Mesh(o, mat); m.receiveShadow = true; g.add(m); return m; };
      { const { nu, nv, C, H, low } = this, pos = [], cl = [], way = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = j * (nu + 1) + i, u = i * C - this.U, v = j * C - 20, k = noise(u / 40, v / 40); pos.push(this.ox + u, H[a] > 0.02 ? H[a] - (low[a] ? 3.2 : 0) : -0.35, this.oz - v); const e = i < nu && j < nv ? Math.hypot(H[a + 1] - H[a], H[a + nu + 1] - H[a]) / C : 0; col.set(e > 0.95 ? 0x8d867c : e > 0.72 ? 0x7f8a5c : k > 0.55 ? 0x6b9440 : 0x5a8238); cl.push(col.r, col.g, col.b); way.push(0, 0, 0, 0); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (H[a] + H[b] + H[c] + H[d] < 0.05) continue; if (!(low[a] && low[b] && low[c])) idx.push(a, b, c); if (!(low[b] && low[d] && low[c])) idx.push(b, d, c); } this.land = add(pos, cl, way, idx); }
      for (const r of this.runs) {
        const pos = [], cl = [], way = [], idx = [], nc = r.cols.length, type = r.D.season === 'summer' ? 2 : 1, ink = new T.Color(hex(R.paint[r.D.mark])); r.rows.forEach((s, a) => { const o = this.on(r, s), j = r.jumps.find((q) => q.kind !== 'whoops' && s - q.s <= 0.02 && s - q.s > -1.3); r.cols.forEach((d, b) => { pos.push(this.ox + o.u - o.tv * d, r.T[a * nc + b], this.oz - o.v - o.tu * d); const e = Math.abs(d), p = j && e < r.half - (r.D.bank ? 0.2 : 4) ? 1 : 0; const q = j || r.jumps.some((n) => n.kind !== 'whoops' && Math.abs(s - n.s) < 3.2); if (q && e < r.half + 0.5) col.copy(ink); else col.set(noise(o.u / 40, o.v / 40) > 0.55 ? 0x6b9440 : 0x5a8238); cl.push(col.r, col.g, col.b); way.push(type, p, e / r.half, s); }); });
        for (let a = 0; a < r.rows.length - 1; a++) for (let b = 0; b < nc - 1; b++) { const p = a * nc + b; idx.push(p, p + nc, p + 1, p + 1, p + nc, p + nc + 1); } r.mesh = add(pos, cl, way, idx); // ruts and corduroy run across the hill, so the last number is the way down
        const W = r.mesh.geometry.attributes.way; for (let a = 0, k = 0; a < r.rows.length; a++) for (let b = 0; b < nc; b++, k++) W.setZ(k, Math.abs(r.cols[b]) / r.half);
      }
      scene.add(g); g.updateMatrixWorld(true); g.traverse((m) => (m.matrixAutoUpdate = false));
    }
    season(name) { cap.value = { winter: 1, spring: 0.62, summer: 0 }[name]; this.name = name; }
    /** the forest, and coloured poles down the sides of every run */
    plant(city) {
      const w = city.w, S = w.scatter, r = ST.seeded(4177), bark = 0x6a4a34, cone = (y, a, h, c) => ST.part(Geo.cone(a, h, 7), c, { p: [0, y + h / 2, 0], top: 0x5f8a5a }); S.kind('fir', ST.merge([ST.part(Geo.cyl(0.14, 0.2, 1.2, 5), bark, { p: [0, 0.6, 0] }), cone(0.8, 1.7, 2.7, 0x2f5a3f), cone(2.5, 1.25, 2.5, 0x356647)]), { mat: ST.mat.leaf, ink: ST.mat.leafInk, far: 760, inkFar: 95, shadow: false });
      const want = Math.round(1900 * Math.min(1, 0.45 + city.q.trees * 0.55)); let n = 0; for (let i = 0; i < want * 5 && n < want; i++) { const u = lerp(-this.U + 20, this.U - 20, r()), v = lerp(14, 1040, r()), s = 0.9 + r() * 1.25, x = this.ox + u, z = this.oz - v, k = r(); if (Math.abs(u) < 15 || Math.hypot(u - this.R.size.plateau[0], v - this.R.size.plateau[1]) < 74) continue; const q = this.where(x, z); if (q && Math.abs(q.d) < q.r.half + 5.5) continue; if (!q && k > 0.62) continue; const y = this.height(x, z); if (!y || y < 1.2) continue; S.add('fir', x, y - 0.35, z, s, k * 40); n++; if (v < 965) { const o = w.circ(x, z, 0.32 * s, y + 5 * s, y - 2); o.thin = true; o.tree = 1; } }
      for (const q of this.runs) { const c = hex(this.R.paint[q.D.mark]), id = 'pole_' + q.id; S.kind(id, ST.merge([ST.part(Geo.cyl(0.05, 0.06, 1.9, 6), 0x55483c, { p: [0, 0.95, 0] }), ST.part(Geo.cyl(0.17, 0.17, 0.62, 10), c, { p: [0, 1.75, 0] }), ST.part(Geo.cyl(0.175, 0.175, 0.13, 10), 0xf7f2e4, { p: [0, 1.75, 0], ol: 0 })]), { far: 420, inkFar: 120, shadow: false }); for (let s = 22; s < q.len - 20; s += 22) for (const k of [-1, 1]) { const o = this.spot(q.id, s, k * (q.half + 1.2)); S.add(id, o.x, o.y, o.z, 1, 0); } }
    }
    /** on paper: a white mountain with coloured lines */
    paint(c, X, Z, k) {
      const hot = this.name === 'summer', o = [X(this.ox), Z(this.oz)], S = (u, v) => [o[0] + u * k, o[1] - v * k]; c.fillStyle = hot ? '#c9d9a4' : '#ffffff'; c.strokeStyle = hot ? '#8aa35c' : '#a9bccb'; c.lineWidth = Math.max(1.5, 5 * k); c.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2, w = 1 + 0.06 * Math.sin(i * 5.1), p = S(Math.sin(a) * 350 * w, 520 - Math.cos(a) * 520 * w); c[i ? 'lineTo' : 'moveTo'](...p); } c.closePath(); c.fill(); c.stroke();
      c.lineCap = c.lineJoin = 'round'; for (const r of this.runs) { if ((r.D.season === 'summer') !== hot) continue; c.strokeStyle = this.R.paint[r.D.mark]; c.lineWidth = Math.max(2.5, r.half * k * 0.9); c.beginPath(); for (let i = 0; i <= r.N; i += 6) c[i ? 'lineTo' : 'moveTo'](...S(r.S[i].u, r.S[i].v)); c.stroke(); } c.strokeStyle = '#7a6a58'; c.lineWidth = Math.max(1, 2 * k); c.setLineDash([6, 5]); c.beginPath(); c.moveTo(...S(0, 0)); c.lineTo(...S(0, 884)); c.stroke(); c.setLineDash([]);
    }
  }
  ST.Peak = Peak; void V3; void HALF; void Kit;
})();

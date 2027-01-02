/* The lie of the land: districts, roads, the route finder, and what is water. Built from data/world.json, whose numbers are the
   map drawings in the brief. Pure functions, no graphics. x is east, z is south, y is up, all in metres. */
(function () {
  'use strict';
  const ST = window.ST, { clamp, lerp } = ST;
  const CELL = 40;

  const segDist = (ax, az, bx, bz, x, z) => {
    const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    return [Math.hypot(x - ax - dx * t, z - az - dz * t), t];
  };

  class CityMap {
    constructor(data) {
      this.data = data; this.k = data.metresPerUnit;
      const [ox, oz] = data.origin;
      this.X = (mx) => (mx - ox) * this.k; this.Z = (my) => (my - oz) * this.k;
      this.MX = (x) => x / this.k + ox; this.MY = (z) => z / this.k + oz;
      this.bounds = { x0: this.X(42), x1: this.X(646), z0: this.Z(8), z1: this.Z(598) };
      this.limits = (data.limits || []).map((l) => ({ ...l, x0: this.X(l.rect[0]), z0: this.Z(l.rect[1]), x1: this.X(l.rect[0] + l.rect[2]), z1: this.Z(l.rect[1] + l.rect[3]) }));
      this.lake = data.lake.map(([a, b]) => [this.X(a), this.Z(b)]);
      this.districts = data.districts.map((d) => ({ ...d, x0: this.X(d.rect[0]), z0: this.Z(d.rect[1]), x1: this.X(d.rect[0] + d.rect[2]), z1: this.Z(d.rect[1] + d.rect[3]) }));
      this.places = {};
      for (const p of data.places) this.places[p.id] = { ...p, x: this.X(p.at[0]), z: this.Z(p.at[1]) };
      this.foot = -1e9; this.buildRoads();
    }

    // ---------------------------------------------------------------- roads
    /** a smooth line through the points, keeping every original point so junctions still meet */
    smoothLine(pts, loop) {
      const out = [], keep = [], n = pts.length;
      const P = (i) => (loop ? pts[(i + n - 1) % (n - 1)] : pts[clamp(i, 0, n - 1)]);
      for (let i = 0; i < n - 1; i++) {
        const a = P(i - 1), b = pts[i], c = pts[i + 1], d = P(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.ceil(L / 9));
        keep.push(out.length);
        for (let j = 0; j < m; j++) {
          const t = j / m, t2 = t * t, t3 = t2 * t;
          const f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
          out.push([f(0), f(1), lerp(b[2], c[2], t * t * (3 - 2 * t))]);
        }
      }
      keep.push(out.length); out.push(pts[n - 1]);
      return { pts: out, keep };
    }
    buildRoads() {
      const types = this.data.roadTypes, byKey = new Map();
      this.nodes = []; this.edges = []; this.grid = new Map();
      const node = (x, z, h) => {
        const k = Math.round(x) + ',' + Math.round(z);
        let n = byKey.get(k);
        if (!n) { n = { i: this.nodes.length, x, z, h, edges: [] }; byKey.set(k, n); this.nodes.push(n); }
        return n;
      };
      for (const r of this.data.roads) {
        const T = types[r.type], raw = r.pts.map((p) => [this.X(p[0]), this.Z(p[1]), p[2] || 0]);
        const line = r.smooth ? this.smoothLine(raw, r.loop) : { pts: raw, keep: raw.map((_, i) => i) };
        const half = T.median / 2 + T.lanes * T.lane + T.shoulder;
        // normals point to the right of the direction of travel; averaged at the bends
        const pts = line.pts, N = pts.map((p, i) => {
          const last = pts.length - 1, a = i ? pts[i - 1] : r.loop ? pts[last - 1] : p, b = i < last ? pts[i + 1] : r.loop ? pts[1] : p;
          const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
          return [-dz / L, dx / L];
        });
        for (let k = 0; k < line.keep.length - 1; k++) {
          const i0 = line.keep[k], i1 = line.keep[k + 1], P = pts.slice(i0, i1 + 1), a = node(...P[0]), b = node(...P[P.length - 1]);
          const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
          const part = r.parts ? r.parts.filter((q) => q[0] <= k).pop() : null; // one long road can change its name, or open in stages
          const e = { i: this.edges.length, a, b, pts: P, nor: N.slice(i0, i1 + 1), cum, len: cum[cum.length - 1], type: r.type, name: r.name, needs: r.needs || 0, tracks: r.tracks, plain: r.plain, half, ...T, ...(part ? part[1] : null) };
          e.high = P.some((p) => p[2] > 0.01);
          e.closedA = !!(r.closed && r.closed[0] && k === 0); e.closedB = !!(r.closed && r.closed[1] && k === line.keep.length - 2);
          this.edges.push(e); a.edges.push(e); b.edges.push(e);
          for (let i = 1; i < P.length; i++) this.addSeg(e, i, half + T.walk);
        }
      }
      for (const n of this.nodes) {
        n.arms = n.edges.length;
        n.half = Math.max(...n.edges.map((e) => e.half));
        // how far back from the middle the junction reaches, for each road that meets here
        n.gap = new Map(n.edges.map((e) => [e, n.arms < 3 ? 0 : Math.max(...n.edges.filter((o) => o !== e).map((o) => (Math.abs(this.headingAt(o, n) - this.headingAt(e, n)) % Math.PI < 0.35 || Math.abs(this.headingAt(o, n) - this.headingAt(e, n)) % Math.PI > 2.8 ? 0 : o.half))) + 1.5]));
        n.signal = n.arms >= 3 && !n.edges.some((e) => e.plain); // a plain fork in the country has no lights
        n.offset = (n.i * 3.7) % 16;
      }
    }
    /** direction of an edge as it leaves a node */
    headingAt(e, n) {
      const P = e.pts, a = e.a === n ? P[0] : P[P.length - 1], b = e.a === n ? P[1] : P[P.length - 2];
      return Math.atan2(b[0] - a[0], b[1] - a[1]);
    }
    addSeg(e, i, w) {
      const a = e.pts[i - 1], b = e.pts[i], x0 = Math.min(a[0], b[0]) - w, x1 = Math.max(a[0], b[0]) + w, z0 = Math.min(a[1], b[1]) - w, z1 = Math.max(a[1], b[1]) + w;
      for (let u = Math.floor(x0 / CELL); u <= Math.floor(x1 / CELL); u++) for (let v = Math.floor(z0 / CELL); v <= Math.floor(z1 / CELL); v++) {
        const k = u * 8192 + v; (this.grid.get(k) || this.grid.set(k, []).get(k)).push([e, i]);
      }
    }
    segsNear(x, z) { return this.grid.get(Math.floor(x / CELL) * 8192 + Math.floor(z / CELL)) || []; }

    /** a point on a road: distance s along it, off metres to the right of its line */
    at(e, s, off = 0, out = {}) {
      const c = e.cum; s = clamp(s, 0, e.len);
      let i = 1; while (i < c.length - 1 && c[i] < s) i++;
      const t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1), a = e.pts[i - 1], b = e.pts[i], n = e.nor[i - 1], m = e.nor[i];
      let nx = lerp(n[0], m[0], t), nz = lerp(n[1], m[1], t); const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
      out.x = lerp(a[0], b[0], t) + nx * off; out.z = lerp(a[1], b[1], t) + nz * off; out.y = lerp(a[2], b[2], t);
      out.tx = nz; out.tz = -nx; out.nx = nx; out.nz = nz;
      return out;
    }
    /** nearest road to a point: { e, s, d, side } */
    nearest(x, z, test) {
      let best = null, bd = 1e9;
      const look = (e, i) => {
        if (test && !test(e)) return;
        const a = e.pts[i - 1], b = e.pts[i], [d, t] = segDist(a[0], a[1], b[0], b[1], x, z);
        if (d < bd) { bd = d; best = { e, s: e.cum[i - 1] + t * (e.cum[i] - e.cum[i - 1]), d, side: Math.sign((x - lerp(a[0], b[0], t)) * e.nor[i][0] + (z - lerp(a[1], b[1], t)) * e.nor[i][1]) || 1 }; }
      };
      for (const [e, i] of this.segsNear(x, z)) look(e, i);
      if (!best) for (const e of this.edges) for (let i = 1; i < e.pts.length; i++) look(e, i);
      return best;
    }
    /** height of the road deck under a point, or null. y: only decks you could already be standing on. */
    deck(x, z, y = 1e3) {
      let h = null, on = null, near = null, nd = 1e9, nq = 0;
      for (const [e, i] of this.segsNear(x, z)) {
        if (!e.high) continue;
        const a = e.pts[i - 1], b = e.pts[i], [d, t] = segDist(a[0], a[1], b[0], b[1], x, z);
        if (d > e.half + 0.4) continue;
        const q = lerp(a[2], b[2], t); if (q > y + 0.9) continue;
        // beside a piece of road: its own height. Past the end of one: only when none of its neighbours is under you, or every ramp turns into stairs
        if (t > 0 && t < 1) { if (h === null || q > h) h = q; (on = on || []).push(e); } else if (d < nd) { nd = d; nq = q; near = e; }
      }
      return near && (h === null || (nq > h && !on.some((o) => o.name === near.name || o.a === near.a || o.a === near.b || o.b === near.a || o.b === near.b))) ? nq : h;
    }
    onRoad(x, z, extra = 0) { for (const [e, i] of this.segsNear(x, z)) { const a = e.pts[i - 1], b = e.pts[i]; if (segDist(a[0], a[1], b[0], b[1], x, z)[0] < e.half + e.walk + extra) return e; } return null; }

    // ---------------------------------------------------------------- finding the way
    /** shortest way by road, as a list of [x, z, height] points. Highways are quicker, so they win over long distances. */
    route(x0, z0, x1, z1) {
      const A = this.nearest(x0, z0), B = this.nearest(x1, z1); if (!A || !B) return [];
      const piece = (e, s0, s1) => { // points along one edge, in travel order
        const out = [], fwd = s1 >= s0, p = this.at(e, s0); out.push([p.x, p.z, p.y]);
        const mid = e.cum.map((c, i) => [c, i]).filter(([c]) => (fwd ? c > s0 + 0.5 && c < s1 - 0.5 : c < s0 - 0.5 && c > s1 + 0.5)); if (!fwd) mid.reverse();
        for (const [, i] of mid) out.push(e.pts[i].slice());
        const q = this.at(e, s1); out.push([q.x, q.z, q.y]); return out;
      };
      if (A.e === B.e) return piece(A.e, A.s, B.s);
      const cost = (e, len) => len / e.speed + 1.5, dist = new Map([[A.e.a, cost(A.e, A.s)], [A.e.b, cost(A.e, A.e.len - A.s)]]), prev = new Map(), done = new Set();
      for (;;) {
        let n = null, d = 1e9; for (const [k, v] of dist) if (!done.has(k) && v < d) { d = v; n = k; }
        if (!n) break; done.add(n);
        if (done.has(B.e.a) && done.has(B.e.b)) break;
        for (const e of n.edges) { if (e.shut) continue; const o = e.a === n ? e.b : e.a, v = d + cost(e, e.len); if (v < (dist.get(o) ?? 1e9)) { dist.set(o, v); prev.set(o, [n, e]); } }
      }
      const da = (dist.get(B.e.a) ?? 1e9) + cost(B.e, B.s), db = (dist.get(B.e.b) ?? 1e9) + cost(B.e, B.e.len - B.s), end = da < db ? B.e.a : B.e.b;
      const chain = []; let n = end; while (prev.has(n)) { const [p, e] = prev.get(n); chain.unshift([p, e]); n = p; }
      let pts = piece(A.e, A.s, n === A.e.a ? 0 : A.e.len);
      for (const [p, e] of chain) pts = pts.concat(e.a === p ? piece(e, 0, e.len) : piece(e, e.len, 0));
      return pts.concat(piece(B.e, end === B.e.a ? 0 : B.e.len, B.s));
    }

    // ---------------------------------------------------------------- places
    /** height of the island at a point, or null when you are not on it */
    isle(x, z) { const I = this.data.island; if (!I) return null; const u = (x - this.X(I.at[0])) / 120, v = (z - this.Z(I.at[1])) / 26, q = u * u + v * v; return q < 0.895 ? Math.min(I.flat || 9, -2.2 + 3.4 * Math.sqrt(1 - q)) : null; }
    inLake(x, z) {
      let c = false; const L = this.lake;
      for (let i = 0, j = L.length - 1; i < L.length; j = i++) if (L[i][1] > z !== L[j][1] > z && x < ((L[j][0] - L[i][0]) * (z - L[i][1])) / (L[j][1] - L[i][1]) + L[i][0]) c = !c;
      return c && this.isle(x, z) === null;
    }
    districtAt(x, z, pad = 0) { return this.districts.find((d) => x > d.x0 - pad && x < d.x1 + pad && z > d.z0 - pad && z < d.z1 + pad) || (!pad && this.districts.find((d) => d.also && d.also.some((r) => x > this.X(r[0]) && x < this.X(r[0] + r[2]) && z > this.Z(r[1]) && z < this.Z(r[1] + r[3])))) || null; }
    /** what to call this spot on screen */
    nameAt(x, z) {
      if (z < this.foot && this.peak.in(x, z)) { const w = this.peak.where(x, z); return [w && Math.abs(w.d) < w.r.half + 8 ? w.r.D.name : 'Chad Mountain', 'Chad Mountain']; }
      const B = this.places.wentB; if (B && Math.abs(x - B.x) < 48 && z > B.z - 12 && z < B.z + 18) return [B.name, 'Brampton']; for (const id of ['beach', 'festival']) { const q = this.places[id]; if (q && Math.abs(x - q.x) < 63 && Math.abs(z - q.z) < 15) return [q.name, 'Downtown']; } const d = this.districtAt(x, z), n = this.nearest(x, z);
      if (this.isle(x, z) !== null) return ['The island', 'The lake']; if (!d && this.inLake(x, z)) return x > 450 && z > 1440 ? ['The river', 'Niagara'] : ['The lake', 'Ontario']; const us = ST.game && ST.game.border && ST.game.border.abroad(x, z), road = n && n.d < n.e.half + n.e.walk + 6 ? n.e.name : '';
      return [road || (d ? d.name : us ? 'Somewhere in New York' : 'Somewhere in Ontario'), d ? d.name : us ? 'New York' : 'Ontario'];
    }
  }
  ST.CityMap = CityMap; ST.segDist = segDist;
})();

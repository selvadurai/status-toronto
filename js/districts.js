/* Everything built: Pearson, Brampton, Downtown, and simple far versions of the districts that are still closed.
   Each building has a base (always there, so the skyline never disappears) and details (doors, signs, props) that load as you get near. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, seeded, noise2, g: G, part, merge, Kit, C } = ST, PI = Math.PI, HALF = PI / 2;
  const CH = 150, hex = (s) => parseInt(s.slice(1), 16);

  class City {
    constructor(scene, world, map, shops, quality) {
      this.scene = scene; this.w = world; this.map = map; this.shops = shops; this.q = quality; this.chunks = new Map(); this.occ = []; this.parking = []; this.queue = []; this.rnd = seeded(2024); this.houses = []; this.hides = []; this.mansions = []; this.men = [];
      this.nature(); this.places(); this.pearson(); this.brampton(); this.downtown(); this.suburbs(); this.outskirts(); this.east(); this.south(); this.states(); this.closed(); this.street(); this.fields(); this.map.peak.plant(this); this.gates(); this.prepare(); this.w.finishPads(); this.w.scatter.build();
      // snowmen are seasonal workers
      (world.onSeason = world.onSeason || []).push((name, S) => { const cold = S.snow > 0.05 ? 'snow' : S.warm ? 'summer' : ''; if (this.cold === cold) return; if (this.cold !== undefined) for (const c of this.chunks.values()) this.dispose(c); this.cold = cold; for (const o of this.men) o.off = cold !== 'snow'; });
    }
    /** what a front lawn does in July */
    lawn(k, x, z, n) {
      k.at(x, 0, z, 0.3, (q) => {
        if (n === 0) { q.cyl(0, 0, 0, 1.25, 1.2, 0.34, 0x2f9bd0, { n: 20 }); q.cyl(0, 0.3, 0, 1.08, 1.08, 0.05, 0xa8e4f4, { n: 20, ol: 0, lo: 1 }); q.ball(0.4, 0.42, 0.2, 0.15, 0xf5c518, { lo: 1, ol: 0.6 }); q.ball(0.5, 0.56, 0.26, 0.09, 0xf5c518, { lo: 1, ol: 0.5 }); } // a pool, technically
        else if (n === 1) { for (const [a, b] of [[-0.3, -0.25], [0.3, -0.25], [0, 0.3]]) q.bar([a * 0.6, 0.75, b * 0.6], [a * 1.3, 0, b * 1.3], 0.03, 0x4a4f57); q.ball(0, 0.86, 0, 0.42, 0xb9242c); q.cyl(0, 0.92, 0, 0.44, 0.44, 0.05, 0x26262b, { n: 16 }); q.box(0.75, 0.55, 0, 0.6, 0.05, 0.4, 0xb98a53); q.cyl(0.7, 0.6, 0, 0.05, 0.05, 0.2, 0xe0332b, { n: 8 }); } // everything goes on it
        else if (n === 2) { for (const a of [-0.12, 0, 0.12]) q.cyl(a, 0, 0, 0.02, 0.02, 0.72, 0xe0b13a, { n: 6 }); q.box(0, 0.72, 0, 0.3, 0.03, 0.04, 0xf7f2e4, { ol: 0.4 }); q.put(G.box(0.12, 0.7, 0.05), 0xd9b27a, { p: [0.5, 0.36, 0.1], r: [0, 0, 0.35] }); q.ball(0.8, 0.05, 0.6, 0.05, 0xe0332b, { lo: 1 }); } // cricket, one side short
        else if (n === 3) for (const s of [-0.7, 0.7]) { q.box(s, 0.32, 0, 0.62, 0.05, 0.6, s < 0 ? 0x2f9bb0 : 0xf0792b); q.put(G.box(0.62, 0.72, 0.05), s < 0 ? 0x2f9bb0 : 0xf0792b, { p: [s, 0.66, -0.36], r: [-0.3, 0, 0] }); for (const a of [-0.28, 0.28]) q.box(s + a, 0, 0.1, 0.05, 0.34, 0.05, 0xf7f2e4, { ol: 0.4 }); }
        else { q.cyl(0, 0, 0, 0.02, 0.02, 0.55, 0x4a4f57, { n: 5 }); q.put(G.blob(1, 1), 0xf07aa0, { p: [0, 0.72, 0], s: [0.16, 0.17, 0.27] }); q.bar([0, 0.78, 0.2], [0, 1.1, 0.28], 0.035, 0xf07aa0); q.ball(0, 1.13, 0.3, 0.07, 0xf07aa0); q.bar([0, 1.12, 0.36], [0, 1.05, 0.44], 0.025, 0x26262b); }
      });
    }
    // ---------------------------------------------------------------- loading by distance
    chunk(x, z) { const i = Math.floor(x / CH), j = Math.floor(z / CH), k = i + ',' + j; return this.chunks.get(k) || this.chunks.set(k, { x: (i + 0.5) * CH, z: (j + 0.5) * CH, base: [], detail: [], built: null }).get(k); }
    /** a thing in the city. base(k): always visible. detail(k): only when near. Both draw into a Kit placed at x, z facing yaw. */
    add(x, z, ry, base, detail) { const c = this.chunk(x, z); if (base) c.base.push([x, z, ry, base]); if (detail) c.detail.push([x, z, ry, detail]); }
    /** solid box in the kit's own space, only recorded once */
    solid(k, x, z, w, d, top = 99, base = -1, thin) { if (!k.dry) return; const p = k.pt(x, 0, z), o = this.w.box(p.x, p.z, w, d, k.yaw, top, base); if (thin) o.thin = true; }
    /** somewhere to wait for the police to lose interest: a dumpster, with the way out along dx, dz */
    hide(k, x, z, dx, dz) { if (!k.dry) return; const p = k.pt(x, 0, z), a = p.x, b = p.z, q = k.pt(x + dx, 0, z + dz); this.hides.push({ x: a, z: b, yaw: Math.atan2(q.x - a, q.z - b) }); }
    post(k, x, z, r, top = 99, list) { if (!k.dry) return; const p = k.pt(x, 0, z), o = this.w.circ(p.x, p.z, r, top); o.thin = r < 0.8; if (list) list.push(o); }
    take(x, z, w, d, ry = 0) { if (Math.abs(Math.sin(ry)) > 0.7) [w, d] = [d, w]; this.occ.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); }
    free(x, z, w, d, ry = 0, pad = 1) { if (Math.abs(Math.sin(ry)) > 0.7) [w, d] = [d, w]; const a = x - w / 2 - pad, b = x + w / 2 + pad, c = z - d / 2 - pad, e = z + d / 2 + pad; return !this.occ.some((o) => a < o[1] && b > o[0] && c < o[3] && e > o[2]); }
    offRoad(x, z, w, d, ry = 0, pad = 0.5) { if (Math.abs(Math.sin(ry)) > 0.7) [w, d] = [d, w]; for (let i = -1; i <= 1; i += 0.5) for (let j = -1; j <= 1; j += 0.5) if (this.map.onRoad(x + (i * w) / 2, z + (j * d) / 2, pad)) return false; return true; }
    /** three sheets of signs: west, east and south, because one was full. on(c, f): do f with the right sheet for that chunk */
    on(c, f) { const a = ST.atlas; ST.atlas = c.z < -880 ? ST.atlasP : c.z < -290 && c.x > -380 && c.x < 240 ? ST.atlasV : c.z > 800 ? (c.x > 480 ? ST.atlasU : ST.atlasS) : c.x < 100 ? a : c.x > 350 && c.x < 1000 && c.z > 150 && c.z < 600 ? ST.atlasD : ST.atlasE; try { return f(); } finally { ST.atlas = a; } }
    prepare() {
      for (const c of this.chunks.values()) this.on(c, () => {
        const dry = new Kit(true); for (const L of [c.base, c.detail]) for (const [x, z, ry, f] of L) dry.at(x, 0, z, ry, f);
        const k = new Kit(); for (const [x, z, ry, f] of c.base) k.at(x, 0, z, ry, f);
        c.g = k.build(); c.g.traverse((m) => { if (m.isMesh) { m.matrixAutoUpdate = false; m.updateMatrix(); } }); c.ink = c.g.children[0] && c.g.children[0].children[0]; this.scene.add(c.g);
      });
    }
    dispose(c) { if (!c.built) return; c.built.removeFromParent(); c.built.traverse((m) => m.isMesh && m.geometry.dispose()); c.built = null; }
    load(c) { this.on(c, () => { const k = new Kit(); for (const [x, z, ry, f] of c.detail) k.at(x, 0, z, ry, f); c.built = k.build(); }); c.built.traverse((m) => { if (m.isMesh) { m.matrixAutoUpdate = false; m.updateMatrix(); } }); this.scene.add(c.built); }
    static gap(c, x, z) { return Math.hypot(Math.max(0, Math.abs(x - c.x) - CH / 2), Math.max(0, Math.abs(z - c.z) - CH / 2)); }
    /** load what is close. now: load it all at once, behind a black screen. */
    update(cam, x, z, now) {
      const R = 95 * this.q.detail + 25; let best = null, bd = R;
      for (const c of this.chunks.values()) {
        const d = City.gap(c, x, z); if (c.ink) c.ink.visible = City.gap(c, cam.x, cam.z) < 260 * this.q.detail;
        if (c.built) { if (d > R + 70) this.dispose(c); else c.built.visible = City.gap(c, cam.x, cam.z) < R + 40; } else if (c.detail.length && d < R) { if (now) this.load(c); else if (d < bd) { bd = d; best = c; } }
      }
      this.wait = (this.wait || 0) - 1; if (best && this.wait <= 0) { this.load(best); this.wait = 4; }
    }

    // ---------------------------------------------------------------- trees and other small things
    nature() {
      const S = this.w.scatter, bark = 0x6b4a34, needle = 0x35614a, tip = 0x4f8260;
      const cone = (y, r, h) => part(G.cone(1, 1, 9), needle, { p: [0, y + h / 2, 0], s: [r, h, r], top: tip });
      S.kind('pine', merge([part(G.cyl(0.16, 0.22, 1.4, 6), bark, { p: [0, 0.7, 0] }), cone(1, 1.9, 2.6), cone(2.6, 1.5, 2.3), cone(4.1, 1.05, 2.1)]), { mat: ST.mat.leaf, ink: ST.mat.leafInk, far: 620, inkFar: 130 });
      const P = [part(G.cyl(0.1, 0.2, 2.8, 6), bark, { p: [0, 1.4, 0] })], r = seeded(4), limb = (x, y, z, dx, dy, dz, w, n) => { const L = Math.hypot(dx, dy, dz), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / L, dy / L, dz / L)); P.push(part(G.cyl(0.5, 1, 1, 5), bark, { m: new T.Matrix4().compose(new T.Vector3(x + dx / 2, y + dy / 2, z + dz / 2), q, new T.Vector3(w, L, w)), ol: 0.6 })); if (n) for (let i = 0; i < 3; i++) limb(x + dx * (0.6 + i * 0.2), y + dy * (0.6 + i * 0.2), z + dz * (0.6 + i * 0.2), dx * 0.4 + (r() - 0.5) * 1.1, 0.7 + r() * 0.7, dz * 0.4 + (r() - 0.5) * 1.1, w * 0.55, n - 1); };
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); limb(0, 1.7 + i * 0.24, 0, Math.cos(a) * 1.1, 1.3 + r() * 0.6, Math.sin(a) * 1.1, 0.075, 1); }
      const bud = (lo, hi) => { const L = P.slice(), q = seeded(9); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.5 + q() * 1.05, s = 0.5 + q() * 0.34; L.push(part(G.blob(1, 1), lo, { p: [Math.cos(a) * d, 3 + q() * 1.7, Math.sin(a) * d], s: [s, s * 0.8, s], top: hi, ol: 0.7 })); } return merge(L); }, W = merge(P);
      S.kind('cherry', W, { mat: ST.mat.leaf, ink: ST.mat.leafInk, far: 380, inkFar: 60, wear: { spring: bud(0xe58aa5, 0xf8c9d6), summer: bud(0x44752f, 0x7fb04a) } });
      S.kind('bare', W, { wear: { spring: bud(0x7fa83e, 0xb6d15c), summer: bud(0x4f8a34, 0x8fc04e) }, mat: ST.mat.leaf, ink: ST.mat.leafInk, far: 380, inkFar: 60 });
      S.kind('vine', merge([part(G.box(0.12, 1.5, 0.12), 0x7c5a3a, { p: [-1.4, 0.75, 0], ol: 0.6 }), part(G.blob(1, 1), 0x4f7a3c, { p: [-0.7, 1, 0], s: [0.85, 0.46, 0.36], top: 0x7ea04a, ol: 0.7 }), part(G.blob(1, 1), 0x4f7a3c, { p: [0.7, 1.05, 0], s: [0.85, 0.42, 0.34], top: 0x8fae52, ol: 0.7 }), part(G.blob(1, 1), 0x6b2f78, { p: [0.1, 0.72, 0.2], s: [0.16, 0.24, 0.14], ol: 0 }), part(G.blob(1, 1), 0x6b2f78, { p: [-0.9, 0.7, -0.18], s: [0.15, 0.22, 0.14], ol: 0 })]), { mat: ST.mat.leaf, ink: ST.mat.leafInk, far: 210, inkFar: 50, shadow: false });
      S.kind('bush', merge([part(G.blob(1, 1), 0x4d6b4c, { p: [0, 0.42, 0], s: [0.8, 0.55, 0.7], top: 0x6d8a62 })]), { far: 170, inkFar: 60 });
    }
    tree(kind, x, z, s, solid = true) { if (kind === 'bare' && ST.hash2(Math.round(x), Math.round(z)) < 0.14) kind = 'cherry'; this.w.scatter.add(kind, x, 0, z, s, this.rnd() * 6.3); if (solid && kind !== 'bush') { const o = this.w.circ(x, z, 0.2 * s, 5); o.thin = true; } }

    // ---------------------------------------------------------------- shared pieces
    /** glass shopfront with a sign, on the face at z, w wide */
    shop(k, x, z, w, s, o = {}) {
      const h = o.h || 3.4; k.box(x, 0, z - 0.1, w - 0.3, h, 0.5, 0x2f3338, { ol: 0.6 }); k.box(x, 0.45, z + 0.12, w - 0.7, h - 1.1, 0.12, 0xe9d9b4, { win: [5, 1.9, h] }); k.box(x + (o.door || 0), 0.02, z + 0.16, 1.2, 2.5, 0.12, 0x4a3327, { ol: 0.7 }); k.box(x + (o.door || 0), 0.35, z + 0.23, 0.9, 1.9, 0.04, 0xbfe0ea, { ol: 0, glow: 0.7 });
      k.box(x, h - 0.1, z + 0.22, w - 0.3, 1, 0.3, s.trim || 0x2a2a30); k.sign(s.sign, x, h + 0.4, z + 0.39, w - 0.6, 0.86, { bg: s.bg, fg: s.fg, edge: s.edge || s.bg }); k.box(x, h - 0.32, z + 0.75, w - 0.2, 0.14, 1.3, typeof s.trim === 'number' ? s.trim : hex(s.bg), { ol: 0.7 });
    }
    lot(k, x0, x1, z0, z1, n, line = true) { // painted parking bays, seen through the slush
      if (!line) return; for (let i = 0; i <= n; i++) k.box(lerp(x0, x1, i / n), 0.02, (z0 + z1) / 2, 0.12, 0.012, z1 - z0, 0xe9e7df, { ol: 0, snow: 0 });
    }
    padAt(x, z, ry, w, d, color, bare, layer) { const c = Math.cos(ry), s = Math.sin(ry), q = (u, v) => [x + u * c + v * s, z - u * s + v * c]; this.w.pad([q(-w / 2, -d / 2), q(w / 2, -d / 2), q(w / 2, d / 2), q(-w / 2, d / 2)], color, bare, layer); }
    /** where the front door is, and where to stop a car. Used by missions and jobs. */
    door(id, x, z, ry, dz, park = 7) { const P = this.map.places[id]; if (!P) return; const s = Math.sin(ry), c = Math.cos(ry); P.door = { x: x + s * dz, z: z + c * dz }; P.stop = { x: x + s * (dz + park), z: z + c * (dz + park) }; P.yaw = ry; }

    // ---------------------------------------------------------------- named places
    places() {
      const P = this.map.places, B = { casino: 'casino', eatery: 'eatery', police: 'police', hospital: 'hospital', plaza: 'plaza', rocky: 'rocky', outfitters: 'outfitters', mall: 'mall', basement: 'basement', park: 'park', tower6: 'tower6', aquarium: 'aquarium', union: 'union', arena: 'arena', vault: 'vault', loft: 'loft', ministry: 'ministry', condo: 'condo', rydrhub: 'rydrhub', queencentre: 'queencentre', mart: 'mart', unit: 'unit', drivecheck: 'drivecheck', golf: 'golf', yongedundas: 'yongedundas', lookout: 'lookout', casaloma: 'casaloma', gym: 'gym', mogspot: 'mogspot', tamil: 'tamil', tackle: 'tackleshop', skatepark: 'skatepark', hoopcourt: 'hoopcourt', spa: 'spa', diplomas: 'diplomas', jerk: 'jerk', bobs: 'bobs', cheekbone: 'cheekbone', chalet: 'chalet', mallN: 'centre', mallM: 'centre', parkade: 'parkade', chop: 'chop', banquet: 'banquet', palace: 'palace', mallS: 'centre', bungalow: 'bungalow', homestead: 'homestead', estate: 'estate', exotic: 'exotic', bluffs: 'bluffs', truckstop: 'truckstop', docks: 'docks', mill: 'mill', barns: 'barns', winery: 'winery', fruit: 'fruit', boatdock: 'boatdock', strip: 'strip', fun: 'fun', ride: 'ride', wonder: 'wonder', stall: 'stall', bumperhall: 'bumperhall', motel: 'motel', ferrydock: 'ferrydock', helipad: 'helipad', marina: 'marina', customs: 'customs', dutyfree: 'dutyfree', skylook: 'skylook', cityhall: 'cityhall', stadium: 'stadium', chipworks: 'chipworks', airfield: 'airfield', northwood: 'northwood', oldbarn: 'oldbarn', dhillon: 'dhillon', islandair: 'islandair', beach: 'beach', festival: 'festival', patio: 'patio', chinatown: 'chinatown', village: 'village', club3: 'club3', rakehouse: 'rakehouse', janefinch: 'janefinch', railline: 'railline', lab: 'lab', villa: 'villa', skyschool: 'skyschool', went: 'wentstop', tts: 'ttsstop' };
      for (const id in P) { const f = B[P[id].build]; if (f) this[f](P[id], id); }
    }
    eatery(p, id) {
      const s = this.shops.eateries[id], ry = (s.yaw * PI) / 180, W = 17, D = 12, wall = hex(s.wall), trim = hex(s.trim); this.take(p.x, p.z + (s.yaw ? -5 : 5), 26, 27); this.door(id, p.x, p.z, ry, D / 2 + 1.5, 6); if (s.drive) p.drive = { x: p.x + Math.cos(ry) * (W / 2 + 2.6), z: p.z - Math.sin(ry) * (W / 2 + 2.6) };
      const lot = p.district !== 'downtown'; if (lot) { this.padAt(p.x + Math.sin(ry) * 9, p.z + Math.cos(ry) * 10, ry, 26, 28, 0x6b6970, 0.7); for (const i of [-3, -2, 2, 3]) if (this.rnd() < 0.45) this.parking.push({ x: p.x + i * 3 * Math.cos(ry), z: p.z + Math.cos(ry) * 15.2, yaw: ry + PI }); }
      this.add(p.x, p.z, ry, (k) => { k.rbox(0, 0, 0, W, 4.6, D, 1.4, wall); k.rbox(0, 4.4, 0, W + 0.6, 0.55, D + 0.6, 1.6, trim); k.box(0, 4.9, D / 2 - 0.6, 11, 2, 0.5, trim); k.sign(s.sign, 0, 6.05, D / 2 - 0.33, 10.6, 1.5, { bg: s.bg, fg: s.fg, edge: s.fg }); this.solid(k, 0, 0, W, D, 4.95); }, (k) => {
        const z = D / 2; for (const x of [-1, 1]) k.box(x * 5, 0.8, z - 0.05, 5, 2.5, 0.25, 0xe9d9b4, { win: [5, 1.7, 2.5] }); k.box(0, 0, z + 0.05, 2.6, 3, 0.3, trim); for (const x of [-0.55, 0.55]) k.box(x, 0.15, z + 0.2, 0.98, 2.5, 0.1, 0xbfe0ea, { glow: 0.8, ol: 0.6 }); k.sign(s.sub, 0, 3.75, z + 0.14, 8, 0.7, { bg: s.fg, fg: s.bg, edge: s.bg }); k.box(0, 3.2, z + 0.9, 4, 0.18, 1.9, trim); k.sign(s.window, 5, 1.3, z + 0.12, 3, 0.95, { bg: '#fbf1d8', fg: '#2a170c' });
        k.box(-W / 2 - 0.6, 0, -2, 1, 1.5, 1.6, 0x3f5a48); this.solid(k, -W / 2 - 0.6, -2, 1, 1.6, 1.5); this.hide(k, -W / 2 - 0.6, -2, -1, 0); k.cyl(4, 4.9, -2, 0.5, 0.5, 1.1, 0x9aa4ad); k.box(-3, 4.9, -2, 2.4, 1.1, 1.6, 0x9aa4ad);
        if (lot) { this.lot(k, -10.5, 10.5, z + 6.5, z + 11.5, 7); k.cyl(11.5, 0, z + 13, 0.16, 0.16, 6, 0x4a4f57); k.rbox(11.5, 5.2, z + 13, 4, 2.4, 0.5, 0.2, trim); for (const q of [0, 1]) k.sign(s.sign.replace(' DA ', '\nDA ').replace(/^(\w+) (\w+)$/, '$1\n$2'), 11.5, 6.4, z + 13 + (q ? -0.27 : 0.27), 3.7, 2.1, { bg: s.bg, fg: s.fg, edge: s.fg, ry: q ? PI : 0 }); this.post(k, 11.5, z + 13, 0.2, 6); }
        if (s.drive) { k.box(W / 2 + 0.2, 1, 0, 0.5, 1.5, 1.8, 0x2f3338); k.sign('DRIVE-THRU\n14 CARS AHEAD', W / 2 + 0.35, 3.3, 0, 3.6, 1, { bg: s.bg, fg: s.fg, ry: HALF }); k.rbox(W / 2 + 4.5, 0, 6, 0.5, 2.3, 1.6, 0.1, 0x2f3338); k.sign('MENU\n(same)', W / 2 + 4.77, 1.5, 6, 1.3, 1.2, { bg: '#fbf1d8', fg: '#7a3a24', ry: HALF }); }
      });
    }
    police(p, id) {
      const ry = 0, W = 24, D = 16; this.take(p.x, p.z + 3, 28, 24); this.door(id, p.x, p.z, ry, D / 2 + 2);
      this.padAt(p.x, p.z + 11, 0, 26, 8, 0x8b8a90, 0.7); this.add(p.x, p.z, ry, (k) => { k.rbox(0, 0, 0, W, 8, D, 1, 0x9aa7b8, { win: [2, 2.6, 3.6] }); k.rbox(0, 7.8, 0, W + 0.6, 0.7, D + 0.6, 1.2, 0x1f3a5f); k.box(0, 8.4, D / 2 - 1, 9, 2, 0.5, 0x1f3a5f); k.sign('POLICE', 0, 9.4, D / 2 - 0.72, 8.6, 1.7, { bg: '#1f3a5f', fg: '#ffffff', edge: '#ffffff' }); this.solid(k, 0, 0, W, D, 8.4); }, (k) => { const z = D / 2; k.box(0, 0, z + 0.7, 6, 3.4, 1.6, 0x1f3a5f); k.box(0, 0.1, z + 1.5, 4.4, 2.8, 0.1, 0xbfe0ea, { win: [5, 1.1, 2.8] }); for (const x of [-1, 1]) { k.cyl(x * 3.8, 0, z + 2, 0.1, 0.1, 3, 0x4a4f57); k.ball(x * 3.8, 3.2, z + 2, 0.32, 0x5f9cff, { glow: 1.6 }); } this.solid(k, 0, z + 0.7, 6, 1.6); k.sign('LINE STARTS OUTSIDE', 7.5, 1.7, z + 0.05, 4, 0.7, { bg: '#fbf1d8', fg: '#1f3a5f' }); });
      for (const i of [-3, 3]) this.parking.push({ x: p.x + i * 3, z: p.z + 12.5, yaw: PI, type: 'police' });
    }
    hospital(p, id) {
      const down = p.district === 'downtown', ry = down ? 0 : PI / 2 * 0, W = down ? 30 : 28, D = 18, H = down ? 22 : 13; this.take(p.x, p.z + 3, W + 4, D + 8); this.door(id, p.x, p.z, ry, D / 2 + 3); this.padAt(p.x, p.z + 12.4, 0, 16, 7.6, 0x8b8a90, 0.7);
      this.add(p.x, p.z, ry, (k) => { k.rbox(0, 0, 0, W, H, D, 1.6, 0xe9e6dc, { win: [1, 2.8, 3.4] }); k.rbox(0, H - 0.2, 0, W + 0.5, 0.7, D + 0.5, 1.8, 0xc9302c); k.box(-W / 2 + 4, H, 2, 5, 5, 1, 0xf7f2e4); k.sign('H', -W / 2 + 4, H + 2.5, 2.53, 4.6, 4.6, { bg: '#c9302c', fg: '#ffffff', edge: '#ffffff', size: 0.95 }); this.solid(k, 0, 0, W, D, H); }, (k) => { const z = D / 2; k.box(0, 3.4, z + 2.2, 12, 0.6, 5, 0xc9302c); for (const x of [-1, 1]) { k.cyl(x * 5.4, 0, z + 4.2, 0.18, 0.18, 3.4, 0xf7f2e4); this.post(k, x * 5.4, z + 4.2, 0.2); } k.sign('EMERGENCY\nWait: yes', 0, 5.2, z + 0.05, 9, 2, { bg: '#c9302c', fg: '#ffffff', edge: '#c9302c' }); k.box(0, 0.05, z, 5, 3, 0.2, 0xbfe0ea, { win: [5, 1.25, 3] }); });
    }
    plaza(p, id) {
      const ry = PI, W = 66, D = 15, L = (this.shops.plazas || {})[id] || this.shops.plaza, n = L.length, u = W / n; this.take(p.x + 2, p.z - 5, 74, 34); this.door(id, p.x + 5.5, p.z, ry, 5.4); this.padAt(p.x, p.z - 16, 0, 72, 24, 0x6b6970, 0.66);
      this.add(p.x, p.z + 4, ry, (k) => { k.rbox(0, 0, 0, W, 5, D, 1, 0xd9c7a4); k.rbox(0, 4.9, 0, W + 0.8, 0.6, D + 0.8, 1.2, 0x7c4522); L.forEach((s, i) => { if (s.up) { const x = -W / 2 + u * (i + 0.5); k.rbox(x, 5, -1, u - 0.6, 4.2, D - 3, 0.6, 0xe9dcc0, { win: [1, 2.2, 4] }); k.rbox(x, 9.1, -1, u, 0.5, D - 2.4, 0.7, 0x7c4522); k.sign(s.up, x, 8.35, D / 2 - 2.35, u - 1, 1.5, { bg: s.upbg, fg: s.upfg, edge: s.upfg }); } }); this.solid(k, 0, 0, W, D, 5.5); this.solid(k, -W / 2 + u * 2, -1, u * 2, D - 3, 9.6, 4.8); }, (k) => {
        L.forEach((s, i) => this.shop(k, -W / 2 + u * (i + 0.5), D / 2, u - 0.4, s, { h: 3.3, door: i % 2 ? 2.6 : -2.6 })); this.lot(k, -30, 30, D / 2 + 9, D / 2 + 14, 20);
        k.cyl(30, 0, D / 2 + 20, 0.3, 0.3, 9, 0x4a4f57); this.post(k, 30, D / 2 + 20, 0.35, 9); L.forEach((s, i) => { k.box(30, 3 + i * 1.02, D / 2 + 20, 4.6, 0.96, 0.4, 0x2a2a30, { ol: 0.6 }); for (const q of [0, 1]) k.sign(s.sign, 30, 3.48 + i * 1.02, D / 2 + 20 + (q ? -0.22 : 0.22), 4.4, 0.84, { bg: s.bg, fg: s.fg, edge: s.bg, ry: q ? PI : 0 }); });
        if (id === 'bobby') k.sign('NOTICE: 6 PEOPLE, 1 WASHROOM', 11, 2.6, D / 2 + 0.3, 4, 0.5, { bg: '#fbf1d8', fg: '#8f2c3a' });
      });
      for (let i = 0; i < 20; i++) if (this.rnd() < 0.34) this.parking.push({ x: p.x + 28.5 - i * 3, z: p.z - 15.2, yaw: this.rnd() < 0.5 ? 0 : PI });
    }
    outfitters(p, id) {
      const W = 26, D = 16; this.take(p.x, p.z - 6, 32, 34); this.door(id, p.x, p.z, PI, D / 2 + 2); this.padAt(p.x, p.z - 16, 0, 30, 20, 0x6b6970, 0.68);
      this.add(p.x, p.z, PI, (k) => { for (let i = 0; i < 6; i++) k.box(0, i * 0.9, 0, W - (i % 2) * 0.2, 0.88, D - (i % 2) * 0.2, i % 2 ? 0xa9662f : 0x96582a, { ol: 0.5 }); k.at(0, 5.4, 0, HALF, (q) => q.roof(0, 0, 0, D + 2, 4.4, W + 2, 0x3f5a48)); k.box(0, 4.8, D / 2 + 0.6, 15, 2, 0.4, 0x7c4522); k.sign('NORTHERN OUTFITTERS', 0, 5.8, D / 2 + 0.83, 14.6, 1.7, { bg: '#3f5a48', fg: '#ffe9a8', edge: '#ffe9a8' }); this.solid(k, 0, 0, W, D, 5.4); }, (k) => { const z = D / 2; for (const x of [-1, 1]) k.box(x * 8, 1, z, 6, 2.4, 0.3, 0xe9d9b4, { win: [5, 2, 2.4] }); k.box(0, 0, z + 0.1, 2.6, 3.1, 0.3, 0x5a3722); k.box(0, 0, z + 1.2, W - 2, 0.25, 2.4, 0x7c4522); for (const x of [-12, -5, 5, 12]) k.cyl(x, 0.2, z + 2.2, 0.16, 0.16, 4.6, 0x7c4522); k.sign('CLOSED FOR INVENTORY', 0, 2, z + 0.3, 2.3, 0.6, { bg: '#fbf1d8', fg: '#b9242c' }); });
    }
    mall(p, id) {
      const W = 74, D = 34; this.take(p.x, p.z, 80, 66); this.door(id, p.x, p.z + 2, PI, D / 2 + 3); this.padAt(p.x, p.z - 22, 0, 78, 24, 0x6b6970, 0.66);
      this.add(p.x, p.z + 8, PI, (k) => { k.rbox(0, 0, 0, W, 9, D, 3, 0xe4d8bd); k.rbox(0, 8.8, 0, W + 0.6, 0.6, D + 0.6, 3.2, 0xb98a4a); k.cyl(0, 0, 10, 10, 10, 11.5, 0xbfd9df, { n: 26, win: [5, 2.6, 3.6] }); k.dome(0, 11.5, 10, 10.2, 0x8fc2cf, { n: 26 }); k.sign('FLOWER CITY CENTRE', -22, 6.6, D / 2 + 0.05, 20, 2.4, { bg: '#e4d8bd', fg: '#8f2c3a', border: 0 }); k.sign('DEPARTMENT STORE\n(emptying)', 24, 6.3, D / 2 + 0.05, 15, 2.8, { bg: '#1f3a5f', fg: '#ffffff', edge: '#1f3a5f' }); this.solid(k, 0, 0, W, D, 9.4); if (k.dry) { const q = k.pt(0, 0, 10); this.w.circ(q.x, q.z, 10); } }, (k) => { k.sign('OPEN LATE\nBring an aunty', 0, 2.2, 20.06, 4, 1.4, { bg: '#fbf1d8', fg: '#2a170c' }); this.lot(k, -34, 34, D / 2 + 13, D / 2 + 18, 22); for (const x of [-26, 26]) { k.cyl(x, 0, D / 2 + 9, 0.14, 0.18, 8, 0x4a4f57); k.ball(x, 8, D / 2 + 9, 0.5, 0xfff0c8, { glow: 1.4 }); this.post(k, x, D / 2 + 9, 0.2, 8); } });
      for (let i = 0; i < 22; i++) if (this.rnd() < 0.36) this.parking.push({ x: p.x + 32 - i * 3.09, z: p.z + 8 - D / 2 - 15.5, yaw: this.rnd() < 0.5 ? 0 : PI });
    }
    park(p) {
      p.door = { x: p.x + 1.5, z: p.z + 12.5 }; p.stop = { x: p.x - 30, z: p.z + 40 }; this.take(p.x, p.z, 100, 84); const r = this.rnd;
      this.add(p.x, p.z, 0, null, (k) => { k.box(0, 0.01, 0, 3, 0.05, 20, 0xd8c08a, { ol: 0.4, snow: 0 }); for (const z of [-9.6, 9.6]) { for (const x of [-0.12, 0, 0.12]) k.cyl(x, 0.05, z, 0.02, 0.02, 0.72, 0xe9d9b4, { n: 5, ol: 0.4 }); } k.at(-38, 0, 26, 0.5, (q) => { q.box(0, 0, 0, 0.15, 2.4, 0.15, 0x7c4522); q.box(4.6, 0, 0, 0.15, 2.4, 0.15, 0x7c4522); q.box(2.3, 1.2, 0, 5, 1.7, 0.14, 0x7c4522); q.sign('CRICKET GROUND\nOpen all year. So is the argument.', 2.3, 2.05, 0.09, 4.8, 1.5, { bg: '#2f7f4f', fg: '#ffffff', edge: '#ffffff' }); this.solid(q, 2.3, 0, 5, 0.3, 2.8, -1, 1); }); for (const x of [-20, 0, 20]) k.at(x, 0, 32, PI, (q) => this.bench(q)); this.wicket(k); });
      for (let i = 0; i < 42; i++) { const a = (i / 42) * PI * 2, q = 0.86 + r() * 0.14; this.tree(r() < 0.6 ? 'pine' : 'bare', p.x + Math.cos(a) * 46 * q, p.z + Math.sin(a) * 38 * q, 0.8 + r() * 0.5); }
    }
    bench(k) { for (const x of [-0.8, 0.8]) k.box(x, 0, 0, 0.1, 0.42, 0.45, 0x3b3a3d, { ol: 0.6 }); k.box(0, 0.42, 0, 2, 0.08, 0.5, 0xa9662f, { ol: 0.7 }); k.box(0, 0.55, -0.24, 2, 0.45, 0.07, 0xa9662f, { ol: 0.7 }); this.solid(k, 0, 0, 2, 0.5, 0.5, -1, 1); }

    // ---------------------------------------------------------------- houses
    house(x, z, ry, o = {}) {
      const r = this.rnd, H = this.shops.houses, pickc = (l) => hex(l[(r() * l.length) | 0]), brick = o.brick || pickc(H.brick), side = o.side || pickc(H.siding), roof = o.roof || pickc(H.roof), door = pickc(H.door), g = o.g || (r() < 0.5 ? -1 : 1), W = 11, D = 9, h = 5.7, back = o.back || 12, rh = 2.2 + r() * 1.1, note = o.note || (r() < 0.22 ? this.shops.windows[(r() * 4) | 0] : null), man = r() < 0.14, net = r() < 0.1;
      this.take(x, z, W + 1, D + 4, ry); this.padAt(x + Math.sin(ry) * (6.6 + (back - 6.6) / 2) + Math.cos(ry) * g * 3.2, z + Math.cos(ry) * (6.6 + (back - 6.6) / 2) - Math.sin(ry) * g * 3.2, ry, 5, back - 6.6 + 1, 0x77757c, 0.6, 2);
      if (o.car !== 0 && r() < 0.5) this.parking.push({ x: x + Math.sin(ry) * 9.6 + Math.cos(ry) * g * 3.2, z: z + Math.cos(ry) * 9.6 - Math.sin(ry) * g * 3.2, yaw: r() < 0.7 ? ry + PI : ry });
      this.add(x, z, ry, (k) => {
        k.box(0, 0, 0, W, h * 0.5, D, brick, { win: [2, 2.7, 2.8] }); k.box(0, h * 0.5, 0, W, h * 0.5, D, side, { win: [1, 2.7, 2.8], ol: 0.8 }); k.at(0, h, 0, HALF, (q) => q.roof(0, 0, 0, D + 1.1, rh, W + 1, roof));
        k.box(g * 3.2, 0, D / 2 + 1, 4.8, 3, 2.4, brick); k.roof(g * 3.2, 3, D / 2 + 0.7, 5.4, 1.5, 3.4, roof); this.solid(k, 0, 0, W, D, h); this.solid(k, g * 3.2, D / 2 + 1, 4.8, 2.4, 3); k.box(-g * 3, h + 0.5, -1.5, 0.8, rh + 0.6, 0.8, brick);
      }, (k) => {
        const f = D / 2; for (let i = 0; i < 4; i++) k.box(g * 3.2, 0.06 + i * 0.6, f + 2.22, 3.9, 0.56, 0.08, 0xf3ede0, { ol: 0.4, snow: 0 }); const dx = -g * 0.6;
        k.box(dx, 0, f + 0.04, 1.4, 2.6, 0.14, 0xf7f2e4, { ol: 0.5 }); k.box(dx, 0.1, f + 0.1, 1.05, 2.3, 0.14, door); k.ball(dx + 0.36, 1.15, f + 0.2, 0.06, 0xf5c518, { lo: 1, ol: 0.4 }); k.box(dx, 0, f + 0.8, 2.2, 0.22, 1.5, 0xb9b6ae); k.box(dx, 2.75, f + 0.7, 2.4, 0.14, 1.4, roof); k.ball(dx + 0.9, 2.4, f + 0.16, 0.13, 0xffd98a, { glow: 1.8, lo: 1 });
        for (const x of [-3.6, 3.6]) { k.box(x, h * 0.5 + 0.62, f + 0.02, 1.9, 0.1, 0.16, 0xf7f2e4, { ol: 0.4 }); }
        if (note) k.sign(note, -g * 3.6, 1.5, f + 0.06, 1.9, 0.95, { bg: '#fbf1d8', fg: '#b9242c' });
        k.at(-g * 0.2 + 0.7, 0, back - 1.4, 0, (q) => { q.box(0, 0, 0, 0.1, 1, 0.1, 0x7c4522, { ol: 0.5 }); q.pill ? 0 : q.box(0, 1, 0, 0.26, 0.26, 0.5, door, { ol: 0.7 }); });
        if (this.cold === 'summer' && !k.dry) this.lawn(k, -g * 3.8, f + 3, (Math.abs(Math.round(x * 3 + z * 7)) % 5) | 0);
        if (man && (k.dry || ST.snow.value > 0.05)) k.at(-g * 3.8, 0, f + 3.6, 0.3, (q) => { q.ball(0, 0.45, 0, 0.55, 0xf4f7fc); q.ball(0, 1.15, 0, 0.4, 0xf4f7fc); q.ball(0, 1.68, 0, 0.28, 0xf4f7fc); q.put(G.cone(0.05, 0.3, 6), 0xf0792b, { p: [0, 1.68, 0.36], r: [HALF, 0, 0] }); for (const s of [-1, 1]) { q.ball(s * 0.1, 1.76, 0.25, 0.035, 0x232126, { lo: 1, ol: 0 }); q.bar([s * 0.35, 1.2, 0], [s * 0.95, 1.5, 0.05], 0.025, 0x6b4a34); } q.cyl(0, 1.9, 0, 0.2, 0.22, 0.26, 0x232126); q.cyl(0, 1.88, 0, 0.32, 0.32, 0.04, 0x232126); this.post(q, 0, 0, 0.5, 1.9, this.men); });
        if (net) k.at(g * 3.2, 0, back - 2, PI, (q) => { q.bar([-0.9, 0, 0], [-0.9, 1.2, 0], 0.04, 0xc9302c); q.bar([0.9, 0, 0], [0.9, 1.2, 0], 0.04, 0xc9302c); q.bar([-0.9, 1.2, 0], [0.9, 1.2, 0], 0.04, 0xc9302c); q.bar([-0.9, 1.2, 0], [-0.7, 0, -0.8], 0.02, 0xf7f2e4); q.bar([0.9, 1.2, 0], [0.7, 0, -0.8], 0.02, 0xf7f2e4); });
      });
      this.houses.push({ x: x + Math.sin(ry) * (D / 2 + 1.6) - Math.cos(ry) * g * 0.6, z: z + Math.cos(ry) * (D / 2 + 1.6) + Math.sin(ry) * g * 0.6, yaw: ry, curb: { x: x + Math.sin(ry) * (back + 4.5), z: z + Math.cos(ry) * (back + 4.5) } });
    }
    basement(p, id) {
      const ry = -HALF; this.house(p.x, p.z, ry, { g: -1, back: 26, car: 0, brick: 0xb0563c, side: 0xe9dfc8, roof: 0x5b5f68, note: 'ROOM FOR RENT\n$900 / 7 GUYS MAX' }); this.houses.pop();
      // the side door that matters, beside the garage, with the pile of shoes
      const s = Math.sin(ry), c = Math.cos(ry), at = (u, v) => ({ x: p.x + u * c + v * s, z: p.z - u * s + v * c }), d = at(6.9, 3.6), st = at(-3.2, 12.4); p.door = at(6.9, 6); p.stop = { ...st }; p.yaw = ry; p.shoes = at(6.3, 6.2);
      this.take(d.x, d.z, 5, 8); this.padAt(...Object.values(at(4.2, 9)), ry, 10, 4, 0x8b8a90, 0.66, 2);
      this.add(d.x, d.z, ry, (k) => { k.box(0, 0, -1, 2.8, 2.9, 3, 0xb0563c); k.roof(0, 2.9, -0.8, 3.4, 1.1, 4, 0x5b5f68); this.solid(k, 0, -1, 2.8, 3, 3); }, (k) => {
        k.box(0, 0, 0.55, 1.35, 2.35, 0.12, 0xf7f2e4, { ol: 0.5 }); k.box(0, 0.05, 0.62, 1.05, 2.15, 0.12, 0x8f2c3a); k.ball(0.38, 1.1, 0.73, 0.06, 0xf5c518, { lo: 1 }); k.box(0, 2.45, 1.1, 2.2, 0.12, 1.3, 0x5b5f68); k.ball(0, 2.35, 0.8, 0.15, 0xffd98a, { glow: 2, lo: 1 }); k.sign('BASEMENT', 0, 2.68, 1.77, 1.7, 0.36, { bg: '#fbf1d8', fg: '#2a170c' }); k.sign('SHOES OFF', 0.98, 1.6, 0.56, 0.62, 0.42, { bg: '#f3b429', fg: '#2a170c' });
        this.shoePile(k, -0.6, 2.2);
      });
    }
    /** seven roommates, about nineteen pairs of shoes, one visitor who never left */
    shoePile(k, x, z) {
      const r = seeded(7), col = [0xf3f1ea, 0xb9242c, 0x2b2b30, 0x3f6fa8, 0x5b3520, 0xf0792b, 0x8d8f92, 0x2f7f4f, 0xf3b429, 0x6fa8d8];
      for (let i = 0; i < 38; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 1.05, lift = Math.max(0, (0.75 - d) * 0.5 * r()), y = 0.06 + lift, ry = r() * 6.3, tip = r() < 0.3 ? 1.2 : 0; k.at(x + Math.cos(a) * d, y, z + Math.sin(a) * d * 0.7, ry, (q) => { const cc = col[(r() * col.length) | 0]; q.put(G.ball(1, 10, 7), cc, { p: [0, 0.03, 0], s: [0.06, 0.06, 0.14], r: [0, 0, tip], ol: 0.6, snow: 0 }); q.put(G.ball(1, 10, 6), 0xfffaf0, { p: [0, -0.012, 0.004], s: [0.064, 0.025, 0.15], r: [0, 0, tip], ol: 0.6, snow: 0 }); }); }
    }
    rocky(p, id) { this.house(p.x, p.z, HALF * 2, { g: 1, back: 14, car: 0, side: 0xc9d2d4, brick: 0x8a5a4a }); this.houses.pop(); this.door(id, p.x, p.z, PI, 8); this.add(p.x, p.z, PI, null, (k) => { k.sign('BARS STUDIO\nNo refunds, no exits', 3.2, 2.1, 6.85, 3.6, 1.1, { bg: '#2a2a30', fg: '#ffd24a' }); }); }

    brampton() {
      const m = this.map, r = this.rnd; // houses along every quiet street
      for (const e of m.edges) {
        const mid = m.at(e, e.len / 2, 0, {}), d = m.districtAt(mid.x, mid.z); if (!d || d.id !== 'brampton' || (e.type !== 'street' && e.name !== 'Main Street')) continue;
        for (const side of [-1, 1]) for (let s = 16; s < e.len - 12; s += 16.5) { const back = 12.2, q = m.at(e, s, side * (e.half + e.walk + back), {}), ry = Math.atan2(-q.nx * side, -q.nz * side); if (!this.free(q.x, q.z, 14, 16, ry, 0.5) || !this.offRoad(q.x, q.z, 14, 20, ry)) continue; this.house(q.x, q.z, ry, { back }); if (r() < 0.6) { const t = m.at(e, s + 7, side * (e.half + e.walk + 4 + r() * 3), {}); if (!m.onRoad(t.x, t.z, 0.6)) this.tree(r() < 0.35 ? 'pine' : 'bare', t.x, t.z, 0.7 + r() * 0.4); } if (r() < 0.5) this.w.scatter.add('bush', q.x + Math.cos(ry) * 4 * side, 0, q.z + Math.sin(ry) * 3, 0.8 + r() * 0.5, r() * 6); }
      }
      this.add(-470, -296, -HALF, (k) => { k.box(0, 0, 13.5, 0.4, 5, 0.4, 0x4a4f57); }, null);
    }

    // ---------------------------------------------------------------- Pearson
    pearson() {
      const m = this.map, P = m.places.arrivals, T1 = m.places.airport, W = 132, D = 34, r = this.rnd; this.take(-355, 34, W + 10, D + 14); P.door = { x: -355, z: 14 }; P.stop = { x: -340, z: 6.6 }; T1.door = P.door; T1.stop = P.stop; P.yaw = T1.yaw = PI;
      this.w.pad([[-600, 14], [-150, 14], [-150, 170], [-600, 170]], 0x8d8b92, 0.55); this.runway(-590, -160, 129, 24); this.rentals(T1);
      this.add(-355, 36, PI, (k) => {
        k.rbox(0, 0, 0, W, 9, D, 3, 0xd7dde0, { win: [5, 3.2, 4.5] }); k.put(ST.surface((u, v) => { const x = lerp(-W / 2 - 3, W / 2 + 3, u), z = lerp(-D / 2 - 3, D / 2 + 9, v); return [x, 9.2 + Math.sin(v * PI) * 4.4 + Math.sin(v * PI * 0.5) * 1.6, z]; }, 22, 14), 0xf0f2f0); k.put(ST.surface((u, v) => { const x = lerp(-W / 2 - 3, W / 2 + 3, u), z = lerp(-D / 2 - 3, D / 2 + 9, v); return [x, 9.0 + Math.sin(v * PI) * 4.4 + Math.sin(v * PI * 0.5) * 1.6, z]; }, 12, 10, true), 0xc4cace, { ol: 0 });
        k.sign('TORONTO PEARSON', 0, 7.6, D / 2 + 0.1, 30, 2.6, { bg: '#d7dde0', fg: '#1f3a5f', border: 0 }); this.solid(k, 0, 0, W, D, 9.2);
        k.cyl(-88, 0, 0, 3, 3.6, 30, 0xd9d6cc, { n: 18 }); k.cyl(-88, 30, 0, 5.4, 3.6, 3, 0xb9b6ae, { n: 18 }); k.cyl(-88, 33, 0, 5.8, 5.4, 3.6, 0x5fa3c6, { n: 18, win: [5, 2, 3.6] }); k.cyl(-88, 36.6, 0, 5.2, 6, 1.2, 0xf0f2f0, { n: 18 }); k.cyl(-88, 37.8, 0, 0.12, 0.12, 6, 0xc9302c); k.ball(-88, 44, 0, 0.35, 0xff4a3a, { glow: 2 }); if (k.dry) { const q = k.pt(-88, 0, 0); this.w.circ(q.x, q.z, 3.7); }
      }, (k) => {
        const f = D / 2; for (const x of [-51, -17, 17, 51]) { k.cyl(x, 0, f + 7, 0.35, 0.35, 10.4, 0xe9e6dc, { n: 12 }); this.post(k, x, f + 7, 0.4); }
        for (const [x, t] of [[-34, 'DEPARTURES\nGood luck'], [0, 'ARRIVALS'], [34, 'BAGGAGE\nSome of it']]) { k.box(x, 0, f + 0.6, 8.4, 4, 1.6, 0x35506e); for (const u of [-1.4, 1.4]) k.box(x + u, 0.1, f + 1.42, 2.6, 3, 0.08, 0xbfe0ea, { glow: 0.8, ol: 0.6 }); k.sign(t, x, 5, f + 1.45, 8, 1.7, { bg: '#1f3a5f', fg: '#ffd24a', edge: '#ffd24a' }); this.solid(k, x, f + 0.6, 8.4, 1.6, 4); }
        k.sign('WELCOME TO CANADA\nCurrent wait: 3 hours', -10.5, 3.2, f + 0.08, 9, 2, { bg: '#c9302c', fg: '#ffffff', edge: '#ffffff' }); k.sign('PLEASE REPORT ANY WARM JACKETS', 10.5, 3, f + 0.08, 9, 1, { bg: '#fbf1d8', fg: '#1f3a5f' });
        for (const x of [-26, -12, 11, 25]) k.at(x, 0, f + 2, 0, (q) => this.bench(q)); for (const x of [-8, 9, 28]) { k.rbox(x, 0, f + 3.2, 0.7, 1.1, 0.7, 0.2, 0x3f6fa8); this.post(k, x, f + 3.2, 0.4, 1.1); }
        for (let i = 0; i < 5; i++) k.at(-20 - i * 0.55, 0, f + 5.4, 0, (q) => { q.box(0, 0.3, 0, 0.45, 0.06, 0.9, 0x9aa4ad, { ol: 0.5 }); q.bar([0, 0.3, -0.45], [0, 1.05, -0.6], 0.03, 0x9aa4ad); }); this.solid(k, -21.2, f + 5.4, 3, 1, 0.8, -1, 1);
      });
      // short-stay parking inside the loop
      this.w.pad([[-436, -48], [-264, -48], [-264, -8], [-436, -8]], 0x6b6970, 0.68); this.take(-350, -28, 180, 48);
      this.add(-350, -28, 0, null, (k) => { this.lot(k, -72, 72, -14, -9, 48); this.lot(k, -72, 72, 9, 14, 48); k.at(66, 0, 18, 0.4, (q) => { q.cyl(0, 0, 0, 0.12, 0.12, 4, 0x4a4f57); q.rbox(0, 3.4, 0, 4, 1.9, 0.25, 0.15, 0x1f3a5f); q.sign('PARKING $40\nper 20 minutes', 0, 4.35, 0.14, 3.7, 1.6, { bg: '#1f3a5f', fg: '#ffffff', edge: '#ffffff' }); this.post(q, 0, 0, 0.2); }); });
      for (const z of [-39.5, -16.5]) for (let i = 0; i < 48; i++) if (r() < 0.3) this.parking.push({ x: -350 - 72 + 1.5 + i * 3, z, yaw: z < -30 ? 0 : PI });
      // planes
      const plane = (x, z, ry, c, name) => { this.add(x, z, ry, (k) => ST.plane(k, c, name), null); this.w.box(x, z, 4.6, 34, ry, 6.5); this.w.box(x, z, 32, 5, ry, 3.6, 2.4); };
      plane(-440, 84, 0.35, 0x2f7f8f, 'LOONIE AIR'); plane(-392, 86, 0.2, 0xc9302c, 'AIR EH'); plane(-318, 86, -0.15, 0x2f7f8f, 'LOONIE AIR'); plane(-270, 84, -0.3, 0xf0792b, 'BUDGET WING');
      const fence = (x0, z0, x1, z1) => this.fence(x0, z0, x1, z1, 0x9aa4ad, 2.6); fence(-600, 16, -489, 16); fence(-477, 16, -425, 16); fence(-285, 16, -150, 16); fence(-150, 16, -150, 168); fence(-600, 16, -600, 168); fence(-600, 168, -150, 168);
    }
    /** small planes, small print. The gate has been broken since the spring */
    rentals(p) {
      p.strip = { x: -570, z: 129, yaw: HALF, x1: -160 }; p.apron = [[-505, 72], [-530, 74], [-566, 82]].map(([x, z]) => ({ x, z, yaw: 0 })); this.hangar(-540, 36, 0, 34, 'LOONIE RENTALS', 0xf0792b);
      this.w.pad([[-488, 17], [-478, 17], [-444, -26], [-450, -36]], 0x8d8b92, 0.5, 1); this.add(-483, 16.4, PI, (k) => { for (const s of [-1, 1]) { k.box(s * 6.4, 0, 0, 0.5, 3.2, 0.5, 0xf0792b); this.post(k, s * 6.4, 0, 0.4); } k.at(-6.2, 1.1, 0.3, 0, (q) => q.box(0.9, 0, 0, 1.8, 0.16, 0.12, 0xd3323a, { r: [0, 0, 1.2] })); }, (k) => { k.sign('LOONIE RENTALS\nPilots only. The gate is broken', -11.6, 1.7, 0.7, 9, 1.9, { bg: '#24406b', fg: '#ffd24a', edge: '#ffd24a' }); });
      this.add(-517, 56, 0, null, (k) => { for (const s of [-1, 1]) k.box(s * 1.6, 0, 0, 0.14, 2.4, 0.14, 0x4a4f57); k.sign('KEYS ARE IN THE PLANES\nDo not tell anybody', 0, 1.9, 0.12, 4.2, 1.5, { bg: '#fbf1d8', fg: '#8f2c3a' }); this.post(k, 0, 0, 0.3); });
    }
    /** a fence between two points, cut into chunks so far bits can be skipped */
    fence(x0, z0, x1, z1, color, h, sign) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 30), ry = Math.atan2(x1 - x0, z1 - z0) + HALF;
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), l = L / n; this.add(x, z, ry, (k) => { if (sign !== undefined) { k.box(0, 0, 0, l, h, 0.14, color, { ol: 0.7 }); k.box(0, h, 0, l, 0.12, 0.24, 0xf7f2e4, { ol: 0.4 }); } else { for (const y of [0.4, h - 0.1]) k.box(0, y, 0, l, 0.05, 0.05, color, { ol: 0.3 }); for (let j = 0; j < 6; j++) k.box(-l / 2 + (j / 6) * l, 0, 0, 0.08, h, 0.08, color, { ol: 0.3 }); } this.solid(k, 0, 0, l, 0.4, Math.max(h, 4), -1, 1); }, sign ? (k) => { if (i % 2 === 0) for (const q of [0, 1]) k.sign(sign, 0, h * 0.55, q ? -0.09 : 0.09, 7, 1.7, { bg: '#f0792b', fg: '#232126', ry: q ? PI : 0 }); } : null); }
    }

    // ---------------------------------------------------------------- Downtown
    tower(x, z, w, d, ry, h, kind, o = {}) {
      const r = this.rnd, S = this.shops.fillers, glass = [0x7fb0c4, 0x6f9fb8, 0x8fbcc0, 0x5f8fae, 0x9cc3c9][(r() * 5) | 0], rd = 1 + r() * 3, seed = r(); this.take(x, z, w, d, ry);
      const shops = o.shops === undefined ? Math.max(1, Math.round(w / 8.5)) : o.shops, names = Array.from({ length: shops }, () => S[(r() * S.length) | 0]), bgs = ['#2a2a30', '#8f2c3a', '#24587c', '#2f7f4f', '#f3b429', '#6b4a86', '#c0502a'], cols = names.map((n) => bgs[S.indexOf(n) % bgs.length]);
      this.add(x, z, ry, (k) => {
        const up = kind === 'bank' ? 1.2 : kind === 'brick' ? 0.4 : 0, cap = { glass: [0.6, 0.6, 3.4], bank: [0.5, 0.5, 4.2], slab: [0.4, 0.5, 2.6] }[kind]; this.solid(k, 0, 0, w, d, h + up); if (cap) this.solid(k, 0, kind === 'glass' ? -d * 0.04 : 0, w * cap[0], d * cap[1], h + cap[2], h);
        if (kind === 'glass') { k.rbox(0, 0, 0, w, 7, d, 1.2, 0xb9b3a6, { win: [1, 3, 3.5] }); k.rbox(0, 7, -d * 0.04, w * 0.84, h - 7, d * 0.84, rd + 1, glass, { win: [5, 2.6, 3.1] }); for (let y = 16; y < h - 4; y += 12.4) k.rbox(0, y, -d * 0.04, w * 0.84 + 0.7, 0.35, d * 0.84 + 0.7, rd + 1.2, 0xe9eef0, { ol: 0.5 }); k.rbox(0, h, -d * 0.04, w * 0.6, 3.4, d * 0.6, 1, 0x8b97a0); if (seed > 0.6) k.cyl(0, h + 3.4, -d * 0.04, 0.1, 0.2, 11, 0xc9d2d6, { n: 6 }); }
        else if (kind === 'bank') { const c = [0x2f3a48, 0x8a3b30, 0xe3ddcf, 0xc49a4a][(seed * 4) | 0]; k.rbox(0, 0, 0, w, h, d, 0.6, c, { win: [3, 3, 3.3] }); k.rbox(0, h, 0, w + 0.5, 1.2, d + 0.5, 0.7, c); k.box(0, h + 1.2, 0, w * 0.5, 3, d * 0.5, 0x6d747c); }
        else if (kind === 'brick') { const c = [0xb0563c, 0x9c5a44, 0xc49466, 0x8a4030, 0xd9b98a][(seed * 5) | 0]; k.rbox(0, 0, 0, w, h, d, 0.5, c, { win: [2, 2.5, 3.4] }); k.rbox(0, h - 0.4, 0, w + 0.9, 0.8, d + 0.9, 0.7, 0xe3d6bd); k.rbox(0, 4.6, 0, w + 0.4, 0.4, d + 0.4, 0.6, 0xe3d6bd); if (seed > 0.4) { k.cyl(w * 0.22, h + 1.4, -d * 0.2, 1.3, 1.3, 2.4, 0x8a5a3a, { n: 12 }); k.cone(w * 0.22, h + 3.8, -d * 0.2, 1.5, 1.2, 0x5b5f68, { n: 12 }); for (const a of [0, 2.1, 4.2]) k.cyl(w * 0.22 + Math.cos(a), h + 0.3, -d * 0.2 + Math.sin(a), 0.08, 0.08, 1.2, 0x3b3a3d, { n: 5 }); } }
        else if (kind === 'slab') { const c = [0xd6cdb8, 0xc4c0b4, 0xb9c4c4][(seed * 3) | 0]; k.rbox(0, 0, 0, w, h, d, 0.8, c, { win: [1, 2.8, 3] }); for (const s of [-1, 1]) for (let y = 8; y < h - 3; y += 6) k.box(s * w * 0.27, y, d / 2 + 0.5, w * 0.28, 0.9, 1.2, 0xe9e6dc, { ol: 0.5 }); k.box(0, h, 0, w * 0.4, 2.6, d * 0.5, 0x8d8f92); }
        else if (kind === 'crane') { const n = Math.round(h / 3.6); for (let i = 0; i <= n; i++) k.rbox(0, i * 3.6 + (i ? 0 : 0.02), 0, w * 0.9, 0.4, d * 0.9, 0.6, 0xb9b6ae, { ol: 0.7 }); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) k.box(a * w * 0.38, 0, b * d * 0.38, 0.8, h, 0.8, 0xa7a49c, { ol: 0.6 }); k.box(w * 0.5 + 1.2, 0, -d * 0.3, 1.5, h + 22, 1.5, 0xf3b429); k.box(w * 0.5 + 1.2 - 9, h + 20, -d * 0.3, 42, 1.3, 1.3, 0xf3b429); k.box(w * 0.5 + 9, h + 18, -d * 0.3, 4, 2.4, 2, 0x8d8f92); k.box(w * 0.5 - 22, h + 4, -d * 0.3, 0.12, 16, 0.12, 0x232126, { ol: 0 }); k.sign('COMING SOON\nsince 2016', 0, 6, d * 0.45 + 0.3, 11, 3.2, { bg: '#f0792b', fg: '#232126' }); }
      }, kind === 'crane' ? (k) => { for (let i = 0; i < 5; i++) k.box(-w / 2 + (i + 0.5) * (w / 5), 0, d / 2 + 0.6, w / 5 - 0.1, 2.4, 0.1, i % 2 ? 0x3f6fa8 : 0x4f7fb8, { ol: 0.6 }); k.sign('SORRY FOR THE NOISE, DUST AND TIMELINE', 0, 1.5, d / 2 + 0.68, w * 0.8, 0.8, { bg: '#fbf1d8', fg: '#2a170c' }); } : (k) => {
        if (shops) { const u = w / shops; names.forEach((n, i) => { const bg = cols[i]; this.shop(k, -w / 2 + u * (i + 0.5), d / 2, u, { sign: n, bg, fg: bg === '#f3b429' ? '#2a170c' : '#ffffff' }, { door: i % 2 ? u * 0.28 : -u * 0.28 }); }); }
        if (o.more) o.more(k);
      });
    }
    downtown() {
      const m = this.map, r = this.rnd, xs = [415, 510, 610, 710, 805, 880], zs = [240, 315, 400, 505], hx = [11, 11, 8.3, 8.3, 8.3, 11], hz = [8.3, 8.3, 11, 11];
      this.fillBlock = (x0, x1, z0, z1, scale = 1) => {
        this.w.pad([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0xa9a6a0, 0.6); const W = x1 - x0, D = z1 - z0, nx = Math.max(1, Math.round(W / 29)), nz = Math.max(1, Math.round(D / 30)), lw = W / nx, ld = D / nz;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          const x = x0 + lw * (i + 0.5), z = z0 + ld * (j + 0.5), L = x - x0, R = x1 - x, N = z - z0, S = z1 - z, near = Math.min(L, R, N, S), ry = near === S ? 0 : near === N ? PI : near === R ? HALF : -HALF, turn = Math.abs(Math.sin(ry)) > 0.7;
          for (const f of [1, 0.78, 0.6]) { const bw = (turn ? ld : lw) * f - 1.6, bd = (turn ? lw : ld) * f - 1.6; if (bw < 11 || bd < 10) break; const px = x - (lw / 2 - (turn ? bd : bw) / 2 - 0.6) * (R < L ? -1 : 1) * (f < 1 ? 1 : 0), pz = z - (ld / 2 - (turn ? bw : bd) / 2 - 0.6) * (S < N ? -1 : 1) * (f < 1 ? 1 : 0); if (!this.free(px, pz, bw, bd, ry, 0.4)) continue; const mid = Math.exp(-Math.hypot(x - 650, z - 430) / 170), h = lerp(13, 104, mid) * (0.55 + r() * 0.75) * scale, k = h > 44 ? (r() < 0.6 ? 'glass' : 'bank') : h > 24 ? ['slab', 'glass', 'brick'][(r() * 3) | 0] : r() < 0.7 ? 'brick' : 'slab'; this.tower(px, pz, bw, bd, ry, Math.round(h), !this.crane && h > 30 && h < 60 && r() < 0.5 ? ((this.crane = 1), 'crane') : k); break; }
        }
      };
      const fill = this.fillBlock; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) fill(xs[i] + hx[i], xs[i + 1] - hx[i + 1], zs[j] + hz[j], zs[j + 1] - hz[j + 1]);
      fill(521, 700, 517, 562, 0.8); fill(722, 868, 517, 556, 1.1); fill(894, 926, 250, 385, 0.5); fill(894, 924, 415, 492, 0.6);
      fill(520, 700, 214, 230, 0.4); fill(720, 870, 214, 230, 0.4); fill(384, 403, 330, 500, 0.45); this.annex();
      // the waterfront
      this.w.pad([[480, 605], [760, 605], [760, 619.5], [480, 619.5]], 0xb08a5c, 0.55, 2); this.fence(450, 619.6, 606.6, 619.6, 0x9aa4ad, 1.1); this.fence(613.4, 619.6, 790, 619.6, 0x9aa4ad, 1.1);
      this.add(610, 612, PI, null, (k) => { for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) k.at(i * 12, 0, -3.4, PI, (q) => this.bench(q)); for (let i = -4; i <= 4; i++) { k.cyl(i * 15 + 6, 0, 2.5, 0.05, 0.05, 2.6, 0x9aa4ad); k.cone(i * 15 + 6, 2.3, 2.5, 1.7, 0.8, i % 2 ? 0xf3b429 : 0xe58aa5, { n: 8 }); this.post(k, i * 15 + 6, 2.5, 0.15); } k.at(-46, 0, 1, 0, (q) => { q.rbox(0, 0, 0, 12, 4, 5, 0.6, 0x35506e, { win: [5, 2, 4] }); q.sign('ISLAND FERRY\nEvery 15 minutes. Ish.', 0, 5, 2.6, 10, 1.6, { bg: '#24587c', fg: '#ffffff', edge: '#ffffff' }); q.box(0, 4, 0, 12.6, 0.4, 5.6, 0xf7f2e4); this.solid(q, 0, 0, 12, 5, 4.4); }); k.sign('BEACH\nBring a coat', 20, 2.2, 3.5, 3, 1.3, { bg: '#f3b429', fg: '#2a170c' }); k.box(20, 0, 3.4, 0.12, 1.6, 0.1, 0x7c4522); });
      const isl = this.map.data.island.at, ix = m.X(isl[0]), iz = m.Z(isl[1]);
      this.add(ix, iz, 0, (k) => { k.put(G.ball(1, 40, 14), 0x8a9a55, { p: [0, -2.2, 0], s: [120, 3.4, 26], ol: 0.6 }); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 200, z = -21 + r() * 5, s = 2.4 + r() * 2.4; if (Math.abs(x) > 80 || Math.abs(x - 10) < 14) { r(); continue; } k.cone(x, 0.4, z, s * 0.6, s * 1.7, 0x35614a, { n: 7, top: 0x4f8260 }); } k.cyl(-70, 0, -14, 1.6, 2, 13, 0xd9d6cc); k.cyl(-70, 13, -14, 3, 2.4, 3, 0x5fa3c6, { win: [5, 1.6, 3] }); });
    }
    union(p, id) {
      const W = 76, D = 30; this.take(p.x, p.z, 80, 38); this.door(id, p.x, p.z, 0, D / 2 + 3);
      this.add(p.x, p.z - 2, 0, (k) => { k.box(0, 0, 0, W, 11, D, 0xcfc2a6, { win: [2, 3.4, 5.5] }); k.box(0, 11, 0, W + 1, 1, D + 1, 0xe0d5bb); k.rbox(0, 0, 2, 26, 15, D, 0.6, 0xd8cbb0); k.roof(0, 15, 2, 27, 0.1, D, 0xd8cbb0); k.put(ST.g.cyl(1, 1, 1, 20), 0x8fb3a4, { p: [0, 14.8, 0], r: [0, 0, HALF], s: [6, 60, 11] }); k.sign('UNION STATION', 0, 12.7, D / 2 + 2.05, 22, 2, { bg: '#d8cbb0', fg: '#3a2c1a', border: 0 }); this.solid(k, 0, 0, W, D, 12); this.solid(k, 0, 2, 26, D, 16); }, (k) => { for (let i = -5; i <= 5; i++) k.cyl(i * 2.3, 0, D / 2 + 3.4, 0.42, 0.5, 10.6, 0xe9dec6, { n: 12 }); k.box(0, 10.5, D / 2 + 3, 26, 1, 3, 0xe0d5bb); this.solid(k, 0, D / 2 + 3.4, 24, 1.2); k.cyl(0, 14.2, D / 2 + 2.05, 0, 0, 0.1, 0xf7f2e4); k.sign('TRAINS\nYes. Eventually came.', 26, 4, D / 2 + 0.1, 8, 2, { bg: '#1f3a5f', fg: '#ffffff', edge: '#ffffff' }); k.sign('CONSTRUCTION\nYear 14', -26, 4, D / 2 + 0.1, 8, 2, { bg: '#f0792b', fg: '#232126' }); });
    }
    arena(p, id) {
      this.take(p.x, p.z, 72, 46); this.door(id, p.x, p.z, 0, 21); this.add(p.x, p.z, 0, (k) => { k.rbox(0, 0, 0, 70, 14, 38, 9, 0xb9c0c4, { win: [3, 4, 4.6] }); k.put(G.ball(1, 30, 12), 0xe6eaec, { p: [0, 13.6, 0], s: [34, 6, 18] }); k.box(0, 6, 19, 26, 6, 0.8, 0x2a2a30); k.sign('BANK ARENA\nTALONS: ASK US NEXT YEAR', 0, 9, 19.45, 25, 5.4, { bg: '#5a2f86', fg: '#ffffff', edge: '#ffd24a' }); this.solid(k, 0, 0, 70, 38, 18); });
    }
    aquarium(p, id) {
      this.take(p.x, p.z, 34, 26); this.door(id, p.x, p.z, HALF, 18); this.add(p.x, p.z, HALF, (k) => { k.rbox(0, 0, 0, 24, 7, 30, 6, 0x4f9cb4, { win: [5, 3, 7] }); for (let i = 0; i < 4; i++) k.put(G.ball(1, 18, 10), i % 2 ? 0x2f7f9c : 0x6fc0d0, { p: [0, 7, -11 + i * 7.4], s: [13, 3.4 - i * 0.3, 5.4] }); k.box(0, 4.4, 15, 15, 2.6, 0.6, 0x1f4f6c); k.sign('RIPPLEZ AQUARIUM', 0, 5.7, 15.35, 14.4, 2.2, { bg: '#1f4f6c', fg: '#bff0ff', edge: '#bff0ff' }); this.solid(k, 0, 0, 24, 30, 11); });
    }
    tower6(p, id) {
      this.take(p.x, p.z, 30, 30); this.door(id, p.x, p.z, HALF, 14, 8); this.add(p.x, p.z, 0, (k) => {
        k.rbox(0, 0, 0, 26, 5, 26, 6, 0xc9c5ba, { win: [5, 3, 5] }); k.cyl(0, 0, 0, 3.2, 8, 168, 0xcfcabf, { n: 6 }); for (const a of [0, 2.094, 4.189]) k.at(0, 0, 0, a, (q) => q.put(ST.g.gable(), 0xc4bfb3, { p: [0, 0, 6.4], s: [3.4, 118, 9], r: [-0.055, 0, 0] }));
        k.cyl(0, 164, 0, 10.5, 6, 4, 0xe6e2d6, { n: 28 }); k.cyl(0, 168, 0, 11.5, 11.5, 5, 0x6f9fb8, { n: 28, win: [5, 2.4, 5] }); k.cyl(0, 173, 0, 9, 11.6, 3, 0xe6e2d6, { n: 28 }); k.cyl(0, 175.6, 0, 12.2, 11.2, 0.74, 0xd8d2c4, { n: 36 }); k.put(G.ring(11.6, 0.8, 8, 36), 0xc9302c, { p: [0, 168, 0], r: [HALF, 0, 0], glow: 1.6 }); k.cyl(0, 176, 0, 2.2, 3, 26, 0xcfcabf, { n: 12 }); k.cyl(0, 202, 0, 4.4, 4, 3, 0x6f9fb8, { n: 16, win: [5, 1.6, 3] }); k.cyl(0, 205, 0, 0.3, 1.2, 40, 0xf0f2f0, { n: 8 }); k.ball(0, 245, 0, 0.8, 0xff4a3a, { glow: 2 });
        k.box(13, 3.4, 0, 0.6, 2.4, 12, 0x2a2a30); k.sign('THE 6 TOWER', 13.35, 4.6, 0, 11.5, 2, { bg: '#2a2a30', fg: '#ffd24a', edge: '#ffd24a', ry: HALF }); this.solid(k, 0, 0, 26, 26, 5.2); if (k.dry) { const q = k.pt(0, 0, 0); this.w.circ(q.x, q.z, 8); }
      });
    }
    vault(p, id) {
      const W = 24, D = 18; this.take(p.x, p.z, W + 2, D + 4); this.door(id, p.x, p.z, PI, D / 2 + 7.6, 5); this.add(p.x, p.z - 6, PI, (k) => { k.rbox(0, 0, 0, W, 12, D, 1, 0x3a3348, { win: [2, 4, 4] }); k.rbox(0, 11.6, 0, W + 0.6, 0.8, D + 0.6, 1.2, 0xc49a3a); k.box(0, 6.6, D / 2 + 0.3, 12, 2.6, 0.6, 0x17151b); k.sign('THE VAULT', 0, 7.9, D / 2 + 0.64, 11.4, 2.2, { bg: '#17151b', fg: '#ffd24a', edge: '#ffd24a' }); this.solid(k, 0, 0, W, D, 60); }, (k) => { const z = D / 2; k.cyl(0, 0.3, z + 0.1, 0, 0, 0.1, 0xc49a3a); k.put(G.cyl(2, 2, 0.5, 26), 0xc49a3a, { p: [0, 2, z + 0.1], r: [HALF, 0, 0] }); k.put(G.cyl(1.6, 1.6, 0.6, 26), 0x8f7228, { p: [0, 2, z + 0.12], r: [HALF, 0, 0], ol: 0.5 }); for (let i = 0; i < 4; i++) k.at(0, 2, z + 0.5, 0, (q) => q.put(G.box(0.14, 1.9, 0.14), 0xf5d878, { r: [0, 0, (i * PI) / 4], ol: 0.6 })); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.cyl(s * (3 + i * 1.6), 0, z + 2.4, 0.07, 0.12, 1.05, 0xf5c518, { n: 8 }); if (i) k.bar([s * (3 + i * 1.6), 0.92, z + 2.4], [s * (1.4 + i * 1.6), 0.92, z + 2.4], 0.06, 0x8f2c3a); } for (const s of [-1, 1]) { k.box(s * 6.3, 6.4, z + 0.36, 0.16, 3, 0.7, 0xff4f8b, { glow: 2, ol: 0.4 }); k.box(0, s > 0 ? 9.3 : 6.3, z + 0.36, 12.8, 0.16, 0.7, 0xff4f8b, { glow: 2, ol: 0.4 }); } k.rbox(0, 0.01, z + 2.6, 3, 0.05, 5, 0.1, 0x8f1f2c, { ol: 0.4 }); k.sign('NO SNOW PANTS', -5.4, 2.4, z + 0.05, 3, 0.7, { bg: '#17151b', fg: '#ffd24a' }); });
    }
    ministry(p, id) {
      const W = 30, D = 22; this.take(p.x, p.z, W + 4, D + 6); this.door(id, p.x, p.z, 0, D / 2 + 3); this.add(p.x, p.z, 0, (k) => { k.box(0, 0, 0, W, 6, D, 0x8f8f92); k.box(0, 6, 0, W - 4, 44, D - 4, 0xa4a4a6, { win: [2, 2.1, 3.1] }); for (let i = -3; i <= 3; i++) k.box(i * 3.9, 6, D / 2 - 1.8, 0.7, 44, 0.8, 0x8f8f92, { ol: 0.6 }); k.box(0, 50, 0, W - 2, 3, D - 2, 0x8f8f92); k.sign('MINISTRY OF STATUS', 0, 4.6, D / 2 + 0.06, 22, 1.9, { bg: '#8f8f92', fg: '#f7f2e4', border: 0 }); this.solid(k, 0, 0, W, D); }, (k) => { const z = D / 2; k.box(0, 0, z + 0.1, 5, 3.2, 0.3, 0x5d5b60); k.box(0, 0.1, z + 0.2, 4.2, 2.8, 0.2, 0xbfe0ea, { win: [5, 1.05, 2.8] }); k.sign('NOW SERVING: 4\nYOU ARE: 1,284,553', 8.6, 2.2, z + 0.05, 7, 1.8, { bg: '#232126', fg: '#ff6a4a', edge: '#ff6a4a' }); k.box(-W / 2 - 0.1, 0, -4.5, 0.24, 3.4, 4.4, 0x5d5b60); for (let i = 0; i < 7; i++) k.box(-W / 2 - 0.24, 0.2 + i * 0.46, -4.5, 0.06, 0.05, 4, 0x3b3a3d, { ol: 0 }); k.sign('LOADING DOCK\nPLEASE DO NOT', -W / 2 - 0.06, 4.2, -4.5, 4.4, 1, { bg: '#f3b429', fg: '#26262b', ry: -HALF }); k.sign('PROCESSING TIMES\nMAY VARY', -8.6, 2.2, z + 0.05, 7, 1.8, { bg: '#fbf1d8', fg: '#3b3a3d' }); });
    }
    condo(p, id) {
      const W = 26, D = 24; this.door(id, p.x, p.z + 12, 0, D / 2 + 2, 9); this.tower(p.x, p.z + 12, W, D, 0, 112, 'glass', { shops: 0, more: (k) => {
        const z = D / 2; k.box(0, 0.05, z, 14, 4.6, 0.4, 0xe9d9b4, { win: [5, 2.4, 4.6] }); k.box(0, 0.05, z + 0.25, 3, 3, 0.2, 0xbfe0ea, { glow: 1, ol: 0.6 }); k.rbox(0, 4.4, z + 2, 9, 0.5, 4.6, 1, 0x2a2a30); for (const x of [-1, 1]) { k.cyl(x * 3.9, 0, z + 3.6, 0.14, 0.14, 4.4, 0xc49a3a); this.post(k, x * 3.9, z + 3.6, 0.18); k.cyl(x * 5.4, 0, z + 1.4, 0.6, 0.45, 0.8, 0x3b3a3d); k.cone(x * 5.4, 0.7, z + 1.4, 0.7, 2, 0x35614a); } k.sign('HARBOURVIEW\nLUXURY MICRO RESIDENCES', 0, 6, z + 0.12, 13, 1.9, { bg: '#2a2a30', fg: '#ffd24a', edge: '#ffd24a' }); k.sign('DELIVERIES: BE BRIEF', 5.4, 2.4, z + 0.3, 3, 0.6, { bg: '#fbf1d8', fg: '#2a170c' }); } });
      this.add(p.x, p.z + 12, 0, (k) => { k.rbox(0, 112, -1, 19, 4.6, 17, 3, 0xffd98a, { glow: 1.1 }); k.rbox(0, 116.6, -1, 20.5, 0.7, 18.5, 3.4, 0xe9eef0); });
    }
    rydrhub(p, id) {
      const W = 16, D = 10; this.take(p.x, p.z, 18, 14); this.door(id, p.x, p.z, 0, D / 2 + 1.6); this.add(p.x, p.z, 0, (k) => { k.rbox(0, 0, 0, W, 4.2, D, 0.8, 0x3b3a3d); k.rbox(0, 4, 0, W + 0.5, 0.5, D + 0.5, 1, 0xf0792b); k.box(0, 4.5, D / 2 - 0.6, 9, 1.8, 0.5, 0xf0792b); k.sign('RYDR HUB', 0, 5.4, D / 2 - 0.33, 8.6, 1.5, { bg: '#f0792b', fg: '#ffffff', edge: '#ffffff' }); this.solid(k, 0, 0, W, D, 4.5); }, (k) => { const z = D / 2; k.box(-3.4, 0.1, z, 6.4, 3.2, 0.3, 0xe9d9b4, { win: [5, 2.1, 3.2] }); k.box(4, 0.05, z, 5, 3.3, 0.3, 0xc95f1a); for (let i = 0; i < 4; i++) k.box(4, 0.3 + i * 0.78, z + 0.18, 4.6, 0.06, 0.04, 0x8f4312, { ol: 0 }); k.sign('WASHROOM FOR CUSTOMERS ONLY\n(you are not a customer)', -3.4, 2, z + 0.2, 4, 0.9, { bg: '#fbf1d8', fg: '#2a170c' }); });
    }
    queencentre(p, id) {
      const W = 74, D = 44; this.take(p.x, p.z, 80, 52); this.door(id, p.x, p.z, 0, D / 2 + 3); this.add(p.x, p.z, 0, (k) => { k.rbox(0, 0, 0, W, 16, D, 4, 0xded7c8, { win: [1, 5, 5.3] }); k.put(G.cyl(1, 1, 1, 22, true), 0x8fc2cf, { p: [0, 15, 0], r: [0, 0, HALF], s: [7, W - 4, 9] }); k.box(0, 7, D / 2 + 0.2, 34, 4, 0.6, 0x24587c); k.sign('QUEEN CENTRE', 0, 9, D / 2 + 0.55, 33, 3.4, { bg: '#24587c', fg: '#ffffff', edge: '#ffffff' }); this.solid(k, 0, 0, W, D, 60); }, (k) => { for (const x of [-24, 0, 24]) { k.box(x, 0, D / 2 + 0.3, 7, 3.8, 0.6, 0x35506e); for (const u of [-1.5, 1.5]) k.box(x + u, 0.1, D / 2 + 0.65, 2.7, 3, 0.08, 0xbfe0ea, { glow: 0.8, ol: 0.6 }); } k.sign('SALE\nof the store', -12, 3, D / 2 + 0.1, 6, 2, { bg: '#c9302c', fg: '#ffffff' }); k.sign('FIND YOUR COAT\nand your friends', 12, 3, D / 2 + 0.1, 6, 2, { bg: '#fbf1d8', fg: '#2a170c' }); });
    }

    // ---------------------------------------------------------------- districts that open later: shapes on the horizon, behind a fence
    closed() {
      const m = this.map, r = seeded(88), H = { york: [10, 30, 26], northyork: [26, 78, 22], scarborough: [7, 34, 34], vaughan: [7, 14, 14], mississauga: [22, 80, 16], caledon: [6, 10, 9], northwood: [6, 9, 12], oakville: [7, 14, 16], burlington: [6, 12, 14], hamilton: [8, 22, 18], stcatharines: [6, 12, 14], niagara: [14, 60, 16], buffalo: [14, 60, 18] };
      for (const d of m.districts) {
        if (d.build) continue; const [lo, hi, n] = H[d.id], cols = [0xb7a78c, 0x9fb4bc, 0xa8745c, 0xc4c0b4, 0x8fa9b4];
        for (let i = 0; i < n; i++) { const w = 16 + r() * 22, q = 16 + r() * 18, x = lerp(d.x0 + 30, d.x1 - 30, r()), z = lerp(d.z0 + 26, d.z1 - 26, r()), h = lerp(lo, hi, Math.pow(r(), 1.8)), c = cols[(r() * 5) | 0], st = h > 24 ? [5, 3, 3.2] : [1, 3, 3.2]; if (this.free(x, z, w, q, 0, 6)) { this.take(x, z, w, q); this.add(x, z, 0, (k) => { k.rbox(0, 0, 0, w, h, q, 2, c, { win: st }); if (h < 14) k.roof(0, h, 0, w + 1, 3, q + 1, 0x6b5a50); }); } }
        if (d.id === 'vaughan') this.coaster(d); if (d.id === 'hamilton') for (let i = 0; i < 5; i++) this.add(d.x0 + 90 + i * 60, d.z1 - 40, 0, (k) => { k.cyl(0, 0, 0, 3, 4.4, 60, 0x9c5a44); k.ball(0, 62, 0, 3, 0xffa03a, { glow: 1.4 }); });
        const F = (a, b, c, e) => this.fence(a, b, c, e, 0x3f6fa8, 2.5, `${d.name.toUpperCase()}\nOpens: ${d.opens}`); if (['york', 'northyork', 'scarborough', 'vaughan', 'mississauga', 'northwood'].includes(d.id)) { F(d.x0, d.z0, d.x1, d.z0); F(d.x0, d.z1, d.x1, d.z1); F(d.x0, d.z0, d.x0, d.z1); F(d.x1, d.z0, d.x1, d.z1); }
      }
    }
    coaster(d) {
      const cx = (d.x0 + d.x1) / 2 + 120, cz = (d.z0 + d.z1) / 2, P = [[-110, 4], [-80, 44], [-52, 6], [-30, 30], [-6, 5], [16, 24], [40, 5], [70, 34], [100, 5]]; this.add(cx, cz, 0, (k) => { let q = null; for (let i = 0; i <= 64; i++) { const x = lerp(-110, 100, i / 64), y = ST.curve(x, P); if (q) k.bar([q[0], q[1], 0], [x, y, 0], 0.7, 0xc9302c, { n: 5 }); if (i % 3 === 0) k.box(x, 0, 0, 0.6, y, 0.6, 0xf7f2e4, { ol: 0.5 }); q = [x, y]; } k.cyl(-150, 0, 20, 1.6, 3, 54, 0xcfcabf, { n: 10 }); k.sign('WONDERLAND NORTH', 0, 52, 0, 60, 8, { bg: '#c9302c', fg: '#ffffff', edge: '#ffffff', px: 8 }); });
    }

    // ---------------------------------------------------------------- along the streets
    street() {
      const m = this.map, r = this.rnd, boards = this.shops.boards; let bi = 0;
      for (const e of m.edges) {
        if (e.barrier && !e.high && e.len > 90) { for (const sd of [-1, 1]) { const s = e.len * (0.32 + r() * 0.3), p = m.at(e, s, sd * (e.half + 10), {}), b = boards[bi++ % boards.length], ry = Math.atan2(-p.tx * sd, -p.tz * sd) - sd * 0.12 * 0; if (m.onRoad(p.x, p.z, 6) || !this.free(p.x, p.z, 14, 14)) continue; this.take(p.x, p.z, 14, 4); this.add(p.x, p.z, ry, (k) => { for (const x of [-4, 4]) k.box(x, 0, -0.4, 0.5, 6, 0.5, 0x4a4f57); k.box(0, 5.6, -0.2, 13, 6, 0.4, 0x3b3a3d); k.sign(b.text, 0, 8.6, 0.03, 12.5, 5.5, { bg: b.bg, fg: b.fg, edge: b.fg, px: 30, size: 0.5 }); this.solid(k, 0, -0.4, 9, 0.6, 5); }, null); } }
        if (!e.walk) continue; const p0 = m.at(e, e.len / 2, 0, {}), down = p0.x > 380 && p0.z > 200;
        for (const sd of [-1, 1]) for (let s = e.a.gap.get(e) + 14 + (sd > 0 ? 6 : 0); s < e.len - e.b.gap.get(e) - 9; s += down ? 14 : 30) {
          const q = r(), p = m.at(e, s, sd * (e.half + e.walk - 0.55), {}), ry = Math.atan2(-p.nx * sd, -p.nz * sd);
          if (down && q < 0.3) { const t = m.at(e, s + 3, sd * (e.half + 0.8), {}); this.tree('bare', t.x, t.z, 0.75 + r() * 0.2); }
          else if (q < 0.42) this.add(p.x, p.z, ry, null, (k) => { k.rbox(0, 0, 0, 0.6, 1.05, 0.55, 0.15, 0x3f5a48, { ol: 0.7 }); k.box(0, 0.75, 0.28, 0.34, 0.14, 0.02, 0x17151b, { ol: 0 }); this.solid(k, 0, 0, 0.6, 0.55, 1.05, -1, 1); });
          else if (q < 0.52) this.add(p.x, p.z, ry, null, (k) => { k.rbox(0, 0, 0, 0.62, 1.25, 0.55, 0.2, 0xc9302c, { ol: 0.7 }); k.sign('POST', 0, 0.95, 0.29, 0.5, 0.2, { bg: '#c9302c', fg: '#ffffff', border: 0, px: 60 }); this.solid(k, 0, 0, 0.62, 0.55, 1.25, -1, 1); });
          else if (q < 0.62) this.add(p.x, p.z, ry, null, (k) => { k.cyl(0, 0, 0, 0.13, 0.16, 0.6, 0xf3b429, { n: 10 }); k.ball(0, 0.62, 0, 0.14, 0xc9302c); k.put(G.cyl(0.07, 0.07, 0.42, 8), 0xf3b429, { p: [0, 0.42, 0], r: [0, 0, HALF], ol: 0.6 }); this.post(k, 0, 0, 0.2, 0.7); });
          else if (q < 0.76) this.add(p.x, p.z, ry, null, (k) => { this.bench(k); if (e.type === 'avenue') { k.box(0, 0.5, -0.3, 2, 0.8, 0.05, 0xf3b429, { ol: 0.6 }); k.sign('SUNNY DHILLON\nYour realtor. Yes, yours.', 0, 0.86, 0.02 - 0.2, 1.9, 0.62, { bg: '#f3b429', fg: '#2a170c', px: 90 }); } });
          else if (q < 0.82 && down) this.add(p.x, p.z, ry, null, (k) => { [0x3f6fa8, 0xc9302c, 0xf3b429].forEach((c, i) => { k.box((i - 1) * 0.55, 0.25, 0, 0.48, 0.8, 0.45, c, { ol: 0.7 }); k.box((i - 1) * 0.55, 0.7, 0.23, 0.36, 0.26, 0.02, 0xe9f2f4, { ol: 0 }); k.box((i - 1) * 0.55, 0, 0, 0.1, 0.25, 0.1, 0x3b3a3d, { ol: 0.3 }); }); this.solid(k, 0, 0, 1.6, 0.45, 1.05, -1, 1); });
          else if (q < 0.87 && down) this.add(p.x, p.z, ry, null, (k) => { k.at(0, 0, 0.5, 0, (c) => { c.rbox(0, 0.55, 0, 1.8, 0.8, 1, 0.12, 0xc9302c); c.cyl(0, 1.35, 0, 0.04, 0.04, 1.2, 0x9aa4ad); c.cone(0, 2.2, 0, 1.5, 0.6, 0xf3b429, { n: 8 }); for (const x of [-0.6, 0.6]) c.put(G.cyl(0.25, 0.25, 0.1, 12), 0x232126, { p: [x, 0.27, 0.4], r: [HALF, 0, 0] }); c.sign('STREET MEAT', 0, 1, 0.52, 1.6, 0.4, { bg: '#fbf1d8', fg: '#c9302c', px: 80 }); this.solid(c, 0, 0, 1.8, 1, 1.4, -1, 1); }); });
        }
      }
    }
    fields() {
      const m = this.map, B = m.bounds, r = seeded(17);
      for (let i = 0; i < 8700 * Math.min(1, this.q.trees); i++) {
        const x = lerp(B.x0 - 160, B.x1 + 160, r()), z = lerp(B.z0 - 160, 610, r()), n = noise2(x * 0.011 + 40, z * 0.011), s = 0.8 + r() * 0.9; if (n < 0.55 + r() * 0.12) continue;
        const C = z < m.foot + 90 && Math.abs(x - m.peak.ox) < m.peak.U + 8, d = C ? null : m.districtAt(x, z, 4); if ((d && (d.build || r() < 0.93)) || m.inLake(x, z + 8) || (!C && (m.onRoad(x, z, 7) || !this.free(x, z, 3, 3)))) continue; const kind = r() < 0.72 ? 'pine' : 'bare'; if (C) { this.rnd(); continue; } /* the mountain has its own forest */ this.tree(kind, x, z, s);
      }
      for (let i = 0; i < 90; i++) { const x = lerp(-560, -190, r()), z = r() < 0.5 ? lerp(-95, -72, r()) : lerp(-54, -6, r()); if (!m.onRoad(x, z, 3) && this.free(x, z, 3, 3)) this.tree('pine', x, z, 0.7 + r() * 0.4); }
    }
  }

  /** a passenger plane, nose towards +z */
  ST.plane = (k, color, name) => {
    const body = 0xf4f3ee; k.put(G.pill(2.1, 26, 8, 20), body, { p: [0, 4.1, 0], r: [HALF, 0, 0] }); k.put(G.box(0.7, 6, 5), color, { p: [0, 8.6, -14], r: [-0.45, 0, 0] });
    for (const s of [-1, 1]) { k.put(G.box(15, 0.4, 4.2), 0xdfe3e4, { p: [s * 8.4, 3.4, -1.4], r: [0, s * 0.42, s * 0.06] }); k.put(G.box(6, 0.3, 2.2), 0xdfe3e4, { p: [s * 3.6, 5.4, -14.6], r: [0, s * 0.42, 0] }); k.put(G.cyl(1, 0.85, 3.6, 16), color, { p: [s * 6.2, 2.1, 1.4], r: [HALF, 0, 0] }); k.put(G.cyl(0.8, 0.8, 0.1, 16), 0x2a2a30, { p: [s * 6.2, 2.1, 3.25], r: [HALF, 0, 0], ol: 0 }); k.box(s * 2.02, 4.4, 0, 0.18, 0.6, 21, 0x9fc6d8, { win: [5, 1.05, 0.6], ol: 0 }); k.sign(name, s * 2.13, 3.5, 7, 8.5, 1, { bg: '#f4f3ee', fg: ST.css(color), border: 0, ry: s * HALF }); k.put(G.cyl(0.45, 0.45, 0.4, 12), 0x232126, { p: [s * 1.7, 0.45, -2], r: [0, 0, HALF] }); k.box(s * 1.7, 0.6, -2, 0.2, 2, 0.2, 0x8d8f92, { ol: 0.5 }); }
    k.put(G.ball(1, 16, 10), 0x2f4a5c, { p: [0, 4.75, 13.8], s: [1.45, 0.62, 1.2], ol: 0 }); k.put(G.cyl(0.4, 0.4, 0.4, 12), 0x232126, { p: [0, 0.42, 11], r: [0, 0, HALF] }); k.box(0, 0.6, 11, 0.2, 2, 0.2, 0x8d8f92, { ol: 0.5 });
  };
  ST.City = City;
})();

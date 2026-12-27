/* The far ends of the map: Scarborough, where every plaza is a small United Nations, and the rest of Caledon, where the horses have trust
   funds. Also the car wash beside every gas station, and the house on Mortgage Drive. */
(function () {
  'use strict';
  const ST = window.ST, { lerp, seeded, City } = ST, PI = Math.PI, HALF = PI / 2, G = ST.g, hex = (s) => parseInt(s.slice(1), 16), P = City.prototype;
  const local = (p, ry) => (u, v) => ({ x: p.x + u * Math.cos(ry) + v * Math.sin(ry), z: p.z - u * Math.sin(ry) + v * Math.cos(ry), yaw: ry });
  /** gas stations get a wash bay if there is room beside the pumps */
  const mart = P.mart; P.mart = function (p, id) { mart.call(this, p, id); if (this.shops.stores[id].gas) this.wash(p, id, this.shops.stores[id]); };

  Object.assign(P, {
    /** a tunnel with brushes in it. Police cars never look inside. */
    wash(p, id, s) {
      const ry = ((s.yaw || 0) * PI) / 180, [W, D] = s.size, at = local(p, ry), v = D / 2 + 9.5, L = 13; for (const side of [-1, 1]) {
        const u = side * (W / 2 + 7.2), c = at(u, v); if (!this.free(c.x, c.z, 7, L + 6, ry, 0.4) || !this.offRoad(c.x, c.z, 7, L + 1, ry, 0)) continue; this.take(c.x, c.z, 7, L + 8, ry); this.padAt(c.x, c.z, ry, 8.6, L + 10, 0x6b6970, 0.75, 2); const e = at(side * (W / 2 + 3), v); this.padAt(e.x, e.z, ry, 9, L + 10, 0x6b6970, 0.72, 2); p.wash = { x: c.x, z: c.z, yaw: ry, id };
        this.add(c.x, c.z, ry, (k) => { for (const q of [-1, 1]) { k.box(q * 2.9, 0, 0, 0.5, 3.5, L, 0xe9e6dc); this.solid(k, q * 2.9, 0, 0.5, L, 4); } k.rbox(0, 3.4, 0, 6.8, 0.8, L + 0.6, 0.3, hex(s.trim)); if (k.dry) this.solid(k, 0, 0, 6.8, L, 4.2, 3.3); }, (k) => {
          for (const q of [-1, 1]) { k.sign('CAR WASH\nSins extra', 0, 3.8, q * (L / 2 + 0.33), 5.6, 0.74, { bg: s.bg, fg: s.fg, ry: q < 0 ? PI : 0, border: 0 }); for (let i = 0; i < 9; i++) k.box(-2.3 + i * 0.575, 1.5, q * (L / 2 - 1), 0.46, 1.9, 0.08, [0x2f6fb0, 0xd9402f, 0xf3b429][i % 3], { ol: 0.4 }); } for (const z of [-3, 0, 3]) for (const q of [-1, 1]) { k.cyl(q * 2.3, 0.1, z, 0.34, 0.34, 2.7, z ? 0x2f6fb0 : 0xd9402f, { n: 12 }); } k.box(0, 0.012, 0, 0.5, 0.02, L, 0x35353b, { ol: 0 }); k.at(-side * 3.7, 0, L / 2 + 0.6, 0, (q) => { q.rbox(0, 0, 0, 0.5, 1.4, 0.5, 0.08, 0xf3b429); q.sign('$12\nNO CASH', 0, 1, 0.27, 0.46, 0.4, { bg: '#26262b', fg: '#ffd24a' }); this.solid(q, 0, 0, 0.5, 0.5, 1.4, -1, 1); }); });
        return;
      }
    },
    /** a one-storey house with a lawn worth defending */
    bungalow(p, id) {
      const ry = -HALF, W = 17, D = 10, f = D / 2, at = local(p, ry), Y = 17.4; { const c = at(0, 6); this.take(c.x, c.z, W + 8, D + 22, ry); } this.door(id, p.x, p.z, ry, f + 1.6, 9); p.yard = at(0, f + 10); p.curb = at(4, f + Y + 7); p.lane = [at(-17, f + 9), at(17, f + 9), at(0, f + 26), at(-9, f + 26), at(9, f + 26)]; p.couch = at(-3.4, f + 5.6); { const c = at(6.6, f + 9); this.padAt(c.x, c.z, ry, 5, Y + 1.4, 0x77757c, 0.6, 2); }
      this.add(p.x, p.z, ry, (k) => { k.box(0, 0, 0, W, 3.4, D, 0x9c5a44, { win: [2, 2.7, 2.6] }); k.at(0, 3.4, 0, HALF, (q) => q.roof(0, 0, 0, D + 1.4, 2.5, W + 1.2, 0x4f4a50)); k.box(-5.4, 3.6, -1.4, 0.9, 2.9, 0.9, 0x8a5a4a); this.solid(k, 0, 0, W, D, 3.6); }, (k) => {
        k.box(0, 0, f + 1, 4.4, 0.24, 2, 0xb9b6ae); k.box(0, 2.75, f + 1.1, 4.6, 0.18, 2.3, 0x4f4a50); for (const x of [-2, 2]) k.cyl(x, 0.24, f + 1.9, 0.08, 0.08, 2.5, 0xf7f2e4); k.box(0, 0.24, f + 0.06, 1.3, 2.3, 0.14, 0xf7f2e4, { ol: 0.5 }); k.box(0, 0.28, f + 0.12, 1.06, 2.14, 0.1, 0x2f7f8f); k.ball(0.38, 1.3, f + 0.2, 0.06, 0xf5c518, { lo: 1 }); k.sign('NO SOLICITING\nNO SUBWAY EITHER', -1.5, 1.7, f + 0.1, 1, 0.5, { bg: '#fbf1d8', fg: '#2a170c' });
        for (const x of [-5.4, 4.2]) { k.box(x, 0.9, f + 0.05, 3.2, 1.6, 0.14, 0xf7f2e4, { ol: 0.6 }); k.box(x, 1, f + 0.1, 2.9, 1.4, 0.1, 0xffe2a0, { glow: 0.4, win: [5, 1.45, 1.4] }); } k.box(7, 0, f + 0.06, 2.6, 2.4, 0.12, 0xf3ede0); for (let i = 0; i < 4; i++) k.box(7, 0.06 + i * 0.58, f + 0.14, 2.4, 0.52, 0.06, 0xe4dcc8, { ol: 0.4 });
        // a hedge, a wall, and a couch that will not fit through the door
        for (const [x, z, w] of [[-7.6, Y + f - 1.4, 7], [0.4, Y + f - 1.4, 5.4]]) { k.rbox(x, 0, z, w, 1.1, 0.9, 0.3, 0x3f6a3c); this.solid(k, x, z, w, 0.9, 1.1); } k.box(-10.4, 0, f + 8, 0.3, 1.2, 14, 0xb9b2a2); this.solid(k, -10.4, f + 8, 0.3, 14, 1.2); k.at(-3.4, 0, f + 5.6, 0.3, (q) => { q.rbox(0, 0.1, 0, 2.2, 0.4, 0.95, 0.2, 0xd9853b); q.rbox(0, 0.4, -0.36, 2.2, 0.56, 0.28, 0.12, 0xe09a55); for (const s of [-1, 1]) q.rbox(s * 1.05, 0.12, 0, 0.28, 0.6, 0.95, 0.12, 0xe09a55); this.solid(q, 0, 0, 2.3, 1, 1); }); k.at(4.6, 0, f + 12, 0, (q) => { for (let i = 0; i < 3; i++) q.box(-0.5 + i * 0.62, 0, (i % 2) * 0.3, 0.56, 0.5, 0.56, 0xc99a63, { ol: 0.7 }); q.box(-0.1, 0.5, 0.1, 0.6, 0.46, 0.6, 0xb98a53, { ol: 0.7 }); q.sign("REE'S STUFF\nFRAGILE", 0.1, 0.24, 0.6, 0.9, 0.3, { bg: '#fbf1d8', fg: '#b9242c' }); this.solid(q, 0.1, 0.1, 1.9, 0.9, 0.9); });
        k.box(-8.9, 0, 0, 0.9, 1.3, 1.4, 0x3f5a48); this.solid(k, -8.9, 0, 0.9, 1.4, 1.3); this.hide(k, -8.9, 0, -1, 0);
      });
    },
    /** four bedrooms, one basement. For sale, then yours. */
    homestead(p, id) {
      const ry = -HALF, at = local(p, ry); this.house(p.x, p.z, ry, { g: -1, back: 12.2, car: 0, brick: 0xa8745c, side: 0xe9dfc8, roof: 0x51606b, note: 'NEW FURNACE\nOLD EVERYTHING' }); this.houses.pop(); this.door(id, p.x, p.z, ry, 7, 9); p.sign = at(3.6, 10.6); p.bays = [at(-3.2, 9.8), at(-6.4, 9.8)]; const c = at(-6.4, 9.4); this.padAt(c.x, c.z, ry, 3.6, 6.6, 0x77757c, 0.6, 2); this.take(c.x, c.z, 4, 8, ry);
    },
    /** the head office of a company that has never fixed anything */
    estate(p, id) {
      const ry = -HALF, at = local(p, ry); this.parking.mark = this.parking.length; const n = this.mansions.length; this.mansion(p.x, p.z, ry, 3); this.parking.length = this.parking.mark; this.mansions.length = n; this.door(id, p.x, p.z, ry, 9.4, 12); p.cars = [at(9, 15), at(3.6, 12.6), at(-3.4, 13.4)]; p.lawn = at(-9, 16); const c = at(0, 13); this.padAt(c.x, c.z, ry, 18, 11, 0x8b8a90, 0.72, 2); this.take(c.x, c.z, 20, 12, ry);
      this.add(p.x, p.z, ry, null, (k) => { k.at(0, 0, 33.4, 0, (q) => { for (const s of [-1, 1]) q.box(s * 2, 0, 0, 0.2, 1.6, 0.2, 0x7c4522); q.box(0, 0.8, 0, 5, 1.7, 0.2, 0x8f2c3a); for (const s of [0, 1]) q.sign('MAPLE LEAF\nPROPERTY SOLUTIONS\nComplaints: no', 0, 1.65, s ? -0.12 : 0.12, 4.7, 1.5, { bg: '#8f2c3a', fg: '#ffe9a8', edge: '#ffe9a8', ry: s ? PI : 0 }); this.solid(q, 0, 0, 5, 0.3, 2.5, -1, 1); }); });
    },
    /** a farm for cats. Some of them are large. */
    exotic(p, id) {
      const at = local(p, 0), r = seeded(21); this.take(p.x, p.z + 6, 62, 58); this.door(id, p.x, p.z, 0, 8, 8); this.padAt(p.x, p.z + 15, 0, 30, 14, 0x8a7a5e, 0.5); this.drive(at, 0, 0, 21, 52, 6); p.pen = at(-19, 10);
      this.add(p.x, p.z, 0, (k) => { k.box(0, 0, 0, 18, 5.4, 12, 0x9c3a2f); k.at(0, 5.4, 0, HALF, (q) => q.roof(0, 0, 0, 13.4, 3.6, 19.4, 0x4f4a50)); k.cyl(12.6, 0, -2, 2.4, 2.4, 9, 0xb9b6ae); k.dome(12.6, 9, -2, 2.5, 0x8d959b); this.solid(k, 0, 0, 18, 12, 6); if (k.dry) this.post(k, 12.6, -2, 2.5); }, (k) => {
        k.box(0, 0, 6.06, 4.6, 3.8, 0.14, 0xf3ede0); for (const s of [-1, 1]) { k.box(s * 1.1, 0.1, 6.14, 2.1, 3.5, 0.08, 0x8a2f26); k.bar([s * 0.2, 0.2, 6.2], [s * 2, 3.5, 6.2], 0.08, 0xf3ede0); } k.sign('MOSTLY LEGAL ANIMAL FARM\nPermits: pending since 2016', 0, 4.65, 6.16, 13, 1.1, { bg: '#f3b429', fg: '#2a170c' });
        for (const [x, big] of [[-19, 1], [21, 0]]) { for (const [a, b, w, d] of [[0, -7, 14, 0.12], [0, 7, 14, 0.12], [-7, 0, 0.12, 14], [7, 0, 0.12, 14]]) { k.box(x + a, 0.2, 8 + b, w, 0.1, d, 0x8d959b, { ol: 0.4 }); k.box(x + a, 2.6, 8 + b, w, 0.1, d, 0x8d959b, { ol: 0.4 }); const n = 13; for (let i = 0; i <= n; i++) k.cyl(x + a + (w > 1 ? -w / 2 + (i / n) * w : 0), 0, 8 + b + (d > 1 ? -d / 2 + (i / n) * d : 0), 0.04, 0.04, 2.7, 0x8d959b, { n: 5, ol: 0.3 }); this.solid(k, x + a, 8 + b, w, d, 4, -1, 1); } k.sign(big ? 'TIGER\n(Brian)' : 'LION\n(on lunch)', x, 1.6, 15.12, 3, 1, { bg: '#fbf1d8', fg: '#8f2c3a' }); if (big) for (const [u, w, t] of [[-2, 6, 0.6], [2.6, 10, 2.4]]) ST.cat(k, x + u, w, t, 1.25, 0xe8862a); else { ST.cat(k, x + 1, 9, -0.7, 0.4, 0xd9a55a); k.box(x - 2, 0, 6, 2, 0.4, 1.2, 0x8a5a3c); } }
      });
      for (let i = 0; i < 16; i++) { const a = r() * PI * 2, x = p.x + Math.cos(a) * 38, z = p.z + Math.sin(a) * 34; if (!this.map.onRoad(x, z, 5) && Math.abs(x - p.x) > 9) this.tree('pine', x, z, 0.9 + r() * 0.6); }
    },
    /** cliffs, benches, and a telescope that takes toonies */
    bluffs(p, id) {
      this.take(p.x, p.z + 10, 60, 44); this.door(id, p.x, p.z - 8, PI, 5); this.padAt(p.x, p.z + 6, 0, 46, 22, 0xb9a98a, 0.6); p.rail = { x: p.x, z: p.z + 15.4 };
      this.add(p.x, p.z, 0, (k) => { const r = seeded(4); for (let i = 0; i < 13; i++) { const x = -150 + i * 25 + r() * 10, h = 14 + r() * 14; k.cone(x, -2, 122 + r() * 16, 13 + r() * 8, h, i % 2 ? 0xe6d9b8 : 0xd9c8a0, { n: 9 }); } }, (k) => {
        for (let i = 0; i < 16; i++) k.cyl(-22 + i * 2.95, 0, 16.6, 0.07, 0.07, 1.15, 0x7c4522, { n: 6, ol: 0.5 }); k.box(0, 1.08, 16.6, 45, 0.1, 0.16, 0x9c6a3c); k.box(0, 0.55, 16.6, 45, 0.08, 0.1, 0x9c6a3c); this.solid(k, 0, 16.6, 45, 0.3, 1.2, -1, 1); for (const x of [-14, -4, 9]) k.at(x, 0, 11.4, 0, (q) => this.bench(q)); for (const x of [-9, 15]) k.at(x, 0, 15, 0, (q) => { q.cyl(0, 0, 0, 0.1, 0.16, 1.2, 0x4a4f57); q.put(G.cyl(0.13, 0.2, 0.7, 12), 0x2f7f8f, { p: [0, 1.42, 0], r: [HALF - 0.2, 0, 0] }); q.sign('$2\nMORE LAKE', 0, 0.8, -0.14, 0.42, 0.3, { bg: '#f3b429', fg: '#2a170c', ry: PI }); this.post(q, 0, 0, 0.2, 1.6); });
        k.at(-18, 0, -4, 0, (q) => { for (const s of [-1.8, 1.8]) q.box(s, 0, 0, 0.18, 2.8, 0.18, 0x7c4522); q.box(0, 1.2, 0, 4.4, 1.9, 0.16, 0x7c4522); q.sign('THE BLUFFS\nDo not climb them.\nWe can see you climbing them.', 0, 2.15, -0.1, 4.1, 1.6, { bg: '#2f5a3f', fg: '#ffffff', edge: '#ffffff', ry: PI }); this.solid(q, 0, 0, 4.4, 0.3, 3, -1, 1); });
      });
      const r = seeded(8); for (let i = 0; i < 26; i++) { const x = p.x + (r() - 0.5) * 120, z = p.z + 22 + r() * 60; if (Math.abs(x - p.x) > 26 || z > p.z + 60) this.tree(r() < 0.6 ? 'pine' : 'bare', x, z, 0.8 + r() * 0.6); }
    },
    /** red barn, silo, and horses who own more than you do */
    farm(x, z, ry, i) {
      const at = local({ x, z }, ry), r = this.rnd, red = [0x9c3a2f, 0xe9e2d0, 0x4f6a7a][i % 3]; this.take(x, z, 56, 34, ry); const c = at(0, 22); this.padAt(c.x, c.z, ry, 5, 22, 0x8a7a5e, 0.5, 2);
      this.add(x, z, ry, (k) => { k.box(-12, 0, -2, 15, 5, 11, red); k.at(-12, 5, -2, HALF, (q) => q.roof(0, 0, 0, 12.4, 3.6, 16.4, 0x4f4a50)); k.cyl(-22.4, 0, -3, 2, 2, 8.6, 0xb9b6ae); k.dome(-22.4, 8.6, -3, 2.1, 0x8d959b); this.solid(k, -12, -2, 15, 11, 6); if (k.dry) this.post(k, -22.4, -3, 2.1); k.box(13, 0, 0, 12, 5.6, 9, 0xf3ead6, { win: [2, 2.8, 2.8] }); k.at(13, 5.6, 0, HALF, (q) => q.roof(0, 0, 0, 10.4, 2.8, 13.2, 0x51606b)); this.solid(k, 13, 0, 12, 9, 6); }, (k) => {
        k.box(-12, 0, 3.56, 4, 3.4, 0.14, 0xf3ede0); for (const s of [-1, 1]) k.box(-12 + s * 0.95, 0.1, 3.64, 1.8, 3.2, 0.08, red, { ol: 0.6 }); k.box(13, 0, 4.9, 3, 0.3, 1.2, 0xb9b6ae); k.box(13, 0.3, 4.56, 1.2, 2.3, 0.14, 0x2f5a3f); for (const [a, b, w, d] of [[0, 7, 46, 0.14], [0, 17, 46, 0.14], [-23, 12, 0.14, 10], [23, 12, 0.14, 10]]) { if (w > 1) { for (const [u, l] of [[-13, 20], [13, 20]]) { for (const y of [0.55, 1.05]) k.box(u, y, b, l, 0.1, 0.08, 0xfbf6ea, { ol: 0.4 }); this.solid(k, u, b, l, 0.2, 1.2, -1, 1); } } else { for (const y of [0.55, 1.05]) k.box(a, y, b, 0.08, 0.1, d, 0xfbf6ea, { ol: 0.4 }); this.solid(k, a, b, 0.2, d, 1.2, -1, 1); } } for (let n = 0; n < 3; n++) ST.horse(k, -17 + n * 15, 10 + r() * 4, r() * 6, [0x7a4a26, 0xf3ede0, 0x35302c][(n + i) % 3]); k.sign(['HAY\n$40. It is good hay.', 'EGGS\nFrom hens with a view', 'NO DRONES\nNO INFLUENCERS'][i % 3], 4.6, 1, 17.2, 2.4, 0.9, { bg: '#fbf1d8', fg: '#2a170c' }); });
    },

    /** everything that is not a named place */
    east() {
      const keep = this.rnd, m = this.map, U = (x, y) => [m.X(x), m.Z(y)]; this.rnd = seeded(416); const F = (x, y, yaw, W, D, H, c, n) => { const [a, b] = U(x, y); if (this.free(a, b, W, D, yaw, 1.5) && this.offRoad(a, b, W + 2, D + 6, yaw, 1)) this.flats(a, b, yaw, W, D, H, c, n); };
      F(515.5, 178, PI, 44, 15, 44, 0xb7a78c, '10 ELLESMERE\nElevator: Tuesdays'); F(616.5, 179, PI, 46, 15, 52, 0xa8a49c, 'MORNINGSIDE TOWER\nView: other tower'); F(565, 205.4, 0, 48, 15, 38, 0xc4b49a, 'LAWRENCE COURT\nHeat: a suggestion'); F(539.6, 205.6, 0, 46, 15, 58, 0xad9f8d, 'MCCOWAN HEIGHTS\nLaundry: B3, socks: gone'); F(616.5, 231, 0, 44, 15, 36, 0xb9a58c, 'BLUFFS VIEW\nThere is no view'); F(590.5, 220, PI, 48, 15, 47, 0xc9b9a0, 'MARKHAM MANOR\nBuzzer code: yell'); F(565, 231.6, 0, 46, 15, 30, 0xa8a49c, '2 PROGRESS\nNone so far');
      this.rows('scarborough', ['Transfer Road', 'Progress Avenue', 'Patty Lane', 'Morningside Avenue', 'Double Transfer Crescent', "Bluffer's Drive"], 17); this.greens('scarborough', 300);
      // across the 401: only there so the horizon is not empty
      { const r = this.rnd; for (let i = 0; i < 26; i++) { const x = m.X(lerp(500, 640, r())), z = m.Z(lerp(98, 142, r())), h = r() < 0.4 ? 30 + r() * 30 : 7, w = h > 10 ? 34 : 16; if (!this.free(x, z, w, 15, 0, 5)) continue; this.take(x, z, w, 15); const c = [0xb7a78c, 0xc4c0b4, 0xa8745c, 0x9fb4bc][i % 4]; this.add(x, z, 0, (k) => { k.rbox(0, 0, 0, w, h, 15, 1, c, { win: [2, 2.8, 3] }); if (h < 10) k.roof(0, h, 0, w + 1, 3, 16, 0x6b5a50); }); } }
      // Caledon beyond the Prince: farms, and houses you cannot see from the road, on purpose
      let n = 0; for (const [x, y, ry] of [[132, 32.6, 0], [152, 46, PI], [161, 26.4, HALF * 1.35], [98, 47.4, PI]]) { const [a, b] = U(x, y); if (this.free(a, b, 50, 30, ry, 1) && this.offRoad(a, b, 48, 30, ry, 1)) this.farm(a, b, ry, n); n++; } for (const [x, y, ry] of [[133.4, 18, HALF], [172, 33.6, -HALF * 1.2], [79, 36.4, HALF * 1.1]]) { const [a, b] = U(x, y); if (this.free(a, b, 34, 22, ry, 1) && this.offRoad(a, b, 34, 22, ry, 1)) this.mansion(a, b, ry, n++); }
      this.rnd = keep;
    },
    /** trees wherever a district has room */
    greens(id, n) { const m = this.map, D = m.districts.find((d) => d.id === id), r = this.rnd; for (let i = 0; i < n; i++) { const x = lerp(D.x0 + 8, D.x1 - 8, r()), z = lerp(D.z0 + 8, D.z1 - 8, r()); if (m.onRoad(x, z, 5) || !this.free(x, z, 4, 4)) continue; if (r() < 0.3) this.w.scatter.add('bush', x, 0, z, 0.8 + r() * 0.6, r() * 6); else this.tree(r() < 0.3 ? 'pine' : 'bare', x, z, 0.75 + r() * 0.5); } },
  });

  /** a cat, any size. Stripes above a certain weight. */
  ST.cat = (k, x, z, ry, s, c) => k.at(x, 0, z, ry, (q) => { const B = (a, b, d, w, h, l, col, o) => q.rbox(a * s, b * s, d * s, w * s, h * s, l * s, 0.12 * s, col, o); B(0, 0.42, 0, 0.6, 0.56, 1.5, c); for (const u of [-0.2, 0.2]) for (const v of [-0.55, 0.55]) q.cyl(u * s, 0, v * s, 0.09 * s, 0.1 * s, 0.5 * s, c, { ol: 0.6 }); q.ball(0, 1.08 * s, 0.86 * s, 0.36 * s, c); q.ball(0, 0.98 * s, 1.14 * s, 0.17 * s, 0xfbf6ea, { ol: 0.5 }); q.ball(0, 1.04 * s, 1.29 * s, 0.05 * s, 0x2a170c, { lo: 1, ol: 0 }); for (const u of [-1, 1]) { q.cone(u * 0.22 * s, 1.34 * s, 0.84 * s, 0.12 * s, 0.2 * s, c, { n: 8 }); q.ball(u * 0.14 * s, 1.17 * s, 1.14 * s, 0.055 * s, 0x2a170c, { lo: 1, ol: 0 }); } q.bar([0, 0.8 * s, -0.74 * s], [0.1 * s, 1.3 * s, -1.2 * s], 0.06 * s, c); if (s > 1) for (let i = 0; i < 5; i++) q.box(0, 0.62 * s, (-0.56 + i * 0.27) * s, 0.63 * s, 0.38 * s, 0.09 * s, 0x2a170c, { ol: 0 }); });
  /** a horse, richer than you */
  ST.horse = (k, x, z, ry, c) => k.at(x, 0, z, ry, (q) => { q.rbox(0, 0.85, 0, 0.6, 0.72, 1.7, 0.26, c); for (const u of [-0.19, 0.19]) for (const v of [-0.62, 0.62]) q.cyl(u, 0, v, 0.07, 0.09, 0.95, c, { ol: 0.6 }); q.put(G.pill(0.19, 0.7, 5, 10), c, { p: [0, 1.75, 0.95], r: [0.5, 0, 0] }); q.put(G.pill(0.15, 0.42, 5, 10), c, { p: [0, 2.1, 1.35], r: [1.25, 0, 0] }); q.box(0, 1.75, 0.72, 0.08, 0.7, 0.24, 0x2a170c, { ol: 0.4 }); q.bar([0, 1.45, -0.84], [0, 0.75, -1.05], 0.07, 0x2a170c); for (const u of [-1, 1]) q.ball(u * 0.13, 2.2, 1.3, 0.035, 0x2a170c, { lo: 1, ol: 0 }); });
})();

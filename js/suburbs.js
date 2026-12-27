/* The rest of the city that opens in Act 1: corner stores and gas stations, York with its plaza, and Oakville, where the driveways are
   longer than your street. Also the gates that keep a district shut until the story gets there. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { lerp, seeded, Kit, City } = ST, PI = Math.PI, HALF = PI / 2, hex = (s) => parseInt(s.slice(1), 16), P = City.prototype;

  Object.assign(P, {
    // ---------------------------------------------------------------- stores
    /** a one-storey store with a big sign. Everything about it comes from shops.json, stores. */
    mart(p, id) {
      const s = this.shops.stores[id], ry = ((s.yaw || 0) * PI) / 180, [W, D] = s.size || [18, 11], h = s.high || 4.4, sn = Math.sin(ry), cs = Math.cos(ry), wall = hex(s.wall), trim = hex(s.trim), gas = s.gas, lot = gas ? 22 : s.lot === undefined ? 14 : s.lot, r = seeded(id.length * 31 + id.charCodeAt(0));
      this.take(p.x + (sn * lot) / 2, p.z + (cs * lot) / 2, W + 4, D + lot, 0); this.door(id, p.x, p.z, ry, D / 2 + 1.6, gas ? 14 : 7); if (lot) this.padAt(p.x + sn * (D / 2 + lot / 2), p.z + cs * (D / 2 + lot / 2), ry, W + 4, lot + 2, 0x6b6970, 0.7);
      this.add(p.x, p.z, ry, (k) => {
        k.rbox(0, 0, 0, W, h, D, 0.8, wall); k.rbox(0, h - 0.2, 0, W + 0.5, 0.5, D + 0.5, 1, trim); k.box(0, h - 0.5, D / 2 + 0.12, W - 0.6, 1.5, 0.4, trim); k.sign(s.sign, 0, h + 0.24, D / 2 + 0.34, Math.min(W - 1.4, s.sign.length * 0.95 + 2), 1.25, { bg: s.bg, fg: s.fg, edge: s.fg }); this.solid(k, 0, 0, W, D, h + 0.3);
        if (gas) { const z = D / 2 + 10.5; for (const x of [-5.6, 5.6]) { k.box(x, 0, z, 0.5, 5, 0.5, 0xf3f1ea); this.solid(k, x, z, 0.5, 0.5, 5); } k.rbox(0, 5, z, 16, 0.9, 8, 0.4, trim); k.sign(s.sign, 0, 5.45, z + 4.04, 9, 0.8, { bg: s.bg, fg: s.fg, border: 0 }); }
      }, (k) => {
        const z = D / 2; for (const x of [-1, 1]) k.box(x * (W / 4 + 0.6), 0.7, z - 0.05, W / 2 - 2.4, 2.3, 0.25, 0xe9d9b4, { win: [5, 1.7, 2.3] }); k.box(0, 0, z + 0.05, 2.4, 2.9, 0.3, trim); for (const x of [-0.52, 0.52]) k.box(x, 0.12, z + 0.2, 0.94, 2.45, 0.1, 0xbfe0ea, { glow: 0.8, ol: 0.6 }); if (s.sub) k.sign(s.sub, 0, h - 1, z + 0.36, Math.min(W - 2, 9), 0.5, { bg: s.fg, fg: s.bg, border: 0 }); if (s.window) k.sign(s.window, W / 4 + 0.6, 1.9, z + 0.12, 3, 1, { bg: '#fbf1d8', fg: '#2a170c' });
        k.box(-W / 2 - 0.6, 0, -1, 1, 1.5, 1.7, 0x3f5a48); k.box(-W / 2 - 0.62, 1.46, -1, 1.1, 0.12, 1.8, 0x2f4436); this.solid(k, -W / 2 - 0.6, -1, 1, 1.7, 1.5); this.hide(k, -W / 2 - 0.6, -1, -1, 0); k.box(2, h + 0.2, -1.5, 2.2, 1, 1.5, 0x9aa4ad);
        if (gas) { const y = D / 2 + 10.5; for (const x of [-3.2, 3.2]) { k.box(x, 0, y, 1.6, 0.18, 3.6, 0xb9b6ae); k.rbox(x, 0.18, y, 0.7, 1.7, 1.1, 0.12, 0xf3f1ea); k.box(x, 1.2, y, 0.74, 0.4, 0.8, 0x2f3338, { glow: 0.3 }); k.box(x, 1.75, y, 0.76, 0.3, 1.14, trim); this.solid(k, x, y, 0.8, 1.2, 1.9); } const x = W / 2 + 1; k.box(x, 0, y + 7, 0.4, 5.4, 0.4, 0x4a4f57); k.rbox(x, 3, y + 7, 3, 3.2, 0.5, 0.15, trim); for (const q of [0, 1]) { k.sign(s.sign.replace(' ', '\n'), x, 5.4, y + 7 + (q ? -0.27 : 0.27), 2.8, 1.2, { bg: s.bg, fg: s.fg, border: 0, ry: q ? PI : 0 }); k.sign(s.gas, x, 3.95, y + 7 + (q ? -0.27 : 0.27), 2.8, 1.4, { bg: '#fbf1d8', fg: '#2a170c', border: 0, ry: q ? PI : 0 }); } this.post(k, x, y + 7, 0.25, 6); }
        else if (lot > 8) this.lot(k, -W / 2 + 0.5, W / 2 - 0.5, z + lot - 7, z + lot - 2, Math.floor(W / 3));
        if (s.barrels) for (const x of [-1, 1]) { k.cyl(x * (W / 2 - 1.2), 0, z + 1, 0.42, 0.42, 1.1, 0x9aa4ad); k.cyl(x * (W / 2 - 2.2), 0, z + 1.1, 0.42, 0.42, 1.1, 0x9aa4ad); }
      });
      if (!gas && lot > 8) for (let i = 0; i < Math.floor(W / 3) - 1; i++) if (r() < 0.4) this.parking.push({ x: p.x + cs * (-W / 2 + 2 + i * 3) + sn * (D / 2 + lot - 4.5), z: p.z - sn * (-W / 2 + 2 + i * 3) + cs * (D / 2 + lot - 4.5), yaw: r() < 0.5 ? ry : ry + PI });
    },
    /** a door that belongs to a building somebody else drew */
    unit(p, id) { const ry = ((p.yaw === undefined ? 180 : p.yaw) * PI) / 180; this.door(id, p.x, p.z, ry, 0, 8); },
    /** where road tests happen, and where some of them do not */
    drivecheck(p, id) {
      const W = 25, D = 11; this.take(p.x, p.z - 1, 28, 34); this.door(id, p.x, p.z, 0, D / 2 + 1.8); this.padAt(p.x, p.z + 12, 0, 27, 14, 0x6b6970, 0.7); this.padAt(p.x, p.z - 13, 0, 27, 15, 0x6b6970, 0.62); p.back = { x: p.x + 3, z: p.z - D / 2 - 2.4 }; p.yard = { x: p.x, z: p.z - 13 };
      this.add(p.x, p.z, 0, (k) => { k.rbox(0, 0, 0, W, 5, D, 0.8, 0xdfe5e8); k.rbox(0, 4.8, 0, W + 0.5, 0.5, D + 0.5, 1, 0x24587c); k.box(0, 4.2, D / 2 + 0.1, 16, 1.8, 0.4, 0x24587c); k.sign('DRIVECHECK CENTRE', 0, 5.1, D / 2 + 0.33, 15.4, 1.5, { bg: '#24587c', fg: '#ffffff', edge: '#ffffff' }); this.solid(k, 0, 0, W, D, 5.3); }, (k) => {
        const z = D / 2; for (const x of [-1, 1]) k.box(x * 7, 0.8, z, 7, 2.4, 0.25, 0xe9d9b4, { win: [5, 1.8, 2.4] }); k.box(0, 0, z + 0.1, 2.6, 3, 0.3, 0x24587c); for (const x of [-0.55, 0.55]) k.box(x, 0.12, z + 0.26, 0.98, 2.5, 0.1, 0xbfe0ea, { glow: 0.8, ol: 0.6 }); k.sign('NOW SERVING: 0012\nYOUR NUMBER: 4812', 6.8, 2.1, z + 0.16, 4.4, 1.1, { bg: '#2a2a30', fg: '#ffd24a' });
        k.box(3, 0, -z - 0.06, 1.5, 2.6, 0.14, 0x4a4f57); k.ball(3.5, 1.1, -z - 0.16, 0.06, 0xf5c518, { lo: 1 }); k.ball(3, 3, -z - 0.25, 0.16, 0xffd98a, { glow: 2, lo: 1 }); k.sign('STAFF ONLY\nNO DEALS', 5, 1.9, -z - 0.1, 1.5, 0.8, { bg: '#fbf1d8', fg: '#b9242c', ry: PI }); k.box(-6, 0, -z - 0.8, 1.7, 1.5, 1, 0x3f5a48); this.solid(k, -6, -z - 0.8, 1.7, 1, 1.5); this.hide(k, -6, -z - 0.8, 0, -1);
        for (let i = 0; i < 7; i++) { const x = -9 + i * 3; k.cone(x, 0.05, -z - 13, 0.24, 0.62, 0xf0792b, { n: 10 }); k.box(x, 0, -z - 13, 0.5, 0.06, 0.5, 0xf0792b); }
      });
    },

    // ---------------------------------------------------------------- homes
    /** ordinary houses down both sides of some streets */
    rows(id, names, step = 16.5) {
      const m = this.map, r = this.rnd; for (const e of m.edges) { const mid = m.at(e, e.len / 2, 0, {}), d = m.districtAt(mid.x, mid.z); if (!d || d.id !== id || !names.includes(e.name)) continue; for (const side of [-1, 1]) for (let s = 15; s < e.len - 11; s += step) { const back = 12.2, q = m.at(e, s, side * (e.half + e.walk + back), {}), ry = Math.atan2(-q.nx * side, -q.nz * side); if (!this.free(q.x, q.z, 14, 16, ry, 0.5) || !this.offRoad(q.x, q.z, 14, 20, ry)) continue; this.house(q.x, q.z, ry, { back }); if (r() < 0.5) { const t = m.at(e, s + 7, side * (e.half + e.walk + 4 + r() * 3), {}); if (!m.onRoad(t.x, t.z, 0.6)) this.tree(r() < 0.35 ? 'pine' : 'bare', t.x, t.z, 0.7 + r() * 0.4); } } }
    },
    /** a slab of apartments with too few elevators */
    flats(x, z, ry, W, D, H, col, name) { this.take(x, z, W + 2, D + 6, ry); this.add(x, z, ry, (k) => { k.rbox(0, 0, 0, W, H, D, 0.6, col, { win: [2, 2.6, 2.9] }); k.box(W * 0.2, H, 0, 5, 2.4, 5, 0x8a8f96); k.rbox(0, H - 0.1, 0, W + 0.4, 0.5, D + 0.4, 0.8, 0x6b5a50); this.solid(k, 0, 0, W, D, H); }, (k) => { const f = D / 2; k.box(0, 0, f + 0.9, 5, 0.3, 2, 0xb9b6ae); k.box(0, 3, f + 1.1, 5.4, 0.3, 2.6, 0x8f2c3a); k.box(0, 0.2, f + 0.05, 3.2, 2.7, 0.2, 0xbfe0ea, { glow: 0.7 }); k.sign(name, 0, 3.55, f + 2.42, 5, 0.7, { bg: '#8f2c3a', fg: '#ffffff' }); for (let i = 0; i < H / 2.9 - 2; i++) for (const q of [-1, 1]) k.box(q * W * 0.36, 3.2 + i * 2.9, f + 0.5, W * 0.16, 0.9, 1, 0xe9dfc8, { ol: 0.5 }); }); },
    /** eleven bedrooms, two people */
    mansion(x, z, ry, i) {
      const r = this.rnd, col = [0xefe6d2, 0xd9c7a4, 0xcfd6d8, 0xb8876a, 0xe4d2b8][i % 5], roof = [0x4f4a50, 0x51606b, 0x6b5a50][i % 3], W = 21, D = 12, h = 7, g = i % 2 ? 1 : -1, back = 24; this.take(x, z, 34, D + 5, ry); const at = (u, v) => ({ x: x + u * Math.cos(ry) + v * Math.sin(ry), z: z - u * Math.sin(ry) + v * Math.cos(ry) }), d = at(g * 9, D / 2 + back / 2 + 1); this.padAt(d.x, d.z, ry, 7, back + 1, 0x8b8a90, 0.72, 2); const c = at(g * 6, D / 2 + 6); this.padAt(c.x, c.z, ry, 12, 9, 0x8b8a90, 0.72, 2);
      this.add(x, z, ry, (k) => { k.box(0, 0, 0, W, h, D, col, { win: [2, 2.8, 3.4] }); k.at(0, h, 0, HALF, (q) => q.roof(0, 0, 0, D + 1.4, 4.2, W + 1.2, roof)); k.box(g * 14, 0, 0.5, 8.5, 3.6, D - 1, col); k.at(g * 14, 3.6, 0.5, HALF, (q) => q.roof(0, 0, 0, D, 2.4, 9.4, roof)); for (const s of [-1, 1]) k.box(s * 7, h + 1.6, -1, 1, 3.4, 1, 0x9c5a44); this.solid(k, 0, 0, W, D, h); this.solid(k, g * 14, 0.5, 8.5, D - 1, 3.6); }, (k) => {
        const f = D / 2; k.box(0, 0, f + 1.6, 7, 0.4, 3.2, 0xdcd6c8); for (const s of [-1, 1]) for (const u of [1.3, 2.9]) k.cyl(s * u, 0.4, f + 2.6, 0.24, 0.28, 5.4, 0xf7f2e4); k.box(0, 5.8, f + 1.6, 7.4, 0.5, 3.4, 0xf7f2e4); k.roof(0, 6.3, f + 1.6, 7.6, 1.8, 3.6, roof); k.box(0, 0.4, f + 0.06, 2.4, 3.4, 0.2, 0x5a3722); for (const s of [-0.56, 0.56]) k.ball(s * 0.3, 1.9, f + 0.24, 0.07, 0xf5c518, { lo: 1 }); k.sign('A', -0.5, 2.7, f + 0.18, 0.4, 0.4, { bg: '#5a3722', fg: '#f5c518', border: 0 });
        for (let n = 0; n < 2; n++) for (let j = 0; j < 4; j++) k.box(g * (12 + n * 4), 0.1 + j * 0.72, f - 0.02, 3.4, 0.68, 0.1, 0xf3ede0, { ol: 0.4, snow: 0 }); for (const s of [-1, 1]) { k.box(g * 9 + s * 4.2, 0, f + back - 1, 1.1, 2.4, 1.1, col); k.ball(g * 9 + s * 4.2, 2.7, f + back - 1, 0.4, 0xfff0c8, { glow: 1.2 }); this.solid(k, g * 9 + s * 4.2, f + back - 1, 1.1, 1.1, 2.4); } for (const [a, b] of [[-17, g * 9 - 4.7], [g * 9 + 4.7, 17]]) if (b - a > 1) { k.box((a + b) / 2, 0, f + back - 1, b - a, 1.3, 0.5, 0x3f5a48); this.solid(k, (a + b) / 2, f + back - 1, b - a, 0.5, 1.3); } if (i % 3 === 0) { k.cyl(-g * 5, 0, f + 13, 2.4, 2.6, 0.6, 0xdcd6c8); k.cyl(-g * 5, 0.6, f + 13, 0.3, 0.4, 1.6, 0xdcd6c8); k.cyl(-g * 5, 2.1, f + 13, 1.1, 0.4, 0.4, 0xdcd6c8); this.post(k, -g * 5, f + 13, 2.5, 0.6); }
      });
      const drive = at(g * 9, f2(D) + 9); this.parking.push({ x: drive.x, z: drive.z, yaw: ry, type: r() < 0.6 ? 'sports' : 'luxury' }); if (r() < 0.6) { const q = at(g * 4.6, f2(D) + 5); this.parking.push({ x: q.x, z: q.z, yaw: ry + 0.3 * g, type: r() < 0.5 ? 'luxury' : 'suv' }); } this.mansions.push({ x: at(0, D / 2 + 3.6).x, z: at(0, D / 2 + 3.6).z, yaw: ry, car: { x: drive.x, z: drive.z, yaw: ry }, curb: at(g * 9, D / 2 + back + 8) });
      for (let j = 0; j < 4; j++) { const t = at(-g * (2 + r() * 13), D / 2 + 8 + r() * 13); if (!this.map.onRoad(t.x, t.z, 2)) this.tree(r() < 0.7 ? 'pine' : 'bare', t.x, t.z, 0.8 + r() * 0.5); }
    },
    golf(p, id) {
      this.take(p.x, p.z, 88, 84); this.door(id, p.x, p.z - 30, PI, 9); const r = seeded(9);
      this.add(p.x, p.z - 30, PI, (k) => { k.box(0, 0, 0, 24, 4.4, 10, 0xefe6d2, { win: [2, 2.6, 3] }); k.at(0, 4.4, 0, HALF, (q) => q.roof(0, 0, 0, 12, 3.6, 26, 0x3f5a48)); k.box(0, 2.75, 5.6, 12, 1.4, 0.3, 0x2f7f4f); k.sign('GLEN MORTGAGE GOLF CLUB\nClosed until May. Members may stare.', 0, 3.45, 5.78, 11.6, 1.3, { bg: '#2f7f4f', fg: '#ffffff', edge: '#ffe9a8' }); this.solid(k, 0, 0, 24, 10, 5); }, (k) => { k.box(0, 0.1, 5.1, 2, 2.5, 0.2, 0x5a3722); for (let i = 0; i < 3; i++) k.at(9 + i * 2.6, 0, 9, 0, (q) => { q.rbox(0, 0.35, 0, 1.3, 0.6, 2.2, 0.1, 0xf7f2e4); q.box(0, 1.9, 0, 1.4, 0.1, 1.8, 0xf7f2e4); for (const s of [-0.6, 0.6]) q.box(s, 0.9, 0.6, 0.06, 1, 0.06, 0x4a4f57); this.solid(q, 0, 0, 1.4, 2.2, 1.9, -1, 1); }); });
      this.add(p.x, p.z, 0, null, (k) => { for (const [x, z, n] of [[-28, 2, 1], [4, 22, 7], [27, -4, 18]]) { k.cyl(x, 0, z, 4.6, 4.8, 0.05, 0xdfe8ee, { ol: 0.4 }); k.cyl(x, 0, z, 0.04, 0.04, 2.6, 0xf7f2e4); k.box(x + 0.5, 2, z, 1, 0.6, 0.04, 0xb9242c, { ol: 0.5 }); k.sign(String(n), x + 0.5, 2.3, z + 0.04, 0.6, 0.4, { bg: '#b9242c', fg: '#ffffff', border: 0 }); this.post(k, x, z, 0.1, 2.6); } });
      for (let i = 0; i < 46; i++) { const a = (i / 46) * PI * 2, x = p.x + Math.cos(a) * 40 * (0.88 + r() * 0.12), z = p.z + 4 + Math.sin(a) * 36 * (0.88 + r() * 0.12); if (z > p.z - 24 && !this.map.onRoad(x, z, 3)) this.tree(r() < 0.75 ? 'pine' : 'bare', x, z, 0.9 + r() * 0.6); }
    },

    // ---------------------------------------------------------------- the two districts
    suburbs() {
      const keep = this.rnd, m = this.map, U = (x, y) => [m.X(x), m.Z(y)]; this.rnd = seeded(77); this.mansions = this.mansions || [];
      const F = (x, y, yaw, W, D, H, c, n) => { const [a, b] = U(x, y); if (this.free(a, b, W, D, yaw, 2) && this.offRoad(a, b, W + 4, D + 8, yaw, 1)) this.flats(a, b, yaw, W, D, H, c, n); };
      F(286, 183, 0, 40, 15, 38, 0xc4b49a, '2400 WESTON\nElevator: soon'); F(286, 203, PI, 38, 15, 32, 0xb7a78c, '2388 WESTON\nHeat: ask nicely'); F(352, 203, PI, 42, 15, 44, 0xa8a49c, 'LAWRENCE HEIGHTS TOWER\nMice included'); F(309, 224, PI, 44, 15, 35, 0xc9b9a0, 'EGLINTON GARDENS\nNo garden'); F(329, 225, PI, 40, 15, 29, 0xb9a58c, 'THE GREEN CONDO\nIt is beige'); F(286, 222, HALF, 36, 15, 41, 0xad9f8d, '2300 WESTON\nBuzzer broken');
      this.rows('york', ['Wilson Avenue', 'Weston Road', 'Trethewey Drive', 'Eglinton Avenue']);
      let i = 0; for (const e of m.edges) { if (!['Old Money Lane', 'Lakeshore Road', 'Yacht Club Drive'].includes(e.name)) continue; for (const side of [-1, 1]) for (let s = 24; s < e.len - 20; s += 40) { const q = m.at(e, s, side * (e.half + e.walk + 32), {}), ry = Math.atan2(-q.nx * side, -q.nz * side); if (!this.free(q.x, q.z, 36, 20, ry, 1) || !this.offRoad(q.x, q.z, 36, 24, ry, 2)) continue; this.mansion(q.x, q.z, ry, i++); } }
      const D = m.districts.find((d) => d.id === 'oakville'), r = this.rnd; for (let n = 0; n < 420; n++) { const x = lerp(D.x0 - 60, D.x1 + 40, r()), z = lerp(D.z0 - 20, D.z1 + 60, r()); if (m.inLake(x, z + 6) || m.onRoad(x, z, 6) || !this.free(x, z, 3, 3)) continue; this.tree(r() < 0.75 ? 'pine' : 'bare', x, z, 0.8 + r() * 0.8); } this.rnd = keep;
    },

    // ---------------------------------------------------------------- gates
    /** barricades and fences you can take away again. Built once, hidden when the district opens. */
    gates() {
      this.shutters = {}; const m = this.map; for (const d of m.districts) {
        if (!d.gate) continue; const k = new Kit(), g = new T.Group(), boxes = [], box = (x, z, w, q, ry) => boxes.push(this.w.box(x, z, w, q, ry, 6)); for (const [mx, my, deg, W] of d.gate) { const x = m.X(mx), z = m.Z(my), ry = (deg * PI) / 180; box(x, z, W, 1.2, ry); k.at(x, 0, z, ry, (q) => { for (let u = -W / 2 + 1.4; u < W / 2; u += 2.8) { q.box(u, 0, 0, 2.5, 0.85, 0.6, 0xf0792b); q.box(u, 1.3, 0, 2.5, 0.5, 0.12, 0xfbf1d8, { ol: 0.4 }); for (const s of [-1, 1]) q.box(u + s, 0.8, 0, 0.1, 1, 0.1, 0x3b3a3d); } for (const s of [-1, 1]) q.cyl(s * 4.6, 0, 0.3, 0.12, 0.12, 4.6, 0x4a4f57); for (const s of [0, 1]) q.sign(`${d.name.toUpperCase()} IS CLOSED\nOpens: ${d.opens}`, 0, 3.7, 0.3 + (s ? -0.12 : 0.12), 9.6, 2, { bg: '#f0792b', fg: '#232126', ry: s ? PI : 0 }); q.box(0, 2.65, 0.3, 9.8, 2.15, 0.15, 0x232126); }); }
        if (d.fence) for (const [a, b, c, e] of d.fence) { const x0 = m.X(a), z0 = m.Z(b), x1 = m.X(c), z1 = m.Z(e), L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0) + HALF, x = (x0 + x1) / 2, z = (z0 + z1) / 2; box(x, z, L, 0.4, ry); const n = Math.ceil(L / 40); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.at(lerp(x0, x1, t), 0, lerp(z0, z1, t), ry, (q) => { q.box(0, 0, 0, L / n, 2.5, 0.14, 0x3f6fa8, { ol: 0.7 }); q.box(0, 2.5, 0, L / n, 0.12, 0.24, 0xf7f2e4, { ol: 0.4 }); for (const s of [0, 1]) q.sign(`${d.name.toUpperCase()}\nOpens: ${d.opens}`, 0, 1.4, s ? -0.09 : 0.09, 7, 1.7, { bg: '#f0792b', fg: '#232126', ry: s ? PI : 0 }); }); } }
        g.add(k.build()); this.scene.add(g); this.shutters[d.id] = { g, boxes, d, edges: m.edges.filter((e) => { if (e.needs) return false; const q = m.at(e, e.len / 2, 0, {}); return m.districtAt(q.x, q.z) === d || (d.roads || []).includes(e.name); }) };
      }
    },
    /** open or shut everything to match how far the story has got */
    open(mission) { for (const e of this.map.edges) if (e.needs) e.shut = mission < e.needs; for (const id in this.shutters) { const s = this.shutters[id], shut = mission < s.d.needs; s.d.shut = shut; s.g.visible = shut; for (const b of s.boxes) b.off = !shut; for (const e of s.edges) e.shut = shut; } for (const n of this.map.nodes) n.quiet = n.edges.filter((o) => !o.shut).length < 3; }
  });
  const f2 = (D) => D / 2;
})();

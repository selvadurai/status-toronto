/* What the 37 weapons look like, in the hand and on the wheel. Each is built pointing along +x with the grip at the middle of the world. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, G = ST.g, part = ST.part, H = Math.PI / 2;
  const WOOD = 0xc9954f, DARK = 0x2b2b30, STEEL = 0x9aa3ab, GREY = 0x5f656d, BROWN = 0x7a4a26, RED = 0xb9242c, GOLD = 0xf3b429, PALE = 0xf3f1ea, GREEN = 0x4c6246, TAPE = 0xe9e2d0;
  /** a box, by its middle */
  const b = (x, y, z, w, h, d, c, o) => part(G.box(1, 1, 1), c, { p: [x, y, z], s: [w, h, d], ol: 0.5, ...o });
  /** a rod from x0 to x1 */
  const r = (x0, x1, y, a, c, o = {}) => part(G.cyl(o.to === undefined ? a : o.to, a, 1, o.n || 9), c, { p: [(x0 + x1) / 2, y, o.z || 0], r: [0, 0, -H], s: [1, x1 - x0, 1], ol: 0.5, ...o });
  const ball = (x, y, z, q, c, o) => part(G.ball(1, 12, 9), c, { p: [x, y, z], s: q, ol: 0.5, ...o });
  const slab = (x, y, w, h, d, a, c, o) => part(G.box(1, 1, 1), c, { p: [x, y, 0], s: [w, h, d], r: [0, 0, a], ol: 0.5, ...o });
  const grip = (x, c = DARK, l = 0.1) => slab(x, -l * 0.42, 0.036, l, 0.03, -0.22, c);
  const longgun = (o) => [r(o.from || 0.1, o.to, 0.045, 0.011, o.metal || DARK), b(0.06, 0.03, 0, 0.26, 0.062, 0.036, o.metal || DARK), grip(-0.02, o.stock), slab(-0.2, -0.005, 0.24, 0.07, 0.034, 0.12, o.stock), ...(o.fore ? [b(0.27, 0.028, 0, 0.2, 0.045, 0.042, o.fore)] : []), ...(o.mag ? [slab(0.1, -0.06, 0.045, 0.14, 0.026, o.curve || 0.12, o.mag)] : []), ...(o.sight ? [r(0, 0.2, 0.1, 0.02, DARK), b(0.1, 0.075, 0, 0.03, 0.03, 0.015, DARK)] : [b(o.to - 0.03, 0.068, 0, 0.012, 0.028, 0.008, DARK)])];
  const SHAPE = {
    stick: () => [r(-0.12, 0.62, 0, 0.018, BROWN, { to: 0.011 }), slab(0.42, 0.06, 0.16, 0.014, 0.014, 0.8, BROWN)],
    cricket_bat: () => [r(-0.16, 0.14, 0, 0.017, RED), b(0.4, 0, 0, 0.52, 0.1, 0.034, 0xe2c188), b(0.4, 0, 0.022, 0.46, 0.028, 0.02, 0xd3ad70, { ol: 0 }), b(0.34, 0.0, -0.018, 0.16, 0.07, 0.004, RED, { ol: 0 })],
    switchblade: () => [b(0.0, 0, 0, 0.13, 0.028, 0.02, RED), slab(0.13, 0.004, 0.15, 0.024, 0.006, 0.03, 0xdfe6ea)],
    hockey_stick: () => [r(-0.22, 0.86, 0, 0.014, WOOD), b(-0.17, 0, 0, 0.12, 0.034, 0.034, TAPE), slab(0.94, 0.075, 0.24, 0.055, 0.02, 0.85, DARK)],
    lathi: () => [r(-0.3, 0.95, 0, 0.019, 0xd9b36c), r(-0.32, -0.27, 0, 0.024, STEEL), r(0.92, 0.98, 0, 0.024, STEEL), r(0.3, 0.33, 0, 0.022, BROWN), r(0.6, 0.63, 0, 0.022, BROWN)],
    belan: () => [r(-0.05, 0.08, 0, 0.013, BROWN), r(0.08, 0.36, 0, 0.034, WOOD, { n: 12 }), r(0.36, 0.46, 0, 0.013, BROWN)],
    snow_shovel: () => [r(-0.2, 0.62, 0, 0.016, WOOD), b(-0.22, 0, 0, 0.03, 0.12, 0.03, DARK), b(0.8, 0, 0.02, 0.34, 0.4, 0.02, 0x2f6fb0), b(0.98, 0, 0.03, 0.03, 0.41, 0.03, STEEL)],
    golf_club: () => [r(-0.16, 0.1, 0, 0.016, DARK), r(0.1, 0.86, 0, 0.008, STEEL), slab(0.89, 0.05, 0.13, 0.06, 0.04, 1.2, STEEL)],
    sold_sign: () => [r(-0.25, 1.25, 0, 0.022, 0xf7f2e4), b(0.92, 0, 0.03, 0.42, 0.62, 0.03, RED), b(0.92, 0, 0.048, 0.1, 0.5, 0.006, 0xf7f2e4, { ol: 0 }), b(0.92, 0, 0.012, 0.1, 0.5, 0.006, 0xf7f2e4, { ol: 0 }), b(1.16, 0, 0.03, 0.05, 0.62, 0.035, GOLD)],
    crowbar: () => [r(-0.12, 0.44, 0, 0.014, RED), slab(0.47, 0.03, 0.09, 0.028, 0.028, 0.85, RED), slab(0.5, 0.085, 0.07, 0.022, 0.034, 1.9, STEEL)],
    pistol_9mm: () => [b(0.06, 0.035, 0, 0.19, 0.04, 0.03, DARK), b(0.05, 0.008, 0, 0.14, 0.022, 0.024, GREY), grip(-0.005), b(0.15, 0.062, 0, 0.012, 0.014, 0.008, GREY)],
    taser: () => [b(0.05, 0.03, 0, 0.17, 0.055, 0.04, GOLD), b(0.14, 0.03, 0, 0.03, 0.06, 0.045, DARK), grip(-0.005, DARK), b(0.03, 0.03, 0.022, 0.05, 0.03, 0.004, DARK, { ol: 0 })],
    micro_smg: () => [b(0.05, 0.03, 0, 0.24, 0.062, 0.04, DARK), r(0.17, 0.23, 0.035, 0.012, GREY), grip(0.02), slab(0.02, -0.12, 0.028, 0.12, 0.024, -0.02, GREY), b(-0.12, 0.04, 0, 0.12, 0.012, 0.012, GREY)],
    pump_shotgun: () => [...longgun({ to: 0.62, stock: BROWN, metal: DARK }), r(0.1, 0.56, 0.018, 0.012, GREY), r(0.24, 0.42, 0.018, 0.026, BROWN)],
    hunting_rifle: () => longgun({ to: 0.74, stock: WOOD, fore: WOOD, metal: GREY, sight: 1 }),
    /** the SKS: one long piece of old red wood, ten in a box that does not come off, and the bayonet folded away underneath */
    sks_rifle: () => { const Q = 0x94482a; return [r(0.1, 0.74, 0.045, 0.011, DARK), b(0.05, 0.044, 0, 0.25, 0.046, 0.036, DARK), slab(-0.07, 0.002, 0.16, 0.052, 0.034, 0.2, Q), slab(-0.225, -0.034, 0.2, 0.09, 0.036, 0.13, Q), slab(-0.327, -0.049, 0.016, 0.1, 0.038, 0.13, DARK), b(0.25, 0.012, 0, 0.42, 0.048, 0.042, Q), r(0.2, 0.43, 0.072, 0.017, Q), r(0.43, 0.51, 0.072, 0.009, GREY), slab(0.105, -0.035, 0.12, 0.062, 0.03, 0.16, DARK), part(G.ring(0.026, 0.005, 6, 12), DARK, { p: [0.0, -0.022, 0], ol: 0.35 }), b(0.565, 0.018, 0, 0.27, 0.014, 0.009, STEEL, { ol: 0.35 }), b(0.68, 0.032, 0, 0.022, 0.04, 0.022, GREY), b(0.71, 0.075, 0, 0.012, 0.045, 0.012, DARK), part(G.ring(0.016, 0.004, 6, 12), DARK, { p: [0.71, 0.1, 0], r: [0, H, 0], ol: 0.3 }), b(0.16, 0.078, 0, 0.05, 0.014, 0.018, DARK)]; },
    crossbow: () => [b(0.12, 0.02, 0, 0.5, 0.045, 0.04, BROWN), grip(-0.02, BROWN), slab(-0.2, -0.01, 0.2, 0.075, 0.034, 0.12, BROWN), part(G.box(1, 1, 1), DARK, { p: [0.34, 0.03, 0.11], s: [0.03, 0.03, 0.24], r: [0, 0.5, 0], ol: 0.5 }), part(G.box(1, 1, 1), DARK, { p: [0.34, 0.03, -0.11], s: [0.03, 0.03, 0.24], r: [0, -0.5, 0], ol: 0.5 }), r(0.02, 0.44, 0.056, 0.006, PALE), slab(0.34, 0.09, 0.02, 0.12, 0.02, 0, DARK), r(0, 0.14, 0.1, 0.018, DARK)],
    ak_rifle: () => longgun({ to: 0.6, stock: 0xa86a34, fore: 0xa86a34, mag: GREY, curve: 0.4 }),
    /** the C7: black metal, green furniture, a round sight on a carrying handle, thirty in the box */
    service_rifle: () => [...longgun({ to: 0.6, stock: GREEN, mag: DARK, curve: 0.2, metal: 0x2b2d2e }), r(0.17, 0.4, 0.034, 0.033, GREEN, { n: 10 }), ...[0.21, 0.26, 0.31, 0.36].map((x) => r(x, x + 0.012, 0.034, 0.0345, 0x3a4c35, { n: 10 })), r(0.6, 0.68, 0.045, 0.017, 0x2b2d2e), slab(0.43, 0.078, 0.02, 0.07, 0.014, 0.25, DARK), b(0.045, 0.078, 0, 0.17, 0.018, 0.02, DARK), r(-0.03, 0.12, 0.112, 0.021, DARK, { n: 10 }), r(0.12, 0.125, 0.112, 0.017, 0x7fb2cc, { n: 10 }), b(-0.315, -0.02, 0, 0.018, 0.09, 0.036, DARK)],
    sniper_rifle: () => [...longgun({ to: 0.92, stock: GREEN, fore: GREEN, sight: 1 }), r(0.88, 0.98, 0.045, 0.02, DARK), slab(0.42, -0.05, 0.012, 0.16, 0.012, 0.3, GREY)],
    rocket_launcher: () => [r(-0.42, 0.42, 0.09, 0.05, GREEN, { n: 12 }), r(0.42, 0.52, 0.09, 0.062, 0x7a8f4a, { to: 0.03, n: 12 }), r(-0.5, -0.4, 0.09, 0.07, DARK, { to: 0.05, n: 12 }), grip(0.02), grip(0.18), b(0.06, 0.16, 0.04, 0.1, 0.05, 0.02, DARK)],
    flamethrower: () => [r(0, 0.52, 0.04, 0.018, GREY), r(0.5, 0.6, 0.04, 0.03, DARK), grip(-0.02), grip(0.2), r(-0.36, -0.08, 0.05, 0.06, RED, { n: 12 }), r(-0.36, -0.08, -0.06, 0.05, 0xd9692a, { n: 12 }), ball(0.58, 0.075, 0, 0.018, GOLD, { glow: 1.4 })],
    minigun: () => [...[0, 1, 2, 3, 4, 5].map((i) => r(0.1, 0.62, 0.03 + Math.sin(i * 1.047) * 0.034, 0.011, GREY, { z: Math.cos(i * 1.047) * 0.034 })), r(0.12, 0.15, 0.03, 0.055, DARK, { n: 12 }), r(0.56, 0.59, 0.03, 0.055, DARK, { n: 12 }), r(-0.16, 0.1, 0.03, 0.062, DARK, { n: 12 }), b(-0.04, 0.13, 0, 0.14, 0.03, 0.03, DARK), b(-0.06, -0.09, 0, 0.12, 0.13, 0.08, GREEN)],
    puck_launcher: () => [r(0.02, 0.5, 0.05, 0.045, 0x2f6fb0, { n: 12 }), r(0.48, 0.52, 0.05, 0.052, GOLD, { n: 12 }), grip(0), slab(-0.18, 0.0, 0.2, 0.08, 0.04, 0.12, DARK), r(0.12, 0.17, 0.16, 0.05, DARK, { n: 12, r: [0, 0, 0] }), part(G.cyl(0.05, 0.05, 0.12, 12), DARK, { p: [0.16, 0.14, 0], ol: 0.5 })],
    dhol: () => [r(-0.22, 0.22, 0, 0.13, 0xc0502a, { n: 14 }), r(0.21, 0.25, 0, 0.14, PALE, { n: 14 }), r(-0.25, -0.21, 0, 0.14, PALE, { n: 14 }), r(-0.02, 0.02, 0, 0.145, GOLD, { n: 14 }), slab(0.36, 0.1, 0.26, 0.016, 0.016, 0.6, BROWN)],
    rubber_chicken: () => [part(G.ball(1, 12, 9), GOLD, { p: [0.2, 0, 0], s: [0.13, 0.06, 0.06], ol: 0.6 }), r(0.3, 0.42, 0.01, 0.022, GOLD), ball(0.45, 0.02, 0, 0.04, GOLD), slab(0.5, 0.015, 0.05, 0.016, 0.02, 0, 0xf0792b), slab(0.45, 0.066, 0.05, 0.03, 0.014, 0.2, RED), slab(0.0, 0.02, 0.18, 0.02, 0.02, 0.1, 0xf0792b), slab(0.0, -0.02, 0.18, 0.02, 0.02, -0.1, 0xf0792b)],
    chappal: () => [part(G.rbox(0.27, 0.028, 0.1, 0.048), 0x8a4a2a, { p: [0.1, 0, 0], ol: 0.6 }), part(G.rbox(0.25, 0.012, 0.085, 0.04), 0xd9a866, { p: [0.1, 0.02, 0], ol: 0 }), part(G.ring(0.045, 0.012, 7, 14, Math.PI), RED, { p: [0.15, 0.02, 0], r: [0, H, 0], ol: 0.5 }), slab(0.17, 0.045, 0.09, 0.012, 0.018, -0.5, RED)],
    diwali_rockets: () => [r(-0.2, 0.2, 0, 0.005, WOOD), r(0.12, 0.3, 0.025, 0.028, RED, { n: 10 }), r(0.3, 0.38, 0.025, 0.032, GOLD, { to: 0.002, n: 10 }), r(0.18, 0.21, 0.025, 0.03, GOLD, { n: 10 }), r(-0.2, 0.18, -0.05, 0.005, WOOD), r(0.08, 0.26, -0.04, 0.026, 0x2f7f8f, { n: 10 }), r(0.26, 0.33, -0.04, 0.03, PALE, { to: 0.002, n: 10 })],
    snowball: () => [part(G.blob(1, 1), 0xf6f9fd, { p: [0.03, 0, 0], s: 0.062, ol: 0.6 }), part(G.blob(1, 1), 0xe6eef6, { p: [0.05, 0.028, 0.02], s: 0.035, ol: 0 })],
    molotov: () => [part(G.cyl(0.038, 0.038, 0.13, 10), 0x4d7a45, { p: [0.0, 0, 0], ol: 0.5 }), part(G.cyl(0.014, 0.034, 0.07, 10), 0x4d7a45, { p: [0, 0.1, 0], ol: 0.5 }), part(G.cone(0.03, 0.09, 8), PALE, { p: [0.01, 0.16, 0], r: [0, 0, -0.3], ol: 0.5 }), ball(0.03, 0.21, 0, 0.026, 0xf0792b, { glow: 1.6 })],
    grenade: () => [part(G.ball(1, 12, 9), GREEN, { s: [0.045, 0.056, 0.045], ol: 0.6 }), part(G.cyl(0.018, 0.018, 0.03, 8), GREY, { p: [0, 0.062, 0], ol: 0.4 }), slab(0.03, 0.045, 0.012, 0.08, 0.018, 0.5, STEEL), part(G.ring(0.018, 0.004, 6, 12), GOLD, { p: [-0.028, 0.075, 0], ol: 0.3 })],
    smoke_bomb: () => [part(G.cyl(0.034, 0.034, 0.13, 12), GREY, { ol: 0.6 }), part(G.cyl(0.036, 0.036, 0.03, 12), PALE, { ol: 0.3 }), part(G.cyl(0.014, 0.014, 0.035, 8), DARK, { p: [0, 0.08, 0], ol: 0.4 })],
    remote_car_bomb: () => [b(0, 0, 0, 0.2, 0.09, 0.09, 0xb0563c), b(0, 0.05, 0, 0.12, 0.03, 0.07, DARK), ball(0.04, 0.075, 0, 0.012, 0xff3b2f, { glow: 2 }), slab(-0.03, 0.12, 0.006, 0.12, 0.006, 0.2, STEEL), b(0, 0, 0, 0.03, 0.1, 0.1, DARK, { ol: 0 })],
    spray_can: () => [part(G.cyl(0.034, 0.034, 0.15, 12), 0x8a4fc4, { ol: 0.6 }), part(G.cyl(0.02, 0.032, 0.03, 12), STEEL, { p: [0, 0.09, 0], ol: 0.4 }), part(G.cyl(0.013, 0.013, 0.025, 8), PALE, { p: [0, 0.115, 0], ol: 0.4 })],
    camera: () => [b(0.02, 0, 0, 0.17, 0.11, 0.06, DARK), part(G.cyl(0.042, 0.042, 0.06, 14), GREY, { p: [0.02, 0, 0.055], r: [H, 0, 0], ol: 0.5 }), part(G.cyl(0.03, 0.03, 0.01, 14), 0x7fb2cc, { p: [0.02, 0, 0.088], r: [H, 0, 0], ol: 0 }), b(0.02, 0.07, 0, 0.06, 0.035, 0.05, DARK), b(-0.05, 0.06, 0, 0.03, 0.012, 0.03, RED)],
    drone: () => [b(0.04, 0, 0, 0.18, 0.05, 0.1, PALE), ...[[0.18, 0.13], [0.18, -0.13], [-0.1, 0.13], [-0.1, -0.13]].flatMap(([x, z]) => [part(G.cyl(0.075, 0.075, 0.008, 14), STEEL, { p: [x, 0.05, z], ol: 0.5 }), part(G.box(1, 1, 1), DARK, { p: [0.04 + (x - 0.04) / 2, 0.015, z / 2], s: [0.18, 0.014, 0.014], r: [0, -Math.atan2(z, x - 0.04), 0], ol: 0.3 })]), ball(0.13, -0.02, 0, 0.022, DARK), ball(-0.05, 0.02, 0, 0.01, 0xff3b2f, { glow: 2 })],
    parachute: () => [b(0, 0, 0, 0.2, 0.26, 0.12, 0x2f6fb0), b(0, 0.05, 0.065, 0.16, 0.04, 0.02, GOLD, { ol: 0.2 }), b(0, -0.05, 0.065, 0.16, 0.04, 0.02, GOLD, { ol: 0.2 }), part(G.ring(0.07, 0.012, 6, 14, Math.PI), DARK, { p: [0, 0.12, 0], ol: 0.4 })],
    night_vision: () => [b(-0.02, 0.04, 0, 0.09, 0.07, 0.17, DARK), ...[0.045, -0.045].flatMap((z) => [r(0.02, 0.13, 0.03, 0.032, GREY, { z, n: 12 }), r(0.13, 0.136, 0.03, 0.026, 0x5fe08a, { z, n: 12, glow: 1.2 })])],
  };
  const TWO = new Set(['sold_sign', 'cricket_bat', 'hockey_stick', 'lathi', 'snow_shovel', 'golf_club']), GUN = new Set(['pistol', 'smg', 'shotgun', 'rifle', 'assault', 'sniper', 'heavy']), geo = {}, pics = {};
  // how the author's space sits in the hand: guns point down the forearm, sticks stand up out of the fist
  const basis = (x, y) => { const X = new T.Vector3(...x).normalize(), Z = X.clone().cross(new T.Vector3(...y)).normalize(), Y = Z.clone().cross(X); return new T.Matrix4().makeBasis(X, Y, Z); };
  const HOLD = { gun: basis([0, -1, 0], [0, 0, 1]), melee: basis([0, -0.42, 1], [0, 1, 0.3]), thing: basis([0, -0.2, 1], [0, 1, 0]) };

  ST.Arms = {
    has: (id) => !!SHAPE[id], two: (id) => TWO.has(id), isGun: (d) => !!d && GUN.has(d.slot),
    geo(id) { return geo[id] || (geo[id] = ST.merge(SHAPE[id]())); },
    /** as part of a room: hung up at x, y, z, muzzle to the left, S times as big */
    onto(k, id, x, y, z, S = 1) { k.at(x, y, z, Math.PI, (q) => { for (const e of SHAPE[id]()) q.put(e.geo, e.color, { p: e.p.map((v) => v * S), r: e.r, s: Array.isArray(e.s) ? e.s.map((v) => v * S) : e.s * S, ol: e.ol }); }); },
    /** something to put in a hand */
    mesh(id, d) { const g = new T.Group(), m = ST.inked(this.geo(id), { ink: ST.mat.inkThin, mat: ST.mat.car }); m.applyMatrix4(HOLD[this.isGun(d) && id !== 'dhol' ? 'gun' : d.slot === 'melee' ? 'melee' : 'thing']); g.add(m); g.userData.id = id; return g; },
    /** a long gun, carried across the chest */
    chest(id) { const g = new T.Group(), m = ST.inked(this.geo(id), { ink: ST.mat.inkThin, mat: ST.mat.car }); m.applyMatrix4(basis([0, 0, 1], [0, 1, 0])); g.add(m); g.userData.gun = 1; return g; },
    /** lying on the ground, or flying */
    loose(id) { const m = ST.inked(this.geo(id), { ink: ST.mat.inkThin, mat: ST.mat.car }), g = new T.Group(); g.add(m); this.geo(id).computeBoundingSphere(); m.position.copy(this.geo(id).boundingSphere.center).negate(); return g; },
    /** an ink-outlined drawing, W by H, on nothing */
    pic(id, W = 240, H = 130) {
      const key = id + W; if (pics[key]) return pics[key]; const c = document.createElement('canvas'); c.width = W; c.height = H; pics[key] = c; if (!SHAPE[id]) return c;
      const G = window.G, gl = G.gl, g = this.geo(id); g.computeBoundingBox(); const B = g.boundingBox, mid = B.getCenter(new T.Vector3()), s = new T.Scene(), m = ST.inked(g, { ink: ST.mat.inkThin, mat: ST.mat.car }), tilt = new T.Group(); m.castShadow = false; m.position.copy(mid).negate(); tilt.add(m); tilt.rotation.set(id === 'snow_shovel' ? 0 : 0.35, -0.28, 0.32); s.add(tilt); s.add(new T.HemisphereLight(0xffffff, 0xffe0b0, 2.4)); const l = new T.DirectionalLight(0xffffff, 1.6); l.position.set(-1, 3, 3); s.add(l); tilt.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(tilt), sz = box.getSize(new T.Vector3()), q = Math.max(sz.x / W, sz.y / H) * 1.12, cam = new T.OrthographicCamera((-W * q) / 2, (W * q) / 2, (H * q) / 2, (-H * q) / 2, 0.01, 20), o = box.getCenter(new T.Vector3()); cam.position.set(o.x, o.y, o.z + 6); const S = 2, rt = new T.WebGLRenderTarget(W * S, H * S), n = ST.night.value, cc = new T.Color(), ca = gl.getClearAlpha(); gl.getClearColor(cc); ST.night.value = 0;
      gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(s, cam); const px = new Uint8Array(W * H * S * S * 4); gl.readRenderTargetPixels(rt, 0, 0, W * S, H * S, px); gl.setRenderTarget(null); gl.setClearColor(cc, ca); ST.night.value = n; rt.dispose();
      const big = document.createElement('canvas'); big.width = W * S; big.height = H * S; const g2 = big.getContext('2d'), d = g2.createImageData(W * S, H * S), lut = (i) => { const x = i / 255; return 255 * (x < 0.0031 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); }, on = (x, y) => x >= 0 && y >= 0 && x < W * S && y < H * S && px[(y * W * S + x) * 4 + 3] > 90;
      for (let y = 0; y < H * S; y++) for (let x = 0; x < W * S; x++) { const a = (y * W * S + x) * 4, k = ((H * S - 1 - y) * W * S + x) * 4; if (px[a + 3] > 90) { d.data[k] = lut(px[a]); d.data[k + 1] = lut(px[a + 1]); d.data[k + 2] = lut(px[a + 2]); d.data[k + 3] = 255; } else { let e = 0; for (const [i, j] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) if (on(x + i, y + j)) { e = 1; break; } if (e) { d.data[k] = 42; d.data[k + 1] = 23; d.data[k + 2] = 12; d.data[k + 3] = 255; } } }
      g2.putImageData(d, 0, 0); c.getContext('2d').drawImage(big, 0, 0, W, H); return c;
    },
  };
})();

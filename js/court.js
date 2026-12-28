/* A street court with a cage around it. The same court is built twice: on Dundas Street and between the towers at Jane and Finch.
   Local axes: a runs across the court, b runs along it. The basket you play at is at b = -12.85, the street is at b = +15. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { g: Geo, Kit } = ST, PI = Math.PI, HALF = PI / 2, hex = (s) => parseInt(s.slice(1), 16), Y0 = 0.05, STEEL = 0xaeb6bc, DARK = 0x33343c, WHITE = 0xf7f2e4;
  /** sizes the picture and the game both use. rim: height, r: ring radius, arc: where a basket starts to count for two */
  const C = (ST.COURT = { Y0, hoop: -12.85, rim: 2.92, r: 0.25, ball: 0.125, board: -13.2, bw: 0.95, b0: 2.84, b1: 4.0, arc: 6.3, half: 7.3, len: 14.7, key: 2.45, line: -14.05, foul: -8.35 });

  let net = null;
  const mesh = () => { if (net) return net; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#8d979d'; x.lineWidth = 5; for (const s of [-1, 1]) for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 64 - 4, s > 0 ? -4 : 68); x.lineTo(i * 64 + 68, s > 0 ? 68 : -4); x.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (net = t); };
  /** chain link between two points */
  const link = (g, a, b, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), geo = new T.PlaneGeometry(L, h), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L * 3.2, uv.getY(i) * h * 3.2); const m = new T.Mesh(geo, link.mat || (link.mat = new T.MeshBasicMaterial({ map: mesh(), transparent: true, side: T.DoubleSide, depthWrite: false, fog: true }))); m.position.set((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.renderOrder = 1; g.add(m); };

  ST.City.prototype.hoopcourt = function (p, id) {
    const D = this.shops.hoops.courts[id], yaw = ((p.yaw || 0) * PI) / 180, floor = hex(D.floor), paint = hex(D.paint), trim = hex(D.trim), W = 16.4, L = 30.4, y = Y0 + 0.012; this.take(p.x, p.z, W + 3, L + 3, yaw); this.door(id, p.x, p.z, yaw, 13, 8);
    (this.map.courts = this.map.courts || []).push({ id, D, x: p.x, z: p.z, yaw, c: Math.cos(yaw), s: Math.sin(yaw) });
    /* the same floor trick as the skate parks: drawn after the land, whatever the depth says */
    const sheet = new T.Mesh(new T.PlaneGeometry(W + 2.4, L + 0.8).rotateX(-HALF), ST.groundMat({ color: floor, bare: 2, depthFunc: T.AlwaysDepth })); sheet.position.set(p.x, Y0, p.z); sheet.rotation.y = yaw; sheet.renderOrder = -3; sheet.receiveShadow = true; this.w.scene.add(sheet);
    const F = new T.Group(), H = 3.5, h = C.half + 0.12, l = C.len + 0.12; F.position.set(p.x, Y0, p.z); F.rotation.y = yaw; link(F, [-h, -l], [h, -l], H); for (const s of [-1, 1]) link(F, [s * h, -l], [s * h, l], H); link(F, [-3.7, l], [3.7, l], H); this.w.scene.add(F);
    this.add(p.x, p.z, yaw, (k) => {
      const wall = (x, z, w, d) => this.solid(k, x, z, w, d, H, -1, 1); k.box(0, -0.2, 0, W + 2.4, 0.185 + Y0, L + 0.8, floor, { snow: 0, ol: 0.6 });
      const post = (x, z) => { k.cyl(x, 0, z, 0.05, 0.05, H + 0.05, STEEL, { n: 7, ol: 0.6, snow: 0 }); }, rail = (a, b, q = H) => k.bar([a[0], q, a[1]], [b[0], q, b[1]], 0.035, STEEL, { n: 6, ol: 0.5, snow: 0 });
      for (const s of [-1, 1]) { for (let i = 0; i <= 8; i++) post(s * h, -l + (i * 2 * l) / 8); rail([s * h, -l], [s * h, l]); rail([s * h, -l], [s * h, l], 0.12); wall(s * h, 0, 0.12, l * 2); } for (const x of [-h / 2, 0, h / 2]) post(x, -l); rail([-h, -l], [h, -l]); wall(0, -l, h * 2, 0.12); for (const x of [-3.7, 0, 3.7]) post(x, l); rail([-3.7, l], [3.7, l]); wall(0, l, 7.4, 0.12); for (const s of [-1, 1]) { const x = s * 5.55; k.cyl(x, 0, l, 0.11, 0.13, 0.9, trim, { n: 8, ol: 0.6 }); this.post(k, x, l, 0.16, 0.9); }
      for (const s of [-1, 1]) this.post(k, 0, s * 14.3, 0.2, 5);
    }, (k) => {
      const flat = (fn, c, nu, nv) => k.put(ST.surface(fn, nu, nv), c, { ol: 0, snow: 0 }), bar = (x, z, w, d, c = WHITE, q = 0) => k.box(x, y - 0.012 + q, z, w, 0.012, d, c, { ol: 0, snow: 0 }), arc = (cx, cz, r, a0, a1, w = 0.06) => flat((u, v) => { const a = a0 + (a1 - a0) * u, q = r - w / 2 + v * w; return [cx + Math.sin(a) * q, y + 0.004, cz + Math.cos(a) * q]; }, WHITE, Math.max(8, Math.round(Math.abs(a1 - a0) * 9)), 1);
      for (const s of [-1, 1]) {
        bar(0, s * 11.2, C.key * 2, 5.7, paint); for (const q of [-1, 1]) bar(q * C.key, s * 11.2, 0.06, 5.7, WHITE, 0.003); bar(0, s * 8.35, C.key * 2 + 0.06, 0.06, WHITE, 0.003); arc(0, s * 8.35, 1.8, s < 0 ? -HALF : HALF, s < 0 ? HALF : HALF + PI); bar(0, s * 14.05, 13.9, 0.07);
        const top = Math.acos((14.05 - 12.85) / C.arc), f = s < 0 ? 0 : PI; arc(0, s * 12.85, C.arc, f - (PI - top), f + (PI - top), 0.08);
      }
      for (const s of [-1, 1]) bar(s * 6.95, 0, 0.07, 28.1); bar(0, 0, 13.9, 0.07); arc(0, 0, 1.8, 0, PI * 2);
      for (const s of [-1, 1]) k.at(0, 0, 0, s < 0 ? 0 : PI, (q) => {
        const bz = C.board; q.cyl(0, 0, -14.3, 0.1, 0.13, 3.6, DARK, { n: 9, snow: 0 }); q.rbox(0, 0.1, -14.3, 0.36, 1.7, 0.36, 0.1, trim, { snow: 0 }); q.bar([0, 3.3, -14.3], [0, 3.45, bz - 0.05], 0.06, DARK, { snow: 0 }); q.bar([0, 2.5, -14.3], [0, 3.1, bz - 0.05], 0.045, DARK, { snow: 0, ol: 0.6 });
        q.box(0, C.b0, bz, C.bw * 2, C.b1 - C.b0, 0.06, WHITE); for (const [x, yy, w, hh] of [[0, 3.02, 0.62, 0.05], [0, 3.47, 0.62, 0.05], [-0.3, 3.02, 0.05, 0.5], [0.3, 3.02, 0.05, 0.5]]) q.box(x, yy, bz + 0.035, w, hh, 0.01, trim, { ol: 0, snow: 0 }); q.box(0, C.rim - 0.06, -13.12, 0.2, 0.09, 0.12, 0xe0532b, { ol: 0.5, snow: 0 }); q.put(Geo.ring(C.r, 0.022, 7, 22), 0xf0592b, { p: [0, C.rim, C.hoop], r: [HALF, 0, 0], ol: 0.7, snow: 0 }); if (s > 0) ST.City.net(q);
      });
      k.sign(D.name.toUpperCase(), 0, y + 0.003, 4.6, 7.2, 1.3, { rx: -HALF, bg: D.floor, fg: D.trim, border: 0 }); k.sign(D.sign, 0, 1.75, -C.len + 0.03, 6.4, 1.5, { bg: D.paint, fg: '#fff8e6' }); k.sign(D.rules, -h + 0.05, 1.7, -4.6, 3.1, 1.6, { bg: '#fff8e6', fg: '#2a170c', ry: HALF }); k.sign(D.gate, 0, 2.6, l + 0.08, 6, 1, { bg: D.paint, fg: '#fff8e6' });
      for (const s of [-1, 1]) for (const z of [6.4, 10]) { k.box(s * 6.5, 0.42, z, 0.5, 0.08, 2.7, 0xa9764a, { snow: 0 }); for (const q of [-1, 1]) k.box(s * 6.5, 0, z + q, 0.42, 0.42, 0.12, DARK, { ol: 0.6, snow: 0 }); }
      for (const s of [-1, 1]) { const x = s * (h + 0.35), z = -6; k.cyl(x, 0, z, 0.09, 0.14, 7, DARK, { n: 8 }); k.box(x - s * 0.9, 6.8, z, 2, 0.14, 0.5, DARK); k.box(x - s * 1.4, 6.74, z, 0.9, 0.06, 0.4, 0xfff2cc, { glow: 1.5, ol: 0 }); }
    });
  };
  /** twelve strings, one of them missing */
  ST.City.net = (k) => {
    const n = 12, y = [0, -0.2, -0.42], r = [C.r, C.r * 0.8, C.r * 0.58], P = (l, i) => { const a = (i / n) * PI * 2; return [Math.sin(a) * r[l], C.rim + y[l], C.hoop + Math.cos(a) * r[l]]; }, t = (a, b) => k.bar(a, b, 0.0075, 0xfffdf4, { n: 4, ol: 0, snow: 0 });
    for (let i = 0; i < n; i++) { const m = P(1, i + 0.5); t(P(0, i), m); t(P(0, i + 1), m); t(m, P(2, i)); if (i !== 5) t(m, P(2, i + 1)); }
  };
  /** an orange with lines on it */
  ST.City.ball = () => { const k = new Kit(), r = C.ball; k.ball(0, 0, 0, r, 0xe8742c, { ol: 0.7, snow: 0 }); for (const q of [[0, 0, 0], [HALF, 0, 0], [0, HALF, 0]]) k.put(Geo.ring(r * 1.004, 0.0055, 5, 26), 0x3a1a10, { r: q, ol: 0, snow: 0 }); return k.build({ ink: ST.mat.inkThin }); };
})();

/* Land, lake, sky, light and weather, plus what you can stand on or bump into. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp, lerp, smooth, seeded, g: G, part, merge } = ST, V3 = T.Vector3, PI = Math.PI;
  const _c = new T.Color(), _c2 = new T.Color(), HC = 16;
  const GREY_TOP = new T.Color(0x8fa3b8), GREY_LOW = new T.Color(0xd9e0e8);

  /** Lots of small things (trees, lamps, snowbanks) drawn as instances, in squares that switch off when far away. */
  class Scatter {
    constructor(scene, size = 160) { this.scene = scene; this.size = size; this.kinds = {}; this.cells = new Map(); this.built = []; }
    kind(name, geo, o = {}) { this.kinds[name] = { geo, far: 300, inkFar: 110, shadow: true, mat: ST.mat.world, ink: ST.mat.inkBig, ...o }; }
    add(kind, x, y, z, s = 1, r = 0) {
      const k = Math.floor(x / this.size) + ',' + Math.floor(z / this.size), c = this.cells.get(k) || this.cells.set(k, {}).get(k);
      const l = (c[kind] = c[kind] || []); l.push([x, y, z, s, r]);
      return { cell: c, kind, i: l.length - 1 };
    }
    build() {
      const m = new T.Matrix4(), q = new T.Quaternion(), up = new V3(0, 1, 0), v = new V3(), sc = new V3();
      for (const [key, c] of this.cells) {
        const [i, j] = key.split(',').map(Number), cell = { x: (i + 0.5) * this.size, z: (j + 0.5) * this.size, list: [] };
        for (const name in c) {
          const K = this.kinds[name], L = c[name], im = new T.InstancedMesh(K.geo, K.mat, L.length);
          L.forEach(([x, y, z, s, r], n) => im.setMatrixAt(n, m.compose(v.set(x, y, z), q.setFromAxisAngle(up, r), typeof s === 'number' ? sc.setScalar(s) : sc.fromArray(s))));
          im.castShadow = K.shadow; im.receiveShadow = false; im.computeBoundingSphere(); this.scene.add(im); L.mesh = im;
          const e = { mesh: im, far: K.far, kind: name }; cell.list.push(e);
          if (K.ink) { const l = new T.InstancedMesh(K.geo, K.ink, L.length); l.instanceMatrix = im.instanceMatrix; l.boundingSphere = im.boundingSphere; this.scene.add(l); cell.list.push({ mesh: l, far: K.inkFar, kind: name }); }
        }
        this.built.push(cell);
      }
    }
    /** move one instance, e.g. a lamp post that has just been hit */
    set(ref, matrix) { const im = ref.cell[ref.kind].mesh; if (!im) return; im.setMatrixAt(ref.i, matrix); im.instanceMatrix.needsUpdate = true; }
    get(ref, matrix) { ref.cell[ref.kind].mesh.getMatrixAt(ref.i, matrix); return matrix; }
    /** the same trees in different clothes: kinds with a shape of that name swap to it */
    dress(name) { for (const c of this.built) for (const e of c.list) { const K = this.kinds[e.kind], g = K && K.wear && (K.wear[name] || K.geo); if (g && e.mesh.geometry !== g) { e.mesh.geometry = g; e.mesh.computeBoundingSphere(); } } }
    update(cam, k) {
      const h = this.size / 2;
      for (const c of this.built) {
        const d = Math.hypot(Math.max(0, Math.abs(cam.x - c.x) - h), Math.max(0, Math.abs(cam.z - c.z) - h));
        for (const e of c.list) e.mesh.visible = d < e.far * k;
      }
    }
  }

  class World {
    constructor(scene, map, seasons, quality) {
      this.scene = scene; this.map = map; this.seasons = seasons; this.q = quality;
      this.hash = new Map(); this.hour = 9; this.weather = 'clear'; this.grey = 0; this.greyTo = 0;
      this.fogC = new T.Color(); scene.fog = new T.Fog(0xcdeaf0, 200, 1500);
      this.hemi = new T.HemisphereLight(0xffffff, 0xffe0b0, 2); scene.add(this.hemi);
      const s = (this.sun = new T.DirectionalLight(0xffffff, 2)); s.castShadow = true;
      const c = s.shadow.camera; c.near = 1; c.far = 260; s.shadow.normalBias = 0.05; s.shadow.bias = -0.0008;
      scene.add(s, s.target); this.sunDir = new V3(0, 1, 0);
      this.tint = { value: new T.Color(1, 1, 1) };
      this.scatter = new Scatter(scene);
      this.setSeason('winter'); this.buildSky(); this.buildLand(); this.buildWater(); this.buildSnowfall(); this.setQuality(quality);
    }
    setQuality(q) {
      this.q = q; const s = this.sun.shadow, r = q.shadowRange, c = s.camera;
      this.sun.castShadow = q.shadows; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix();
      s.mapSize.setScalar(q.shadowSize); if (s.map) { s.map.dispose(); s.map = null; }
      this.setFog(); this.flakes.geometry.setDrawRange(0, q.flakes);
    }
    setFog() { const st = this.weather === 'storm', q = this.q, f = this.scene.fog; f.near = lerp(q.fogNear, st ? 2 : q.fogNear * 0.6, this.grey); f.far = lerp(q.fogFar * (this.S.haze || 1), st ? 175 : q.fogFar * 0.6 * (this.S.haze || 1), this.grey); f.near *= this.S.haze || 1; if (this.fogU) { this.fogU.uNear.value = f.near; this.fogU.uFar.value = f.far; } }

    // ---------------------------------------------------------------- season and weather
    setSeason(name) {
      this.season = name; const S = (this.S = this.seasons[name]);
      this.keys = S.hours.map((k) => ({ ...k, top: new T.Color(k.top), low: new T.Color(k.low), sun: new T.Color(k.sun), hs: new T.Color(k.hs), hg: new T.Color(k.hg) }));
      ST.snow.value = S.snow; this.grip = S.grip; this.scatter.dress(name); for (const f of this.onSeason || []) f(name, S); if (this.skyU) this.setHour(this.hour);
    }
    /** clear, flurries or storm */
    setWeather(w, now) { this.weather = w; this.greyTo = { clear: 0, flurries: 0.55, storm: 1 }[w]; if (now) { this.grey = this.greyTo; this.wetNow = true; } this.setFog(); }
    get temperature() { const [day, night] = this.S.temperature; return Math.round(lerp(day, night, clamp(Math.abs(this.hour - 14) / 9, 0, 1))) - (this.weather === 'storm' ? 2 : 0); }

    // ---------------------------------------------------------------- land
    buildLand() {
      const L = this.map.lake, R = 5200, sh = new T.Shape([new T.Vector2(-R, -R), new T.Vector2(R, -R), new T.Vector2(R, R), new T.Vector2(-R, R)]);
      sh.holes.push(new T.Path(L.map(([x, z]) => new T.Vector2(x, -z))));
      const land = new T.Mesh(new T.ShapeGeometry(sh).rotateX(-PI / 2), ST.groundMat({ color: 0x7ea04a, bare: 0.12 }));
      land.position.y = -0.045; land.receiveShadow = true; land.renderOrder = -5; // a little below the paving, so the two never flicker
      this.scene.add(land); this.land = land;
      // the edge of the land, down to the water
      const wall = ST.surface((u, v) => { const i = Math.round(u * L.length) % L.length; return [L[i][0], -0.03 - v * 5, L[i][1]]; }, L.length, 1);
      const w = new T.Mesh(merge([part(wall, 0x8d8a86, { ol: 0 })]), ST.worldMat({ side: T.DoubleSide })); this.scene.add(w);
    }
    /** a flat patch of paving, laid over the ground. pts: [[x, z], ...] */
    pad(pts, color = 0x8b8a90, bare = 0.62, layer = 1) {
      const X = pts.map((p) => p[0]), Z = pts.map((p) => p[1]); (this.lots = this.lots || []).push([Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]);
      const g = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-PI / 2), key = color + '|' + bare + '|' + layer;
      this.pads = this.pads || {}; (this.pads[key] = this.pads[key] || { color, bare, layer, g: [] }).g.push(g);
    }
    /** parking lots and plazas: shovelled, so cars grip */
    paved(x, z) { return this.lots.some((l) => x > l[0] && x < l[1] && z > l[2] && z < l[3]); }
    finishPads() {
      for (const k in this.pads) {
        const P = this.pads[k], pos = [], idx = []; let n = 0;
        for (const g of P.g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) pos.push(p.getX(i), 0, p.getZ(i)); for (const i of g.index.array) idx.push(i + n); n += p.count; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx);
        const m = new T.Mesh(g, ST.groundMat({ color: P.color, bare: P.bare, depthTest: false, polygonOffset: true, polygonOffsetFactor: -P.layer, polygonOffsetUnits: -P.layer * 2 }));
        m.position.y = -0.035 + P.layer * 0.009;
        m.receiveShadow = true; m.renderOrder = -5 + P.layer * 0.1; this.scene.add(m);
      }
      this.pads = {};
    }

    // ---------------------------------------------------------------- things to stand on and bump into
    /** box and circle colliders. top: how high it reaches (99 = a wall). base: how far off the ground it starts. */
    put(o, R) {
      for (let i = Math.floor((o.x - R) / HC); i <= Math.floor((o.x + R) / HC); i++) for (let j = Math.floor((o.z - R) / HC); j <= Math.floor((o.z + R) / HC); j++) {
        const k = i * 8192 + j; (this.hash.get(k) || this.hash.set(k, []).get(k)).push(o);
      }
      return o;
    }
    box(x, z, w, d, yaw = 0, top = 99, base = -1) { return this.put({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(yaw), s: Math.sin(yaw), top, base }, Math.hypot(w, d) / 2 + 1); }
    circ(x, z, r, top = 99, base = -1) { return this.put({ x, z, r, top, base }, r + 1); }
    near(x, z) { return this.hash.get(Math.floor(x / HC) * 8192 + Math.floor(z / HC)) || []; }
    static inside(o, x, z, pad = 0) {
      const dx = x - o.x, dz = z - o.z;
      return o.r !== undefined ? Math.hypot(dx, dz) < o.r + pad : Math.abs(dx * o.c - dz * o.s) < o.hw + pad && Math.abs(dx * o.s + dz * o.c) < o.hd + pad;
    }
    /** what you would stand on here: ground, road deck, or the top of something low. y: your feet now. */
    ground(x, z, y = 0) {
      const isle = this.map.isle(x, z); let h = this.map.inLake(x, z) ? -3.2 : isle === null ? 0 : isle; const d = this.map.deck(x, z, y); if (d !== null && d > h) h = d; if (z < this.map.foot) { const q = this.map.peak.height(x, z); if (q !== null && q > h) h = q; } h = this.yard(x, z, h);
      for (const o of this.near(x, z)) { if (o.off) continue; const t = o.top === 99 ? (o.r === undefined ? 13 : 8) : o.top; if (t > h && t <= y + 0.45 && World.inside(o, x, z, 0.12)) h = t; }
      return h;
    }
    /** the ramps of a skate park */
    yard(x, z, h) { const L = this.map.yards; if (L) for (const y of L) { const dx = x - y.x, dz = z - y.z; if (dx * dx + dz * dz < 700) { const q = y.height(x, z); if (q !== null && q > h) h = q; } } return h; }
    /** ground height for the camera: roads and land only */
    floorAt(x, z, y) { if (z < this.map.foot) return this.map.peak.height(x, z) || 0; const d = this.map.deck(x, z, y); return this.yard(x, z, Math.max(d === null ? -1.1 : d, this.map.inLake(x, z) ? -1.1 : Math.max(0, this.map.isle(x, z) || 0))); }
    /** lowest thing over your head */
    ceiling(x, z, y, r = 0.25) { let h = 99; for (const o of this.near(x, z)) if (!o.off && o.base > y + 0.3 && o.base < h && World.inside(o, x, z, r)) h = o.base; return h; }
    /** push a circle out of anything solid. Returns the last collider touched, or null. */
    resolve(p, r, y, tall = 1.7) {
      let hit = null;
      for (let it = 0; it < 2; it++) for (const o of this.near(p.x, p.z)) {
        if (o.off || y > o.top - 0.35 || y + tall < o.base) continue;
        const dx = p.x - o.x, dz = p.z - o.z;
        if (o.r !== undefined) { const d = Math.hypot(dx, dz), R = o.r + r; if (d < R && d > 1e-4) { p.x = o.x + (dx / d) * R; p.z = o.z + (dz / d) * R; hit = o; } continue; }
        const u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c, au = Math.abs(u), av = Math.abs(v);
        if (au >= o.hw + r || av >= o.hd + r) continue;
        let pu = 0, pv = 0;
        if (au > o.hw && av > o.hd) { const cu = au - o.hw, cv = av - o.hd, d = Math.hypot(cu, cv); if (d >= r) continue; pu = Math.sign(u) * (cu / d) * (r - d); pv = Math.sign(v) * (cv / d) * (r - d); }
        else if (o.hw + r - au < o.hd + r - av) pu = Math.sign(u || 1) * (o.hw + r - au); else pv = Math.sign(v || 1) * (o.hd + r - av);
        p.x += pu * o.c + pv * o.s; p.z += -pu * o.s + pv * o.c; hit = o;
      }
      return hit;
    }
    /** does a straight line pass through a wall? used by the camera */
    blocked(x, y, z, pad = 0.25) {
      const least = this.inside ? 0.2 : 0.4;
      for (const o of this.near(x, z)) { if (o.off || o.thin || (o.r !== undefined ? o.r < 0.8 : Math.min(o.hw, o.hd) < least)) continue; if (y < o.top && y > o.base && World.inside(o, x, z, pad)) return true; }
      const d = this.map.deck(x, z); return d !== null && d > 2 && Math.abs(y - (d - 0.7)) < 1;
    }

    // ---------------------------------------------------------------- lake, with ice along the shore
    buildWater() {
      this.fogU = { uFog: { value: this.fogC }, uNear: { value: 200 }, uFar: { value: 1500 } };
      const mat = new T.ShaderMaterial({
        uniforms: { uT: ST.time, uTint: this.tint, uSnow: ST.snow, ...this.fogU },
        vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `varying vec3 vW; uniform float uT, uSnow, uNear, uFar; uniform vec3 uTint, uFog; ${ST.NOISE}
          void main() {
            vec2 p = vW.xz; float dist = length(cameraPosition - vW); vec2 fl = vec2(uT * .35, uT * .22);
            float a = gn(p * .13 + fl * .3), b = gn(p * .31 - fl * .2 + 9.), w = a * .6 + b * .4;
            vec3 shal = vec3(.13, .5, .62), deep = vec3(.018, .18, .36);
            vec3 col = mix(shal, deep, smoothstep(.25, .7, w));
            float near = 1. - smoothstep(60., 260., dist);
            float s = gn(vec2(p.x * .22 + w * 2.4, p.y * .85) + fl * vec2(.8, 1.4));
            col = mix(col, shal * 1.35, smoothstep(.62, .66, s) * .45 * (.35 + .65 * near));
            col = mix(col, vec3(.86, .97, 1.), smoothstep(.83, .86, s) * .7 * near);
            float ice = gn(p * .045 + vec2(uT * .004, 0.)) * .75 + gn(p * .19) * .25;
            col = mix(col, mix(vec3(.72, .85, .93), vec3(.93, .96, 1.), step(.6, gn(p * .5))), smoothstep(.5, 1., uSnow) * smoothstep(.62, .635, ice));
            col *= uTint; col = mix(col, uFog, smoothstep(uNear, uFar, dist));
            gl_FragColor = vec4(col, 1.);
            #include <colorspace_fragment>
          }`,
      });
      const lake = new T.Mesh(new T.PlaneGeometry(3700, 2100).rotateX(-PI / 2), mat); lake.position.set(650, -1.1, 1400); this.scene.add(lake);
    }

    // ---------------------------------------------------------------- sky
    buildSky() {
      this.skyU = { top: { value: new T.Color() }, low: { value: new T.Color() }, sunC: { value: new T.Color() }, sun: { value: new V3() }, night: ST.night, uT: ST.time, uGrey: { value: 0 } };
      const sky = (this.sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: this.skyU,
        vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec3 vP; uniform vec3 top, low, sunC, sun; uniform float night, uT, uGrey; ${ST.NOISE}
          void main() {
            vec3 d = normalize(vP); float y = max(d.y, 0.);
            float w = gn(d.xz * 5. / (y + .35)) * .06;
            vec3 col = mix(low, top, pow(clamp(y * 1.35 + w, 0., 1.), .62));
            float s = dot(d, sun), day = 1. - night, open = 1. - uGrey;
            float ang = atan(d.x * sun.z - d.z * sun.x, d.y - sun.y);
            col += open * sunC * (pow(max(s, 0.), 24.) * .22 + smoothstep(.55, 1., s) * .1 * step(.5, fract(ang * 3.82))) * (.25 + .75 * day);
            col = mix(col, mix(vec3(.95, .96, 1.), vec3(1., .96, .8), day), open * smoothstep(.9975, .998, s));
            vec2 q = vec2(atan(d.z, d.x) * 60., d.y * 90.); float st = gh(floor(q)); vec2 f = fract(q) - .5;
            col += open * night * step(.985, st) * smoothstep(.22, .05, length(f)) * smoothstep(.05, .3, d.y) * (.6 + .4 * sin(uT * 2. + st * 900.));
            gl_FragColor = vec4(col, 1.);
            #include <colorspace_fragment>
          }`,
      }))); sky.renderOrder = -20; sky.frustumCulled = false; this.scene.add(sky);
      // clouds: flat-bottomed cotton with ink edges
      this.cloudMat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); this.clouds = [];
      const rnd = seeded(77), geos = [0, 1, 2].map((k) => { const P = [], n = 6 + k; for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, r = (0.62 + rnd() * 0.42) * (1 - Math.abs(u) * 0.85); P.push(part(G.blob(1, 2), 0xb9d6ec, { p: [u * 4.6, r * 0.62, (rnd() - 0.5) * 0.8], s: [r * 1.15, r, r], top: 0xffffff })); } return merge(P); });
      const ink = (this.cloudInk = new T.MeshBasicMaterial({ color: 0x55809f, side: T.BackSide, fog: false }));
      ink.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + onormal * .035;'); };
      for (let i = 0; i < 14; i++) {
        const m = new T.Mesh(geos[i % 3], this.cloudMat), s = 16 + rnd() * 20; m.add(new T.Mesh(geos[i % 3], ink)); m.scale.set(s, s * 0.7, s);
        m.userData = { a: rnd() * PI * 2, r: 380 + rnd() * 330, y: 130 + rnd() * 130, v: 0.0012 + rnd() * 0.002 }; this.clouds.push(m); this.scene.add(m);
      }
    }
    setHour(h) {
      h = Number.isFinite(h) ? ((h % 24) + 24) % 24 : 12; this.hour = h; const K = this.keys; let i = 1; while (i < K.length - 1 && K[i].h < h) i++;
      const a = K[i - 1], b = K[i], t = (h - a.h) / (b.h - a.h), U = this.skyU, n = lerp(a.n, b.n, t), gr = this.grey * 0.85;
      ST.night.value = Math.max(n, this.weather === 'storm' ? 0.35 * this.grey : 0);
      U.top.value.copy(a.top).lerp(b.top, t).lerp(_c.copy(GREY_TOP).multiplyScalar(1 - n * 0.82), gr); U.low.value.copy(a.low).lerp(b.low, t).lerp(_c.copy(GREY_LOW).multiplyScalar(1 - n * 0.78), gr); U.uGrey.value = this.grey;
      this.fogC.copy(U.low.value).lerp(U.top.value, 0.12); this.scene.fog.color.copy(this.fogC);
      this.sun.color.copy(a.sun).lerp(b.sun, t); this.sun.intensity = lerp(a.si, b.si, t) * (1 - 0.55 * this.grey); U.sunC.value.copy(this.sun.color);
      this.hemi.color.copy(a.hs).lerp(b.hs, t); this.hemi.groundColor.copy(a.hg).lerp(b.hg, t); this.hemi.intensity = lerp(a.hi, b.hi, t) * (1 + 0.22 * this.grey);
      const [u0, u1] = this.S.up, up = h > u0 && h < u1, k = up ? (h - u0) / (u1 - u0) : ((h + 24 - u1) % 24) / (24 - u1 + u0), el = Math.sin(k * PI) * 0.72 + 0.26, az = lerp(-1.15, 1.15, k);
      this.sunDir.set(-Math.sin(az), el, 0.66).normalize(); U.sun.value.copy(this.sunDir);
      this.tint.value.setRGB(1, 1, 1).lerp(_c.setRGB(0.24, 0.33, 0.62), n * 0.85).lerp(_c2.copy(U.low.value), 0.16);
      this.cloudMat.color.setRGB(1, 1, 1).lerp(_c.setRGB(0.24, 0.3, 0.55), n * 0.9).lerp(_c2.copy(U.low.value), 0.25 + 0.6 * this.grey); this.cloudInk.color.set(0x55809f).lerp(_c.set(0x141d3c), n);
      ST.atlas.mat.emissiveIntensity = ST.atlasE.mat.emissiveIntensity = ST.atlasU.mat.emissiveIntensity = ST.atlasV.mat.emissiveIntensity = ST.atlasS.mat.emissiveIntensity = ST.atlasD.mat.emissiveIntensity = ST.atlasP.mat.emissiveIntensity = 0.12 + 0.75 * ST.night.value; ST.fill.value = this.inside ? 0.1 : 0.36 * ST.night.value;
      if (this.inside) { // lamps, not sky
        ST.night.value = 0.3; this.sun.color.setRGB(...this.inside); this.sun.intensity = 1.15; this.hemi.color.setRGB(...this.inside); this.hemi.groundColor.setRGB(0.62, 0.5, 0.4); this.hemi.intensity = 1.9; this.sunDir.set(0.35, 1, 0.42).normalize(); this.scene.fog.color.set(0x1a1512); ST.atlas.mat.emissiveIntensity = 0.3;
      }
    }

    // ---------------------------------------------------------------- falling snow: round dots, like the drawing
    buildSnowfall() {
      const N = 6500, L = 46, p = new Float32Array(N * 3), r = seeded(5); for (let i = 0; i < N * 3; i++) p[i] = r() * L;
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
      this.snowU = { uT: ST.time, uCam: { value: new V3() }, uAmt: { value: 0 }, uH: { value: 800 }, uRain: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) }, uWind: { value: 0 }, uBig: { value: 1 } };
      this.flakes = new T.Points(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: this.snowU,
        vertexShader: `uniform float uT, uAmt, uH, uWind, uBig, uRain; uniform vec3 uCam; varying float vA;
          void main() {
            float id = fract(position.x * 7.13 + position.z * 3.7);
            vec3 q = position + vec3(uWind + sin(uT * .8 + position.y) * .7, -uT * mix(2.2 + id * 1.8, 17. + id * 5., uRain), uT * .5 + cos(uT * .7 + position.x) * .5);
            q = mod(q - uCam, ${L}.) - ${L / 2}. + uCam;
            vA = step(id, uAmt); vec4 mv = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv;
            float d = -mv.z; vA *= smoothstep(1., 3., d) * smoothstep(${L / 2}., ${L / 2 - 6}., d);
            gl_PointSize = uRain > .5 ? clamp(.62 * uH / max(d, .5), 6., uH * .2) : clamp((.055 + .075 * fract(id * 9.)) * uBig * uH / max(d, .5), 1.5, uH * .02);
          }`,
        fragmentShader: 'varying float vA; uniform vec3 uTint; uniform float uRain; void main() { if (vA < .02) discard; if (uRain > .5) { vec2 q = gl_PointCoord - .5; if (abs(q.x + q.y * .1) > .016 + .012 * q.y) discard; gl_FragColor = vec4(uTint * vec3(.84, .93, 1.), vA * .62); return; } if (length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(uTint, vA * .95); }',
      }));
      this.flakes.frustumCulled = false; this.flakes.renderOrder = 5; this.scene.add(this.flakes);
    }

    update(dt, cam, focus, height) {
      ST.time.value += dt; this.sky.position.copy(cam);
      if (Math.abs(this.grey - this.greyTo) > 0.002) { this.grey = ST.damp(this.grey, this.greyTo, 0.35, dt); this.setFog(); }
      const wetS = this.S.rain, A = wetS ? { clear: 0, flurries: 0.3, storm: 1 } : { clear: 0.05, flurries: 0.4, storm: 1 }; const amt = A[this.weather], U = this.snowU; U.uRain.value = wetS ? 1 : 0;
      { const to = wetS ? { clear: this.S.damp || 0.2, flurries: 0.62, storm: 1 }[this.weather] : 0; ST.wet.value = this.wetNow ? to : ST.damp(ST.wet.value, to, to > ST.wet.value ? 0.12 : 0.03, dt); this.wetNow = false; ST.rain.value = wetS && !this.inside ? U.uAmt.value : 0; ST.skyC.value.copy(this.fogC).lerp(this.skyU.top.value, 0.25); }
      U.uAmt.value = ST.damp(U.uAmt.value, wetS ? amt : amt * this.S.snow, 0.5, dt); const gale = this.weather === 'storm' ? this.grey : 0; U.uWind.value = (U.uWind.value + dt * (0.8 + 2.2 * U.uAmt.value + 6 * gale)) % 4600; U.uBig.value = 1 + 0.75 * gale; this.flakes.geometry.setDrawRange(0, Math.round(this.q.flakes * (1 + (this.q.flakes < 1000 ? 3 : 1.6) * gale))); U.uCam.value.copy(cam); U.uH.value = height; U.uTint.value.setScalar(1 - 0.3 * ST.night.value);
      const r = this.q.shadowRange, st = (r * 2) / this.q.shadowSize * 6, x = Math.round(focus.x / st) * st, z = Math.round(focus.z / st) * st;
      this.sun.target.position.set(x, focus.y, z); this.sun.position.set(x, focus.y, z).addScaledVector(this.sunDir, 130);
      for (const c of this.clouds) { const d = c.userData; d.a += d.v * dt; c.position.set(cam.x + Math.cos(d.a) * d.r, d.y + (cam.z < this.map.foot ? Math.max(0, cam.y - 30) : 0), cam.z + Math.sin(d.a) * d.r); c.rotation.y = -d.a + PI / 2; }
      this.scatter.update(cam, this.q.detail);
    }
  }
  /** which part of the year an act happens in */
  ST.seasonOf = (act) => (act > 2 ? 'summer' : act > 1 ? 'spring' : 'winter');
  ST.World = World; ST.Scatter = Scatter;
})();

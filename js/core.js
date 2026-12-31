/* STATUS: A Toronto Story - core helpers: maths, geometry merging, toon and ink-outline materials.
   Adapted from the engine of The Adventures of Yhellio. Every file hangs off one global, ST. */
(function () {
  'use strict';
  const T = THREE;
  // older phones cannot draw a round corner by themselves
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const ST = (window.ST = {});

  // ---------- maths ----------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  const dampAngle = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
  // small seeded generator so the world is the same every visit
  const seeded = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash2 = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise2 = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), u), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), u), v);
  };
  // piecewise curve through [[x, y], ...] with smooth easing between the keys
  const curve = (x, keys) => {
    if (x <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (x <= keys[i][0]) { const t = (x - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); return lerp(keys[i - 1][1], keys[i][1], t * t * (3 - 2 * t)); }
    }
    return keys[keys.length - 1][1];
  };
  Object.assign(ST, { clamp, lerp, damp, smooth, rand, pick, wrap, dampAngle, seeded, hash2, noise2, curve });

  // ---------- palette ----------
  ST.C = {
    ink: 0x2a170c, white: 0xf7f2e4, cream: 0xf3e3c6, red: 0xb9242c, maroon: 0x8f2c3a, orange: 0xf0792b, gold: 0xf3b429, navy: 0x1f3a5f, blue: 0x3f6fa8,
    wood: 0xa9662f, woodDk: 0x7c4522, brick: 0xb0563c, brickDk: 0x8a4030, stone: 0xb8ab97, concrete: 0xb9b6ae, grey: 0x8d8f92, dark: 0x3b3a3d, black: 0x232126,
    glass: 0x5fa3c6, steel: 0x9aa4ad, asphalt: 0x5d5b60, green: 0x2f7f4f,
  };
  ST.FONT = '"Grandstander","Baloo 2","Comic Sans MS",system-ui,sans-serif';
  ST.css = (hex) => '#' + hex.toString(16).padStart(6, '0');

  // ---------- geometry parts ----------
  const _m = new T.Matrix4(), _n = new T.Matrix3(), _q = new T.Quaternion(), _e = new T.Euler();
  const _v = new T.Vector3(), _s = new T.Vector3(), _p = new T.Vector3(), _c = new T.Color(), _c2 = new T.Color();

  /** Describe a piece of a merged mesh. top: second colour blended in towards the top; ol: outline weight; glow: lit at night; win: window pattern; snow: 0 keeps snow off. */
  ST.part = (geo, color, o = {}) => ({ geo, color, p: [0, 0, 0], r: [0, 0, 0], s: 1, bone: 0, ol: 1, top: null, ...o });

  // smoothed normals (for the outline), worked out once per source geometry
  const softNormals = (geo) => {
    if (geo.userData.soft) return geo.userData.soft;
    const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, sums = new Map(), keys = new Array(n), out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const k = (keys[i] = Math.round(P.getX(i) * 1500) + ',' + Math.round(P.getY(i) * 1500) + ',' + Math.round(P.getZ(i) * 1500));
      const s = sums.get(k) || sums.set(k, [0, 0, 0]).get(k);
      s[0] += N.getX(i); s[1] += N.getY(i); s[2] += N.getZ(i);
    }
    for (let i = 0; i < n; i++) { const s = sums.get(keys[i]), l = Math.hypot(s[0], s[1], s[2]) || 1; out[i * 3] = s[0] / l; out[i * 3 + 1] = s[1] / l; out[i * 3 + 2] = s[2] / l; }
    return (geo.userData.soft = out);
  };

  /** Merge parts into one geometry with vertex colours, outline normals, window data and (optionally) rigid skinning. */
  ST.merge = (parts, skinned) => {
    let nv = 0, ni = 0;
    for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), onr = new Float32Array(nv * 3), fac = skinned ? null : new Float32Array(nv * 4);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const si = skinned ? new Uint16Array(nv * 4) : null, sw = skinned ? new Float32Array(nv * 4) : null;
    let vo = 0, io = 0;
    for (const p of parts) {
      const gp = p.geo.attributes.position, gn = p.geo.attributes.normal, gc = p.geo.attributes.color, ge = p.geo.attributes.peri, n = gp.count, soft = softNormals(p.geo);
      if (typeof p.s === 'number') _s.setScalar(p.s); else _s.fromArray(p.s);
      _q.setFromEuler(_e.set(p.r[0], p.r[1], p.r[2], p.r[3] || 'YXZ'));
      _m.compose(_p.fromArray(p.p), _q, _s);
      if (p.m) _m.premultiply(p.m);
      _n.getNormalMatrix(_m);
      let bb = null;
      if (p.win) { if (!p.geo.boundingBox) p.geo.computeBoundingBox(); bb = p.geo.boundingBox; }
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) {
        const k = (vo + i) * 3;
        _v.fromBufferAttribute(gp, i).applyMatrix4(_m);
        pos[k] = _v.x; pos[k + 1] = _v.y; pos[k + 2] = _v.z;
        lo = Math.min(lo, _v.y); hi = Math.max(hi, _v.y);
        _v.fromBufferAttribute(gn, i).applyMatrix3(_n).normalize();
        nor[k] = _v.x; nor[k + 1] = _v.y; nor[k + 2] = _v.z;
        _v.set(soft[i * 3], soft[i * 3 + 1], soft[i * 3 + 2]).applyQuaternion(_q);
        if (p.m) _v.transformDirection(p.m);
        onr[k] = _v.x * p.ol; onr[k + 1] = _v.y * p.ol; onr[k + 2] = _v.z * p.ol;
        if (skinned) { si[(vo + i) * 4] = p.bone; sw[(vo + i) * 4] = 1; }
        else if (p.glow) fac[(vo + i) * 4] = -p.glow;
        else if (p.snow === 0) fac[(vo + i) * 4] = 0.25;
        else if (p.win) {
          const f = (vo + i) * 4, nx = gn.getX(i), ny = gn.getY(i), w = p.win;
          if (Math.abs(ny) < 0.7) {
            let u;
            if (ge) u = ge.getX(i) * w.nx; else if (w.round) { u = (Math.atan2(gp.getX(i), gp.getZ(i)) / (Math.PI * 2) + 0.5) * w.nx; } else if (Math.abs(nx) > 0.5) u = ((gp.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z)) * w.nz; else u = ((gp.getX(i) - bb.min.x) / (bb.max.x - bb.min.x)) * w.nx;
            fac[f] = w.style; fac[f + 1] = u; fac[f + 2] = ((gp.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)) * w.ny; fac[f + 3] = w.seed || 0;
          }
        }
      }
      _c.set(p.color);
      if (p.top !== null) _c2.set(p.top);
      for (let i = 0; i < n; i++) {
        const k = (vo + i) * 3, t = p.top !== null ? clamp((pos[k + 1] - lo) / (hi - lo || 1), 0, 1) : 0;
        col[k] = p.top !== null ? lerp(_c.r, _c2.r, t) : _c.r;
        col[k + 1] = p.top !== null ? lerp(_c.g, _c2.g, t) : _c.g;
        col[k + 2] = p.top !== null ? lerp(_c.b, _c2.b, t) : _c.b;
        if (gc) { col[k] *= gc.getX(i); col[k + 1] *= gc.getY(i); col[k + 2] *= gc.getZ(i); }
      }
      const flip = _m.determinant() < 0, gi = p.geo.index, c = gi ? gi.count : n;
      for (let i = 0; i < c; i += 3) {
        const a = gi ? gi.getX(i) : i, b = gi ? gi.getX(i + 1) : i + 1, d = gi ? gi.getX(i + 2) : i + 2;
        idx[io++] = vo + a; idx[io++] = vo + (flip ? d : b); idx[io++] = vo + (flip ? b : d);
      }
      vo += n;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.setAttribute('onormal', new T.BufferAttribute(onr, 3));
    if (fac) g.setAttribute('fac', new T.BufferAttribute(fac, 4));
    if (skinned) { g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
    g.setIndex(new T.BufferAttribute(idx, 1));
    return g;
  };

  /** Build a grid surface from f(u, v) -> [x, y, z], u and v in 0..1. */
  ST.surface = (f, nu, nv, flip) => {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(i / nu, 1 - j / nv); }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
      if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  // ---------- materials ----------
  const ramp = new T.DataTexture(new Uint8Array([150, 214, 255, 255]), 4, 1, T.RedFormat);
  ramp.minFilter = ramp.magFilter = T.NearestFilter;
  ramp.needsUpdate = true;
  ST.ramp = ramp;
  // values shared by every material: seconds, how dark it is, how much snow lies on things
  ST.time = { value: 0 };
  ST.night = { value: 0 };
  ST.snow = { value: 1 };
  // how wet the ground is, whether it is raining on it, and the sky it reflects
  ST.wet = { value: 0 };
  ST.rain = { value: 0 };
  ST.skyC = { value: new T.Color(0.7, 0.8, 0.9) };

  // a touch of paper grain
  const GRAIN = `#include <dithering_fragment>
    float yg = fract(sin(dot(floor(gl_FragCoord.xy * .6), vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor.rgb *= .955 + .06 * yg;`;

  const NOISE = `
    float gh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }`;
  ST.NOISE = NOISE;
  // puddles: a flat patch of sky with a dark rim, and rings where the rain lands. a, b: two noises of the same spot.
  const WET = `uniform float uWet, uRain, uT; uniform vec3 uSky;
    vec3 puddle(vec3 c, vec2 p, float a, float d) {
      float n = gn(p * .21 + 31.) * .78 + a * .22, th = mix(.9, .56, uWet), in1 = step(th, n) * step(.03, uWet); c *= 1. - .24 * uWet;
      vec3 sk = uSky * vec3(1.02, 1.04, 1.2) + .06 * step(.55, gn(p * vec2(.9, .25) + uT * .12));
      if (uRain > .02 && d < 34.) { vec2 q = p * 1.35, id = floor(q); float h = gh(id), t = fract(uT * 1.25 + h), r = length(fract(q) - .5 + (h - .5) * .35); sk += .3 * uRain * (1. - t) * step(abs(r - t * .42), .035); }
      c = mix(c, c * .72, step(th - .025, n) * step(.03, uWet)); return mix(c, sk, in1 * .8);
    }`;
  const wetU = (s) => { s.uniforms.uWet = ST.wet; s.uniforms.uRain = ST.rain; s.uniforms.uT = ST.time; s.uniforms.uSky = ST.skyC; };

  // leaves and thin things that would block the camera's view dissolve into dots
  const CLEAR = (v) => `float cd = length(${v}); if (cd < 5.2 && length(${v}.xy) < cd * .7 && fract(dot(floor(gl_FragCoord.xy), vec2(.7549, .5698))) > smoothstep(3.6, 5.2, cd)) discard;\n`;

  ST.fill = { value: 0 }; // a soft light on people after dark, so faces stay readable
  ST.toon = (o = {}) => {
    const m = new T.MeshToonMaterial({ gradientMap: ramp, vertexColors: true, ...o });
    m.onBeforeCompile = (s) => { s.uniforms.uFill = ST.fill; s.fragmentShader = 'uniform float uFill;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uFill * vec3(1.08, 1., .92);').replace('#include <dithering_fragment>', GRAIN); };
    m.customProgramCacheKey = () => 'st-toon';
    return m;
  };

  /** Flat ground: patches of colour, and snow that thins out near walls and roads. o.bare: how much of it people have shovelled (0..1). */
  ST.groundMat = (o = {}) => {
    const { bare = 0, ...rest } = o;
    const m = new T.MeshToonMaterial({ gradientMap: ramp, ...rest });
    m.onBeforeCompile = (s) => {
      s.uniforms.uSnow = ST.snow; wetU(s);
      s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = `varying vec3 vW; uniform float uSnow; ${NOISE} ${WET}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float ga = gn(vW.xz * .5) * .6 + gn(vW.xz * 1.7) * .4, gb = gn(vW.xz * .045 + 7.);
        diffuseColor.rgb *= .94 + .11 * step(.52, ga) - .05 * step(ga, .3);
        vec3 snowC = mix(vec3(.80, .86, .97), vec3(.90, .93, .98), step(.42, gb * .7 + ga * .3)) - .05 * step(ga, .28);
        float melt = 1. - uSnow, md = gn(vW.xz * .09 + 21.) * .7 + ga * .3;
        ${bare > 0.3 ? 'diffuseColor.rgb = puddle(diffuseColor.rgb, vW.xz, ga, length(vViewPosition));' : 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .2, .13), .62 * step(.03, uWet) * step(mix(.8, .6, uWet), md));'}
        snowC = mix(snowC, vec3(.68, .67, .66), melt * .45);
        diffuseColor.rgb = mix(diffuseColor.rgb, snowC, min(1., uSnow * 4.) * smoothstep(${(bare - 0.12).toFixed(2)} + melt * .74, ${(bare + 0.04).toFixed(2)} + melt * .64, ga * .7 + gb * .3));`)
        .replace('#include <dithering_fragment>', GRAIN);
    };
    m.customProgramCacheKey = () => 'st-ground' + bare;
    return m;
  };

  /** Roads. The "side" attribute runs from 0 (middle) to 1 (gutter), so snow and slush can collect at the edges. */
  ST.roadMat = (o = {}) => {
    const m = new T.MeshToonMaterial({ gradientMap: ramp, vertexColors: true, side: T.DoubleSide, ...o });
    m.onBeforeCompile = (s) => {
      s.uniforms.uSnow = ST.snow; s.uniforms.uNight = ST.night; wetU(s);
      s.vertexShader = 'attribute float side; varying float vS; varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = side; vW = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = `varying float vS; varying vec3 vW; uniform float uSnow, uNight; ${NOISE} ${WET}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float ra = gn(vW.xz * .8), rb = gn(vW.xz * .11 + 3.);
        diffuseColor.rgb *= .95 + .09 * step(.55, ra) - .05 * step(rb, .3);
        diffuseColor.rgb = puddle(diffuseColor.rgb, vW.xz, ra, length(vViewPosition));
        if (vS >= 0.) {
          float sl = smoothstep(.83, .9, vS + (ra - .5) * .2) * step(vS, 1.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.55, .56, .6), vec3(.86, .89, .95), step(.93, vS + (ra - .5) * .14)), sl * smoothstep(.1, 1., uSnow));
        }`).replace('#include <dithering_fragment>', GRAIN);
    };
    m.customProgramCacheKey = () => 'st-road';
    return m;
  };

  /** Everything built: vertex colours, painted windows that light up at night, glowing signs, and snow on whatever faces up.
      o.snow: 0 keeps this material clear of snow (moving cars). o.near: dissolve when it blocks the camera. */
  ST.worldMat = (o = {}) => {
    const { near, snow = 1, ...rest } = o;
    const m = new T.MeshToonMaterial({ gradientMap: ramp, vertexColors: true, ...rest });
    m.onBeforeCompile = (s) => {
      s.uniforms.uNight = ST.night; s.uniforms.uSnow = ST.snow;
      s.vertexShader = 'attribute vec4 fac;\nvarying vec4 vFac; varying float vUp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vFac = fac; vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wn = mat3(instanceMatrix) * wn;
        #endif
        vUp = normalize(mat3(modelMatrix) * wn).y;`);
      s.fragmentShader = `varying vec4 vFac; varying float vUp; uniform float uNight, uSnow;
        float yhh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }\n` + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 yhG = vec3(0.);
          if (vFac.x > .5) {
            vec2 f = fract(vFac.yz), id = floor(vFac.yz), w = fwidth(vFac.yz) * .7;
            vec2 lo = vec2(.18, .2), hi = vec2(.82, .82);
            if (vFac.x > 4.5) { lo = vec2(.06, .06); hi = vec2(.94, .94); }
            else if (vFac.x > 3.5) { lo = vec2(.1, .1); hi = vec2(.9, .68); }
            else if (vFac.x > 2.5) { lo = vec2(-.2, .3); hi = vec2(1.2, .88); }
            else if (vFac.x > 1.5) { lo = vec2(.27, .24); hi = vec2(.73, .78); }
            vec2 a = smoothstep(lo - w, lo + w, f) * (1. - smoothstep(hi - w, hi + w, f));
            float full = (min(hi.x, 1.) - max(lo.x, 0.)) * (hi.y - lo.y);
            float mm = mix(full, a.x * a.y, clamp(1.3 - max(w.x, w.y) * 2.2, 0., 1.)), r = yhh(id + floor(vFac.w + .5) * 7.3);
            vec3 g = mix(vec3(.07, .2, .33), vec3(.3, .58, .74), clamp(fract(r * 3.7) * .55 + f.y * .45, 0., 1.));
            diffuseColor.rgb = mix(diffuseColor.rgb, g, mm * .94);
            yhG = mix(vec3(1., .66, .25), vec3(.75, .9, 1.), step(.86, fract(r * 9.1))) * mm * step(.52, r) * uNight * .85;
          } else if (vFac.x < -.01) yhG = diffuseColor.rgb * -vFac.x * (.2 + .8 * uNight);
          ${snow ? 'else if (vFac.x < .1) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.88, .92, .98), smoothstep(.5, 1., uSnow) * smoothstep(.5, .72, vUp));' : ''}`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += yhG;')
        .replace('#include <dithering_fragment>', GRAIN);
      if (near) s.fragmentShader = s.fragmentShader.replace('void main() {', 'void main() {\n' + CLEAR('vViewPosition'));
    };
    m.customProgramCacheKey = () => 'st-world' + (near ? 'n' : '') + (snow ? 's' : '');
    return m;
  };

  /** Ink line: the same mesh drawn inside-out and pushed along its smoothed normals. grow keeps far lines visible. */
  ST.ink = (width = 0.03, grow = 0.17, lo = 0.5, hi = 2.4, near = false) => {
    const m = new T.MeshBasicMaterial({ color: ST.C.ink, side: T.BackSide });
    m.onBeforeCompile = (s) => {
      s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `vec4 ip = vec4(position, 1.);
         #ifdef USE_INSTANCING
           ip = instanceMatrix * ip;
         #endif
         float od = -(modelViewMatrix * ip).z;
         vec3 transformed = position + onormal * ${width.toFixed(4)} * clamp(od * ${grow.toFixed(4)}, ${lo.toFixed(3)}, ${hi.toFixed(3)});`);
      if (near) {
        s.vertexShader = 'varying vec3 vCl;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCl = mvPosition.xyz;');
        s.fragmentShader = 'varying vec3 vCl;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n' + CLEAR('vCl'));
      }
    };
    m.customProgramCacheKey = () => 'st-ink' + [width, grow, lo, hi, near];
    return m;
  };
  ST.mat = {
    solid: ST.toon(), world: ST.worldMat(), car: ST.worldMat({ snow: 0 }), leaf: ST.worldMat({ near: true }),
    ink: ST.ink(0.03), inkThin: ST.ink(0.014, 0.2, 0.7, 3), inkCar: ST.ink(0.026, 0.1, 0.8, 4), inkBig: ST.ink(0.05, 0.05, 0.7, 7), leafInk: ST.ink(0.05, 0.05, 0.7, 7, true),
  };

  /** Merged toon mesh plus its outline. */
  /** cut one big mesh into squares, so the graphics card can skip the ones you are not looking at */
  ST.tiles = (mesh, size) => {
    const g = mesh.geometry, P = g.attributes.position, I = g.index, A = Object.entries(g.attributes), cells = new Map(), out = [];
    for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), k = Math.floor((P.getX(a) + P.getX(b) + P.getX(c)) / 3 / size) + ',' + Math.floor((P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3 / size), L = cells.get(k) || cells.set(k, []).get(k); L.push(a, b, c); }
    for (const L of cells.values()) {
      const to = new Map(), from = [], idx = L.map((v) => { let n = to.get(v); if (n === undefined) { n = from.length; to.set(v, n); from.push(v); } return n; }), q = new T.BufferGeometry();
      for (const [k, at] of A) { const w = at.itemSize, src = at.array, arr = new src.constructor(from.length * w); from.forEach((v, n) => { for (let j = 0; j < w; j++) arr[n * w + j] = src[v * w + j]; }); q.setAttribute(k, new T.BufferAttribute(arr, w, at.normalized)); }
      q.setIndex(idx); q.computeBoundingSphere(); const m = new T.Mesh(q, mesh.material); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder; m.userData = { ...mesh.userData }; out.push(m);
    }
    g.dispose(); return out;
  };
  ST.inked = (parts, o = {}) => {
    const geo = Array.isArray(parts) ? ST.merge(parts) : parts;
    const mesh = new T.Mesh(geo, o.mat || ST.mat.world);
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
    if (o.outline !== false) mesh.add(new T.Mesh(geo, o.ink || ST.mat.ink));
    return mesh;
  };

  // ---------- canvas textures ----------
  ST.canvas = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.lineCap = g.lineJoin = 'round';
    draw(g, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  /** Every sign in the city shares one texture, so a block of shops costs one draw call instead of twenty. */
  ST.Atlas = class {
    constructor(size = 2048, tall = 4096) {
      this.size = size; this.tall = tall; this.y = 0; this.rows = []; this.memo = new Map();
      const c = (this.c = document.createElement('canvas')); c.width = size; c.height = tall; this.g = c.getContext('2d');
      this.tex = new T.CanvasTexture(c); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
      this.mat = new T.MeshToonMaterial({ map: this.tex, gradientMap: ramp, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: 0 });
    }
    /** returns [u0, v0, u1, v1] for a w x h metre board */
    add(text, w, h, o = {}) {
      const a = w / h, shape = a > 3 ? Math.round(a) : Math.round(a * 4) / 4; // boards of nearly the same shape share a picture
      const key = [text, shape, o.bg, o.fg, o.edge, o.border].join('|');
      if (this.memo.has(key)) return this.memo.get(key);
      let px = o.px || (h < 1.3 ? Math.max(96, 46 / h) : 40); while (w * px > 340 || h * px > 124) px *= 0.9;
      let W = Math.max(16, Math.round(w * px)), H = Math.max(12, Math.round(h * px));
      let row = this.rows.find((q) => q.h >= H && q.h < H * 1.35 + 6 && q.x + W + 4 <= this.size);
      if (!row) { if (this.y + H + 4 > this.tall) row = this.rows.find((q) => q.h >= H && q.x + W + 4 <= this.size); else { row = { x: 0, y: this.y, h: H + 2 }; this.y += H + 6; this.rows.push(row); } }
      if (!row) { // no room at this size: paint it smaller, wherever the most of it fits
        const left = this.tall - this.y - 6; if (left > 14) { row = { x: 0, y: this.y, h: left + 2 }; this.y = this.tall; this.rows.push(row); }
        let s = 0; row = null; for (const q of this.rows) { const f = Math.min(1, (q.h - 2) / H, (this.size - 4 - q.x) / W); if (f > s + 0.02 || (f > s - 0.02 && row && q.h < row.h)) { s = f; row = q; } }
        if (s < 0.12) { console.warn('Sign atlas is full:', text); return [0, 0, 0.01, 0.01]; } W = Math.max(8, Math.floor(W * s)); H = Math.max(6, Math.floor(H * s));
      }
      const g = this.g, x = row.x, y = row.y;
      g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); paintSign(g, text, W, H, o); g.restore();
      row.x += W + 4; this.tex.needsUpdate = true;
      const s = this.size, t = this.tall, uv = [(x + 0.5) / s, 1 - (y + H - 0.5) / t, (x + W - 0.5) / s, 1 - (y + 0.5) / t];
      this.memo.set(key, uv);
      return uv;
    }
  };
  const paintSign = (g, text, W, H, o) => {
    const b = o.border === 0 ? 0 : Math.max(2, H * 0.05), lines = text.split('\n');
    g.fillStyle = o.edge || '#2a170c'; g.fillRect(0, 0, W, H);
    g.fillStyle = o.bg || '#fbf1d8'; g.fillRect(b, b, W - b * 2, H - b * 2);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.fg || '#2a170c';
    const lh = (H - b * 2) / lines.length;
    lines.forEach((l, i) => {
      let size = lh * (o.size || 0.72); g.font = `900 ${size}px ${ST.FONT}`;
      const m = g.measureText(l).width; if (m > W * 0.88) { size *= (W * 0.88) / m; g.font = `900 ${size}px ${ST.FONT}`; }
      g.fillText(l, W / 2, b + lh * (i + 0.5) + size * 0.06);
    });
  };
  ST.paintSign = paintSign;
  /** "the truck", but "The Apology" stays as it is */
  ST.the = (n) => (/^the /i.test(n) ? n : 'the ' + n);

  // ---------- shared geometry shortcuts ----------
  const cache = {}, memo = (k, f) => cache[k] || (cache[k] = f());
  const G = (ST.g = {
    box: (w, h, d) => memo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)),
    ball: (r = 1, a = 16, b = 12) => memo(`s${r},${a},${b}`, () => new T.SphereGeometry(r, a, b)),
    torus: (r = 0.3, t = 0.1, a = 8, b = 16) => memo(`t${r},${t},${a},${b}`, () => new T.TorusGeometry(r, t, a, b)),
    dome: (a = 24, b = 8) => memo(`d${a},${b}`, () => new T.SphereGeometry(1, a, b, 0, Math.PI * 2, 0, Math.PI / 2)),
    cyl: (a, b, h, n = 14, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, n, 1, open)),
    cone: (r, h, n = 10) => memo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n)),
    pill: (r, l, a = 4, b = 10) => memo(`p${r},${l},${a},${b}`, () => new T.CapsuleGeometry(r, l, a, b)),
    ring: (r, t, a = 8, b = 24, arc = Math.PI * 2) => memo(`t${r},${t},${a},${b},${arc}`, () => new T.TorusGeometry(r, t, a, b, arc)),
    blob: (r = 1, d = 2) => memo(`i${r},${d}`, () => {
      const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); }
      return g;
    }),
    /** box with rounded upright corners. "peri" is how far round the outside each point is, so windows wrap neatly. */
    rbox: (w, h, d, r = 0.6, n = 4) => memo(`r${w},${h},${d},${r},${n}`, () => {
      const P = [], L = []; r = Math.min(r, w / 2 - 0.01, d / 2 - 0.01);
      [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, q]) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); P.push([sx * (w / 2 - r) + c * r, sz * (d / 2 - r) + s * r, c, s]); } });
      P.push(P[0]); let t = 0; P.forEach((p, i) => { if (i) t += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); L.push(t); });
      const pos = [], nor = [], per = [], idx = [], m = P.length;
      P.forEach((p, i) => { for (const y of [-h / 2, h / 2]) { pos.push(p[0], y, p[1]); nor.push(p[2], 0, p[3]); per.push(L[i] / t); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
      for (const y of [1, -1]) { const k = pos.length / 3; pos.push(0, (y * h) / 2, 0); nor.push(0, y, 0); per.push(0); P.forEach((p) => { pos.push(p[0], (y * h) / 2, p[1]); nor.push(0, y, 0); per.push(0); }); for (let i = 1; i < m; i++) y > 0 ? idx.push(k, k + i + 1, k + i) : idx.push(k, k + i, k + i + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('peri', new T.Float32BufferAttribute(per, 1)); g.setIndex(idx); g.userData.around = t; return g;
    }),
    // gable roof: 1 wide (x), 1 high, 1 long (z), sitting on y = 0
    gable: () => memo('gable', () => {
      const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    }),
    // gambrel barn roof
    gambrel: () => memo('gambrel', () => {
      const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.34, 0.62); s.lineTo(0, 1); s.lineTo(-0.34, 0.62); s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    }),
  });

  /** Kit: a tiny modelling kit. Shapes are placed with y at their base, inside nested transforms. dry: only paint the signs and
      work out positions, make no shapes. */
  ST.Kit = class {
    constructor(dry) { this.dry = dry; this.parts = []; this.m = new T.Matrix4(); this.stack = []; this.signs = []; this.extra = new T.Group(); this.n = 0; }
    at(x, y, z, ry, fn) {
      this.stack.push(this.m.clone());
      this.m.multiply(new T.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(this); this.m.copy(this.stack.pop());
      return this;
    }
    put(geo, color, o) { if (!this.dry) this.parts.push(ST.part(geo, color, { ...o, m: this.m.clone() })); return this; }
    box(x, y, z, w, h, d, color, o = {}) {
      let win = null;
      if (o.win) { const [style, du, dv] = o.win; win = { style, nx: Math.max(1, Math.round(w / du)), nz: Math.max(1, Math.round(d / du)), ny: Math.max(1, Math.round(h / (dv || du))), seed: this.n++ }; }
      return this.put(G.box(1, 1, 1), color, { ...o, win, p: [x, y + h / 2, z], s: [w, h, d] });
    }
    /** a box with rounded upright corners */
    rbox(x, y, z, w, h, d, r, color, o = {}) {
      const g = G.rbox(w, h, d, r), win = o.win ? { style: o.win[0], nx: Math.max(3, Math.round(g.userData.around / o.win[1])), ny: Math.max(1, Math.round(h / (o.win[2] || o.win[1]))), seed: this.n++ } : null;
      return this.put(g, color, { ...o, win, p: [x, y + h / 2, z] });
    }
    cyl(x, y, z, a, b, h, color, o = {}) {
      const win = o.win ? { style: o.win[0], nx: Math.max(3, Math.round((Math.PI * (a + b)) / o.win[1])), ny: Math.max(1, Math.round(h / (o.win[2] || o.win[1]))), round: true, seed: this.n++ } : null;
      return this.put(G.cyl(a, b, h, o.n || 12, o.open), color, { ...o, win, p: [x, y + h / 2, z] });
    }
    cone(x, y, z, r, h, color, o = {}) { return this.put(G.cone(r, h, o.n || 10), color, { ...o, p: [x, y + h / 2, z] }); }
    ball(x, y, z, r, color, o = {}) { return this.put(o.lo ? G.blob(1, 1) : G.ball(1, 14, 10), color, { ...o, p: [x, y, z], s: r }); }
    dome(x, y, z, r, color, o = {}) { return this.put(G.dome(o.n || 24, 8), color, { ...o, p: [x, y, z], s: r }); }
    roof(x, y, z, w, h, d, color, o = {}) { return this.put(o.barn ? G.gambrel() : G.gable(), color, { ...o, p: [x, y, z], s: [w, h, d] }); }
    /** a bar between two points */
    bar(a, b, r, color, o = {}) {
      if (this.dry) return this;
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
      const m = new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1));
      this.parts.push(ST.part(o.sq ? G.box(r * 2, L, r * 2) : G.cyl(r, r, L, o.n || 7), color, { ...o, m: this.m.clone().multiply(m) }));
      return this;
    }
    /** lettering on a board, facing local +z. All signs in a kit become one mesh. */
    sign(text, x, y, z, w, h, o = {}) {
      const m = this.m.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(o.rx || 0, o.ry || 0, 0, 'YXZ')).setPosition(x, y, z));
      const uv = ST.atlas.add(text, w, h, o); if (!this.dry) this.signs.push({ uv, w, h, m });
      return this;
    }
    /** world position of a local point */
    pt(x, y, z) { return new T.Vector3(x, y, z).applyMatrix4(this.m); }
    get yaw() { return Math.atan2(this.m.elements[8], this.m.elements[10]); }
    build(o = {}) {
      const g = new T.Group();
      if (this.parts.length) g.add(ST.inked(this.parts, { ink: ST.mat.inkBig, ...o }));
      if (this.signs.length) {
        const pos = [], nor = [], uv = [], idx = [], v = new T.Vector3(), n = new T.Vector3();
        this.signs.forEach((s, i) => {
          n.set(0, 0, 1).transformDirection(s.m);
          for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
            v.set((a - 0.5) * s.w, (b - 0.5) * s.h, 0).applyMatrix4(s.m); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z);
            uv.push(a ? s.uv[2] : s.uv[0], b ? s.uv[3] : s.uv[1]);
          }
          idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
        });
        const q = new T.BufferGeometry();
        q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(idx);
        g.add(new T.Mesh(q, ST.atlas.mat));
      }
      g.add(this.extra); this.parts = []; this.signs = [];
      return g;
    }
  };
})();

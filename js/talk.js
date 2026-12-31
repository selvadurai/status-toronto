/* Conversations. Story lines cut between the people talking; chatter while you drive just plays over the top. */
(function () {
  'use strict';
  const T = THREE, ST = window.ST, { clamp } = ST, V3 = T.Vector3, _a = new V3(), _b = new V3(), PI = Math.PI;
  class Talk {
    constructor(G) { this.G = G; this.queue = []; this.now = null; G.talk = (ids, o) => this.talk(ids, o); G.chat = (ids, o) => this.chat(ids, o); G.chatRaw = (...a) => this.raw(...a); G.advance = () => this.advance(); G.hush = () => this.hush(); G.hushChat = () => this.hush(true); }
    get line() { return this.G.data.dialogue.lines; }
    make(ids) { return ids.map((id) => { const l = this.line[id]; if (!l) console.error('No line called ' + id); return { id, who: l[0], text: l[1], mood: l[2] }; }); }

    // ---------------------------------------------------------------- three ways to speak
    /** stop and listen. cam: 'face', 'tower', 'none' or nothing for the usual cuts. phone: who is on the line. */
    talk(ids, o = {}) { const G = this.G; if (G.player.car && !o.force) return this.chat(ids, o); this.hush(true); if (this.now) this.finish(); G.locked = true; document.body.classList.add('scene'); G.ui.shelve(); if (o.phone) G.player.arms = 'call'; return new Promise((ok) => { this.now = G.dlg = { lines: this.make(ids), i: -1, t: 0, dur: 0, lock: true, ok, o }; G.skip = o.noSkip ? G.skip : () => this.skip(); if (!o.noSkip && ids.length > 1) document.getElementById('skip').hidden = false; this.next(); }); }
    /** talk over whatever is going on. soft: only if nobody else is speaking */
    chat(ids, o = {}) { if (o.soft && (this.now || this.queue.length)) return Promise.resolve(); return new Promise((ok) => { this.queue.push({ lines: this.make(ids), i: -1, t: 0, dur: 0, lock: false, ok, o }); if (!this.now) this.pull(); }); }
    /** a line that is not in the story: customers and kitchen staff */
    raw(id, who, text, mood, person, name) { if (this.now && this.now.lock) return Promise.resolve(); return new Promise((ok) => { this.queue.push({ lines: [{ id, who, text, mood, person, name, voice: person && person.voice }], i: -1, t: 0, dur: 0, lock: false, ok, o: {} }); if (!this.now) this.pull(); }); }
    pull() { const n = this.queue.shift(); if (!n) return; this.now = this.G.dlg = n; this.next(); }

    // ---------------------------------------------------------------- one line after another
    char(who, L) { const G = this.G; if (L && L.person) return L.person.char; if (who === 'pankaj') return G.player.char; const p = this.person(who); return p && p.char; }
    person(who) { const A = this.G.people.actors; return A[who] || Object.values(A).find((p) => p.look === who); }
    next() {
      const G = this.G, D = this.now; D.i++; if (D.i >= D.lines.length) { this.finish(); return; } const L = D.lines[D.i], v = G.voice.line(L.id, { ...L, who: L.voice || L.who }), c = this.char(L.who, L); D.t = 0; D.dur = Math.max(v.dur + 0.4, 0.9 + L.text.length * 0.052); if (c) c.speak(v.dur, L.mood); if (this.last && this.last !== c) this.last.talking = 0; this.last = c; G.ui.sub(L.who, L.text, !D.lock, D.o.phone && L.who === 'pankaj' ? '' : D.o.tag, L.name); G.sound.hush(!!v.clip); if (D.lock && D.o.cam !== 'none') this.frame(L, D); this.pose(L, D);
    }
    finish() { const G = this.G, D = this.now; this.now = G.dlg = null; G.voice.hush(); G.ui.unsub(); G.sound.hush(false); if (this.last) { this.last.talking = Math.min(this.last.talking || 0, 0.05); this.last = null; } if (D) { for (const p of D.used || []) if (!p.gone && p.talkArms) { p.char.pose.arms = p.talkArms; p.talkArms = null; } if (D.lock) { if (!D.o.hold) { G.locked = false; document.body.classList.remove('scene'); if (D.o.cam !== 'none') G.rig.release(false); } G.player.lookAt = null; if (['talk', 'wide', 'hands', 'cross', 'call'].includes(G.player.arms)) G.player.arms = null; if (!D.o.noSkip) { G.skip = null; document.getElementById('skip').hidden = true; } } D.ok(); } if (!this.now && this.queue.length) this.pull(); }
    advance() { const D = this.now; if (!D || !D.lock || D.t < 0.18 || this.G.paused) return; this.G.voice.hush(); this.G.sound.play('ui', { v: 0.5 }); this.next(); }
    skip() { const D = this.now; if (!D) return; D.i = D.lines.length; this.finish(); }
    /** stop talking. chatOnly leaves a story scene alone. */
    hush(chatOnly) { const q = this.queue.splice(0); for (const c of q) c.ok(); if (this.now && !(chatOnly && this.now.lock)) this.finish(); }
    update(dt) { const D = this.now; if (!D) return; D.t += dt; if (D.t > D.dur && (this.G.opt.auto || !D.lock)) this.next(); }

    // ---------------------------------------------------------------- bodies and cameras
    pose(L, D) {
      const G = this.G, P = G.player, sp = L.who === 'pankaj' ? null : L.person || this.person(L.who); if (!D.lock) return; const A = { yell: 'wide', shock: 'hands', laugh: 'hipsy', smug: 'cross', cold: 'cross' }[L.mood] || 'talk'; D.used = D.used || new Set(); if (sp) { if (!D.o.phone) { this.apart(P, sp); P.lookAt = sp.pos; sp.face(P.pos.x, P.pos.z); } if (!sp.talkArms) sp.talkArms = sp.char.pose.arms || 'swing'; D.used.add(sp); if (!['lap', 'phone', 'cup'].includes(sp.talkArms)) sp.char.pose.arms = A; this.other = sp; } else if (this.other && !this.other.gone && this.other.talkArms) this.other.char.pose.arms = this.other.talkArms;
      if (D.o.phone) P.arms = 'call'; else if (!P.carry && L.who === 'pankaj') P.arms = A; else if (P.arms && !P.carry) P.arms = null;
    }
    /** talking, not hugging: if the hero is standing inside the other one, one step back */
    apart(P, sp) { const x = P.pos.x - sp.pos.x, z = P.pos.z - sp.pos.z, d = Math.hypot(x, z), W = this.G.world; if (P.car || d > 0.62 || Math.abs(P.pos.y - sp.pos.y) > 0.9 || P.char.pose.sit || sp.char.pose.sit) return; const a0 = d > 0.02 ? Math.atan2(x, z) : sp.yaw; for (const q of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2]) { const nx = sp.pos.x + Math.sin(a0 + q) * 0.85, nz = sp.pos.z + Math.cos(a0 + q) * 0.85; if (W.blocked(nx, P.pos.y + 0.6, nz, 0.25)) continue; P.pos.x = nx; P.pos.z = nz; return; } }
    /** is there a clear line from the camera to a face? */
    clear(from, to, room = 0.12) { const W = this.G.world, R = this.G.indoors; if (R && (from.x < R.x0 + 0.2 || from.x > R.x1 - 0.2 || from.z < R.z0 + 0.2 || from.z > R.z1 - 0.2)) return false; for (let k = 0; k <= 1; k += 0.12) { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k, z = from.z + (to.z - from.z) * k; if (W.blocked(x, y, z, room > 0.12 ? 0.12 + (room - 0.12) * (1 - k) : 0.12)) return false; for (const v of this.G.fleet.list) if (y < v.pos.y + v.spec.size[2] && v.gap(x, z) < 0.15) return false; } return true; }
    /** nobody's head in the lens, and no stranger standing in the way */
    faces(from, to) { const G = this.G, L = [G.player, ...Object.values(G.people.actors), ...G.people.list], dx = to.x - from.x, dz = to.z - from.z, l = Math.hypot(dx, dz) || 1; for (const p of L) { if (!p || p.gone || !p.pos || p.pos.y > from.y + 1) continue; const x = p.pos.x - from.x, z = p.pos.z - from.z, f = (x * dx + z * dz) / l, s = Math.abs(x * dz - z * dx) / l; if (Math.hypot(x, z) < 1) return false; if (f > 0 && f < l - 0.45 && s < 0.34) return false; } return true; }
    /** a story scene: is this stranger in front of the lens, or so close to somebody who is talking that you cannot tell whose arm it is? */
    aside() {
      const G = this.G, D = this.now; if (!D || !D.lock || !G.rig.shotData || G.player.car) return null; const c = G.cam.position, l = G.rig.look, dx = l.x - c.x, dz = l.z - c.z, L = Math.hypot(dx, dz) || 1, A = [G.player.pos]; if (!D.o.phone && this.other && !this.other.gone) A.push(this.other.pos);
      return (x, y, z) => { for (const a of A) if (Math.abs(a.y - y) < 1.5 && Math.hypot(a.x - x, a.z - z) < 1.5) return true; if (Math.abs(y - A[0].y) > 2.5) return false; const u = x - c.x, v = z - c.z, f = (u * dx + v * dz) / L, w = Math.abs(u * dz - v * dx) / L; return f > -0.4 && f < L + 0.7 && w < (f < 1.8 ? 1.3 : 0.95); };
    }
    /** just before the picture is drawn */
    veil() { const f = (this.out = this.aside()); if (f) for (const p of this.G.people.list) if (!p.actor && !p.foe && !p.cop && !p.dead && f(p.pos.x, p.pos.y, p.pos.z)) p.char.root.visible = false; }
    shot(from, look, fov = 40, sec = 7, push = 0.12) { const f = from.clone(), l = look.clone(), t = f.clone().lerp(l, push); this.G.rig.shot({ from: [f.x, f.y, f.z], to: [t.x, t.y, t.z], look: [l.x, l.y, l.z], sec, fov }); }
    /** try angles until one can see */
    around(head, yaw, list, o = {}) { for (const room of [0.85, 0.42, 0.12]) for (const [a, d, h] of list) { const far = this.G.cam.aspect < 0.8 ? 1.12 : 1; _a.set(head.x + Math.sin(yaw + a) * d * far, head.y + h, head.z + Math.cos(yaw + a) * d * far); if (_a.y > this.G.focus.y + 0.35 && this.clear(_a, head, room) && this.faces(_a, head)) { _a.set(head.x + Math.sin(yaw + a) * d, head.y + h, head.z + Math.cos(yaw + a) * d); this.shot(_a, _b.copy(head).setY(head.y + (o.drop === undefined ? -0.13 : o.drop)), o.fov, 7, o.push); return true; } } return false; }
    frame(L, D) {
      const G = this.G, P = G.player, me = P.char.headPos(new V3()), cam = D.o.cam, key = L.who + (D.o.phone ? D.i >> 1 : ''); if (D.shotKey === key) return; D.shotKey = key;
      if (D.o.shoes && !D.i) { const s = G.map.places.basement.shoes, y = -PI / 2; this.G.rig.shot({ from: [s.x + Math.sin(y - 0.5) * 3.1, 1.9, s.z + Math.cos(y - 0.5) * 3.1], to: [s.x + Math.sin(y - 0.2) * 2.3, 1.2, s.z + Math.cos(y - 0.2) * 2.3], look: [s.x, 0.25, s.z], sec: 4, fov: 44 }); return; }
      if (cam === 'tower') { /* small, with the building he just left standing over him */ const a = 0; P.lookAt = { x: P.pos.x, z: P.pos.z + 5 }; for (const da of [-0.35, 0.35, -0.6, 0.6, 0]) { _a.set(me.x + Math.sin(a + da) * 3, me.y - 0.75, me.z + Math.cos(a + da) * 3); if (this.clear(_a, me)) { this.shot(_a, _b.set(me.x + Math.sin(a + da + 1.57) * 0.5, me.y + 0.62, me.z), 58, 18, 0.12); return; } } }
      const other = L.who === 'pankaj' ? this.other && !this.other.gone ? this.other : Object.values(G.people.actors).filter((p) => p.pos.distanceTo(P.pos) < 9).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0] : this.person(L.who);
      if (D.o.phone || cam === 'face' || !other || other.pos.distanceTo(P.pos) > 26) { const n = D.o.phone ? (D.i >> 1) % 3 : 0, L3 = [[0.42, 1.65, 0.05], [-0.62, 2.1, 0.1], [0.1, 2.7, -0.1], [-0.4, 1.4, 0.05], [1.2, 1.7, 0.1], [-1.2, 1.7, 0.1], [2.4, 2, 0.4]]; if (n) L3.unshift(L3[n]); if (this.around(me, P.yaw, L3)) return; G.rig.release(true); return; }
      const S = L.who === 'pankaj' ? me : other.char.headPos(new V3()), O = L.who === 'pankaj' ? other.char.headPos(new V3()) : me, yaw = Math.atan2(O.x - S.x, O.z - S.z), d = Math.hypot(O.x - S.x, O.z - S.z), side = L.who === 'pankaj' ? -1 : 1;
      if (!D.i && d < 5 && G.cam.aspect >= 0.8) { const mid = S.clone().lerp(O, 0.5), w = Math.max(2.7, d * 1.25 + 1.1); if (this.around(mid, yaw, [[PI / 2 * side, w, 0.12], [-PI / 2 * side, w, 0.12], [1.15 * side, w, 0.2], [-1.15 * side, w, 0.2]], { drop: -0.24, fov: 42 })) return; }
      const A = 0.42 * side; if (G.cam.aspect < 0.8 && this.around(S, yaw, [[A * 1.6, 2, 0.06], [-A * 1.6, 2, 0.06], [A * 2.3, 1.9, 0.08], [-A * 2.3, 1.9, 0.08], [A * 3.2, 1.8, 0.1], [-A * 3.2, 1.8, 0.1], [A, 1.6, 0.05], [-A, 1.6, 0.05]], { drop: -0.2, push: 0.06 })) return; if (d > 0.7 && d < 4.2 && this.around(S, yaw, [[A * (1.7 / d + 0.35), Math.max(2.5, d + 1.05), 0.14], [-A * (1.7 / d + 0.35), Math.max(2.5, d + 1.05), 0.14]], { fov: 34, drop: -0.16, push: 0.06 })) return; if (!this.around(S, yaw, [[A, 2.2, 0.04], [-A, 2.2, 0.04], [A * 2.4, 1.9, 0.08], [-A * 2.4, 1.6, 0.08], [0, 1.4, 0.1], [2.2, 1.7, 0.3], [-2.2, 1.7, 0.3]])) G.rig.release(true);
    }
  }
  ST.Talk = Talk;
})();

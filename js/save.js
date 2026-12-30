/* Saving: three slots in this browser, codes to carry a game elsewhere, and upgrades so old saves keep working. */
(function () {
  'use strict';
  const ST = window.ST, KEY = 'status-save-', OPT = 'status-options', KEPT = 'status-kept', VERSION = 4, mem = {};
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }, put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del = (k) => { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} };
  const fresh = () => ({
    version: VERSION, act: 1, mission: 1, cash: 20, health: 100, respect: 0, season: 'winter', outfit: 'student', wardrobe: ['student'], equipped: { throwable: 'chappal' }, armoury: [], ammo: {}, hand: 'fists', armour: 0, garage: [], properties: { basement: true }, items: { mask: 0, achaar: 0 }, mask: false, robbed: {}, palBan: 0, relations: { priya: 0, cousin: 0, mom: 0 }, gangs: { northside: 0, flower_city: 0, scarborough: 0 },
    licence: 'none', pal: 'none', status: 'student', flags: {}, rydr: { account: 'own', rating: 5, rides: 0, deliveries: 0 }, addiction: 0, naloxone: 0, collectibles: [], usedCheats: false, playTime: 0,
    difficulty: 'normal', missions: [], hour: 17.6, day: 1, weather: 'flurries', pos: null, way: null, check: null, seen: [], stats: {}, texts: [], saved: 0,
  });
  /** upgrade[n] turns a version n save into version n + 1. Never remove one. */
  const upgrade = {
    // Act 3 starts with Mission 22: anyone who finished Act 2 before that wakes up in summer
    1: (s) => { s.version = 2; if (s.mission > 21 && s.act < 3) { s.act = 3; s.season = 'summer'; } return s; },
    // there is no fall: the year is winter, spring, summer
    2: (s) => { s.version = 3; if (s.season === 'fall') s.season = 'summer'; if (s.check && s.check.season === 'fall') s.check.season = 'summer'; return s; },
    // the overcoat is gone: whoever owned it has the black tee, the chain and the watch now
    3: (s) => { s.version = 4; const f = (v) => (v === 'overcoat' ? 'swag' : v); for (const o of [s, s.check]) if (o) { for (const k of ['outfit', 'wore']) if (o[k]) o[k] = f(o[k]); if (Array.isArray(o.wardrobe)) o.wardrobe = [...new Set(o.wardrobe.map(f))]; } return s; },
  };
  const mend = (s) => { if (!s || typeof s !== 'object' || !s.version) return null; while (s.version < VERSION && upgrade[s.version]) s = upgrade[s.version](s); if (s.version > VERSION) return null; const f = fresh(), out = { ...f, ...s }; if (s.hand === undefined) out.equipped = { throwable: 'chappal', ...s.equipped }; for (const k of ['relations', 'gangs', 'rydr', 'properties', 'items']) out[k] = { ...f[k], ...s[k] }; return out; };
  const sum = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  ST.Save = {
    fresh, mend,
    peek(i) { try { return mend(JSON.parse(get(KEY + i))); } catch (e) { return null; } }, load(i) { return this.peek(i); },
    put(i, s) { s.saved = Date.now(); return put(KEY + i, JSON.stringify(s)); }, wipe(i) { del(KEY + i); this.keepcode(i, null); },
    /** the slot played most recently, or 0 */
    last() { let b = 0, t = 0; for (const i of [1, 2, 3]) { const s = this.peek(i); if (s && s.saved >= t) { t = s.saved; b = i; } } return b; },
    label(s) { const h = Math.floor(s.playTime / 3600), m = Math.floor((s.playTime % 3600) / 60); const D = ST.game && ST.game.data, end = D && D.missions && Math.max(...D.missions.missions.map((q) => q.number || 0)); return `${end && s.mission > end ? 'Story finished' : 'Mission ' + s.mission} · ${ST.money(s.cash)} · day ${s.day} · ${h ? h + ' h ' : ''}${m} min · ${s.difficulty}${s.usedCheats ? ' · cheats used' : ''}`; },
    pack(s) { const t = JSON.stringify(s), b = new TextEncoder().encode(t); let q = ''; for (const c of b) q += String.fromCharCode(c); return `STATUS${VERSION}.${sum(t)}.${btoa(q)}.END`; },
    /** one code, exactly. { s } or { why } */
    read(q) { const m = /^STATUS(\d+)\.(\w+)\.([A-Za-z0-9+/=]+)/.exec(q); if (!m) return { why: 'cut' }; if (+m[1] > VERSION) return { why: 'new' }; try { const b = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0)), t = new TextDecoder().decode(b); if (sum(t) !== m[2]) return { why: 'bad' }; const s = mend(JSON.parse(t)); return s ? { s } : { why: 'new' }; } catch (e) { return { why: 'bad' }; } },
    /** every save code in a piece of text, whatever stands round it and however the lines were broken. Codes from before the END mark still work */
    find(text) {
      const t = String(text).replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, ''), at = []; for (let R = /STATUS\s*\d+\s*\./g, m; (m = R.exec(t)); ) at.push(m.index); return at.map((a, i) => { const part = t.slice(a, at[i + 1]), q = part.replace(/\s+/g, ''), e = q.indexOf('.END'); if (e > 0) return this.read(q.slice(0, e).replace(/[^\w+/=.]/g, '')); for (const c of [part.trim().split(/\s/)[0], q]) { const r = this.read(c); if (r.s || r.why === 'new') return r; } return { why: 'cut' }; });
    },
    unpack(code) { return (this.find(code).find((q) => q.s) || { s: null }).s; },
    /** how much of the game was in the code the player last took away */
    kept(i) { try { return JSON.parse(get(KEPT))[i] || null; } catch (e) { return null; } }, keepcode(i, s) { let o = null; try { o = JSON.parse(get(KEPT)); } catch (e) {} o = o || {}; if (s) o[i] = { t: s.playTime, n: (s.missions || []).length }; else delete o[i]; put(KEPT, JSON.stringify(o)); },
    /** a fresh game with these things laid over it, marked as not earned the long way */
    jump(o) { return mend({ ...fresh(), ...JSON.parse(JSON.stringify(o)), usedCheats: true }); },
    options() { let o = null; try { o = JSON.parse(get(OPT)); } catch (e) {} return { subs: 1, auto: true, still: matchMedia('(prefers-reduced-motion: reduce)').matches, colour: false, blood: true, surprise: true, north: false, runHold: false, aimTap: false, gasTap: false, wheelTap: false, south: false, caps: false, ui: 0, autoaim: true, land: true, gfx: 'auto', fps: false, voices: 0.9, music: 0.55, effects: 0.8, sens: 1, flip: false, keys: {}, warned: false, ...o }; },
    keep(o) { put(OPT, JSON.stringify(o)); },
  };
})();

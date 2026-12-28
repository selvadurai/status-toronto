/* Three save slots, and a save code for each: the whole game as text, to copy, to keep in a text file, and to bring back after the browser has
   forgotten everything. How a code is built and read: js/save.js. All words: data/saves.json. */
(function () {
  'use strict';
  const ST = window.ST, S = ST.Save, { money, esc } = ST, SLOTS = [1, 2, 3], fill = (t, o) => t.replace(/%([a-z])/g, (m, k) => (o[k] === undefined ? m : o[k]));
  const steps = (L) => `<ol class="howto">${L.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

  Object.defineProperty(ST.UI.prototype, 'SR', { get() { return this.G.data.saves; } });
  Object.assign(ST.UI.prototype, {
    /** what a saved game holds, in words you can recognise it by */
    whats(s) {
      const n = (k, one, many) => (k ? [`${k} ${k === 1 ? one : many || one + 's'}`] : []), F = this.G.fight.items, guns = new Set([...(s.armoury || []), ...Object.values(s.equipped || {})].filter((id) => F[id] && id !== 'chappal' && id !== 'snowball')), homes = Object.keys(s.properties || {}).filter((k) => k !== 'basement' && s.properties[k]).length, r = s.rank && this.G.data.rank.ranks[Math.max(s.rank.lvl || 0, this.G.rank.level(s.rank.xp || 0))];
      return [...n((s.missions || []).length, 'mission done', 'missions done'), ...n(guns.size, 'weapon'), ...n(homes, 'home bought', 'homes bought'), ...n((s.wardrobe || []).length, 'outfit'), ...(r ? [`rank: ${r.name}`] : [])].join(' · ');
    },
    /** is the code you kept as new as the game? */
    keptline(i, s) { const R = this.SR.state, k = S.kept(i), n = k && s.playTime >= k.t ? Math.max(0, (s.missions || []).length - k.n) : -1, old = n > 0 ? `${n} mission${n > 1 ? 's' : ''}` : n === 0 && s.playTime - k.t > 1200 ? `${Math.round((s.playTime - k.t) / 60)} minutes` : ''; return n < 0 ? `<em class="kept no">${R.never}</em>` : old ? `<em class="kept no">${R.old.replace('%n', old)}</em>` : `<em class="kept">✓ ${R.ok}</em>`; },
    how(which) { const H = this.SR.how, one = (k) => `<div class="how"><b>${esc(H[k].name)}</b>${steps(H[k].steps)}</div>`; return which ? one(which) : `<h3>${esc(H.title)}</h3><p>${esc(this.SR.why)}</p><div class="hows">${one('keep')}${one('back')}</div><p>${esc(H.note)}</p>`; },

    // ---------------------------------------------------------------- the slots
    saves(back, fresh) {
      const G = this.G, again = () => this.saves(back, fresh), rows = SLOTS.map((i) => {
        const s = S.peek(i), on = G.playing && G.slot === i, b = (k, t, x = '') => `<button class="small${x}" data-${k}="${i}" aria-label="${t}, slot ${i}">${t}</button>`;
        return `<div class="item sv ${on ? 'hot' : ''}"><div><b>Slot ${i}${on ? ' (playing)' : ''}</b><span>${s ? esc(S.label(s)) : 'Empty'}</span>${s && !fresh ? this.keptline(i, s) : ''}</div><div class="btns">${fresh ? b('new', s ? 'Overwrite' : 'Start here') : (s && !on ? b('load', 'Load') : '') + (G.playing ? b('save', 'Save here') : '') + (s ? b('code', 'Save code', ' on') : '') + (s && !on ? b('del', 'Delete') : '')}</div></div>`;
      }).join('');
      const p = this.panel(fresh ? 'New game' : 'Save and load', `<div class="stack">${rows}</div>${fresh ? `<h3>Difficulty</h3><div class="acts" style="margin-top:0" id="diff">${['easy', 'normal', 'hard'].map((d) => `<button class="small ${d === (this.diff || 'normal') ? 'on' : ''}" data-d="${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div><p id="diffsay" style="margin-top:10px"></p>` : `<div class="acts"><button class="big alt" data-in>${esc(this.SR.in.title)}</button></div>${this.how()}`}`, { onClose: back, id: 'saves' }), on = (k, f) => p.querySelectorAll(`[data-${k}]`).forEach((b) => (b.onclick = () => f(+b.dataset[k], b)));
      const say = () => { const d = p.querySelector('#diffsay'); if (d) d.textContent = { easy: 'Longer timers, food stays warm, falls hurt less.', normal: 'The way it is meant to be. Unfair, but only as unfair as rent.', hard: 'Short timers, cold food, icy everything.' }[this.diff || 'normal'] + ' If a part of a mission beats you three times, you may skip it.'; }; say(); on('d', (n, b) => { this.diff = b.dataset.d; p.querySelectorAll('[data-d]').forEach((q) => q.classList.toggle('on', q === b)); G.sound.play('ui'); say(); });
      on('new', (i) => { const go = () => { this.shut(); G.begin(i, null, this.diff || 'normal'); }; if (S.peek(i)) this.ask(`Overwrite slot ${i}?`, 'The game saved there will be gone.', 'Overwrite', go, again); else go(); });
      on('load', (i) => { if (G.playing) G.store(true); this.shut(); G.begin(i, S.load(i)); });
      on('save', (i) => { const go = () => { G.slot = i; G.store(true); G.sound.play('goal'); this.savecode(i, again, true); }; if (S.peek(i) && G.slot !== i) this.ask(`Overwrite slot ${i}?`, 'The game saved there will be gone.', 'Overwrite', go, again); else go(); });
      on('code', (i) => { G.sound.play('ui'); this.savecode(i, again); }); on('del', (i) => this.ask(`Delete slot ${i}?`, 'There is no undo. Only a save code can bring it back.', 'Delete', () => { S.wipe(i); if (!G.playing) this.title(); again(); }, again)); on('in', () => { G.sound.play('ui'); this.loadcode(again); });
    },

    // ---------------------------------------------------------------- your code, to keep
    /** saved: the player has just pressed a save button, so say that this is only half of it */
    savecode(i, back, saved) {
      const G = this.G, R = this.SR.out, on = G.playing && G.slot === i; if (on && !saved) G.store(true); const s = on ? G.save : S.peek(i); if (!s) { if (back) back(); return; }
      const g = S.label(s), code = S.pack(s), text = `${fill(this.SR.file.label, { s: i, g })}\n${code}`, name = fill(this.SR.file.name, { s: i }), close = back || (() => G.setPaused(false)); let get = null; if (window.claude && window.claude.use) try { get = Promise.resolve(window.claude.use('downloads')).catch(() => null); } catch (e) {}
      const p = this.panel(fill(saved ? R.saved : R.title, { s: i }), `<p class="lead">${esc(saved ? R.leadsaved : R.lead)}</p><p>${esc(g)}<br>${esc(this.whats(s))}</p>${s.check ? `<p>${esc(R.check)}</p>` : ''}<textarea id="code" readonly spellcheck="false" aria-label="Your save code"></textarea><div class="acts"><button class="big" data-copy>${esc(R.copy)}</button><button class="big alt" data-file>${esc(R.file)}</button></div><p id="keepsay" role="status"></p>${this.how('back')}<div class="acts"><button class="big alt" data-done>${esc(R.done)}</button></div>`, { onClose: close, id: 'savecode' });
      const c = p.querySelector('#code'), say = (t, bad) => { const q = p.querySelector('#keepsay'); q.textContent = t; q.className = bad ? 'bad' : ''; if (q.scrollIntoView) q.scrollIntoView({ block: 'nearest' }); }, kept = () => { S.keepcode(i, s); G.sound.play('goal'); }; c.value = text; const all = () => { c.focus({ preventScroll: true }); c.select(); try { c.setSelectionRange(0, text.length); } catch (e) {} }; c.onclick = all;
      p.querySelector('[data-copy]').onclick = () => { const ok = () => { kept(); say(R.copied); }, no = () => { all(); let done = false; try { done = document.execCommand('copy'); } catch (e) {} if (done) ok(); else { G.sound.play('no'); say(R.nocopy, true); } }; try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); } };
      p.querySelector('[data-file]').onclick = async () => {
        const F = this.SR.file, o = { s: i, g: `${g} · ${this.whats(s)}`, d: new Date().toLocaleString() }, body = [...F.head.map((l) => fill(l, o)), code, ...F.foot].join('\r\n') + '\r\n'; try {
          if (get) { const d = await Promise.race([get, new Promise((r) => setTimeout(r, 6000))]); if (!d) throw 0; await d.save({ filename: name, data: body }); } else { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([body], { type: 'text/plain' })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); } if (this.panelOn !== 'savecode') return; kept(); say(fill(R.filed, { f: name }));
        } catch (e) { if (this.panelOn !== 'savecode') return; G.sound.play('no'); say(R.nofile, true); }
      };
      p.querySelector('[data-done]').onclick = () => this.close();
    },

    // ---------------------------------------------------------------- a code, coming back
    loadcode(back, text = '') {
      const G = this.G, R = this.SR.in, p = this.panel(R.title, `<p class="lead">${esc(R.lead)}</p><textarea id="code" spellcheck="false" autocapitalize="none" autocomplete="off" aria-label="${esc(R.hold)}" placeholder="${esc(R.hold)}"></textarea><div class="acts"><button class="big" data-go>${esc(R.go)}</button><button class="big alt" data-pick>${esc(R.file)}</button><input type="file" accept=".txt,text/plain" hidden></div><p id="keepsay" role="status"></p><div id="found"></div>${this.how('back')}`, { onClose: back || (() => G.setPaused(false)), id: 'loadcode' });
      const c = p.querySelector('#code'), box = p.querySelector('#found'), f = p.querySelector('input[type=file]'), say = (t) => { const q = p.querySelector('#keepsay'); q.textContent = t || ''; q.className = 'bad'; };
      const show = (loud) => {
        box.innerHTML = ''; say(); const L = c.value.trim() ? S.find(c.value) : [], good = L.filter((q) => q.s); if (!good.length) { if (c.value.trim() || loud) { say(R.err[(L[0] || { why: 'none' }).why]); if (loud) G.sound.play('no'); } return; }
        if (good.length > 1) { box.innerHTML = `<h3>${esc(R.many.replace('%n', good.length))}</h3><div class="stack">${good.map((q, k) => `<div class="item sv"><div><b>${esc(S.label(q.s))}</b><span>${esc(this.whats(q.s))}</span></div><button class="small" data-one="${k}">This one</button></div>`).join('')}</div>`; box.querySelectorAll('[data-one]').forEach((b) => (b.onclick = () => { G.sound.play('ui'); this.place(good[+b.dataset.one].s, box, back); })); } else this.place(good[0].s, box, back); G.sound.play('ding'); box.scrollIntoView({ block: 'nearest' });
      };
      const read = (file) => { if (!file) return; const bad = () => { G.sound.play('no'); say(R.err.file); }; if (file.size > 4e6) { bad(); return; } const r = new FileReader(); r.onload = () => { if (this.panelOn === 'loadcode') { c.value = String(r.result); show(true); } }; r.onerror = bad; r.readAsText(file); };
      c.oninput = () => show(false); p.querySelector('[data-go]').onclick = () => show(true); p.querySelector('[data-pick]').onclick = () => f.click(); f.onchange = () => { read(f.files[0]); f.value = ''; }; c.ondragover = (e) => e.preventDefault(); c.ondrop = (e) => { const q = e.dataTransfer && e.dataTransfer.files[0]; if (q) { e.preventDefault(); read(q); } }; if (text) { c.value = text; show(true); }
    },
    /** the game in the code, and three places to put it */
    place(s, box, back) {
      const G = this.G, R = this.SR.in; box.innerHTML = `<div class="item gotit"><div><b>✓ ${esc(R.found)}</b><span>${esc(S.label(s))}</span><span>${esc(this.whats(s))}</span></div></div><h3>${esc(R.where)}</h3><div class="stack">${SLOTS.map((i) => { const o = S.peek(i), on = G.playing && G.slot === i; return `<div class="item sv ${on ? 'hot' : ''}"><div><b>Slot ${i}${on ? ' (playing)' : ''}</b><span>${o ? esc(S.label(o)) : 'Empty'}</span></div><button class="small ${o ? '' : 'on'}" data-put="${i}">${esc(o ? R.replace : R.here)}</button></div>`; }).join('')}</div>`;
      const put = (i) => { const now = G.playing && G.slot === i; if (G.playing && !now) G.store(true); S.put(i, s); S.keepcode(i, s); G.sound.play('passed'); if (now) { this.shut(); G.begin(i, S.load(i)); return; } if (!G.playing) this.title(); const p = this.panel(R.back, `<p class="lead">${esc(fill(R.backline, { s: i }))}</p><p>${esc(S.label(s))}<br>${esc(this.whats(s))}</p><div class="acts"><button class="big" data-y>${esc(R.play)}</button><button class="big alt" data-m>${esc(R.more)}</button></div>`, { thin: true, onClose: back || (() => G.setPaused(false)), id: 'gotback' }); p.querySelector('[data-y]').onclick = () => { this.shut(); G.begin(i, S.load(i)); }; p.querySelector('[data-m]').onclick = () => this.loadcode(back); };
      box.querySelectorAll('[data-put]').forEach((b) => (b.onclick = () => { const i = +b.dataset.put; if (S.peek(i)) this.ask(fill(R.sure, { s: i }), fill(R.gone, { s: i }), R.replace, () => put(i), () => this.loadcode(back, S.pack(s))); else put(i); }));
    },

    // ---------------------------------------------------------------- reminders
    remind(k, wait = 0) { const G = this.G, t = this.SR.remind[k]; if (!wait) { this.toast(t, 6); return; } G.sleep(wait).then(() => G.playing && !G.missions.now && this.toast(t, 7)); },
    leaving(back) {
      const G = this.G, R = this.SR, p = this.panel('Quit to title?', `<p class="lead">${esc(G.missions.now ? R.remind.quitcheck : R.remind.quit)}</p><div class="stack" style="margin-top:16px"><button class="big" data-k>${esc(R.menu)}</button><button class="big alt" data-y>Quit</button><button class="big alt" data-n>Never mind</button></div>`, { thin: true, onClose: back, id: 'leaving' }); p.querySelector('[data-k]').onclick = () => { G.sound.play('ui'); this.savecode(G.slot, () => this.leaving(back)); }; p.querySelector('[data-y]').onclick = () => { this.shut(); G.quit(); }; p.querySelector('[data-n]').onclick = () => this.close();
    },
  });
})();

/* MathQuest Daily Book: 10 fresh date-seeded questions a day (Year 3-8) + a diary */
(function () {
  'use strict';
  const M = window.MQ, T = M.Tracker, LS = M.LS, CFG = window.MQ_CONFIG || {}, APP = document.getElementById('app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const admin = !!LS.get('mq_admin', false), NK = admin ? 'mq_name_admin' : 'mq_name';
  const dkey = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const TODAY = dkey(), NPD = 10;
  const RAMP = [-1.5, -1, -.7, -.4, -.2, 0, .2, .4, .7, 1];
  const NOTFOR = { pythag: 7.5, roots: 6.5, indices: 6.5, neg: 5.2, expand: 7, linegraph: 6.5, venn: 6.5, subst: 6, conv: 5, speed: 6.5, prob: 5, stats: 5 };
  const MOODS = ['😄', '🙂', '😐', '😕', '😫'];
  let name = LS.get(NK, ''), year = LS.get('mq_book_year', 5), store = {}, qs = [], view = 'today', cur = 0, padSt = {};
  const skey = () => 'mq_book_' + T.sid;
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const topicList = () => Object.keys(M.G).filter(k => M.Course && M.Course.TOPICS[k]);

  function build(date, yr) {
    const tl = topicList(), out = [], used = new Set();
    for (let i = 0; i < NPD; i++) {
      const L = Math.max(3, Math.min(8.9, Math.round((yr + RAMP[i]) * 10) / 10));
      const ok = tl.filter(k => L >= (NOTFOR[k] || 0));
      let q = null;
      for (let a = 0; a < 8 && !q; a++) {
        const topic = ok[(hash(date + 'T' + i) + a * 5) % ok.length];
        try { const r = new M.RNG(9000000 + hash(date + ':' + i + ':' + a) % 80000000); q = M.G[topic](r, L); q.topic = topic; } catch (e) { q = null; }
        if (q && used.has(M.strip(q.prompt))) q = null;
      }
      if (!q) q = { prompt: 'What is ' + (i + 3) + ' × 7?', type: 'num', answer: String((i + 3) * 7), sol: 'Multiply; ' + (i + 3) + ' × 7 = ' + (i + 3) * 7, hint: 'Use the 7 times table.', topic: 'multi' };
      used.add(M.strip(q.prompt)); q.n = i; q.id = 'bk-' + date + '-' + i; q.L = L; out.push(q);
    }
    return out;
  }
  const day = d => store[d] || (store[d] = { y: year, ok: {}, att: {}, given: {}, wk: {}, ms: 0 });
  const score = d => Object.keys((store[d] || {}).ok || {}).length;
  const save = () => { LS.set(skey(), store); const d = store[TODAY]; if (d && T.sid && CFG.FIREBASE_DB_URL && !T.disabled) fetch(`${CFG.FIREBASE_DB_URL.replace(/\/+$/, '')}/mathquest/book/${encodeURIComponent(T.sid)}/${TODAY}.json`, { method: 'PUT', body: JSON.stringify(Object.assign({ t: Date.now(), name }, d)) }).catch(() => { }); };
  const streak = () => { let n = 0, d = new Date(); if (!score(dkey(d))) d.setDate(d.getDate() - 1); while (score(dkey(d)) >= 1) { n++; d.setDate(d.getDate() - 1); } return n; };

  function start() {
    if (!name) { askName(); return; }
    T.init(name); store = LS.get(skey(), {}); if (store[TODAY] && store[TODAY].y) year = store[TODAY].y;
    qs = build(TODAY, year); day(TODAY); draw();
    if (T.loadCloudBook) return; // (reserved)
  }
  function askName() {
    APP.innerHTML = `<div class="card" style="max-width:460px;margin:40px auto;text-align:center"><div style="font-size:54px">📖</div><h2>MathQuest Daily Book</h2><p>Type your name to open your book.</p><input id="nm" class="chip" style="width:80%;padding:10px" placeholder="Your name" autocomplete="off"><br><br><button id="go">Open my book</button><p class="small"><a href="index.html">← Back to MathQuest</a></p></div>`;
    const go = () => { const v = document.getElementById('nm').value.trim(); if (v) { name = v; LS.set(NK, v); start(); } };
    document.getElementById('go').onclick = go; document.getElementById('nm').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function head() {
    const sc = score(TODAY);
    return `<div class="mbar"><a href="index.html"><button class="ghost small">← MathQuest</button></a><h2>📖 ${esc(name)}'s Daily Book</h2><span class="chip">🔥 ${streak()} day${streak() === 1 ? '' : 's'}</span><span class="chip">${sc}/${NPD} today</span></div>
    <div style="display:flex;gap:8px;margin:10px 0;flex-wrap:wrap"><button class="small ${view === 'today' ? '' : 'ghost'}" data-v="today">Today</button><button class="small ${view === 'diary' ? '' : 'ghost'}" data-v="diary">My diary</button><label class="chip">Year <select id="yr">${[3, 4, 5, 6, 7, 8].map(y => `<option ${Math.floor(year) === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label></div>`;
  }
  function draw() {
    APP.innerHTML = head() + (view === 'today' ? todayH() : diaryH());
    APP.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; draw(); });
    const y = document.getElementById('yr'); if (y) y.onchange = () => { if (Object.keys(day(TODAY).ok).length && !confirm('Changing year swaps today\'s questions. Continue?')) { y.value = Math.floor(year); return; } year = +y.value; LS.set('mq_book_year', year); store[TODAY] = { y: year, ok: {}, att: {}, given: {}, wk: {}, ms: 0 }; qs = build(TODAY, year); save(); draw(); };
    if (view === 'today') wire(); else wireDiary();
    T.live({ mod: 0, mt: 'Daily Book', q: cur + 1, qid: qs[cur] && qs[cur].id, qText: qs[cur] ? M.strip(qs[cur].prompt).slice(0, 180) : '', typed: '', pad: '', padOpen: false });
  }
  function qH(q) {
    const d = day(TODAY), ok = d.ok[q.id], rev = d.rev && d.rev[q.id], done = ok || rev;
    const inp = q.type === 'mc' ? `<div class="choices">${q.choices.map((c, k) => `<button type="button" data-mc="${k}" class="${ok && String(k) === String(q.answer) ? 'good' : ''}" ${done ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>`
      : `<div class="ans">${q.pre ? `<span class="pre">${q.pre}</span>` : ''}<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(q.ph || (q.type === 'frac' ? 'e.g. 3/4' : q.type === 'coord' ? 'e.g. 3,4' : 'type your answer'))}" value="${esc(ok ? d.given[q.id] || '' : '')}" ${done ? 'readonly' : ''}>${q.unit ? `<span class="unit">${esc(q.unit)}</span>` : ''}<button class="chk" ${done ? 'disabled' : ''}>Check</button></div>`;
    return `<div class="q ${ok ? 'ok' : rev ? 'rev' : ''}" id="q${q.n}" data-n="${q.n}"><div class="qh"><div class="qn">${ok ? '✓' : q.n + 1}</div><div class="qp">${q.prompt}</div></div>${q.svg || ''}${inp}<div class="fb ${ok ? 'good' : ''}">${ok ? '🎉 Correct!' : ''}</div><div class="extra">${done ? sol(q, rev) : ''}</div>${done ? '' : `<div class="tools" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="small ghost" data-a="hint">💡 Clue</button><button class="small ghost" data-a="pad">✏️ Working out${d.wk[q.id] ? ' ✓' : ''}</button><button class="small ghost" data-a="show">Show me</button></div>`}<div class="pw"></div></div>`;
  }
  const sol = (q, rev) => `<div class="sol"><div class="solh">💡 How it works</div>${M.Anim.html(M.Anim.stepsFor(q), { auto: !rev, all: true })}${rev ? `<div class="solans"><b>Answer: ${esc(M.displayAnswer(q))}</b></div>` : ''}</div>`;
  function todayH() {
    const n = score(TODAY), end = n >= NPD;
    return `<div class="card"><div class="small">${new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })} · Today's ${NPD} questions are brand new — only for your book!</div><div style="height:10px;background:#ece8ff;border-radius:9px;margin:8px 0"><div style="height:100%;width:${n / NPD * 100}%;background:#38c987;border-radius:9px"></div></div></div><div class="main" id="bq">${qs.map(qH).join('')}</div>${end || n >= 1 ? diaryForm() : ''}`;
  }
  function diaryForm() {
    const d = day(TODAY);
    return `<div class="card" style="margin-top:14px"><h3>📝 Today's diary</h3><div style="font-size:30px;display:flex;gap:10px">${MOODS.map(m => `<span data-mood="${m}" style="cursor:pointer;padding:2px 6px;border-radius:10px;${d.mood === m ? 'background:#d6f7e6' : ''}">${m}</span>`).join('')}</div><p class="small">What did you learn or find tricky today?</p><textarea id="note" rows="3" style="width:100%;border:2px solid #e4defc;border-radius:12px;padding:8px;font:inherit">${esc(d.note || '')}</textarea><br><button class="small" id="sn">Save diary entry</button> <span class="small" id="sm"></span></div>`;
  }
  function wire() {
    const box = document.getElementById('bq'); if (!box) return;
    M.Anim.mount && box.querySelectorAll('.anim').forEach(a => M.Anim.mount(a));
    const qOf = el => { const c = el.closest('.q'); return c ? qs[+c.dataset.n] : null; };
    box.addEventListener('focusin', e => { const q = qOf(e.target); if (q) { cur = q.n; T.live({ q: q.n + 1, qid: q.id, qText: M.strip(q.prompt).slice(0, 180), typed: '', padOpen: false, pad: '' }); } });
    box.addEventListener('input', e => { const q = qOf(e.target); if (q && e.target.tagName === 'INPUT') T.live({ q: q.n + 1, qid: q.id, typed: e.target.value.slice(0, 60) }); });
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const q = qOf(e.target); if (q) submit(q, e.target.value); } });
    box.addEventListener('click', e => {
      const q = qOf(e.target); if (!q) return; const c = e.target.closest('.q');
      if (e.target.closest('.chk')) submit(q, c.querySelector('input').value);
      else if (e.target.closest('[data-mc]')) submit(q, e.target.closest('[data-mc]').dataset.mc);
      else if (e.target.closest('[data-a="hint"]')) { const d = day(TODAY); d.att[q.id] = d.att[q.id] || 0; c.querySelector('.extra').innerHTML = `<div class="sol">💡 ${q.hint || 'Break it into small steps.'}</div>`; T.log('clue', { mod: 0, q: q.n + 1, qid: q.id, book: TODAY }); }
      else if (e.target.closest('[data-a="show"]')) { const d = day(TODAY); (d.rev = d.rev || {})[q.id] = 1; save(); T.log('book_show', { q: q.n + 1, qid: q.id, book: TODAY }); draw(); }
      else if (e.target.closest('[data-a="pad"]')) pad(q, c);
    });
    const sn = document.getElementById('sn');
    if (sn) { sn.onclick = () => { const d = day(TODAY); d.note = document.getElementById('note').value.slice(0, 1000); save(); document.getElementById('sm').textContent = 'Saved ✓'; }; document.querySelectorAll('[data-mood]').forEach(m => m.onclick = () => { const d = day(TODAY); d.mood = m.dataset.mood; d.note = document.getElementById('note').value; save(); const y = window.scrollY; draw(); window.scrollTo(0, y); }); }
  }
  function submit(q, val) {
    val = String(val).trim(); const d = day(TODAY); if (!val || d.ok[q.id]) return;
    const ok = M.check(q, val); d.att[q.id] = (d.att[q.id] || 0) + 1;
    T.log('book_answer', { q: q.n + 1, qid: q.id, topic: q.topic, qText: M.strip(q.prompt).slice(0, 180), given: q.type === 'mc' ? q.choices[+val] : val, ok, att: d.att[q.id], book: TODAY });
    if (ok) { d.ok[q.id] = 1; d.given[q.id] = q.type === 'mc' ? q.choices[+val] : val; save(); const y = window.scrollY; draw(); window.scrollTo(0, y); }
    else { save(); const c = document.getElementById('q' + q.n), fb = c.querySelector('.fb'); fb.className = 'fb'; fb.textContent = 'Not quite — have another go, or tap 💡 Clue.'; const i = c.querySelector('input'); if (i) { i.classList.add('bad'); i.focus(); } }
  }
  function pad(q, c) {
    const w = c.querySelector('.pw'); if (w.firstChild) { w.innerHTML = ''; T.live({ padOpen: false }); return; }
    w.innerHTML = `<canvas width="1200" height="500" style="width:100%;aspect-ratio:12/5;border:3px solid #cfc6ff;border-radius:14px;background:#fff;touch-action:none;margin-top:8px"></canvas><div style="display:flex;gap:8px"><button class="small ghost" data-p="u">↩ Undo</button><button class="small ghost" data-p="c">🗑 Clear</button><button class="small" data-p="s">Save working ✓</button></div>`;
    const cv = w.querySelector('canvas'), ctx = cv.getContext('2d'), d = day(TODAY); let strokes = [], cr = null, lt = 0, dt = 0, base = null;
    const rd = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1200, 500); if (base) ctx.drawImage(base, 0, 0, 1200, 500); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#222'; strokes.forEach(s => { ctx.beginPath(); s.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (s.length === 1) ctx.lineTo(s[0][0] + .1, s[0][1]); ctx.stroke(); }); };
    const snap = (W, H, qu) => { const o = document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').drawImage(cv, 0, 0, W, H); return o.toDataURL('image/jpeg', qu); };
    const wk = () => { if (!strokes.length && !base) return ''; const u = snap(1000, 417, .6); d.wk[q.id] = 1; T.saveWork('book-' + TODAY + '-' + q.n, { t: Date.now(), mod: 0, q: q.n + 1, img: u, draft: 1, book: TODAY }); save(); return u; };
    const tick = () => { if (!lt) lt = setTimeout(() => { lt = 0; T.live({ qid: q.id, q: q.n + 1, padOpen: true, pad: snap(480, 200, .5) }); }, 1300); clearTimeout(dt); dt = setTimeout(wk, 5000); };
    rd(); T.live({ qid: q.id, q: q.n + 1, padOpen: true });
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1200 / r.width, (e.clientY - r.top) * 500 / r.height]; };
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } cr = [pos(e)]; strokes.push(cr); rd(); };
    cv.onpointermove = e => { if (!cr) return; e.preventDefault(); cr.push(pos(e)); rd(); tick(); };
    cv.onpointerup = cv.onpointercancel = () => { if (cr) tick(); cr = null; };
    w.querySelector('[data-p="u"]').onclick = () => { strokes.pop(); rd(); tick(); };
    w.querySelector('[data-p="c"]').onclick = () => { strokes = []; base = null; rd(); tick(); };
    w.querySelector('[data-p="s"]').onclick = () => { clearTimeout(dt); clearTimeout(lt); wk(); T.live({ padOpen: false }); w.innerHTML = '<div class="small">Working saved ✏️</div>'; };
  }
  function diaryH() {
    const cells = []; const t = new Date(); t.setHours(12); const start = new Date(t); start.setDate(t.getDate() - 34 - ((t.getDay() + 6) % 7 === 0 ? 0 : 0));
    for (let i = 34; i >= 0; i--) { const d = new Date(t); d.setDate(t.getDate() - i); const k = dkey(d), s = score(k); cells.push(`<div data-d="${k}" title="${k}: ${s}/${NPD}" style="aspect-ratio:1;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;cursor:pointer;background:${s >= NPD ? '#38c987' : s >= 5 ? '#b6efd2' : s ? '#e6f9ef' : '#f0eefc'};border:2px solid ${k === TODAY ? '#6c5ce7' : 'transparent'}">${d.getDate()}</div>`); }
    const ks = Object.keys(store).filter(k => score(k) || store[k].note).sort().reverse();
    return `<div class="card"><h3>🗓 Last 5 weeks</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;max-width:420px">${cells.join('')}</div><p class="small">Green = questions done. Tap a day to read it.</p></div><div id="dd"></div><div class="card" style="margin-top:12px"><h3>📚 All my entries</h3>${ks.map(k => `<div data-d="${k}" style="padding:8px;border-bottom:1px solid #eee;cursor:pointer"><b>${k}</b> · ${score(k)}/${NPD} ${store[k].mood || ''} <span class="small">${esc((store[k].note || '').slice(0, 70))}</span></div>`).join('') || '<p class="small">Your first entry will appear here.</p>'}</div>`;
  }
  function wireDiary() {
    APP.querySelectorAll('[data-d]').forEach(e => e.onclick = () => {
      const k = e.dataset.d, s = store[k]; const dd = document.getElementById('dd');
      if (!s) { dd.innerHTML = `<div class="card" style="margin-top:12px">Nothing in the book for ${k}.</div>`; return; }
      const q = build(k, s.y || year);
      dd.innerHTML = `<div class="card" style="margin-top:12px"><h3>${k} ${s.mood || ''} · ${score(k)}/${NPD}</h3>${s.note ? `<p>“${esc(s.note)}”</p>` : ''}${q.map(x => `<div style="padding:6px 0;border-top:1px solid #eee">${s.ok[x.id] ? '✅' : '⬜'} ${x.prompt} <div class="small">${s.ok[x.id] ? 'Your answer: ' + esc(s.given[x.id]) : 'Answer: ' + esc(M.displayAnswer(x))}</div></div>`).join('')}</div>`;
      dd.scrollIntoView({ behavior: 'smooth' });
    });
  }
  window.addEventListener('pagehide', () => { T.flush(true); T.liveOff(); });
  start();
})();

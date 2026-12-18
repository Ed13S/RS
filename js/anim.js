/* MathQuest animated explanations: a small "play the working step by step" widget.
   Steps are [{c: caption html, v: optional visual html}]. Used for answers (auto-plays) and lesson demos (press play). */
(function (g) {
  'use strict';
  const M = g.MQ = g.MQ || {};
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const still = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const DELAY = 2600;

  /* Turn a worked solution ("step; step; step") into captions. HTML entities keep their semicolons. */
  function splitSol(sol) {
    let t = String(sol || '').trim(); if (!t) return [];
    t = t.replace(/&(\w+|#\d+);/g, '&$1\u0001');
    let p = t.split(/;\s+/);
    if (p.length < 2) p = t.split(/\.\s+(?=[A-Z0-9−(])/);
    if (p.length < 2) p = t.split(/,\s+then\s+|\s+then\s+|,\s+so\s+/i);
    return p.map(x => x.replace(/\u0001/g, ';').replace(/[;.]\s*$/, '').trim()).filter(Boolean);
  }

  function stepsFor(q) {
    let st = (q.anim && q.anim.length) ? q.anim.map(x => ({ c: x.c, v: x.v || '' })) : splitSol(q.sol).map(c => ({ c, v: '' }));
    if (!st.length) st = [{ c: 'Work through it one small step at a time.', v: '' }];
    const th = M.Course && M.Course.TOPIC_HINT && M.Course.TOPIC_HINT[q.topic];
    if (st.length < 2 && !(q.anim && q.anim.length)) st.unshift({ c: '<b>Plan:</b> ' + (q.hint || th || 'Break it into small steps.'), v: '' });
    st.push({ c: `So the answer is <b>${esc(M.displayAnswer(q))}</b> ✅`, v: '', fin: true });
    return st;
  }

  let uid = 0;
  /* opts.auto: play on mount; opts.all: show every step already (for questions already done) */
  function html(steps, opts) {
    opts = opts || {}; const id = 'an' + (++uid), hasV = steps.some(s => s.v);
    return `<div class="anim" data-n="${steps.length}" data-auto="${opts.auto ? 1 : 0}" data-all="${opts.all ? 1 : 0}" id="${id}">
      <div class="atitle">${opts.title || '🎬 Watch it step by step'}</div>
      ${hasV ? `<div class="astage">${steps.map((s, i) => s.v ? `<div class="av" data-s="${i}">${s.v}</div>` : '').join('')}</div>` : ''}
      <ol class="alist">${steps.map((s, i) => `<li data-s="${i}" class="${s.fin ? 'fin' : ''}">${s.c}</li>`).join('')}</ol>
      <div class="actl"><button type="button" class="small ghost" data-a="back" aria-label="Previous step">◀</button><button type="button" class="small" data-a="play">▶ Play</button><button type="button" class="small ghost" data-a="next">Next ▶</button><button type="button" class="small ghost" data-a="again">↻ Again</button></div></div>`;
  }
  function demo(steps, title) { return html(steps, { title: title || '🎬 Watch a quick demo', auto: false }); }

  const S = new WeakMap();
  function show(root, i) {
    const st = S.get(root); if (!st) return; const n = +root.dataset.n; i = Math.max(-1, Math.min(n - 1, i)); st.i = i;
    root.querySelectorAll('.alist li').forEach(li => { const k = +li.dataset.s; li.classList.toggle('on', k <= i); li.classList.toggle('cur', k === i); });
    const vs = root.querySelectorAll('.av'); let best = -1; vs.forEach(v => { const k = +v.dataset.s; if (k <= i && k > best) best = k; });
    vs.forEach(v => v.classList.toggle('on', +v.dataset.s === best));
    const stage = root.querySelector('.astage'); if (stage) stage.classList.toggle('empty', best < 0);
    const pb = root.querySelector('[data-a="play"]'); if (pb) pb.textContent = st.playing ? '⏸ Pause' : (i >= n - 1 ? '↻ Replay' : '▶ Play');
    const nx = root.querySelector('[data-a="next"]'); if (nx) nx.disabled = i >= n - 1;
    const bk = root.querySelector('[data-a="back"]'); if (bk) bk.disabled = i <= 0;
  }
  function stop(root) { const st = S.get(root); if (!st) return; st.playing = false; clearTimeout(st.t); show(root, st.i); }
  function tick(root) {
    const st = S.get(root); if (!st || !st.playing) return;
    if (!g.document.body.contains(root)) { st.playing = false; return; }
    const n = +root.dataset.n; if (st.i >= n - 1) { stop(root); return; }
    show(root, st.i + 1); st.t = setTimeout(() => tick(root), DELAY);
  }
  function play(root) { const st = S.get(root); if (!st) return; const n = +root.dataset.n; if (st.i >= n - 1) show(root, -1); st.playing = true; show(root, st.i + 1); clearTimeout(st.t); st.t = setTimeout(() => tick(root), DELAY); }

  function mount(root) {
    if (!root || S.has(root)) return; S.set(root, { i: -1, playing: false, t: 0 });
    const n = +root.dataset.n;
    if (root.dataset.all === '1' || still) { show(root, n - 1); return; }
    if (root.dataset.auto === '1') play(root); else show(root, 0);
  }
  function mountAll(scope) { (scope || g.document).querySelectorAll('.anim').forEach(mount); }

  if (g.document) g.document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.anim [data-a]'); if (!b) return; const root = b.closest('.anim'); mount(root); const st = S.get(root), a = b.dataset.a;
    if (a === 'play') { if (st.playing) stop(root); else play(root); }
    else if (a === 'next') { stop(root); show(root, st.i + 1); }
    else if (a === 'back') { stop(root); show(root, st.i - 1); }
    else if (a === 'again') { stop(root); show(root, -1); play(root); }
  });

  /* ---- small drawing helpers used by lesson demos ---- */
  function boxes(n, label, color) {
    let s = ''; for (let i = 0; i < n; i++) s += `<g class="a-pop" style="animation-delay:${i * 0.18}s"><rect x="${10 + i * 44}" y="10" width="38" height="38" rx="8" fill="${color || '#ffe9a8'}" stroke="#2b2d42" stroke-width="2.5"/><text x="${29 + i * 44}" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#2b2d42" font-family="Nunito,Arial,sans-serif">${label}</text></g>`;
    return `<svg viewBox="0 0 ${n * 44 + 16} 58" class="dgm" role="img" aria-label="${n} boxes each labelled ${label}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  function jump(min, max, from, to) {
    const W = 460, L = 24, R = W - 24, y = 62, sx = v => L + (v - min) / (max - min) * (R - L); let s = `<line x1="${L - 10}" y1="${y}" x2="${R + 10}" y2="${y}" stroke="#2b2d42" stroke-width="3" stroke-linecap="round"/>`;
    for (let v = min; v <= max; v++) s += `<line x1="${sx(v)}" y1="${y - 7}" x2="${sx(v)}" y2="${y + 7}" stroke="#2b2d42" stroke-width="2"/><text x="${sx(v)}" y="${y + 26}" text-anchor="middle" font-size="12" font-weight="700" font-family="Nunito,Arial,sans-serif" fill="#2b2d42">${String(v).replace('-', '−')}</text>`;
    if (to !== undefined && to !== from) { const mx = (sx(from) + sx(to)) / 2; s += `<path class="a-draw" pathLength="1000" d="M${sx(from)},${y - 8} Q${mx},${y - 54} ${sx(to)},${y - 8}" fill="none" stroke="#ef476f" stroke-width="4" stroke-linecap="round"/>`; }
    s += `<circle class="a-pop" cx="${sx(to === undefined ? from : to)}" cy="${y}" r="9" fill="#ffd166" stroke="#2b2d42" stroke-width="2.5"/>`;
    return `<svg viewBox="0 0 ${W} 100" class="dgm" role="img" aria-label="number line" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  Object.assign(M, { Anim: { stepsFor, splitSol, html, demo, mount, mountAll, boxes, jump } });
  if (typeof module !== 'undefined') module.exports = M.Anim;
})(typeof window !== 'undefined' ? window : globalThis);

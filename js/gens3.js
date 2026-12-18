/* MathQuest generators, part 3: algebra conventions, substitution, expanding, line graphs & intercepts,
   Venn diagrams & probability, rounding, speed, extra BODMAS and missing-number questions.
   Every question carries: sol (worked steps separated by "; "), hint (a real first strategy, never the answer),
   and often anim (step-by-step visuals used by the animated explanation). */
(function (g) {
  'use strict';
  const M = g.MQ, { T, fmt, raw, B, gcd, rd, C } = M;
  const G = (M.G = M.G || {});
  const num = (prompt, a, o = {}) => Object.assign({ prompt, type: 'num', answer: raw(a) }, o);
  const run = (r, opts) => opts[r.int(0, opts.length - 1)]();
  const pf = (n, d) => { const k = gcd(n, d); n /= k; d /= k; return d === 1 ? { type: 'num', answer: String(n) } : { type: 'frac', answer: `${n}/${d}` }; };
  const mcq = (prompt, choices, ans, o = {}) => Object.assign({ prompt, type: 'mc', choices, answer: String(ans) }, o);
  const shuf = (r, choices, correctIdx) => { const idx = r.shuffle(choices.map((c, i) => i)); return { choices: idx.map(i => choices[i]), ans: idx.indexOf(correctIdx) }; };
  const pick = (r, choices, correctIdx, prompt, o) => { const s = shuf(r, choices, correctIdx); return mcq(prompt, s.choices, s.ans, o); };
  const alg = (prompt, answer, o = {}) => Object.assign({ prompt, type: 'text', alg: 1, answer, ph: 'e.g. 3x + 6' }, o);
  const eqv = h => `<div class="eqbig a-fade">${h}</div>`;
  const A = rows => rows.map(([c, v]) => ({ c, v: v ? eqv(v) : '' }));
  const mi = n => n < 0 ? '−' + (-n) : String(n);                     // minus sign for display
  const term = (a, v) => a === 1 ? v : a === -1 ? '−' + v : a + v;
  const linD = (a, b, v = 'x') => (a === 0 ? '' : term(a, v)) + (b === 0 ? (a === 0 ? '0' : '') : a === 0 ? mi(b) : ' ' + (b < 0 ? '− ' + (-b) : '+ ' + b));
  const linA = (a, b, v = 'x') => (a === 0 ? '' : a === 1 ? v : a === -1 ? '-' + v : a + v) + (b === 0 ? (a === 0 ? '0' : '') : (b > 0 && a !== 0 ? '+' : '') + b);
  const sgn = (n, v) => n < 0 ? `(−${-n})` : String(n);                // bracketed negative in a sum
  let uid = 0;
  // ASCII polynomial answer from coefficients: pa(1, 3, -10) -> "x^2+3x-10"
  const pa = (c2, c1, c0, v = 'x') => { let o = ''; const add = (c, t) => { if (!c) return; o += (c < 0 ? '-' : (o ? '+' : '')) + (Math.abs(c) === 1 && t ? '' : Math.abs(c)) + t; }; add(c2, v + '^2'); add(c1, v); add(c0, ''); return o || '0'; };

  /* ---------- Picture helpers ---------- */
  // Area model for expanding brackets. rows/cols: [{l:label, w:size}], cells: text per cell, stage: 0 outline, 1 first col, 2 all
  function areaGrid(rows, cols, cells, stage) {
    const cw = cols.map(c => c.w), rh = rows.map(r => r.h), W = cw.reduce((a, b) => a + b, 0), H = rh.reduce((a, b) => a + b, 0), x0 = 54, y0 = 34;
    const fills = ['#ffe9a8', '#c8f0d8', '#ffd6e6', '#d6e4ff']; let s = '', y = y0;
    rows.forEach((r, ri) => {
      let x = x0;
      cols.forEach((c, ci) => {
        const on = stage >= 2 || (stage === 1 && ci === 0);
        s += `<g class="${on ? 'a-pop' : ''}" style="animation-delay:${(ri * cols.length + ci) * 0.25}s">` + M.rc(x, y, c.w, r.h, on ? fills[(ri * cols.length + ci) % 4] : '#fff', M.C.ink, 2.5, 4) + (on ? M.tx(x + c.w / 2, y + r.h / 2 + 6, cells[ri][ci], { s: 17 }) : '') + '</g>';
        x += c.w;
      });
      s += M.tx(x0 - 10, y + r.h / 2 + 6, r.l, { a: 'end', s: 18, c: M.C.purple }); y += r.h;
    });
    let x = x0; cols.forEach(c => { s += M.tx(x + c.w / 2, y0 - 10, c.l, { s: 18, c: M.C.purple }); x += c.w; });
    return M.svg(W + x0 + 20, H + y0 + 14, s, 'area model: a rectangle split into parts to show expanding brackets');
  }
  // Line graph on a grid. o: m,c,xmin,xmax,ymin,ymax,pts,stage(0 axes,1 +points,2 +line,3 +intercepts),tri,hiY,hiX
  function graphSVG(o) {
    const xmin = o.xmin === undefined ? -6 : o.xmin, xmax = o.xmax === undefined ? 6 : o.xmax, ymin = o.ymin === undefined ? -6 : o.ymin, ymax = o.ymax === undefined ? 6 : o.ymax;
    const cs = o.cs || Math.min(32, 340 / Math.max(xmax - xmin, ymax - ymin)), Lm = 34, Tm = 18, W = (xmax - xmin) * cs + Lm + 30, H = (ymax - ymin) * cs + Tm + 30;
    const X = v => Lm + (v - xmin) * cs, Y = v => Tm + (ymax - v) * cs, st = o.stage === undefined ? 3 : o.stage;
    let s = '';
    for (let v = xmin; v <= xmax; v++) s += M.ln(X(v), Y(ymin), X(v), Y(ymax), '#dbe3f3', 1);
    for (let v = ymin; v <= ymax; v++) s += M.ln(X(xmin), Y(v), X(xmax), Y(v), '#dbe3f3', 1);
    const ax = (xmin <= 0 && xmax >= 0) ? 0 : xmin, ay = (ymin <= 0 && ymax >= 0) ? 0 : ymin;
    s += M.ln(X(xmin), Y(ay), X(xmax) + 8, Y(ay), M.C.ink, 2.5) + M.ln(X(ax), Y(ymin), X(ax), Y(ymax) - 8, M.C.ink, 2.5);
    s += M.tx(X(xmax) + 16, Y(ay) + 5, 'x', { s: 15, c: M.C.purple }) + M.tx(X(ax) + 12, Y(ymax) - 10, 'y', { s: 15, c: M.C.purple });
    const stepv = Math.max(xmax - xmin, ymax - ymin) > 12 ? 2 : 1;
    for (let v = xmin; v <= xmax; v += 1) if (v !== 0 && v % stepv === 0) s += M.tx(X(v), Y(ay) + 15, mi(v), { s: 11, w: 700 });
    for (let v = ymin; v <= ymax; v += 1) if (v !== 0 && v % stepv === 0) s += M.tx(X(ax) - 7, Y(v) + 4, mi(v), { a: 'end', s: 11, w: 700 });
    if (ax === 0 && ay === 0) s += M.tx(X(0) - 7, Y(0) + 15, '0', { a: 'end', s: 11 });
    if (o.m !== undefined && st >= 2) {
      let lo = xmin, hi = xmax;
      if (o.m !== 0) { const xa = (ymin - o.c) / o.m, xb = (ymax - o.c) / o.m; lo = Math.max(xmin, Math.min(xa, xb)); hi = Math.min(xmax, Math.max(xa, xb)); }
      s += `<path class="a-draw" pathLength="1000" d="M${X(lo).toFixed(1)},${Y(o.m * lo + o.c).toFixed(1)} L${X(hi).toFixed(1)},${Y(o.m * hi + o.c).toFixed(1)}" fill="none" stroke="${M.C.blue}" stroke-width="4" stroke-linecap="round"/>`;
    }
    if (o.tri) { const [x1, y1, x2, y2] = o.tri; s += `<g class="a-fade" style="animation-delay:.8s">` + M.ln(X(x1), Y(y1), X(x2), Y(y1), M.C.orange, 3, 'stroke-dasharray="6 4"') + M.ln(X(x2), Y(y1), X(x2), Y(y2), M.C.pink, 3, 'stroke-dasharray="6 4"') + M.tx((X(x1) + X(x2)) / 2, Y(y1) + (y2 >= y1 ? 17 : -8), 'run ' + (x2 - x1), { s: 13, c: M.C.orange }) + M.tx(X(x2) + 8, (Y(y1) + Y(y2)) / 2 + 4, 'rise ' + mi(y2 - y1), { a: 'start', s: 13, c: M.C.pink }) + '</g>'; }
    (o.pts || []).forEach((p, i) => { if (st >= 1) s += `<g class="a-pop" style="animation-delay:${i * 0.3}s">` + M.circ(X(p[0]), Y(p[1]), 6, p[2] || M.C.pink, M.C.ink, 1.5) + (p[3] ? M.tx(X(p[0]) + 10, Y(p[1]) - 9, p[3], { s: 13, a: 'start' }) : '') + '</g>'; });
    if (o.hiY && st >= 3) s += `<g class="a-pop" style="animation-delay:1.2s">` + M.circ(X(0), Y(o.c), 9, M.C.red, M.C.ink, 2) + M.tx(X(0) + 14, Y(o.c) - 8, 'y-intercept', { a: 'start', s: 13, c: M.C.red }) + '</g>';
    if (o.hiX && st >= 3) s += `<g class="a-pop" style="animation-delay:1.6s">` + M.circ(X(-o.c / o.m), Y(0), 9, M.C.green, M.C.ink, 2) + M.tx(X(-o.c / o.m) + 12, Y(0) - 10, 'x-intercept', { a: 'start', s: 13, c: M.C.green }) + '</g>';
    return M.svg(W, H, s, o.desc || 'coordinate grid');
  }
  // Venn diagram. reg: {a,ab,b,out} arrays of strings; hl: which region(s) to highlight
  function vennSVG(reg, nameA, nameB, hl, totalLabel) {
    const id = 'vc' + (++uid), W = 400, H = 220, ax = 150, bx = 250, cy = 112, R = 72, cell = (arr, x, y) => M.tx(x, y, arr.join(arr.join('').length > 14 ? ' ' : ', '), { s: arr.join('').length > 14 ? 13 : 17, w: 800 });
    const hi = '#ffd166', ci = (x, f) => `<circle cx="${x}" cy="${cy}" r="${R}" fill="${f}" stroke="${M.C.ink}" stroke-width="3"/>`;
    let s = `<defs><clipPath id="${id}"><circle cx="${ax}" cy="${cy}" r="${R}"/></clipPath></defs>` + M.rc(8, 20, W - 16, H - 28, hl === 'neither' ? '#fff3cf' : '#fff', M.C.ink, 3, 10);
    s += ci(ax, hl === 'union' || hl === 'a' || hl === 'aonly' ? hi : '#e9f2ff') + ci(bx, hl === 'union' || hl === 'b' || hl === 'bonly' ? hi : '#ffe9f0');
    if (hl === 'aonly') s += ci(bx, '#ffe9f0'); if (hl === 'bonly') s += ci(ax, '#e9f2ff');
    s += `<circle cx="${bx}" cy="${cy}" r="${R}" fill="${hl === 'both' ? hi : 'none'}" clip-path="url(#${id})" stroke="none"/>`;
    if (hl === 'both') s += `<circle cx="${bx}" cy="${cy}" r="${R}" fill="${hi}" clip-path="url(#${id})"/>`;
    s += `<circle cx="${ax}" cy="${cy}" r="${R}" fill="none" stroke="${M.C.ink}" stroke-width="3"/><circle cx="${bx}" cy="${cy}" r="${R}" fill="none" stroke="${M.C.ink}" stroke-width="3"/>`;
    s += M.tx(ax - 38, 16, nameA, { s: 15, c: M.C.blue }) + M.tx(bx + 38, 16, nameB, { s: 15, c: M.C.pink }) + (totalLabel ? M.tx(W - 16, H - 4, totalLabel, { a: 'end', s: 12, c: M.C.ink }) : '');
    s += cell(reg.a, 112, cy + 6) + cell(reg.ab, 200, cy + 6) + cell(reg.b, 288, cy + 6) + cell(reg.out, 352, 168);
    return `<div class="a-fade">` + M.svg(W, H, s, `Venn diagram of ${nameA} and ${nameB}: only ${nameA}: ${reg.a.join(' ')}; both: ${reg.ab.join(' ')}; only ${nameB}: ${reg.b.join(' ')}; neither: ${reg.out.join(' ')}`) + '</div>';
  }
  // Balance scale for "missing number" equations
  function balance(left, right) {
    let s = M.ln(150, 120, 150, 70, M.C.ink, 5) + M.poly([[120, 138], [180, 138], [150, 92]], '#ffd166', M.C.ink, 3) + M.ln(40, 70, 260, 70, M.C.ink, 5);
    s += M.ln(40, 70, 40, 92, M.C.ink, 2) + M.ln(260, 70, 260, 92, M.C.ink, 2) + M.rc(5, 92, 70, 8, M.C.blue, M.C.ink, 2, 3) + M.rc(225, 92, 70, 8, M.C.pink, M.C.ink, 2, 3);
    s += M.tx(40, 62, left, { s: 17 }) + M.tx(260, 62, right, { s: 17 });
    return M.svg(300, 150, s, `balance scale: ${M.strip(left)} on the left balances ${M.strip(right)} on the right`);
  }
  // Speed / distance / time triangle with one letter hidden
  function sdt(hide) {
    const L = (l, x, y) => M.tx(x, y, hide === l ? '?' : l, { s: 26, c: hide === l ? M.C.red : M.C.ink });
    let s = M.poly([[100, 14], [20, 126], [180, 126]], '#fff0c9', M.C.ink, 3) + M.ln(48, 80, 152, 80, M.C.ink, 3) + M.ln(100, 80, 100, 126, M.C.ink, 3) + L('D', 100, 62) + L('S', 66, 116) + L('T', 134, 116);
    return M.svg(200, 140, s, 'speed distance time triangle: D on top, S and T below');
  }

  Object.assign(M, { areaGrid, graphSVG, vennSVG, balance, sdt });

  /* ============ Algebra conventions ============ */
  G.conv = (r, L) => {
    const t = Math.max(5, T(L)), o = []; let q;
    if (t <= 5) {
      o.push(() => { const a = r.int(2, 9); q = pick(r, [`${a} × n`, `${a} + n`, `${a}0 + n`, `n × n × ${a}`], 0, `In algebra, <b>${a}n</b> means…`, { sol: `A number written right next to a letter means multiply; so ${a}n = ${a} × n`, hint: 'When a number and a letter touch, there is a hidden sign between them. Which sign is it?' }); });
      o.push(() => { const a = r.int(2, 9); q = alg(`Write <b>n × ${a}</b> the way algebra is written (number first, no × sign).`, a + 'n', { sol: `Put the number first and drop the × sign; n × ${a} = ${a}n`, hint: 'Number first, then the letter, and leave out the × sign.' }); });
      o.push(() => { const a = r.int(2, 9), b = r.int(1, 9); q = num(`In <b>${a}x + ${b}</b>, what is the <b>coefficient</b> of x (the number multiplying x)?`, a, { sol: `The coefficient is the number stuck to the front of the letter; here it is ${a}`, hint: 'Find the letter x. The coefficient is the number written right before it.' }); });
      o.push(() => { const k = r.int(3, 6); q = pick(r, [`${k}a`, `a${k}`, `a + ${k}`, `${k} + a`], 0, `Which is the same as <b>${Array(k).fill('a').join(' + ')}</b>?`, { sol: `a is added ${k} times, so there are ${k} lots of a; that is ${k}a`, hint: 'Count how many a\'s are being added together.' }); });
      o.push(() => { q = alg(`Write <b>a × a</b> using a power.`, 'a^2', { sol: 'A number multiplied by itself is squared; a × a = a²', hint: 'Multiplying a letter by itself is called squaring. Write a small 2 up high.', ph: 'e.g. a²' }); });
    } else if (t === 6) {
      o.push(() => { const a = r.int(2, 9), b = r.int(2, 9); q = alg(`Simplify: <b>${a}a + ${b}a</b>`, (a + b) + 'a', { sol: `Same letter, so add the numbers in front; ${a} + ${b} = ${a + b}; ${a + b}a`, hint: 'These are like terms (same letter), so you can add them. Add just the numbers in front.' }); });
      o.push(() => { const a = r.int(3, 7), c = r.int(1, a - 1), b = r.int(2, 6), d = r.int(1, b - 1); q = alg(`Simplify: <b>${a}x + ${b}y − ${c}x + ${d}y</b>`, `${a - c}x+${b + d}y`, { ph: 'e.g. 4x + 3y', sol: `x terms: ${a}x − ${c}x = ${a - c}x; y terms: ${b}y + ${d}y = ${b + d}y; so ${a - c}x + ${b + d}y`, hint: 'Sort into two piles: all the x terms, then all the y terms. Keep the sign in front of each term.' }); });
      o.push(() => { const a = r.int(2, 7), b = r.int(2, 7), c = r.int(2, 9); q = num(`How many <b>terms</b> are in <b>${a}a + ${b}b − ${c}</b>?`, 3, { sol: `Terms are separated by + or − signs; ${a}a, ${b}b and ${c} are 3 terms`, hint: 'Terms are the chunks separated by + or − signs. Count the chunks.' }); });
      o.push(() => { const a = r.int(2, 9), b = r.int(2, 12); q = num(`What is the <b>constant term</b> (the number with no letter) in <b>${a}x − ${b}</b>? Keep its sign!`, -b, { sol: `The part with no letter is −${b}`, hint: 'Find the part with no letter. The sign in front of it belongs to it.' }); });
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6); q = pick(r, [`${a}x and ${b}x`, `${a}x and ${b}y`, `${a}x and ${b}x²`, `${a}x and ${b}`], 0, `Which pair are <b>like terms</b>?`, { sol: `Like terms have exactly the same letters and powers; only ${a}x and ${b}x match`, hint: 'Like terms have exactly the same letter with exactly the same power. Check each pair.' }); });
    } else if (t === 7) {
      o.push(() => { const k = r.int(2, 9); q = alg(`Write <b>x × y × ${k}</b> in the usual algebra way.`, k + 'xy', { sol: `Number first, then letters in alphabetical order, no × signs; ${k}xy`, hint: 'Number first, then the letters side by side with no × signs.' }); });
      o.push(() => { const k = r.int(2, 9); q = pick(r, [`n/${k}`, `${k}/n`, `n${k}`, `${k}n`], 0, `Which is the usual way to write <b>n divided by ${k}</b>?`, { sol: `The thing being divided goes on top; n/${k}`, hint: 'In a fraction, the number being divided goes on top.' }); });
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 9); q = pick(r, [`${a} × (n + ${b})`, `${a} + n + ${b}`, `${a}n + ${b}`, `${a}n × ${b}`], 0, `What does <b>${a}(n + ${b})</b> mean?`, { sol: `A number just outside a bracket multiplies everything inside; ${a} × (n + ${b})`, hint: 'A number just outside a bracket is multiplying the whole bracket.' }); });
      o.push(() => { const a = r.int(2, 6); q = pick(r, [`${a} × a × a`, `${a} × ${a} × a`, `${a}a × ${a}a`, `(${a}a)²`], 0, `<b>${a}a²</b> means…`, { sol: `The power 2 belongs only to the letter right before it; ${a}a² = ${a} × a × a`, hint: 'The little 2 only squares the letter it sits on, not the number in front.' }); });
    } else {
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6); q = alg(`Simplify: <b>${a}a × ${b}b</b>`, (a * b) + 'ab', { sol: `Multiply the numbers: ${a} × ${b} = ${a * b}; then write the letters: ab; so ${a * b}ab`, hint: 'Multiply the numbers together first, then put the letters next to them.' }); });
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6); q = alg(`Simplify: <b>${a}x² + ${b}x²</b>`, (a + b) + 'x^2', { ph: 'e.g. 7x²', sol: `x² is the same in both so these are like terms; ${a} + ${b} = ${a + b}; ${a + b}x²`, hint: 'Both terms have x². Add the numbers in front and keep the x².' }); });
      o.push(() => { const a = r.int(2, 5), b = r.int(2, 5); q = alg(`Simplify: <b>${a}m × ${b}m</b>`, (a * b) + 'm^2', { ph: 'e.g. 6m²', sol: `${a} × ${b} = ${a * b}; m × m = m²; so ${a * b}m²`, hint: 'Multiply the numbers, then remember m × m is m squared.' }); });
    }
    run(r, o); return q;
  };

  /* ============ Substitution ============ */
  G.subst = (r, L) => {
    const t = Math.max(5, T(L)), o = []; let q;
    const sub = (expr, a, steps, hint, extra = {}) => num(`Find the value of <b>${expr}</b>${extra.when}`, a, Object.assign({ sol: steps.map(s => s[0]).join('; '), hint, anim: A([[`Start with <b>${expr}</b>${extra.when}`, expr]].concat(steps.map((s, i) => [s[0], s[1]]))) }, extra.o || {}));
    if (t <= 5) {
      o.push(() => { const a = r.int(2, 6), b = r.int(1, 9), x = r.int(2, 9); q = sub(`${a}x + ${b}`, a * x + b, [[`Swap x for ${x}, and remember ${a}x means ${a} × x: ${a} × ${x} + ${b}`, `${a} × <b class="sw">${x}</b> + ${b}`], [`Multiply first: ${a * x} + ${b}`, `${a * x} + ${b}`], [`Add: ${a * x + b}`, `${a * x + b}`]], 'Replace the letter with its number. 3a means 3 × a, and multiplying comes before adding.', { when: ` when x = ${x}` }); });
      o.push(() => { const a = r.int(2, 5), b = r.int(1, 8), x = r.int(b, 9); q = sub(`${a}n − ${b}`, a * x - b, [[`Swap n for ${x}: ${a} × ${x} − ${b}`, `${a} × <b class="sw">${x}</b> − ${b}`], [`Multiply first: ${a * x} − ${b}`, `${a * x} − ${b}`], [`Subtract: ${a * x - b}`, `${a * x - b}`]], 'Swap the letter for its number, then multiply before you subtract.', { when: ` when n = ${x}` }); });
      o.push(() => { const x = r.int(2, 12), y = r.int(2, 12); q = sub(`x + y`, x + y, [[`Swap x for ${x} and y for ${y}: ${x} + ${y}`, `<b class="sw">${x}</b> + <b class="sw">${y}</b>`], [`Add: ${x + y}`, `${x + y}`]], 'Put each number in place of its letter, then do the sum.', { when: ` when x = ${x} and y = ${y}` }); });
      o.push(() => { const l = r.int(3, 12), w = r.int(2, 9); q = num(`The area of a rectangle is <b>A = l × w</b>. Find A when <b>l = ${l}</b> and <b>w = ${w}</b>.`, l * w, { sol: `Swap in the numbers: A = ${l} × ${w}; A = ${l * w}`, hint: 'Replace l and w with their numbers, then multiply.', anim: A([['Start with the formula <b>A = l × w</b>', 'A = l × w'], [`Swap l for ${l} and w for ${w}`, `A = <b class="sw">${l}</b> × <b class="sw">${w}</b>`], [`Multiply: ${l * w}`, `A = ${l * w}`]]) }); });
    } else if (t === 6) {
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6), x = r.int(2, 7), y = r.int(2, 7); q = sub(`${a}a + ${b}b`, a * x + b * y, [[`Swap a for ${x} and b for ${y}: ${a} × ${x} + ${b} × ${y}`, `${a} × <b class="sw">${x}</b> + ${b} × <b class="sw">${y}</b>`], [`Multiply first: ${a * x} + ${b * y}`, `${a * x} + ${b * y}`], [`Add: ${a * x + b * y}`, `${a * x + b * y}`]], 'Swap both letters for their numbers. Do both multiplications before the adding.', { when: ` when a = ${x} and b = ${y}` }); });
      o.push(() => { const n = r.int(2, 9); q = sub(`n²`, n * n, [[`Swap n for ${n}: ${n}²`, `<b class="sw">${n}</b>²`], [`${n}² means ${n} × ${n} = ${n * n}`, `${n} × ${n} = ${n * n}`]], 'n² means n × n (the number times itself), NOT n × 2.', { when: ` when n = ${n}` }); });
      o.push(() => { const a = r.int(3, 9), b = r.int(5, 20), n = r.int(2, 9); q = num(`A taxi costs <b>C = ${a}n + ${b}</b> dollars for a trip of n kilometres. Find the cost for <b>n = ${n}</b> km.`, a * n + b, { unit: '', pre: '$', sol: `Swap n for ${n}: ${a} × ${n} + ${b}; ${a * n} + ${b} = ${a * n + b}`, hint: 'Swap n for its number, multiply first, then add the starting fee.', anim: A([[`Start with <b>C = ${a}n + ${b}</b>`, `C = ${a}n + ${b}`], [`Swap n for ${n}: ${a} × ${n} + ${b}`, `C = ${a} × <b class="sw">${n}</b> + ${b}`], [`Multiply first: ${a * n} + ${b}`, `C = ${a * n} + ${b}`], [`Add: $${a * n + b}`, `C = ${a * n + b}`]]) }); });
      o.push(() => { const a = r.int(15, 30), b = r.int(2, 5), x = r.int(2, 5); q = sub(`${a} − ${b}x`, a - b * x, [[`Swap x for ${x}: ${a} − ${b} × ${x}`, `${a} − ${b} × <b class="sw">${x}</b>`], [`Multiply first: ${a} − ${b * x}`, `${a} − ${b * x}`], [`Subtract: ${a - b * x}`, `${a - b * x}`]], 'Careful! Multiply before subtracting – do not do 15 − 2 first.', { when: ` when x = ${x}` }); });
    } else if (t === 7) {
      o.push(() => { const a = r.int(2, 5), x = r.int(2, 5); q = sub(`${a}x²`, a * x * x, [[`Swap x for ${x}: ${a} × ${x}²`, `${a} × <b class="sw">${x}</b>²`], [`Powers first: ${x}² = ${x * x}`, `${a} × ${x * x}`], [`Multiply: ${a * x * x}`, `${a * x * x}`]], 'Powers come before multiplying: square the x first, then multiply by the number in front.', { when: ` when x = ${x}` }); });
      o.push(() => { const a = r.int(2, 6), x = r.int(-6, -1); q = sub(`${a} − 2x`, a - 2 * x, [[`Swap x for ${mi(x)}, using brackets: ${a} − 2 × (${mi(x)})`, `${a} − 2 × (<b class="sw">${mi(x)}</b>)`], [`2 × (${mi(x)}) = ${mi(2 * x)}`, `${a} − (${mi(2 * x)})`], [`Subtracting a negative is adding: ${a} + ${-2 * x} = ${a - 2 * x}`, `${a - 2 * x}`]], 'Put the negative number in brackets. Minus a negative number turns into plus.', { when: ` when x = ${mi(x)}` }); });
      o.push(() => { const x = r.int(-6, -2), k = r.int(2, 9); q = sub(`x² − ${k}`, x * x - k, [[`Swap x for ${mi(x)}: (${mi(x)})² − ${k}`, `(<b class="sw">${mi(x)}</b>)² − ${k}`], [`(${mi(x)})² = ${x * x} (negative × negative = positive)`, `${x * x} − ${k}`], [`Subtract: ${x * x - k}`, `${x * x - k}`]], 'Put the negative in brackets and square the WHOLE thing: negative × negative = positive.', { when: ` when x = ${mi(x)}` }); });
      o.push(() => { const a = r.int(-5, -2), b = r.int(2, 6); q = sub(`2a + 3b`, 2 * a + 3 * b, [[`Swap a for ${mi(a)} and b for ${b}: 2 × (${mi(a)}) + 3 × ${b}`, `2 × (<b class="sw">${mi(a)}</b>) + 3 × <b class="sw">${b}</b>`], [`Multiply first: ${mi(2 * a)} + ${3 * b}`, `${mi(2 * a)} + ${3 * b}`], [`Add: ${2 * a + 3 * b}`, `${mi(2 * a + 3 * b)}`]], 'Swap both letters (negatives in brackets), do the multiplications, then add.', { when: ` when a = ${mi(a)} and b = ${b}` }); });
    } else {
      o.push(() => { const a = r.int(2, 4), b = r.int(2, 6), x = r.int(-4, -2), y = r.int(2, 7); q = sub(`${a}a² − ${b}b`, a * x * x - b * y, [[`Swap a for ${mi(x)} and b for ${y}: ${a} × (${mi(x)})² − ${b} × ${y}`, `${a} × (<b class="sw">${mi(x)}</b>)² − ${b} × <b class="sw">${y}</b>`], [`Powers first: (${mi(x)})² = ${x * x}`, `${a} × ${x * x} − ${b} × ${y}`], [`Multiply: ${a * x * x} − ${b * y}`, `${a * x * x} − ${b * y}`], [`Subtract: ${a * x * x - b * y}`, `${mi(a * x * x - b * y)}`]], 'Order of operations still applies: brackets/powers, then multiply, then subtract.', { when: ` when a = ${mi(x)} and b = ${y}` }); });
      o.push(() => { const a = r.int(2, 5), b = r.int(6, 9); q = sub(`(a − b)²`, (a - b) * (a - b), [[`Swap in the numbers: (${a} − ${b})²`, `(<b class="sw">${a}</b> − <b class="sw">${b}</b>)²`], [`Brackets first: ${a} − ${b} = ${mi(a - b)}`, `(${mi(a - b)})²`], [`Square it: ${(a - b) * (a - b)}`, `${(a - b) * (a - b)}`]], 'Do the bracket first, then square the answer.', { when: ` when a = ${a} and b = ${b}` }); });
      o.push(() => { const u = r.int(2, 9), a = r.int(2, 6), t2 = r.int(2, 8); q = num(`Use <b>v = u + at</b> to find v when <b>u = ${u}</b>, <b>a = ${a}</b> and <b>t = ${t2}</b>.`, u + a * t2, { sol: `Swap in the numbers: v = ${u} + ${a} × ${t2}; multiply first: ${u} + ${a * t2}; v = ${u + a * t2}`, hint: 'at means a × t. Multiply a and t first, then add u.', anim: A([['Start with <b>v = u + at</b> (at means a × t)', 'v = u + at'], [`Swap in the numbers: ${u} + ${a} × ${t2}`, `v = <b class="sw">${u}</b> + <b class="sw">${a}</b> × <b class="sw">${t2}</b>`], [`Multiply first: ${u} + ${a * t2}`, `v = ${u} + ${a * t2}`], [`Add: ${u + a * t2}`, `v = ${u + a * t2}`]]) }); });
    }
    run(r, o); return q;
  };

  /* ============ Expanding brackets ============ */
  G.expand = (r, L) => {
    const t = Math.max(6, T(L)), o = []; let q;
    if (t === 6) {
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 9); q = alg(`<b>Expand</b> (remove the brackets): <b>${a}(x + ${b})</b>`, `${a}x+${a * b}`, { svg: areaGrid([{ l: a, h: 70 }], [{ l: 'x', w: 130 }, { l: b, w: 80 }], [[`${a}x`, a * b]], 2), desc: `a rectangle ${a} high split into a part of width x and a part of width ${b}`, sol: `${a} × x = ${a}x; ${a} × ${b} = ${a * b}; so ${a}x + ${a * b}`, hint: `Multiply the ${a} by EACH thing inside the bracket: the x, then the ${b}. The picture shows the two areas.`, anim: [{ c: `Draw it as a rectangle: ${a} high, and x + ${b} wide`, v: areaGrid([{ l: a, h: 70 }], [{ l: 'x', w: 130 }, { l: b, w: 80 }], [[`${a}x`, a * b]], 0) }, { c: `The first part has area ${a} × x = <b>${a}x</b>`, v: areaGrid([{ l: a, h: 70 }], [{ l: 'x', w: 130 }, { l: b, w: 80 }], [[`${a}x`, a * b]], 1) }, { c: `The second part has area ${a} × ${b} = <b>${a * b}</b>`, v: areaGrid([{ l: a, h: 70 }], [{ l: 'x', w: 130 }, { l: b, w: 80 }], [[`${a}x`, a * b]], 2) }, { c: `Add the two areas: <b>${a}x + ${a * b}</b>` }] }); });
      o.push(() => { const a = r.int(2, 7), b = r.int(2, 9); q = num(`Fill in the missing number: <b>${a}(x + ${b}) = ${a}x + ${B}</b>`, a * b, { svg: areaGrid([{ l: a, h: 70 }], [{ l: 'x', w: 130 }, { l: b, w: 80 }], [[`${a}x`, '?']], 2), desc: `a rectangle ${a} high split into a part of width x and a part of width ${b}`, sol: `The ${a} multiplies the ${b} too; ${a} × ${b} = ${a * b}`, hint: `The ${a} outside multiplies EVERYTHING inside. What is ${a} × ${b}?` }); });
      o.push(() => { const a = r.int(2, 7), b = r.int(2, 9); q = num(`Fill in the missing number: <b>${a}(x + ${B}) = ${a}x + ${a * b}</b>`, b, { sol: `${a} × ? = ${a * b}; ${a * b} ÷ ${a} = ${b}`, hint: `Work backwards: what do you multiply ${a} by to get ${a * b}?` }); });
    } else if (t === 7) {
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6), c = r.int(1, 9); q = alg(`<b>Expand</b>: <b>${a}(${b}x − ${c})</b>`, `${a * b}x-${a * c}`, { sol: `${a} × ${b}x = ${a * b}x; ${a} × (−${c}) = −${a * c}; so ${a * b}x − ${a * c}`, hint: 'Multiply EACH term inside by the number outside, and keep the minus sign with the term it is attached to.' }); });
      o.push(() => { const b = r.int(2, 9); q = alg(`<b>Expand</b>: <b>x(x + ${b})</b>`, `x^2+${b}x`, { ph: 'e.g. x² + 5x', sol: `x × x = x²; x × ${b} = ${b}x; so x² + ${b}x`, hint: 'Multiply the x outside by each term inside. Remember x × x = x².' }); });
      o.push(() => { const a = r.int(2, 5), b = r.int(1, 8), c = r.int(2, 6); q = alg(`<b>Expand and simplify</b>: <b>${a}(x + ${b}) + ${c}x</b>`, `${a + c}x+${a * b}`, { sol: `Expand: ${a}x + ${a * b}; then add ${c}x; ${a}x + ${c}x = ${a + c}x; so ${a + c}x + ${a * b}`, hint: 'Expand the bracket first. Then collect the x terms together.' }); });
      o.push(() => { const a = r.int(2, 4), b = r.int(1, 6), c = r.int(2, 4), d = r.int(1, 6); q = alg(`<b>Expand and simplify</b>: <b>${a}(x + ${b}) + ${c}(x + ${d})</b>`, `${a + c}x+${a * b + c * d}`, { sol: `${a}(x + ${b}) = ${a}x + ${a * b}; ${c}(x + ${d}) = ${c}x + ${c * d}; add: ${a + c}x + ${a * b + c * d}`, hint: 'Expand each bracket on its own, then add the x terms and add the plain numbers.' }); });
      o.push(() => { const a = r.int(2, 5), b = r.int(2, 9); q = alg(`<b>Expand</b>: <b>−${a}(x − ${b})</b>`, `-${a}x+${a * b}`, { sol: `−${a} × x = −${a}x; −${a} × (−${b}) = +${a * b} (negative × negative = positive); so −${a}x + ${a * b}`, hint: 'A negative times a negative is a positive. Do the x term first, then the number.' }); });
    } else {
      o.push(() => { const a = r.int(2, 6), b = r.int(2, 6); const gr = [{ l: 'x', h: 70 }, { l: a, h: 46 }], gc = [{ l: 'x', w: 100 }, { l: b, w: 66 }]; q = alg(`<b>Expand and simplify</b>: <b>(x + ${a})(x + ${b})</b>`, pa(1, a + b, a * b), { ph: 'e.g. x² + 5x + 6', svg: areaGrid(gr, gc, [['x²', `${b}x`], [`${a}x`, a * b]], 2), desc: `area model for (x + ${a})(x + ${b})`, sol: `x × x = x²; x × ${b} = ${b}x; ${a} × x = ${a}x; ${a} × ${b} = ${a * b}; add them: x² + ${a + b}x + ${a * b}`, hint: 'Every term in the first bracket multiplies every term in the second: 4 little products. Then join the two x terms.', anim: [{ c: `Make a box: one side x + ${a}, the other x + ${b}`, v: areaGrid(gr, gc, [['x²', `${b}x`], [`${a}x`, a * b]], 0) }, { c: `The four little areas: x², ${b}x, ${a}x and ${a * b}`, v: areaGrid(gr, gc, [['x²', `${b}x`], [`${a}x`, a * b]], 2) }, { c: `Join the two x terms: ${b}x + ${a}x = ${a + b}x` }, { c: `So the answer is x² + ${a + b}x + ${a * b}` }] }); });
      o.push(() => { const a = r.int(2, 7), b = r.int(1, 6); q = alg(`<b>Expand and simplify</b>: <b>(x − ${b})(x + ${a})</b>`, pa(1, a - b, -a * b), { ph: 'e.g. x² + 2x − 15', sol: `x × x = x²; x × ${a} = ${a}x; −${b} × x = −${b}x; −${b} × ${a} = −${a * b}; so x² + ${a - b}x − ${a * b}`, hint: 'Four little products. Watch the signs: the −' + b + ' stays negative every time it is multiplied by a positive.' }); });
      o.push(() => { const a = r.int(2, 8); q = alg(`<b>Expand</b>: <b>(x + ${a})²</b>`, `x^2+${2 * a}x+${a * a}`, { ph: 'e.g. x² + 6x + 9', sol: `(x + ${a})² means (x + ${a})(x + ${a}); x² + ${a}x + ${a}x + ${a * a}; so x² + ${2 * a}x + ${a * a}`, hint: 'Squared means "times itself". Write the bracket twice, then expand it like (x + a)(x + b).' }); });
      o.push(() => { const a = r.int(2, 9); q = alg(`<b>Expand and simplify</b>: <b>(x + ${a})(x − ${a})</b>`, `x^2-${a * a}`, { ph: 'e.g. x² − 16', sol: `x² − ${a}x + ${a}x − ${a * a}; the middle terms cancel; so x² − ${a * a}`, hint: 'Expand with four products. Look at the two middle terms – what happens when you add them?' }); });
      o.push(() => { const a = r.int(1, 5), b = r.int(1, 5); q = num(`Fill in the missing number: <b>(x + ${a})(x + ${B}) = x² + ${a + b}x + ${a * b}</b>`, b, { sol: `The plain numbers multiply: ${a} × ? = ${a * b}; ? = ${b}. Check: ${a} + ${b} = ${a + b} ✓`, hint: `The number terms must multiply to ${a * b}. What do you multiply ${a} by to get ${a * b}?` }); });
    }
    run(r, o); return q;
  };

  /* ============ Line graphs & intercepts ============ */
  G.linegraph = (r, L) => {
    const t = Math.max(4, T(L)), o = []; let q;
    const gd = (m, c) => `a graph of the straight line y = ${linA(m, c)}`;
    if (t <= 5) {
      o.push(() => { const m = r.int(1, 2), c = r.int(0, 3), x = r.int(1, 4); const y = m * x + c; q = num(`The line on the graph is <b>y = ${linD(m, c)}</b>. When <b>x = ${x}</b>, what is y? (Go along to ${x}, then up to the line.)`, y, { svg: graphSVG({ m, c, xmin: 0, xmax: 6, ymin: 0, ymax: 10, stage: 2, desc: gd(m, c) }), desc: gd(m, c) + ` (first quadrant), asked for y when x = ${x}`, sol: `Put x = ${x} into the rule: y = ${m} × ${x} + ${c}; ${m * x} + ${c} = ${y}`, hint: 'Find x on the bottom axis, go straight up to the line, then read across to the y axis. Or put x into the rule.', anim: [{ c: `Start at x = ${x} on the bottom axis`, v: graphSVG({ m, c, xmin: 0, xmax: 6, ymin: 0, ymax: 10, stage: 2, pts: [[x, 0, M.C.green, 'x = ' + x]], desc: gd(m, c) }) }, { c: `Go straight up to the line`, v: graphSVG({ m, c, xmin: 0, xmax: 6, ymin: 0, ymax: 10, stage: 2, pts: [[x, 0, M.C.green], [x, y, M.C.red, '?']], desc: gd(m, c) }) }, { c: `Read across to the y axis: y = <b>${y}</b>` }] }); });
      o.push(() => { const x = r.int(2, 6), c = r.int(1, 6); const sx = x + c; q = pick(r, [`(${x}, ${sx})`, `(${x}, ${sx + 1})`, `(${sx}, ${x})`, `(${x + 1}, ${sx - 1})`], 0, `Which point lies on the line <b>y = x + ${c}</b>?`, { sol: `For each point, check if y = x + ${c}. For (${x}, ${sx}): ${x} + ${c} = ${sx} ✓`, hint: `Add ${c} to each x. The point whose y equals x + ${c} is on the line.` }); });
      o.push(() => { const m = r.int(2, 4), x = r.int(2, 5); q = num(`Complete the table for <b>y = ${m}x</b>. When <b>x = ${x}</b>, y = ?`, m * x, { sol: `y = ${m} × ${x}; y = ${m * x}`, hint: `${m}x means ${m} × x. Swap x for ${x} and multiply.` }); });
    } else if (t === 6) {
      o.push(() => { const m = r.int(2, 4), c = r.int(1, 5), x = r.int(2, 6); q = num(`A line has the rule <b>y = ${m}x + ${c}</b>. What is y when <b>x = ${x}</b>?`, m * x + c, { sol: `Swap x for ${x}: y = ${m} × ${x} + ${c}; ${m * x} + ${c} = ${m * x + c}`, hint: 'Swap x for its number. Multiply first, then add.' }); });
      o.push(() => { const m = r.int(1, 3), c = r.int(0, 4), x = r.int(1, 5); q = Object.assign({ prompt: `A point on the line <b>y = ${linD(m, c)}</b> has <b>x = ${x}</b>. Write the point as coordinates. (like 3,7)`, type: 'coord', answer: `${x},${m * x + c}`, sol: `y = ${m} × ${x} + ${c} = ${m * x + c}; the point is (${x}, ${m * x + c})`, hint: 'Find y by swapping x into the rule. Coordinates are written (x, y).' }); });
      o.push(() => { const m = r.pick([1, 2, -1, -2, 1]), c = r.int(-3, 4); q = num(`Where does this line cross the <b>y-axis</b>? Give the y-value.`, c, { svg: graphSVG({ m, c, stage: 3, hiY: true, desc: gd(m, c) }), desc: gd(m, c) + `, asked where it crosses the y-axis`, sol: `Look where the line meets the vertical axis; it crosses at y = ${c}`, hint: 'The y-axis is the vertical line. Find the spot where the blue line touches it and read the number beside it.', anim: [{ c: 'Here is the line on the grid', v: graphSVG({ m, c, stage: 2, desc: gd(m, c) }) }, { c: 'Find the place where it crosses the vertical (y) axis', v: graphSVG({ m, c, stage: 3, hiY: true, desc: gd(m, c) }) }, { c: `It crosses at y = <b>${mi(c)}</b>` }] }); });
    } else if (t === 7) {
      o.push(() => { const m = r.int(2, 6), c = r.int(-9, 9); if (!c) return o[0](); q = num(`Find the <b>y-intercept</b> of <b>y = ${linD(m, c)}</b>. (Where does it cross the y-axis? Give the y-value.)`, c, { sol: `At the y-axis, x = 0; y = ${m} × 0 ${c < 0 ? '−' : '+'} ${Math.abs(c)}; y = ${mi(c)}`, hint: 'On the y-axis, x is 0. Put 0 in for x – the ' + m + 'x part disappears!', anim: A([[`Start with <b>y = ${linD(m, c)}</b>`, `y = ${linD(m, c)}`], ['On the y-axis, x is always 0. Swap x for 0', `y = ${m} × <b class="sw">0</b> ${c < 0 ? '−' : '+'} ${Math.abs(c)}`], [`${m} × 0 = 0, so it vanishes`, `y = 0 ${c < 0 ? '−' : '+'} ${Math.abs(c)}`], [`The y-intercept is ${mi(c)}`, `y = ${mi(c)}`]]) }); });
      o.push(() => { const m = r.pick([1, 2, 3, 4, -1, -2]), x0 = r.int(-5, 5); if (!x0) return o[0](); const c = -m * x0; q = num(`Find the <b>x-intercept</b> of <b>y = ${linD(m, c)}</b>. (Where does it cross the x-axis? Give the x-value.)`, x0, { sol: `On the x-axis, y = 0; 0 = ${linD(m, c)}; ${m * x0 < 0 ? '' : ''}${linD(m, 0)} = ${mi(-c)}; x = ${Math.abs(m) === 1 ? mi(x0) : mi(-c) + ' ÷ ' + mi(m) + ' = ' + mi(x0)}`, hint: 'On the x-axis, y is 0. Put 0 in for y, then solve for x (undo the + or − first).' }); });
      o.push(() => { const m = r.pick([1, 2, 3, -1, -2]), x0 = r.int(-4, 4); if (!x0) return o[0](); const c = -m * x0; if (Math.abs(c) > 6) return o[0](); q = num(`Where does this line cross the <b>x-axis</b>? Give the x-value.`, x0, { svg: graphSVG({ m, c, stage: 3, hiX: true, desc: gd(m, c) }), desc: gd(m, c) + ', asked where it crosses the x-axis', sol: `Look where the line meets the horizontal axis; it crosses at x = ${mi(x0)}`, hint: 'The x-axis is the horizontal line. Find where the blue line touches it and read the number below.', anim: [{ c: 'Here is the line on the grid', v: graphSVG({ m, c, stage: 2, desc: gd(m, c) }) }, { c: 'Find where it crosses the horizontal (x) axis', v: graphSVG({ m, c, stage: 3, hiX: true, desc: gd(m, c) }) }, { c: `It crosses at x = <b>${mi(x0)}</b>` }] }); });
      o.push(() => { const m = r.pick([1, 2, 3, -1, -2, -3]), c = r.int(-2, 2), x1 = r.int(-2, 0); const y1 = m * x1 + c, x2 = x1 + 1, y2 = m * x2 + c; q = num(`What is the <b>gradient</b> (steepness) of this line? Gradient = rise ÷ run.`, m, { svg: graphSVG({ m, c, stage: 3, tri: [x1, y1, x2, y2], pts: [[x1, y1, M.C.red], [x2, y2, M.C.red]], desc: gd(m, c) }), desc: gd(m, c) + ', asked for the gradient', sol: `Pick two points. Run (across) = 1; rise (up) = ${mi(m)}; gradient = ${mi(m)} ÷ 1 = ${mi(m)}`, hint: 'Pick two points on the line. Count how far you go ACROSS (run) and how far UP or DOWN (rise). Going down is negative.' }); });
    } else {
      o.push(() => { const m = r.int(2, 5), c = r.int(1, 9); q = alg(`A line has gradient <b>${m}</b> and crosses the y-axis at <b>(0, ${c})</b>. Write its equation: y = …`, `${m}x+${c}`, { pre: 'y =', sol: `The rule is y = (gradient)x + (y-intercept); y = ${m}x + ${c}`, hint: 'Lines follow y = mx + c. m is the gradient (steepness) and c is where it crosses the y-axis.' }); });
      o.push(() => { const m = r.int(2, 4), x0 = r.int(-6, -2), c = -m * x0; q = num(`Find the <b>x-intercept</b> of <b>y = ${linD(m, c)}</b>.`, x0, { sol: `Put y = 0: 0 = ${linD(m, c)}; ${linD(m, 0)} = ${mi(-c)}; x = ${mi(-c)} ÷ ${m} = ${mi(x0)}`, hint: 'The line is on the x-axis when y = 0. Set y to 0 and solve – undo the + first, then the ×.' }); });
      o.push(() => { const m = r.int(2, 4), c = r.int(-4, 5), x = r.int(2, 6), right = r.chance(0.5); const y = m * x + c; q = pick(r, right ? ['Yes', 'No'] : ['No', 'Yes'], 0, `Does the point <b>(${x}, ${right ? y : y + 1})</b> lie on the line <b>y = ${linD(m, c)}</b>?`, { sol: `Put x = ${x} into the rule: y = ${m} × ${x} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${y}; the point has y = ${right ? y : y + 1}, so it ${right ? 'does' : 'does NOT'} match`, hint: 'Swap the point\'s x into the rule and work out y. If you get the same y as the point, it is on the line.' }); });
      o.push(() => { const x1 = r.int(0, 3), m = r.int(2, 5), dx = r.int(2, 4), y1 = r.int(1, 8); q = num(`Find the gradient of the line through <b>(${x1}, ${y1})</b> and <b>(${x1 + dx}, ${y1 + m * dx})</b>.`, m, { sol: `Rise = ${y1 + m * dx} − ${y1} = ${m * dx}; run = ${x1 + dx} − ${x1} = ${dx}; gradient = ${m * dx} ÷ ${dx} = ${m}`, hint: 'Gradient = rise ÷ run. Subtract the y values for the rise and the x values for the run.' }); });
      o.push(() => { const a = r.int(2, 3), x = r.int(2, 5), c1 = r.int(1, 4), c2 = a * x + c1 - x; q = Object.assign({ prompt: `The lines <b>y = ${a}x + ${c1}</b> and <b>y = x + ${c2}</b> cross at one point. Find the coordinates of that point. (like 3,7)`, type: 'coord', answer: `${x},${a * x + c1}`, sol: `Where they meet, the y values are equal; ${a}x + ${c1} = x + ${c2}; ${a - 1}x = ${c2 - c1}; x = ${x}; y = ${a} × ${x} + ${c1} = ${a * x + c1}`, hint: 'At the crossing point both rules give the same y, so set the two right-hand sides equal and solve for x.' }); });
    }
    run(r, o); return q;
  };

  /* ============ Venn diagrams & probability ============ */
  G.venn = (r, L) => {
    const t = Math.max(4, T(L)), o = []; let q;
    const pairs = [['Soccer', 'Tennis'], ['Dogs', 'Cats'], ['Pizza', 'Pasta'], ['Swimming', 'Cycling'], ['Reading', 'Drawing'], ['Apples', 'Bananas']];
    const setup = () => { const [A, Bn] = r.pick(pairs); const a = r.int(2, 12), ab = r.int(1, 8), b = r.int(2, 12), out = r.int(1, 10); return { A, Bn, a, ab, b, out, tot: a + ab + b + out }; };
    const diag = (s, hl) => vennSVG({ a: [s.a], ab: [s.ab], b: [s.b], out: [s.out] }, s.A, s.Bn, hl, `Class of ${s.tot}`);
    const dd = s => `Venn diagram of ${s.A} and ${s.Bn}: only ${s.A} ${s.a}, both ${s.ab}, only ${s.Bn} ${s.b}, neither ${s.out}`;
    const frac = (n, d, text, sol, hint, s, hl, steps) => Object.assign({ prompt: text, svg: diag(s, hl), desc: dd(s), sol, hint, anim: steps || [{ c: `Total number of students: ${s.a} + ${s.ab} + ${s.b} + ${s.out} = <b>${s.tot}</b>`, v: diag(s, null) }, { c: `The part we want is highlighted`, v: diag(s, hl) }, { c: `Probability = favourable ÷ total = ${n}/${d}${gcd(n, d) > 1 ? ' = ' + n / gcd(n, d) + '/' + d / gcd(n, d) : ''}` }] }, pf(n, d));
    if (t <= 4) {
      o.push(() => { const s = setup(); q = num(`The Venn diagram shows ${s.tot} students. How many like <b>both</b> ${s.A} and ${s.Bn}?`, s.ab, { svg: diag(s, 'both'), desc: dd(s), sol: `The middle part where the circles overlap is "both"; it says ${s.ab}`, hint: 'The overlap (where the two circles cross) is for things that are in BOTH circles.' }); });
      o.push(() => { const s = setup(); q = num(`How many students are in <b>${s.A} only</b> (not ${s.Bn})?`, s.a, { svg: diag(s, 'aonly'), desc: dd(s), sol: `${s.A} only is the part of its circle outside the overlap; ${s.a}`, hint: 'Only means the part of that circle that does NOT overlap with the other circle.' }); });
      o.push(() => { const s = setup(); q = num(`How many students are in <b>neither</b> circle?`, s.out, { svg: diag(s, 'neither'), desc: dd(s), sol: `Neither means outside both circles but inside the box; ${s.out}`, hint: 'Look in the box but outside BOTH circles.' }); });
    } else if (t === 5) {
      o.push(() => { const s = setup(); q = num(`How many students are in <b>${s.A} altogether</b> (including those in both)?`, s.a + s.ab, { svg: diag(s, 'a'), desc: dd(s), sol: `${s.A} only + both: ${s.a} + ${s.ab} = ${s.a + s.ab}`, hint: 'The whole ' + s.A + ' circle includes the overlap. Add the two numbers inside that circle.' }); });
      o.push(() => { const s = setup(); q = num(`How many students are in <b>${s.A} OR ${s.Bn}</b> (or both)? This is called the <b>union</b>.`, s.a + s.ab + s.b, { svg: diag(s, 'union'), desc: dd(s), sol: `Add everything inside either circle (count the overlap once): ${s.a} + ${s.ab} + ${s.b} = ${s.a + s.ab + s.b}`, hint: 'Union means anything inside EITHER circle. Add the three numbers inside the circles, but count the overlap only once.' }); });
      o.push(() => { const s = setup(); q = pick(r, [`${s.A} AND ${s.Bn} (in both circles)`, `${s.A} OR ${s.Bn} (in either circle)`, `${s.A} only`, `neither`], 0, `In Venn diagram language, the <b>intersection</b> (written A ∩ B) means…`, { sol: 'The intersection is the overlap: things that are in A AND in B', hint: 'Intersection sounds like "intersect" – where two roads cross. Which part of the diagram is where the circles cross?' }); });
    } else if (t === 6) {
      o.push(() => { const s = setup(); q = frac(s.ab, s.tot, `A student is picked at random from the ${s.tot}. What is the chance they like <b>both</b>? (fraction)`, `Both = ${s.ab} out of ${s.tot}; ${s.ab}/${s.tot}`, 'Probability = (number you want) ÷ (total number). Find the overlap number, then put it over the total.', s, 'both'); });
      o.push(() => { const s = setup(); q = frac(s.out, s.tot, `A student is picked at random. What is the chance they like <b>neither</b>? (fraction)`, `Neither = ${s.out} out of ${s.tot}; ${s.out}/${s.tot}`, 'Probability = (number you want) ÷ (total). "Neither" is outside both circles.', s, 'neither'); });
      o.push(() => { const s = setup(); q = frac(s.a, s.tot, `A student is picked at random. What is the chance they like <b>${s.A} only</b>? (fraction)`, `${s.A} only = ${s.a} out of ${s.tot}; ${s.a}/${s.tot}`, 'Only means the part of that circle outside the overlap. Put that number over the total.', s, 'aonly'); });
    } else if (t === 7) {
      o.push(() => { const s = setup(); q = frac(s.a + s.ab + s.b, s.tot, `A student is picked at random. What is the chance they like <b>${s.A} OR ${s.Bn}</b> (or both)? (fraction)`, `Union = ${s.a} + ${s.ab} + ${s.b} = ${s.a + s.ab + s.b}; out of ${s.tot}; ${s.a + s.ab + s.b}/${s.tot}`, 'Count everyone inside EITHER circle (overlap once) and put it over the total.', s, 'union'); });
      o.push(() => { const s = setup(); q = frac(s.a + s.ab, s.tot, `A student is picked at random. What is the chance they like <b>${s.A}</b> (including those who like both)? (fraction)`, `${s.A} total = ${s.a} + ${s.ab} = ${s.a + s.ab}; ${s.a + s.ab}/${s.tot}`, 'Add the two numbers inside the ' + s.A + ' circle, then put it over the total.', s, 'a'); });
      o.push(() => { const s = setup(); const nn = s.tot - s.out; q = num(`In a class of ${s.tot}, ${s.a + s.ab} like ${s.A}, ${s.b + s.ab} like ${s.Bn}, and ${s.out} like neither. How many like <b>both</b>?`, s.ab, { sol: `At least one: ${s.tot} − ${s.out} = ${nn}; ${s.a + s.ab} + ${s.b + s.ab} = ${s.a + s.b + 2 * s.ab}; that is ${s.a + s.b + 2 * s.ab - nn} too many, so ${s.ab} like both (counted twice)`, hint: 'Add the two totals, then subtract the number who like at least one. Whoever was counted twice is "both".' }); });
    } else {
      o.push(() => { const sets = [['even', [2, 4, 6]], ['odd', [1, 3, 5]], ['greater than 3', [4, 5, 6]], ['less than 4', [1, 2, 3]], ['prime', [2, 3, 5]], ['a multiple of 3', [3, 6]]]; const i = r.int(0, sets.length - 1); let j = r.int(0, sets.length - 1); if (j === i) j = (j + 1) % sets.length; const [na, sa] = sets[i], [nb, sb] = sets[j]; const both = sa.filter(x => sb.includes(x)), ao = sa.filter(x => !sb.includes(x)), bo = sb.filter(x => !sa.includes(x)), ne = [1, 2, 3, 4, 5, 6].filter(x => !sa.includes(x) && !sb.includes(x)); const un = sa.length + sb.length - both.length; const ask = r.int(0, 1);
        const vd = (hl) => vennSVG({ a: ao.length ? ao : ['–'], ab: both.length ? both : ['–'], b: bo.length ? bo : ['–'], out: ne.length ? ne : ['–'] }, 'A: ' + na, 'B: ' + nb, hl, 'One die');
        const base = `A fair 6-sided die is rolled. <b>A</b> = "${na}", <b>B</b> = "${nb}". `;
        if (ask === 0) q = Object.assign({ prompt: base + 'What is P(A and B), the chance of <b>A ∩ B</b>? (fraction)', svg: vd('both'), desc: `Venn of die rolls; A only: ${ao.join(',')}; both: ${both.join(',')}; B only: ${bo.join(',')}; neither: ${ne.join(',')}`, sol: `Numbers in both A and B: ${both.length ? both.join(', ') : 'none'}; that is ${both.length} of 6; ${both.length}/6`, hint: 'List the numbers in A and the numbers in B. A ∩ B is the numbers that are in both lists. Count them out of 6.' }, pf(both.length, 6));
        else q = Object.assign({ prompt: base + 'What is P(A or B), the chance of <b>A ∪ B</b>? (fraction)', svg: vd('union'), desc: `Venn of die rolls; A only: ${ao.join(',')}; both: ${both.join(',')}; B only: ${bo.join(',')}; neither: ${ne.join(',')}`, sol: `Numbers in A or B (or both): ${ao.concat(both, bo).sort().join(', ')}; that is ${un} of 6; ${un}/6`, hint: 'List every number that is in A, in B, or in both – write each number only once. Count them out of 6.' }, pf(un, 6)); });
      o.push(() => { const pa = r.pick([0.3, 0.4, 0.5, 0.6]), pb = r.pick([0.2, 0.3, 0.4]), pab = r.pick([0.1, 0.2]); q = num(`P(A) = ${pa}, P(B) = ${pb} and P(A ∩ B) = ${pab}. Find <b>P(A ∪ B)</b>.`, rd(pa + pb - pab, 2), { sol: `P(A ∪ B) = P(A) + P(B) − P(A ∩ B); ${pa} + ${pb} − ${pab} = ${rd(pa + pb - pab, 2)}`, hint: 'Adding P(A) and P(B) counts the overlap twice. Take the overlap away once.' }); });
      o.push(() => { const s = setup(); q = frac(s.a + s.b, s.tot, `A student is picked at random. What is the chance they like <b>exactly one</b> of ${s.A} and ${s.Bn}? (fraction)`, `Only ${s.A} + only ${s.Bn} = ${s.a} + ${s.b} = ${s.a + s.b}; out of ${s.tot}; ${s.a + s.b}/${s.tot}`, 'Exactly one means the two outside parts of the circles – NOT the overlap. Add them, then put over the total.', s, null); });
    }
    run(r, o); return q;
  };

  /* ============ Rounding & estimating ============ */
  G.round = (r, L) => {
    const t = T(L), o = []; let q;
    const r10 = (n, p) => Math.round(n / p) * p;
    if (t <= 3) {
      o.push(() => { const n = r.int(11, 99); q = num(`Round <b>${n}</b> to the nearest 10.`, r10(n, 10), { sol: `Look at the ones digit (${n % 10}); ${n % 10 >= 5 ? '5 or more rounds UP' : 'less than 5 stays DOWN'}; ${r10(n, 10)}`, hint: 'Look at the ones digit. 5 or more: round UP to the next ten. 4 or less: stay at the ten below.' }); });
      o.push(() => { const n = r.int(101, 999); q = num(`Round <b>${n}</b> to the nearest 100.`, r10(n, 100), { sol: `Look at the tens digit (${Math.floor(n / 10) % 10}); ${Math.floor(n / 10) % 10 >= 5 ? '5 or more rounds UP' : 'less than 5 stays DOWN'}; ${r10(n, 100)}`, hint: 'Look at the tens digit (the digit just after the hundreds). 5 or more: round UP. 4 or less: stay down.' }); });
    } else if (t === 4) {
      o.push(() => { const n = r.int(1001, 9999); q = num(`Round <b>${fmt(n)}</b> to the nearest 1000.`, r10(n, 1000), { sol: `Look at the hundreds digit (${Math.floor(n / 100) % 10}); ${Math.floor(n / 100) % 10 >= 5 ? 'round UP' : 'stay DOWN'}; ${fmt(r10(n, 1000))}`, hint: 'Look at the hundreds digit (just after the thousands). 5 or more: round UP.' }); });
      o.push(() => { const w = r.int(1, 19), d = r.int(1, 9); q = num(`Round <b>${w}.${d}</b> to the nearest whole number.`, d >= 5 ? w + 1 : w, { sol: `Look at the tenths digit (${d}); ${d >= 5 ? '5 or more, so round UP' : 'less than 5, so stay'}; ${d >= 5 ? w + 1 : w}`, hint: 'Look at the digit after the decimal point. 5 or more: go up to the next whole number.' }); });
    } else if (t === 5) {
      o.push(() => { const n = r.int(1100, 9899) + r.int(1, 8) * 0; const w = r.int(1, 9), d = r.int(1, 9), e = r.int(0, 9); const v = w * 100 + d * 10 + e; q = num(`Round <b>${w}.${d}${e}</b> to <b>1 decimal place</b>.`, Math.round(v / 10) / 10, { sol: `1 decimal place means 1 digit after the point (${d}); look at the next digit (${e}); ${e >= 5 ? 'round UP' : 'stay'}; ${Math.round(v / 10) / 10}`, hint: 'Keep one digit after the point. Look at the digit AFTER that one to decide whether to round up.' }); });
      o.push(() => { const w = r.int(1, 9), a = r.int(0, 9), b = r.int(0, 9), c = r.int(0, 9); const v = w * 1000 + a * 100 + b * 10 + c; q = num(`Round <b>${w}.${a}${b}${c}</b> to <b>2 decimal places</b>.`, Math.round(v / 10) / 100, { sol: `2 decimal places means 2 digits after the point (${a}${b}); look at the next digit (${c}); ${c >= 5 ? 'round UP' : 'stay'}; ${Math.round(v / 10) / 100}`, hint: 'Keep two digits after the point. The third digit decides: 5 or more rounds the second digit up.' }); });
    } else if (t === 6) {
      o.push(() => { const a = r.int(21, 98), b = r.int(12, 49); const ra = r10(a, 10), rb = r10(b, 10); q = num(`Estimate <b>${a} × ${b}</b> by rounding each number to the nearest 10 first.`, ra * rb, { sol: `${a} rounds to ${ra}; ${b} rounds to ${rb}; ${ra} × ${rb} = ${ra * rb}`, hint: 'Round each number to the nearest 10 FIRST. Then multiply the two easy numbers.' }); });
      o.push(() => { const a = r.int(21, 98) + r.int(1, 9) / 10, b = r.int(2, 9) + r.int(1, 9) / 10; const ra = Math.round(a), rb = Math.round(b); q = num(`Estimate <b>${rd(a, 1)} × ${rd(b, 1)}</b> by rounding each to the nearest whole number.`, ra * rb, { sol: `${rd(a, 1)} rounds to ${ra}; ${rd(b, 1)} rounds to ${rb}; ${ra} × ${rb} = ${ra * rb}`, hint: 'Round each decimal to the nearest whole number, then multiply.' }); });
      o.push(() => { const a = r.int(2, 9) * 100 + r.int(1, 99), b = r.int(2, 9) * 100 + r.int(1, 99); q = num(`Estimate <b>${a} + ${b}</b> by rounding each to the nearest 100.`, r10(a, 100) + r10(b, 100), { sol: `${a} rounds to ${r10(a, 100)}; ${b} rounds to ${r10(b, 100)}; ${r10(a, 100)} + ${r10(b, 100)} = ${r10(a, 100) + r10(b, 100)}`, hint: 'Round both numbers to the nearest 100 first, then add.' }); });
    } else {
      o.push(() => { const a = r.int(1, 9) / 100 + r.int(1, 9) / 1000, w = 0; const x = r.int(1000, 9999) / 100000; const s = String(x); q = num(`Round <b>${s}</b> to <b>2 significant figures</b>.`, parseFloat(x.toPrecision(2)), { sol: `Significant figures start at the first digit that is not zero; keep two of them and look at the next digit to round; ${parseFloat(x.toPrecision(2))}`, hint: 'Skip the leading zeros. The first non-zero digit is figure number 1. Keep 2 figures, then round using the next digit.' }); });
      o.push(() => { const a = r.pick([48, 52, 31, 29, 62, 79]), b = r.pick([19, 21, 39, 41]), c = r.pick([9.8, 10.2, 4.9, 5.1]); const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10, rc = Math.round(c); q = num(`Estimate <b>(${a} × ${b}) ÷ ${c}</b> by rounding each number to 1 significant figure.`, ra * rb / rc, { sol: `${a} → ${ra}; ${b} → ${rb}; ${c} → ${rc}; ${ra} × ${rb} = ${ra * rb}; ${ra * rb} ÷ ${rc} = ${ra * rb / rc}`, hint: 'Round all three numbers to 1 significant figure first (one non-zero digit). Then do the easy sum.' }); });
    }
    run(r, o); return q;
  };

  /* ============ Speed, distance & time ============ */
  G.speed = (r, L) => {
    const t = Math.max(4, T(L)), o = []; let q;
    if (t <= 5) {
      o.push(() => { const s = r.int(30, 90), h = r.int(2, 5); q = num(`A car drives <b>${s * h} km</b> in <b>${h} hours</b> at a steady speed. What is its speed?`, s, { unit: 'km/h', svg: sdt('S'), desc: 'speed distance time triangle with speed hidden', sol: `Speed = distance ÷ time; ${s * h} ÷ ${h} = ${s}`, hint: 'Cover S in the triangle: D is on top of T. So speed = distance ÷ time.', anim: [{ c: 'Cover the letter you want to find (S for speed)', v: sdt('S') }, { c: `What is left is D over T, so Speed = distance ÷ time`, v: sdt('S') }, { c: `${s * h} ÷ ${h} = <b>${s}</b> km/h` }] }); });
      o.push(() => { const s = r.int(10, 60), h = r.int(2, 6); q = num(`A cyclist rides at <b>${s} km/h</b> for <b>${h} hours</b>. How far does she go?`, s * h, { unit: 'km', svg: sdt('D'), desc: 'speed distance time triangle with distance hidden', sol: `Distance = speed × time; ${s} × ${h} = ${s * h}`, hint: 'Cover D in the triangle: S and T are side by side, so distance = speed × time.' }); });
      o.push(() => { const s = r.int(20, 80), h = r.int(2, 6); q = num(`A train travels <b>${s * h} km</b> at <b>${s} km/h</b>. How many hours does it take?`, h, { unit: 'hours', svg: sdt('T'), desc: 'speed distance time triangle with time hidden', sol: `Time = distance ÷ speed; ${s * h} ÷ ${s} = ${h}`, hint: 'Cover T in the triangle: D is on top of S, so time = distance ÷ speed.' }); });
    } else if (t === 6) {
      o.push(() => { const s = r.pick([4, 6, 8, 12]), mins = r.pick([30, 90, 45, 15]); const d = rd(s * mins / 60, 2); q = num(`A runner covers <b>${fmt(d)} km</b> in <b>${mins} minutes</b>. What is her speed in km/h?`, s, { unit: 'km/h', sol: `${mins} minutes = ${rd(mins / 60, 2)} hours; ${fmt(d)} ÷ ${rd(mins / 60, 2)} = ${s}`, hint: 'Speed in km/h needs the time in HOURS. Change the minutes to hours first (divide by 60).' }); });
      o.push(() => { const s = r.pick([20, 40, 60, 80]), mins = r.pick([30, 15, 45, 90]); q = num(`A bus travels at <b>${s} km/h</b> for <b>${mins} minutes</b>. How far does it go?`, rd(s * mins / 60, 2), { unit: 'km', sol: `${mins} minutes = ${rd(mins / 60, 2)} hours; ${s} × ${rd(mins / 60, 2)} = ${rd(s * mins / 60, 2)}`, hint: 'Change the minutes into hours first (divide by 60), then use distance = speed × time.' }); });
    } else {
      o.push(() => { const a = r.int(2, 6), sa = r.pick([40, 60, 80]), b = r.int(2, 6), sb = r.pick([30, 50, 70, 90].filter(v => v !== sa)); q = num(`Sam drives <b>${a} hours at ${sa} km/h</b> and then <b>${b} hours at ${sb} km/h</b>. What is his <b>average speed</b> for the whole trip?`, rd((a * sa + b * sb) / (a + b), 2), { unit: 'km/h', sol: `Distance 1 = ${a * sa}; distance 2 = ${b * sb}; total distance ${a * sa + b * sb}; total time ${a + b}; average = ${a * sa + b * sb} ÷ ${a + b} = ${rd((a * sa + b * sb) / (a + b), 2)}`, hint: 'Average speed = TOTAL distance ÷ TOTAL time. Find each distance first, then add.' }); });
      o.push(() => { const m = r.pick([5, 10, 15, 20, 25]); q = num(`A cheetah runs at <b>${m} m/s</b>. What is that in <b>km/h</b>? (1 m/s = 3.6 km/h)`, rd(m * 3.6, 1), { unit: 'km/h', sol: `${m} × 3.6 = ${rd(m * 3.6, 1)}`, hint: 'Multiply by 3.6 to change m/s into km/h.' }); });
    }
    run(r, o); return q;
  };

  /* ============ Extra BODMAS (simple, picture-friendly) wrapped round the existing generator ============ */
  const bodmasOld = G.bodmas;
  const hlExpr = (parts, hiIdx) => parts.map((p, i) => i === hiIdx ? `<b class="sw">${p}</b>` : p).join(' ');
  G.bodmas = (r, L) => {
    const t = T(L);
    if (t <= 6 && r.chance(0.55)) {
      const o = []; let q;
      o.push(() => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); const ans = a + b * c; q = num(`Work out: <div class="eq">${a} + ${b} × ${c}</div>`, ans, { sol: `BODMAS: multiply before adding; ${b} × ${c} = ${b * c}; ${a} + ${b * c} = ${ans}`, hint: 'BODMAS says × comes BEFORE +. Do the multiplying part first, then add.', anim: [{ c: `Start with <b>${a} + ${b} × ${c}</b>. BODMAS: multiply before you add!`, v: eqv(hlExpr([a, '+', `${b} × ${c}`], 2)) }, { c: `Do the multiplication first: ${b} × ${c} = ${b * c}`, v: eqv(`${a} + <b class="sw">${b * c}</b>`) }, { c: `Now add: ${a} + ${b * c} = ${ans}`, v: eqv(String(ans)) }] }); });
      o.push(() => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); const ans = (a + b) * c; q = num(`Work out: <div class="eq">(${a} + ${b}) × ${c}</div>`, ans, { sol: `BODMAS: brackets first; ${a} + ${b} = ${a + b}; ${a + b} × ${c} = ${ans}`, hint: 'B is for Brackets: work out what is inside the brackets FIRST, then multiply.', anim: [{ c: `Start with <b>(${a} + ${b}) × ${c}</b>. Brackets come first!`, v: eqv(`(<b class="sw">${a} + ${b}</b>) × ${c}`) }, { c: `Inside the brackets: ${a} + ${b} = ${a + b}`, v: eqv(`<b class="sw">${a + b}</b> × ${c}`) }, { c: `Now multiply: ${a + b} × ${c} = ${ans}`, v: eqv(String(ans)) }] }); });
      o.push(() => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); q = pick(r, [`${b} × ${c}`, `${a} + ${b}`, `Either – it does not matter`, `Work left to right`], 0, `What do you do <b>FIRST</b> in <b>${a} + ${b} × ${c}</b>?`, { sol: `BODMAS: Multiplication and Division come before Addition and Subtraction; so ${b} × ${c} first`, hint: 'Remember BODMAS: B-O-D-M-A-S. Which letter comes first, M (multiply) or A (add)?' }); });
      o.push(() => { const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 9); const s = a * b + c * 1; const wrong = (a + c) * b; q = pick(r, [`${a} × ${b} + ${c} = ${a * b + c}`, `${a} × ${b} + ${c} = ${wrong}`, `${a} × ${b} + ${c} = ${a * b - c}`, `${a} × ${b} + ${c} = ${a + b + c}`], 0, `Which of these is correct?`, { sol: `Multiply first: ${a} × ${b} = ${a * b}; then add ${c}: ${a * b + c}`, hint: 'Do the multiplication first, then the addition. Check each answer against that.' }); });
      return run(r, o), q;
    }
    const q0 = bodmasOld(r, L), pr = M.strip(q0.prompt);
    q0.hint = /\(/.test(pr) ? 'B is for Brackets: work out the bracket FIRST. Then look for powers and roots, then × and ÷ (left to right), and + and − last.' : /[²³√]/.test(pr) ? 'Powers and roots (the O in BODMAS) come BEFORE × ÷ + −. Do those first, then × and ÷, then + and −.' : '× and ÷ come BEFORE + and −. Find the multiply or divide part and do it first.';
    return q0;
  };

  /* ============ Extra missing-number questions (two-step & balance) ============ */
  const missingOld = G.missing;
  G.missing = (r, L) => {
    const t = T(L);
    if (t >= 4 && r.chance(0.5)) {
      const o = []; let q;
      o.push(() => { const a = r.int(2, 9), x = r.int(2, 12), b = r.int(1, 15); q = num(`Find the missing number:<div class="eq">${a} × ${B} + ${b} = ${a * x + b}</div>`, x, { sol: `Undo the + ${b} first: ${a * x + b} − ${b} = ${a * x}; then undo the × ${a}: ${a * x} ÷ ${a} = ${x}`, hint: 'Work backwards. Undo the last step first (the + ' + b + '), then undo the ×.', anim: A([[`Start with <b>${a} × ? + ${b} = ${a * x + b}</b>`, `${a} × ? + ${b} = ${a * x + b}`], [`Undo the + ${b} (take it away from both sides): ${a * x + b} − ${b} = ${a * x}`, `${a} × ? = <b class="sw">${a * x}</b>`], [`Undo the × ${a}: ${a * x} ÷ ${a} = ${x}`, `? = ${x}`]]) }); });
      o.push(() => { const d = r.int(2, 9), x = r.int(2, 12), k = r.int(1, 9); q = num(`Find the missing number:<div class="eq">${B} ÷ ${d} − ${k} = ${x}</div>`, (x + k) * d, { sol: `Undo the − ${k}: ${x} + ${k} = ${x + k}; undo the ÷ ${d}: ${x + k} × ${d} = ${(x + k) * d}`, hint: 'Work backwards: undo the subtraction first (add it back), then undo the division (multiply).' }); });
      o.push(() => { const a = r.int(2, 9), x = r.int(2, 12), b = r.int(2, 9); q = num(`Find the missing number:<div class="eq">(${B} + ${b}) × ${a} = ${(x + b) * a}</div>`, x, { sol: `Undo the × ${a}: ${(x + b) * a} ÷ ${a} = ${x + b}; undo the + ${b}: ${x + b} − ${b} = ${x}`, hint: 'The bracket is being multiplied. Undo the multiplication first (divide), then undo the + inside.' }); });
      o.push(() => { const p = r.int(5, 20), x = r.int(3, 12); q = num(`The scale is balanced. What is the missing number?`, x, { svg: balance(`? + ${p}`, String(x + p)), desc: `balance scale: ? + ${p} on the left equals ${x + p} on the right`, sol: `Both sides are equal; ${B.replace(/<[^>]*>/g, '?')} + ${p} = ${x + p}; ${x + p} − ${p} = ${x}`, hint: 'The scale is balanced, so both sides are equal. Take the same amount off both sides to get the ? alone.', anim: [{ c: `The scale balances, so both sides are equal: <b>? + ${p} = ${x + p}</b>`, v: balance(`? + ${p}`, String(x + p)) }, { c: `Take ${p} off BOTH sides to keep it balanced`, v: balance('?', `${x + p} − ${p}`) }, { c: `? = ${x + p} − ${p} = <b>${x}</b>` }] }); });
      o.push(() => { const a = r.int(2, 9), x = r.int(2, 9), tot = a * x; q = num(`Find the missing number:<div class="eq">${a} × ${B} = ${tot}</div>`, x, { sol: `${tot} ÷ ${a} = ${x}`, hint: 'Division undoes multiplication. What is ' + tot + ' ÷ ' + a + '?' }); });
      return run(r, o), q;
    }
    return missingOld(r, L);
  };
})(typeof window !== 'undefined' ? window : globalThis);

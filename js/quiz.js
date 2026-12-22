// Frågetyperna. NP.widget(q, {exam}) ger { el, get(), full(), mark() }: get() = svar som kan sparas, score(ans) = 0…1.
(() => {
const { h, T, shuffle } = NP;
const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : null; };
const LINKEN = ['This leads to …', 'As a result …', 'Therefore …', 'Because …', 'On the other hand …'];
const LINK = ['Det leder till att …', 'Vilket medför att …', 'Därför …', 'Eftersom …', 'Å andra sidan …'];

/** 0…1 */
NP.score = (q, a) => {
  if (a == null) return 0;
  if (q.t === 'c') return a === 0 ? 1 : 0;
  if (q.t === 'n') { const v = num(a); return v !== null && Math.abs(v - q.a) <= q.tol + 1e-9 ? 1 : 0; }
  if (q.t === 'm') { const good = q.o.filter((_, i) => a.includes(i) === (i < q.n)).length; return good / q.o.length; }
  if (q.t === 's') return q.o.filter((o, i) => a[i] === o[1]).length / q.o.length;
  if (q.t === 'p' || q.t === 'j') return q.o.filter((_, i) => a[i] === i).length / q.o.length;
  if (q.t === 'o') return a.filter((v, i) => v === i).length / q.o.length;
  if (q.t === 'r') return (a.ticks || []).length / q.o.length;
  return 0;
};
NP.answered = (q, a) => a != null && (q.t === 'n' ? num(a) !== null : q.t === 'm' ? a.length > 0 : q.t === 'o' ? a.length === q.o.length : q.t === 's' || q.t === 'p' || q.t === 'j' ? q.o.every((_, i) => a[i] != null) : q.t === 'r' ? !!(a.text || '').trim() : true);
/** rätt svar som text, för facit */
NP.key = q => q.t === 'c' ? q.o[0] : q.t === 'n' ? ((NP.lang() === 'en' ? String(q.a) : String(q.a).replace('.', ',')) + ' ' + q.unit).trim() : q.t === 'm' ? q.o.slice(0, q.n).join(' · ') : q.t === 's' ? q.bins.map((b, i) => b + ': ' + q.o.filter(o => o[1] === i).map(o => o[0]).join(', ')).join('. ') : q.t === 'p' ? q.o.map(o => o[0] + ' → ' + o[1]).join('. ') : q.t === 'o' ? q.o.map((s, i) => (i + 1) + '. ' + s).join('  ') : q.t === 'j' ? q.o.map((s, i) => 'ECA'[i] + ': ' + s).join('  ') : q.m;

NP.keySv = q => { const s = NP.lang; NP.lang = () => 'sv'; try { return NP.key(q); } finally { NP.lang = s; } };

NP.widget = (q, { value = null, onchange = () => {}, exam = false, ord = {} } = {}) => {
  const mix = arr => (ord.v ??= shuffle(arr.map((_, i) => i))).map(i => [arr[i], i]); // samma ordning när språket byts
  let a = value, locked = false; const marks = [];
  const set = v => { a = v; onchange(a); };
  const el = h('div', { cls: 'wq t-' + q.t });
  if (q.txt) el.append(h('blockquote', { lang: 'sv', cls: 'txt' }, q.txt));
  if (q.ch) el.append(NP.chart(q.ch));
  const group = (label, opts, get, put) => h('div', { cls: 'seg', role: 'group', 'aria-label': label }, opts.map((o, i) => {
    const b = h('button', { type: 'button', cls: 'chip', 'aria-pressed': String(get() === i), onclick: () => { if (locked) return; put(i); [...b.parentNode.children].forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); } }, o); return b; }));

  if (q.t === 'c' || q.t === 'm') {
    const multi = q.t === 'm'; if (multi && !a) a = [];
    const btns = mix(q.o).map(([o, i]) => {
      const b = h('button', { type: 'button', cls: 'opt', 'aria-pressed': String(multi ? a.includes(i) : a === i), onclick: () => {
        if (locked) return;
        if (multi) { set(a.includes(i) ? a.filter(x => x !== i) : [...a, i]); b.setAttribute('aria-pressed', String(a.includes(i))); }
        else { set(i); btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
      } }, h('span', { cls: 'mk', 'aria-hidden': 'true' }), h('span', {}, o));
      marks.push(() => { const right = multi ? i < q.n : i === 0, mine = multi ? a.includes(i) : a === i; b.disabled = true; if (right) { b.classList.add('ok'); b.firstChild.textContent = '✓'; } else if (mine) { b.classList.add('no'); b.firstChild.textContent = '↻'; } });
      return b;
    });
    el.append(h('div', { cls: 'opts' }, btns));
  }
  if (q.t === 'n') {
    const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': T('Ditt svar', 'Your answer'), oninput: () => set(inp.value) }); inp.value = a ?? '';
    el.append(h('div', { cls: 'num' }, inp, h('span', {}, q.unit)));
    marks.push(() => { inp.disabled = true; });
  }
  if (q.t === 's' || q.t === 'j') {
    a = { ...(a || {}) };
    const bins = q.t === 's' ? q.bins : ['E', 'C', 'A'];
    for (const [o, i] of mix(q.t === 's' ? q.o.map(o => o[0]) : q.o)) {
      const row = h('div', { cls: 'srow' }, h('p', {}, q.t === 'j' ? '”' + o + '”' : o), group(o, bins, () => a[i], v => set({ ...a, [i]: v })));
      marks.push(() => { const want = q.t === 's' ? q.o[i][1] : i, ok = a[i] === want; row.classList.add(ok ? 'ok' : 'no'); [...row.lastChild.children].forEach((b, k) => { b.disabled = true; if (k === want) b.prepend('✓ '); }); });
      el.append(row);
    }
  }
  if (q.t === 'p') {
    a = { ...(a || {}) };
    const right = mix(q.o.map(o => o[1]));
    q.o.forEach((o, i) => {
      const sel = h('select', { 'aria-label': o[0], onchange: () => set({ ...a, [i]: sel.value === '' ? null : +sel.value }) }, h('option', { value: '' }, T('Välj …', 'Choose …')), right.map(([t, k]) => h('option', { value: k, selected: a[i] === k }, t)));
      const row = h('div', { cls: 'prow' }, h('b', {}, o[0]), sel);
      marks.push(() => { const ok = a[i] === i; sel.disabled = true; row.classList.add(ok ? 'ok' : 'no'); row.append(h('p', {}, (ok ? '✓ ' : '↻ ') + o[1])); });
      el.append(row);
    });
  }
  if (q.t === 'o') {
    a = [...(a || [])];
    const order = mix(q.o).map(x => x[1]), done = h('ol', { cls: 'seq' }), pool = h('div', { cls: 'opts' });
    const draw = () => {
      done.replaceChildren(...a.map((i, k) => h('li', {}, h('button', { type: 'button', cls: 'opt', title: T('Ta bort', 'Remove'), onclick: () => { if (!locked) { set(a.filter(x => x !== i)); draw(); } } }, h('span', { cls: 'mk' }, k + 1), h('span', {}, q.o[i])))));
      pool.replaceChildren(...order.filter(i => !a.includes(i)).map(i => h('button', { type: 'button', cls: 'opt ghosty', onclick: () => { if (!locked) { set([...a, i]); draw(); } } }, h('span', { cls: 'mk' }, '+'), h('span', {}, q.o[i]))));
    };
    draw(); el.append(h('p', { cls: 'meta' }, T('Tryck i rätt ordning. Tryck igen för att ångra.', 'Tap in the right order. Tap again to undo.')), done, pool);
    marks.push(() => { [...done.children].forEach((li, k) => { const b = li.firstChild, ok = a[k] === k; b.disabled = true; b.classList.add(ok ? 'ok' : 'no'); b.firstChild.textContent = ok ? '✓' : '↻'; }); pool.replaceChildren(h('p', {}, h('b', {}, T('Rätt ordning: ', 'Right order: ')), q.o.map((s, i) => (i + 1) + '. ' + s).join('  '))); });
  }
  if (q.t === 'r') {
    a = { text: '', ...(a || {}) };
    const ta = h('textarea', { rows: exam ? 7 : 5, lang: q.concept?.topic.sub === 'en' || (NP.lang() === 'en' && q.concept?.topic.sub !== 'sv') ? 'en' : 'sv', spellcheck: 'true', 'aria-label': T('Ditt svar', 'Your answer'), placeholder: T('Skriv här, eller skriv på papper.', 'Write here, or write on paper.'), oninput: () => set({ ...a, text: ta.value }) }); ta.value = a.text;
    el.append(ta);
    if (!exam && q.concept.topic.sub === 'nk') el.append(h('div', { cls: 'links' }, h('span', { cls: 'meta' }, T('Bygg vidare med:', 'Keep going with:')), (NP.lang() === 'en' ? LINKEN : LINK).map(t => h('button', { type: 'button', cls: 'chip', onclick: () => { if (locked) return; ta.value = (ta.value.trimEnd() + ' ' + t.replace(' …', ' ')).trimStart(); set({ ...a, text: ta.value }); ta.focus(); } }, t))));
    marks.push(() => { ta.readOnly = true; el.querySelector('.links')?.remove(); });
  }
  return { el, get: () => a, lock() { locked = true; marks.forEach(f => f()); } };
};

/** jämför ett eget svar med facit: eleven bockar av de led som finns med */
NP.compare = (q, a, done) => {
  const ticks = new Set(a?.ticks || []);
  const box = h('div', { cls: 'cmp' }, h('h3', {}, T('Så kan man svara', 'One way to answer')), h('p', { cls: 'model' }, NP.rich(q.m)), q.x && h('p', {}, q.x),
    h('h3', {}, T('Vad finns med i ditt svar?', 'What is in your answer?')), h('p', { cls: 'meta' }, T('Egna ord räknas lika mycket. Andra bra förklaringar kan också vara rätt.', 'Your own words count just as much. Other good explanations can be right too.')),
    q.o.map((s, i) => h('label', { cls: 'tick' }, h('input', { type: 'checkbox', checked: ticks.has(i), onchange: e => { e.target.checked ? ticks.add(i) : ticks.delete(i); done([...ticks]); } }), h('span', {}, s))));
  return box;
};
})();

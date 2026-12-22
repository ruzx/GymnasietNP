// Lagring, dold repetition (FSRS-4.5, samma parametrar som Arrow Lab) och val av frågor. Repetitionen gäller begrepp, inte frågor:
// när något kommer tillbaka är det i en ny form.
(() => {
const mem = {};
const store = NP.store = {
  get(k, d) { try { const v = localStorage.getItem('np.' + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('np.' + k, JSON.stringify(v)); } catch { /* privat läge */ } },
  dump() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('np.')) o[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } } catch { /* */ } return o; },
};
NP.settings = () => ({ ui: 'sv', course: '?', depth: 'bas', size: 12, words: true, start: 1, exam: '', focus: [], ...store.get('settings', {}) });
NP.setSetting = (k, v) => store.set('settings', { ...NP.settings(), [k]: v });

const DAY = 864e5, MIN = 6e4;
const w = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const clampD = d => Math.min(10, Math.max(1, d));
const Rof = (t, s) => Math.pow(1 + 19 / 81 * t / s, -0.5);
const d0 = g => clampD(w[4] - Math.exp(w[5] * (g - 1)) + 1);
const cards = () => store.get('srs', {});
const daysTo = d => d ? Math.ceil((new Date(d + 'T08:00').getTime() - Date.now()) / DAY) : null;
NP.daysTo = daysTo;

const srs = NP.srs = {
  card: id => cards()[id],
  seen: id => !!cards()[id],
  due: (id, now = Date.now()) => { const c = cards()[id]; return !!c && c.due <= now; },
  R: (id, now = Date.now()) => { const c = cards()[id]; return c ? Rof(Math.max(0, (now - c.last) / DAY), c.s) : 0; },
  grade(id, g, { sure = false, focus = false } = {}, now = Date.now()) {
    const all = cards(), old = all[id]; let c;
    if (!old) c = { s: w[g - 1], d: d0(g), reps: 0, best: 0 };
    else {
      c = { ...old }; const r = Rof(Math.max(0, (now - c.last) / DAY), c.s);
      if (g === 1) c.s = Math.min(c.s, w[11] * Math.pow(c.d, -w[12]) * (Math.pow(c.s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r)));
      else c.s *= 1 + Math.exp(w[8]) * (11 - c.d) * Math.pow(c.s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * (g === 2 ? w[15] : 1);
      c.d = clampD(w[7] * d0(4) + (1 - w[7]) * (c.d - w[6] * (g - 3)));
    }
    if (g === 1 && sure) c.s *= 0.5; // säker men fel: kommer tillbaka tidigare
    c.reps++; c.last = now;
    c.due = g === 1 ? now + 10 * MIN : now + Math.min(365, Math.max(1, Math.round(c.s))) * DAY; // FSRS: 90 % minns efter s dagar
    const left = daysTo(NP.settings().exam); // provet är snart: se till att begreppet hinner komma en gång till
    if (focus && left > 1 && c.due > now + left * DAY) c.due = now + left * 0.7 * DAY;
    if (g > 1) c.best = Math.max(c.best, c.reps < 2 || c.s < 2 ? 1 : c.s < 7 ? 2 : c.s < 30 ? 3 : 4); // syns för eleven, går bara uppåt
    else c.best = Math.max(c.best, 0.5);
    all[id] = c; store.set('srs', all); return c;
  },
  dots: id => cards()[id]?.best ?? 0,
};

NP.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
NP.LV = { B: 0, E: 1, C: 2, A: 3 };
const topics = NP.topics = [...NP.nk, ...NP.stubs];
NP.concept = {}; NP.question = {};
for (const t of topics) for (const c of t.concepts) { c.topic = t; NP.concept[c.id] = c; c.qs.forEach((q, i) => { q.id = c.id + '#' + i; q.concept = c; NP.question[q.id] = q; }); }

// ——— språk: samma fråga och samma id på båda språken ———
NP.lang = () => NP.settings().ui;
NP.view = q => {
  if (NP.lang() !== 'en' || !q.concept) return q;
  const e = q.en || NP.en[q.concept.id]?.[q.concept.qs.indexOf(q) + 1]; if (!e) return q;
  const v = Object.create(q); v.q = e.q;
  for (const k of ['x', 'm', 'unit']) if (e[k]) v[k] = e[k];
  if (e.b) v.bins = e.b;
  if (e.o) v.o = q.t === 's' ? e.o.map((t, i) => [t, q.o[i][1]]) : e.o;
  if (e.ch) v.ch = { ...q.ch, x: e.cx || q.ch.x, s: q.ch.s.map((s, i) => [e.ch[i], s[1]]) };
  return v;
};
NP.cname = c => NP.lang() === 'en' ? NP.en[c.id]?.[0] ?? c.nameEn ?? c.name : c.name;

// ——— kurs: de här områdena finns i både 1a1 och 1b. Resten finns i 1b (och 1a2) men inte i 1a1. ———
NP.CORE = ['eko', 'klimat', 'kropp', 'sex', 'metod'];
NP.active = () => NP.settings().course === '1a1' ? NP.nk.filter(t => NP.CORE.includes(t.id)) : NP.nk;

// Dold nivå per begrepp: stiger när det går bra, sjunker när det går trögt. Eleven ser aldrig siffran.
const ab = NP.ability = id => store.get('ab', {})[id] ?? NP.settings().start;
const setAb = (id, v) => { const a = store.get('ab', {}); a[id] = Math.max(0, Math.min(3, v)); store.set('ab', a); };

/** välj en fråga om begreppet: rätt nivå, helst en som eleven inte har sett nyss */
NP.pick = (cid, { avoid = [], noOpen = false } = {}) => {
  const seen = store.get('q', {}), bas = NP.settings().depth === 'bas', now = Date.now();
  // ”Grunden först”: nivå E tills begreppet sitter, sedan C. A-frågor kommer bara när allt annat är använt.
  const target = bas ? Math.min(ab(cid), srs.dots(cid) >= 2 ? 2 : 1) : ab(cid);
  const score = q => Math.abs(NP.LV[q.l] - target) + (seen[q.id] ? 2.5 * Math.exp(-(now - seen[q.id]) / (12 * DAY)) + 0.3 : 0) + (avoid.includes(q.id) ? 9 : 0) + (bas && q.l === 'A' ? 4 : 0) + (noOpen && q.t === 'r' ? 5 : 0) + Math.random() * 0.4;
  return [...NP.concept[cid].qs].sort((a, b) => score(a) - score(b))[0];
};

/** spara ett svar. part = 0…1 */
NP.record = (q, part, { sure = true, secs = 0 } = {}) => {
  const g = part >= 0.99 ? (sure ? 3 : 2) : part >= 0.6 ? 2 : 1;
  const d = store.get('days', {}), k = new Date().toLocaleDateString('sv-SE'), v = d[k] || [0, 0];
  d[k] = [v[0] + Math.min(secs, 300), v[1] + 1]; store.set('days', d);
  store.set('total', store.get('total', 0) + 1);
  if (q.word) { srs.grade('w:' + q.word, g); return g; }
  const cid = q.concept.id, st = NP.settings();
  srs.grade(cid, g, { sure, focus: !st.focus.length || st.focus.includes(q.concept.topic.id) });
  const lv = NP.LV[q.l];
  if (g === 3 && lv >= ab(cid) - 0.5) setAb(cid, ab(cid) + 0.6); else if (g === 1 && lv <= ab(cid) + 0.5) setAb(cid, ab(cid) - 0.5);
  const s = store.get('q', {}); s[q.id] = Date.now(); store.set('q', s);
  if (g === 3) { const r = store.get('right', {}); r[q.id] = 1; store.set('right', r); }
  return g;
};

/** en liten ordfråga om ett ord eleven har slagit upp */
NP.wordQ = (sv, old) => {
  if (old) return { ...old, q: NP.lang() === 'en' ? `What does “${sv}” mean in English?` : `Vad betyder ”${sv}” på engelska?` };
  const g = NP.gloss.find(x => x.sv === sv); if (!g) return null;
  const other = NP.shuffle(NP.gloss.filter(x => x !== g && x.en !== g.en)).slice(0, 3).map(x => x.en);
  return { id: 'w:' + sv, word: sv, t: 'c', l: 'E', k: 'b', q: `${NP.lang() === 'en' ? `What does “${sv}” mean in English?` : `Vad betyder ”${sv}” på engelska?`}`, o: [g.en, ...other], x: `${sv} = ${g.en}` };
};

/** dagens tur: 1) sådant som är på väg att glömmas, 2) något nytt (fråga först, sedan idén, sedan en ny fråga), 3) sådant som var svårt */
NP.buildSession = ({ topic = null, size = NP.settings().size } = {}, now = Date.now()) => {
  const st = NP.settings();
  let pool = topic ? topics.find(t => t.id === topic).concepts : NP.active().flatMap(t => t.concepts);
  if (!topic && st.focus.length && daysTo(st.exam) > 0) { const f = pool.filter(c => st.focus.includes(c.topic.id)); if (f.length) pool = f; }
  const ids = pool.map(c => c.id), used = new Set(), rev = [];
  const due = ids.filter(i => srs.seen(i) && srs.due(i, now)).sort((a, b) => srs.R(a, now) - srs.R(b, now));
  for (const i of due.slice(0, Math.ceil(size * 0.55))) { rev.push({ c: i }); used.add(i); }
  const fresh = ids.filter(i => !srs.seen(i));
  // nya begrepp: från olika områden, i ordning inom området
  const byT = {}; for (const i of fresh) (byT[NP.concept[i].topic.id] ??= []).push(i);
  const news = [], core = k => st.course === '?' && !topic && !NP.CORE.includes(k); // okänd kurs: det som säkert ingår kommer först
  for (const later of [false, true]) { const lists = NP.shuffle(Object.keys(byT).filter(k => core(k) === later).map(k => byT[k])); while (lists.some(l => l.length)) for (const l of lists) if (l.length) news.push(l.shift()); }
  const left = daysTo(st.exam);
  let nNew = Math.max(2, Math.ceil((size - rev.length) / (rev.length ? 3 : 2)));
  if (left > 3) nNew = Math.max(nNew, Math.min(5, Math.ceil(fresh.length / Math.max(1, (left - 3) * 0.6))));
  const blocks = news.slice(0, Math.min(nNew, Math.floor((size - rev.length) / 2))).map(i => { used.add(i); return [{ c: i, first: true }, { c: i }]; });
  let room = size - rev.length - blocks.length * 2;
  const rest = ids.filter(i => srs.seen(i) && !used.has(i)).sort((a, b) => srs.R(a, now) - srs.R(b, now));
  for (const i of rest) { if (room <= 0) break; rev.push({ c: i }); used.add(i); room--; }
  const words = Object.keys(store.get('looked', {})).filter(s => { const id = 'w:' + s; return !srs.seen(id) || srs.due(id, now); }).slice(0, 2);
  // varva: nytt begrepps andra fråga kommer efter något annat, så att eleven måste minnas
  const q = NP.shuffle(rev), out = q.splice(0, Math.min(2, q.length)), second = [];
  for (const b of blocks) { out.push(b[0]); if (second.length) out.push(second.shift()); if (q.length) out.push(q.shift()); second.push(b[1]); }
  out.push(...second, ...q);
  words.forEach((s, i) => out.splice(Math.min(out.length, 3 + i * 5), 0, { w: s }));
  return out;
};

/** provträning. A: begrepp + granska/argumentera. B: begrepp + undersöka. X: eget prov, kind = mix | short | long */
NP.buildMock = (part, n, kind = 'mix') => {
  const seen = store.get('q', {}), st = NP.settings();
  const act = NP.active(); let all = act.flatMap(t => t.concepts.flatMap(c => c.qs)).filter(q => q.l !== 'B' && q.t !== 'j'); // ”domaren” är träning, inte en provuppgift
  if (st.depth === 'bas') all = all.filter(q => q.l !== 'A');
  if (kind !== 'mix') all = all.filter(q => (q.t === 'r') === (kind === 'long'));
  if (st.focus.length) { const f = all.filter(q => st.focus.includes(q.concept.topic.id)); if (f.length >= n) all = f; }
  const special = part === 'A' ? 'g' : 'u', out = [], usedC = new Set(), perT = {};
  const take = (cond, k, again = false) => {
    const cand = all.filter(q => cond(q) && !out.includes(q) && (again || !usedC.has(q.concept.id))).map(q => [q, (seen[q.id] ? 1 : 0) + Math.random()]);
    while (k > 0 && cand.length) {
      cand.sort((a, b) => (a[1] + 0.6 * (perT[a[0].concept.topic.id] || 0)) - (b[1] + 0.6 * (perT[b[0].concept.topic.id] || 0)));
      const q = cand.shift()[0]; if (!again && usedC.has(q.concept.id)) continue;
      out.push(q); usedC.add(q.concept.id); perT[q.concept.topic.id] = (perT[q.concept.topic.id] || 0) + 1; k--;
    }
  };
  const nS = Math.round(n / 4), openS = Math.max(1, Math.round(nS / 2)), openB = Math.round(n / 4);
  if (part === 'X') { if (kind === 'mix') take(q => q.t === 'r', Math.round(n * .4)); take(q => kind !== 'mix' || q.t !== 'r', n - out.length); }
  else {
  take(q => q.k === special && q.t === 'r', openS); take(q => q.k === special && q.t !== 'r', nS - out.length);
  take(q => q.k === 'b' && q.t === 'r', openB); take(q => q.k === 'b' && q.t !== 'r', n - out.length); take(q => q.t !== 'r', n - out.length);
  }
  take(q => kind !== 'mix' || q.t !== 'r', n - out.length, true); // få områden valda: flera frågor om samma idé
  const rank = q => (part !== 'X' && q.k === special ? 10 : 0) + (q.t === 'r' ? 2 : 0) + NP.LV[q.l] / 2 + Math.random();
  const m = new Map(out.map(q => [q, rank(q)]));
  return out.sort((a, b) => m.get(a) - m.get(b)).map(q => q.id);
};
/** poäng per nivå för en uppgift: kort uppgift 1 poäng på sin nivå, långt svar 1 poäng per led (E, C, A) */
NP.points = q => q.t === 'r' ? q.o.map((_, i) => 'ECA'[i]) : [q.l === 'B' ? 'E' : q.l];
})();

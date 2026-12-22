// node --test tests/content.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
global.window = global;
for (const f of ['data/nk1', 'data/nk2', 'data/stubs', 'data/nk3', 'data/svenska', 'data/en1', 'data/en2', 'data/glossary', 'js/core']) require(path.join(__dirname, '..', f + '.js'));
const all = Object.values(NP.question), nk = all.filter(q => q.concept.topic.sub === 'nk');
test('varje fråga är hel', () => { for (const q of all) {
  assert.ok('cmsopnrj'.includes(q.t) && 'BECA'.includes(q.l) && 'bgu'.includes(q.k), q.id);
  if (q.t !== 'n') assert.strictEqual(new Set(q.o.map(String)).size, q.o.length, q.id + ' dubblett');
  if (q.t === 'c') assert.strictEqual(q.o.length, 4, q.id);
  if (q.t === 'm') assert.ok(q.n > 0 && q.n < q.o.length, q.id);
  if (q.t === 's') q.o.forEach(o => assert.ok(q.bins[o[1]], q.id));
  if (q.t === 'r') assert.ok(q.m && q.o.length >= 2 && q.o.length <= 3, q.id);
  if (q.t === 'j') assert.strictEqual(q.o.length, 3, q.id);
  if (q.ch) q.ch.s.forEach(s => assert.strictEqual(s[1].length, q.ch.x.length, q.id));
} });
test('det längsta svaret är inte oftare rätt', () => { const c = nk.filter(q => q.t === 'c'), n = c.filter(q => q.o[0].length > Math.max(...q.o.slice(1).map(o => o.length))).length; assert.ok(n / c.length < .33, n + '/' + c.length); });
test('varje begrepp har minst tre frågor, så att repetitionen kan byta form', () => { for (const c of Object.values(NP.concept)) if (c.topic.sub === 'nk') assert.ok(c.qs.length >= 3, c.id); });
test('övningsprov: 16 uppgifter, olika begrepp, rätt förmågor', () => { for (let i = 0; i < 200; i++) for (const p of 'AB') { const m = NP.buildMock(p, 16).map(id => NP.question[id]); assert.strictEqual(m.length, 16); assert.ok(m.every(q => q.t !== 'j')); assert.strictEqual(new Set(m.map(q => q.concept.id)).size, 16); assert.ok(m.every(q => q.l !== 'A')); assert.ok(m.filter(q => q.k === (p === 'A' ? 'g' : 'u')).length >= 4); } });
test('en felsvarad fråga tar aldrig bort synliga framsteg', () => { const q = NP.question['eko-energi#0']; NP.record(q, 1); NP.record(q, 1); const d = NP.srs.dots('eko-energi'); NP.record(q, 0); assert.ok(NP.srs.dots('eko-energi') >= d); });
test('samma begrepp kommer tillbaka som en annan fråga', () => { const a = NP.pick('kl-kol'); NP.record(a, 1); let same = 0; for (let i = 0; i < 50; i++) if (NP.pick('kl-kol').id === a.id) same++; assert.strictEqual(same, 0); });
test('hela kursen finns på engelska, med samma upplägg', () => { NP.setSetting('ui', 'en'); try { for (const q of all) { const t = q.concept.topic.sub; if (t === 'en') continue; const v = NP.view(q); assert.notStrictEqual(v, q, q.id + ' saknas'); assert.ok(v.q && !/[åäöÅÄÖ]/.test(t === 'nk' ? v.q.replace(/\(.*?\)/g, '') : ''), q.id); if (q.o) assert.strictEqual(v.o.length, q.o.length, q.id); if (t === 'sv') continue; if (q.t === 's') v.o.forEach((o, i) => assert.strictEqual(o[1], q.o[i][1])); for (const k of ['x', 'm', 'bins']) if (q[k] && /[a-zåäö]{4}/i.test(String(q[k]).replace(/kJ|gram/g, ''))) assert.notStrictEqual(v[k], q[k], q.id + ' ' + k); if (q.o && t === 'nk') v.o.flat().filter(x => typeof x === 'string').forEach(x => assert.ok(!/[åäö]/.test(x.replace('filmjölk', '')), q.id + ': ' + x)); } } finally { NP.setSetting('ui', 'sv'); } assert.strictEqual(NP.findsEn.length, NP.finds.length); });
test('grunden först: minst två frågor på nivå B eller E, och A kommer inte i början', () => { for (const c of NP.nk.flatMap(t => t.concepts)) { assert.ok(c.qs.filter(q => 'BE'.includes(q.l)).length >= 2, c.id); for (let i = 0; i < 20; i++) assert.ok('BE'.includes(NP.pick(c.id).l) || NP.srs.seen(c.id), c.id); } });
test('okänd kurs börjar med det gemensamma, 1a1 döljer resten', () => { for (let i = 0; i < 20; i++) assert.ok(NP.buildSession().filter(e => e.first).every(e => NP.CORE.includes(NP.concept[e.c].topic.id))); NP.setSetting('course', '1a1'); assert.strictEqual(NP.active().length, 5); for (let i = 0; i < 20; i++) assert.ok(NP.buildMock('A', 16).every(id => NP.CORE.includes(NP.question[id].concept.topic.id))); NP.setSetting('course', '?'); });
test('eget prov: rätt form och antal, även med ett enda område', () => { for (const f of [[], ['sex']]) { NP.setSetting('focus', f); for (const [k, n] of [['mix', 8], ['short', 12], ['long', 3]]) { const m = NP.buildMock('X', n, k).map(i => NP.question[i]); assert.strictEqual(m.length, n, k + f); assert.strictEqual(new Set(m).size, n); if (k !== 'mix') assert.ok(m.every(q => (q.t === 'r') === (k === 'long'))); } } NP.setSetting('focus', []); });
test('gamla sparade id:n gäller fortfarande', () => { for (const [id, s] of [['eko-energi#0', 'producent'], ['me-variabel#3', 'placebo'], ['ge-arv#3', 'färgblindhet'], ['sv-arg#2', 'skoldagen'], ['kl-konsum#3', 'mobil']]) assert.ok(NP.question[id].q.toLowerCase().includes(s), id); });

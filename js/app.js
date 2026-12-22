// Skärmarna. Adresser: #hem #tur #o/<område> #prov #lab #mer #jag #plan
(() => {
const { h, T, store, srs } = NP;
const app = document.getElementById('app');
let redraw = null; // ritar om skärmen när språket byts, utan att tappa svaret
const go = p => { if (location.hash === '#' + p) route(); else location.hash = p; };
const btn = (t, f, c = '') => h('button', { type: 'button', cls: 'btn ' + c, onclick: f }, t);
const show = (...k) => { redraw = null; app.replaceChildren(...k.flat(9).filter(Boolean)); window.scrollTo(0, 0); };
const dots = c => { const n = Math.floor(srs.dots(c.id)), any = srs.dots(c.id) > 0; return h('span', { cls: 'dots', role: 'img', 'aria-label': T(`${n} av 4`, `${n} of 4`) }, [1, 2, 3, 4].map(i => h('i', { cls: i <= n ? 'on' : i === 1 && any ? 'half' : '' }))); };
const fmtDate = d => new Date(d + 'T12:00').toLocaleDateString(T('sv-SE', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' });
const LVN = l => ({ B: T('Grund', 'Basic'), E: 'E', C: 'C', A: 'A' }[l]);
const found = () => Math.min(NP.finds.length, Math.floor(store.get('total', 0) / 8));

// ——— hem ———
function home() {
  const st = NP.settings(), left = NP.daysTo(st.exam), names = NP.active().filter(t => st.focus.includes(t.id)).map(t => T(t.name, t.en));
  const m = store.get('mock', null);
  show(h('section', { cls: 'hero' }, NP.archipelago(t => go('o/' + t)), h('button', { cls: 'go', onclick: () => go('tur') }, h('b', {}, '▶ ' + T('Dagens tur', 'Today’s trip')), h('span', {}, T(`${st.size} stopp, ungefär ${Math.round(st.size * .9)} minuter`, `${st.size} stops, about ${Math.round(st.size * .9)} minutes`)))),
    left > 0 && h('p', { cls: 'note' }, '📅 ' + T(`${left} dagar till provet`, `${left} days to the test`) + (names.length ? ': ' + names.join(', ') : '') + '. ' + T('Turerna anpassas efter det.', 'Trips are adapted to it.')),
    h('div', { cls: 'tiles' },
      tile('📝', T('Provträning', 'Test practice'), m ? T('Du har ett prov på gång. Fortsätt när du vill.', 'You have a test in progress. Continue any time.') : T('Öva i lugn takt på hur ett prov ser ut', 'Practise what a test looks like, at a calm pace'), 'prov'),
      tile('🧪', T('Labbet', 'The lab'), T('Gör ett rättvist försök', 'Run a fair test'), 'lab'),
      tile('🎒', T('Mina fynd', 'My finds'), T(`${found()} av ${NP.finds.length}`, `${found()} of ${NP.finds.length}`), 'fynd'),
      tile('⭐', T('Det viktigaste', 'The essentials'), T('Alla grundidéer på en sida', 'All the basic ideas on one page'), 'grund'),
      tile('📖', T('Svenska: grunderna', 'Swedish: the basics'), T('Tala, läsa och skriva', 'Speaking, reading and writing'), 'o/svx'),
      tile('📚', T('Matte och engelska', 'Maths and English'), T('Små startpaket', 'Small starter packs'), 'mer')),
    h('h2', {}, T('Öarna', 'The islands')), h('div', { cls: 'tiles' }, NP.active().map(t => tile(t.icon, T(t.name, t.en), T(`${t.concepts.filter(c => srs.seen(c.id)).length} av ${t.concepts.length} idéer besökta`, `${t.concepts.filter(c => srs.seen(c.id)).length} of ${t.concepts.length} ideas visited`) + (st.course === '?' && !NP.CORE.includes(t.id) ? T(' · ingår inte i 1a1', ' · not part of 1a1') : ''), 'o/' + t.id))));
  redraw = home;
}
const tile = (i, t, s, p) => h('a', { cls: 'tile', href: '#' + p }, h('span', { cls: 'ic', 'aria-hidden': 'true' }, i), h('span', {}, h('b', {}, t), h('small', {}, s)));

function topicPage(id) {
  const t = NP.topics.find(x => x.id === id); if (!t) return home();
  show(h('h1', {}, t.icon + ' ' + T(t.name, t.en)), t.info && h('p', { cls: 'note' }, T(t.info, t.infoEn), ' ', h('a', { href: t.link, target: '_blank', rel: 'noopener' }, T('Läs mer', 'Read more'))),
    t.dates && h('ul', {}, t.dates.map(([d, n]) => h('li', {}, h('b', {}, fmtDate(d)), ' · ' + n + (NP.daysTo(d) > 0 ? T(` (om ${NP.daysTo(d)} dagar)`, ` (in ${NP.daysTo(d)} days)`) : '')))),
    btn('▶ ' + T('Res hit', 'Travel here'), () => trip(NP.buildSession({ topic: id, size: Math.min(NP.settings().size, t.concepts.length * 2) }), id), 'primary big'),
    t.concepts.map(c => h('details', { cls: 'card' }, h('summary', {}, h('span', {}, NP.cname(c)), dots(c)), idea(c))));
  redraw = () => topicPage(id);
}
const idea = c => { const en = NP.lang() === 'en', a = en ? c.en : c.idea, b = en ? c.idea : c.en, p = h('p', { lang: en ? 'sv' : 'en', cls: 'en', hidden: true }, b); return h('div', { cls: 'idea' }, h('p', {}, NP.rich(a)), h('div', { cls: 'row' }, a !== b && [btn(en ? '🇸🇪 På svenska' : '🇬🇧 In English', () => { p.hidden = !p.hidden; }, 'small'), p], NP.canSpeak() && btn('🔊 ' + T('Lyssna', 'Listen'), () => NP.say(a, en || c.topic.sub === 'en' ? 'en-GB' : 'sv-SE'), 'small'))); };
const find = i => NP.lang() === 'en' ? [NP.finds[i][0], ...NP.findsEn[i]] : NP.finds[i];

function essentials() {
  const ts = [...NP.active(), NP.stubs.find(t => t.id === 'svx')];
  show(h('h1', {}, '⭐ ' + T('Det viktigaste', 'The essentials')), h('p', { cls: 'noprint' }, T('Täck texten med handen, försök minnas och titta sedan. Det ger mer än att bara läsa.', 'Cover the text with your hand, try to remember, then look. That gives more than just reading.')), h('div', { cls: 'noprint' }, btn('🖨️ ' + T('Skriv ut', 'Print'), () => window.print())),
    ts.map(t => h('section', {}, h('h2', {}, t.icon + ' ' + T(t.name, t.en)), t.concepts.map(c => h('p', {}, h('b', {}, NP.cname(c) + '. '), NP.rich(T(c.idea, c.en)))))));
  redraw = essentials;
}

// ——— turen ———
const CHEER = [['Precis!', 'Exactly!'], ['Där satt den.', 'That’s it.'], ['Rätt tänkt.', 'Good thinking.'], ['Snyggt!', 'Nice!'], ['Ja!', 'Yes!']], AGAIN = [['Inte än.', 'Not yet.'], ['Bra att du testade.', 'Good that you tried.'], ['Den här är klurig.', 'This one is tricky.']];
function trip(queue, topic = null) {
  let i = 0, opens = 0, right = 0; const f0 = found(), g0 = Object.fromEntries(NP.nk.map(t => [t.id, NP.growth(t)])), met = new Set(), used = [], retried = new Set();
  const total = () => queue.length;
  const next = () => {
    if (i >= queue.length) return finish();
    const e = queue[i++]; let q;
    if (e.w) q = NP.wordQ(e.w); else { q = NP.pick(e.c, { avoid: used, noOpen: opens >= (NP.settings().size > 8 ? 2 : 1) || e.first || e.retry }); }
    if (!q) return next();
    used.push(q.id); if (q.t === 'r') opens++;
    ask(q, e);
  };
  const ask = (q0, e) => {
    const t0 = Date.now(), S = { ord: {}, a: null, phase: 0, ticks: [] }; // phase 0 fråga, 1 svar, 2 jämförelse
    const secs = () => (Date.now() - t0) / 1000, top = q0.concept?.topic, sv = top?.sub === 'sv';
    const settle = (part, sure) => {
      const g = NP.record(q0, part, { sure, secs: secs() });
      if (q0.concept) met.add(q0.concept.id);
      if (g > 1) right++;
      else if (!q0.word && !retried.has(q0.concept.id) && retried.size < 3) { retried.add(q0.concept.id); if (!queue.slice(i).some(x => x.c === q0.concept.id)) queue.splice(Math.min(queue.length, i + 3), 0, { c: q0.concept.id, retry: true }); }
      return g;
    };
    const draw = () => {
      const q = q0.word ? NP.wordQ(q0.word, q0) : NP.view(q0), en = NP.lang() === 'en';
      const fb = h('div', { cls: 'fbbox', 'aria-live': 'polite' }), bar = h('div', { cls: 'row act' });
      const wd = NP.widget(q, { ord: S.ord, value: S.a, onchange: a => { S.a = a; bar.querySelectorAll('button[data-a]').forEach(b => { b.disabled = !NP.answered(q, a); }); } });
      const words = !en && NP.settings().words && !q.word ? NP.words([q.q, ...q.o ? q.o.flat().filter(x => typeof x === 'string') : []].join(' ')) : [];
      const help = words.length && q.t !== 'r' ? h('details', { cls: 'wh' }, h('summary', {}, '🇬🇧 ' + T('Ordhjälp', 'Word help')), h('p', {}, words.map((g, k) => [k ? ' · ' : '', h('b', {}, g.sv), ' = ' + g.en]))) : null;
      help?.addEventListener('toggle', () => { if (help.open) words.slice(0, 3).forEach(NP.look); }, { once: true });
      const nextBtn = f => { bar.replaceChildren(btn(T('Vidare', 'Next') + ' →', f || next, 'primary')); bar.firstChild.focus({ preventScroll: true }); };
      const swedish = () => en && top && top.sub !== 'en' && !sv && h('details', { cls: 'why' }, h('summary', {}, '🇸🇪 På svenska'), h('div', { lang: 'sv' }, h('p', {}, h('b', {}, q0.q)), h('p', {}, NP.keySv(q0)), h('p', {}, q0.concept.idea)));
      const explain = () => { const c = q0.concept; return [q.x && h('p', {}, NP.rich(q.x)), c && !(q.x && srs.card(c.id).reps > 2) && h('details', { cls: 'why', open: !q.x || e.first }, h('summary', {}, '💡 ' + T('Idén bakom', 'The idea behind it')), idea(c)), swedish()]; };
      const answered = () => {
        const part = NP.score(q0, S.a); wd.lock();
        fb.replaceChildren(h('div', { cls: 'fb ' + (S.g > 1 ? 'ok' : 'no') }, h('b', {}, S.g === 1 ? '↻ ' + AGAIN[S.n % AGAIN.length][en ? 1 : 0] : part >= .99 ? '✓ ' + CHEER[S.n % CHEER.length][en ? 1 : 0] : '✓ ' + T('Nästan allt rätt.', 'Almost all right.')), q.t === 'n' && part < 1 && h('p', {}, T('Svar: ', 'Answer: ') + NP.key(q)), explain()));
        nextBtn(); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      const compared = () => { wd.lock(); help?.remove(); fb.replaceChildren(NP.compare(q, { ticks: S.ticks }, t => { S.ticks = t; }), ...[swedish()].filter(Boolean)); nextBtn(() => { settle(S.ticks.length / q0.o.length, true); next(); }); };
      const answer = sure => { S.n = Math.floor(Math.random() * 20); S.g = settle(NP.score(q0, S.a), sure); S.phase = 1; answered(); };
      const ok = !NP.answered(q, S.a), ab = (t, sure, c) => h('button', { type: 'button', cls: 'btn ' + c, 'data-a': '1', disabled: ok, onclick: () => answer(sure) }, t);
      if (q.t === 'r') bar.append(btn(T('Jämför med ett svar', 'Compare with an answer'), () => { S.phase = 2; compared(); }, 'primary'));
      else if (q.t === 'c') bar.append(ab(T('Jag är säker', 'I’m sure'), true, 'primary'), ab(T('Jag tror det', 'I think so'), false, ''));
      else bar.append(ab(T('Svara', 'Answer'), true, 'primary'));
      const spoken = top?.sub === 'en' || (en && !q.word) ? 'en-GB' : 'sv-SE';
      show(h('div', { cls: 'route', role: 'progressbar', 'aria-label': T('Turen', 'The trip'), 'aria-valuemin': 0, 'aria-valuemax': total(), 'aria-valuenow': i }, h('i', { style: `width:${100 * (i - 1) / total()}%` }), h('span', { style: `left:${100 * (i - 1) / total()}%`, 'aria-hidden': 'true' }, '⛵')),
        h('div', { cls: 'qhead' }, h('span', { cls: 'tag' }, q.word ? '🔤 ' + T('Ord', 'Word') : top.icon + ' ' + T(top.name, top.en)), e.first && h('span', { cls: 'tag new' }, '✨ ' + T('Ny plats: testa först', 'New place: try first'))),
        h('h1', { cls: 'q', lang: spoken.slice(0, 2) }, NP.rich(q.q, NP.settings().words && !q.word)), NP.canSpeak() && btn('🔊', () => NP.say(q.q, spoken), 'small ico'), wd.el, help, fb, bar,
        h('button', { type: 'button', cls: 'flag', onclick: ev => report(q0, ev.currentTarget) }, T('Hittat ett fel?', 'Found a mistake?')));
      app.querySelector('.ico')?.setAttribute('aria-label', T('Läs upp frågan', 'Read the question aloud'));
      if (S.phase === 1) answered(); if (S.phase === 2) compared();
      redraw = draw;
    };
    draw();
  };
  const finish = () => {
    redraw = null; const grown = NP.nk.filter(t => NP.growth(t) > g0[t.id]), nf = NP.finds.map((_, k) => k).slice(f0, found()).map(find);
    show(h('h1', {}, T('Framme!', 'You made it!')), h('p', { cls: 'say' }, T(`Du besökte ${met.size} idéer.`, `You visited ${met.size} ideas.`) + (right ? ' ' + T(`${right} svar satt.`, `${right} answers landed.`) : '')),
      grown.length > 0 && h('p', { cls: 'note' }, '🌱 ' + T('Det växer på: ', 'Something is growing on: ') + grown.map(t => T(t.name, t.en)).join(', ')),
      nf.map(f => h('div', { cls: 'find' }, h('span', {}, f[0]), h('div', {}, h('b', {}, T('Nytt fynd: ', 'New find: ') + f[1]), h('p', {}, f[2])))),
      h('div', { cls: 'hero' }, NP.archipelago(t => go('o/' + t))),
      h('div', { cls: 'row' }, btn(T('Hem', 'Home'), () => go('hem'), 'primary'), btn(T('En kort tur till', 'One more short trip'), () => trip(NP.buildSession({ topic, size: 6 }), topic))), h('p', { cls: 'meta' }, T('Bra ställe att stanna på. Hjärnan jobbar vidare när du vilar.', 'A good place to stop. Your brain keeps working while you rest.')));
    redraw = finish;
  };
  next();
}
function report(q, b) { const s = `[${q.id}] ${q.q}`; (navigator.clipboard?.writeText(s) || Promise.reject()).then(() => { b.textContent = T('Frågan är kopierad. Skicka den till den som sköter spelet.', 'Copied. Send it to whoever looks after the game.'); }).catch(() => { b.textContent = s; }); }

// ——— provträning ———
function mockHome() {
  const m = store.get('mock', null), last = store.get('mocks', []);
  const start = (p, n, kind) => { store.set('mock', { p, ids: NP.buildMock(p, n, kind), a: {}, at: 0, t: 0, flag: {} }); runMock(); };
  show(h('h1', {}, '📝 ' + T('Provträning', 'Test practice')),
    h('p', { cls: 'note' }, h('b', {}, T('Bra att veta: ', 'Good to know: ')), T('Det finns inget nationellt prov i naturkunskap på gymnasiet. Läraren gör provet. Vet du hur det ser ut? Bygg ett eget prov här nedanför. Vet du inte? Ta delprov A eller B. De lånar formen från det nationella provet i NO i årskurs 9: två delprov, 90 minuter var, 15–20 uppgifter, korta och långa svar. Alla frågor är nyskrivna. Fråga din lärare hur just ert prov ser ut.', 'There is no national test in naturkunskap in gymnasiet. Your teacher makes the test. Do you know what it looks like? Build your own below. If not, take part A or B. They borrow their form from the national science test in year 9: two parts, 90 minutes each, 15–20 tasks, short and long answers. All questions are newly written. Ask your teacher what your own test looks like.')),
    m && h('div', { cls: 'card' }, h('p', {}, pl(m.p) + T(' är på gång. Allt är sparat.', ' is in progress. Everything is saved.')), btn(T('Fortsätt', 'Continue'), runMock, 'primary')),
    ['A', 'B'].map(p => h('div', { cls: 'card' }, h('h2', {}, T('Delprov ', 'Part ') + p), h('p', {}, p === 'A' ? T('Förklara med begrepp. Granska information och ta ställning.', 'Explain with concepts. Review information and take a position.') : T('Förklara med begrepp. Planera och tolka undersökningar.', 'Explain with concepts. Plan and interpret investigations.')),
      h('div', { cls: 'row' }, btn(T('Kort: 8 uppgifter, cirka 45 min', 'Short: 8 tasks, about 45 min'), () => start(p, 8), m ? '' : 'primary'), btn(T('Helt: 16 uppgifter, cirka 90 min', 'Full: 16 tasks, about 90 min'), () => start(p, 16)), btn('🖨️ ' + T('Skriv ut på papper', 'Print on paper'), () => printMock(p))))),
    own(start), h('details', { cls: 'card' }, h('summary', {}, T('Lugn på provet', 'Staying calm in the test')), h('ul', {}, [['Bläddra igenom hela provet först. Börja med något du kan.', 'Look through the whole test first. Start with something you can do.'], ['Kör du fast? Hoppa vidare och kom tillbaka.', 'Stuck? Move on and come back.'], ['Poängen visar hur mycket du ska skriva: 3 poäng betyder ungefär tre led.', 'Points show how much to write: 3 points means about three steps.'], ['Skriv alltid något. Ett led kan ge poäng.', 'Always write something. One step can earn a point.'], ['Förklara varför: ”det leder till att …”, ”vilket medför att …”.', 'Explain why: “det leder till att …”, “vilket medför att …”.'], ['Känner du dig stressad? Andas ut långsamt några gånger.', 'Feeling stressed? Breathe out slowly a few times.']].map(x => h('li', {}, T(...x))))),
    last.length > 0 && h('p', { cls: 'meta' }, T(`Du har gjort ${last.length} övningsprov.`, `You have done ${last.length} practice tests.`)));
  redraw = mockHome;
}
const pl = p => p === 'X' ? T('Eget prov', 'Your own test') : T('Delprov ', 'Part ') + p;
/** okänt prov: eleven (eller läraren) väljer själv form och längd. Områden väljs under Mitt. */
function own(start) {
  const o = store.get('own', { kind: 'mix', n: 8 }), box = h('div', { cls: 'card' }), st = NP.settings();
  const seg = (label, k, opts) => h('div', { cls: 'setrow' }, h('span', {}, label), h('div', { cls: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', cls: 'chip', 'aria-pressed': String(o[k] === v), onclick: () => { o[k] = v; if (k === 'kind') o.n = v === 'long' ? 3 : 8; store.set('own', o); draw(); } }, t))));
  const draw = () => box.replaceChildren(h('h2', {}, T('Eget prov', 'Your own test')), seg(T('Frågor', 'Questions'), 'kind', [['mix', T('Blandat', 'Mixed')], ['short', T('Bara korta', 'Only short')], ['long', T('Bara långa', 'Only long')]]), seg(T('Antal', 'Number'), 'n', (o.kind === 'long' ? [2, 3, 5] : [8, 12, 20]).map(n => [n, String(n)])),
    h('p', { cls: 'meta' }, T('Områden: ', 'Areas: ') + (st.focus.length ? NP.nk.filter(t => st.focus.includes(t.id)).map(t => T(t.name, t.en)).join(', ') : T('alla', 'all')) + '. ', h('a', { href: '#jag' }, T('Ändra', 'Change'))), h('div', { cls: 'row' }, btn(T('Börja', 'Start'), () => start('X', o.n, o.kind), 'primary'), btn('🖨️ ' + T('Skriv ut på papper', 'Print on paper'), () => printMock('X', NP.buildMock('X', o.n, o.kind)))));
  draw(); return box;
}
function runMock() {
  const m = store.get('mock', null); if (!m) return mockHome();
  const qs = m.ids.map(i => NP.question[i]).filter(Boolean); let t0 = Date.now(); const ords = {};
  const save = () => { m.t += Math.min(600, (Date.now() - t0) / 1000); t0 = Date.now(); store.set('mock', m); };
  const draw = () => {
    const q = NP.view(qs[m.at]), n = NP.points(q).length;
    const nav = h('nav', { cls: 'mnav', 'aria-label': T('Uppgifter', 'Tasks') }, qs.map((x, k) => h('button', { type: 'button', cls: (NP.answered(x, m.a[x.id]) ? 'done ' : '') + (m.flag[x.id] ? 'flagged' : ''), 'aria-current': k === m.at ? 'true' : false, 'aria-label': T('Uppgift ', 'Task ') + (k + 1) + (NP.answered(x, m.a[x.id]) ? ', ' + T('besvarad', 'answered') : ''), onclick: () => { save(); m.at = k; draw(); } }, k + 1)));
    const clock = h('span', { hidden: true }), w = NP.widget(q, { exam: true, ord: ords[q.id] ??= {}, value: m.a[q.id], onchange: a => { m.a[q.id] = a; nav.children[m.at].classList.toggle('done', NP.answered(q, a)); store.set('mock', m); } });
    const move = d => () => { save(); m.at += d; draw(); };
    show(h('div', { cls: 'exam' }, h('div', { cls: 'row' }, h('b', { cls: 'grow' }, pl(m.p)), btn('⏱', () => { save(); clock.hidden = !clock.hidden; clock.textContent = Math.round(m.t / 60) + ' min'; }, 'small'), clock, btn(T('Pausa', 'Pause'), () => { save(); go('hem'); }, 'small')), nav,
      h('h1', { cls: 'q' }, (m.at + 1) + '. ' + q.q, h('span', { cls: 'pts' }, T(` (${n} poäng)`, ` (${n} ${n > 1 ? 'points' : 'point'})`))), w.el,
      h('div', { cls: 'row act' }, m.at > 0 && btn('← ' + T('Förra', 'Previous'), move(-1)), h('button', { type: 'button', cls: 'btn', 'aria-pressed': String(!!m.flag[q.id]), onclick: e => { m.flag[q.id] = !m.flag[q.id]; e.currentTarget.setAttribute('aria-pressed', String(m.flag[q.id])); nav.children[m.at].classList.toggle('flagged', m.flag[q.id]); store.set('mock', m); } }, '🚩 ' + T('Kom tillbaka', 'Come back')), m.at < qs.length - 1 ? btn(T('Nästa', 'Next') + ' →', move(1), 'primary') : btn(T('Lämna in', 'Hand in'), hand, 'primary'))));
    app.querySelector('.small').setAttribute('aria-label', T('Visa eller göm tiden', 'Show or hide the time')); redraw = () => { save(); draw(); };
  };
  const hand = () => {
    save(); const miss = qs.filter(q => !NP.answered(q, m.a[q.id])).length;
    show(h('h1', {}, T('Klar?', 'Done?')), h('p', {}, miss ? T(`${miss} uppgifter är tomma. Vill du titta på dem först? Det går bra att lämna in ändå.`, `${miss} tasks are empty. Want to look at them first? You can hand in anyway.`) : T('Alla uppgifter har ett svar.', 'Every task has an answer.')), h('div', { cls: 'row' }, btn(T('Titta igen', 'Look again'), () => { m.at = Math.max(0, qs.findIndex(q => !NP.answered(q, m.a[q.id]))); draw(); }), btn(T('Lämna in', 'Hand in'), () => reviewMock(m, qs), 'primary')));
  };
  draw();
}
function reviewMock(m, qs) {
  const sum = h('div', { cls: 'card' }), got = {};
  const draw = () => {
  const calc = () => {
    const by = { E: [0, 0], C: [0, 0], A: [0, 0] };
    for (const q of qs) { const p = NP.points(q); if (q.t === 'r') { const n = (got[q.id] || []).length; p.forEach((l, i) => { by[l][1]++; if (i < n) by[l][0]++; }); } else { by[p[0]][1]++; if (NP.score(q, m.a[q.id]) >= .99) by[p[0]][0]++; } }
    const g = by.E[0] + by.C[0] + by.A[0], n = by.E[1] + by.C[1] + by.A[1];
    sum.replaceChildren(h('p', { cls: 'say' }, h('b', {}, g), T(` av ${n} poäng`, ` of ${n} points`)), h('div', { cls: 'lv' }, ['E', 'C', 'A'].map(l => h('div', {}, h('b', {}, l), h('span', { cls: 'meter' }, h('i', { style: `width:${by[l][1] ? 100 * by[l][0] / by[l][1] : 0}%` })), ` ${by[l][0]}/${by[l][1]}`))), h('p', { cls: 'meta' }, T('Det här är inte ett betyg. Läraren bestämmer gränserna och ser mer än ett prov. Jämför hellre med dig själv.', 'This is not a grade. The teacher sets the limits and sees more than one test. Compare with yourself instead.')));
    return { g, n };
  };
  calc();
  const end = () => {
    for (const q of qs) if (NP.answered(q, m.a[q.id]) || got[q.id]?.length) NP.record(q, q.t === 'r' ? (got[q.id] || []).length / q.o.length : NP.score(q, m.a[q.id]), { secs: m.t / qs.length });
    const r = calc(), l = store.get('mocks', []); l.push({ d: new Date().toLocaleDateString('sv-SE'), p: m.p, ...r }); store.set('mocks', l); store.set('mock', null); go('hem');
  };
  store.set('mock', m);
  show(h('h1', {}, T('Bra jobbat! Nu tittar vi på svaren.', 'Well done! Now let’s look at the answers.')), h('p', {}, T('Bocka av vad som finns med i dina långa svar. Poängen räknas om direkt.', 'Tick what is in your long answers. Points update right away.')), sum,
    qs.map(NP.view).map((q, k) => { const a = m.a[q.id], ok = q.t !== 'r' && NP.score(q, a) >= .99;
      return h('details', { cls: 'card', open: q.t === 'r' && NP.answered(q, a) }, h('summary', {}, h('span', {}, (q.t === 'r' ? '✍️ ' : ok ? '✓ ' : '↻ ') + (k + 1) + '. ' + q.q)), q.ch && NP.chart(q.ch), q.t === 'r' ? [h('p', { cls: 'mine' }, a?.text || T('(inget svar)', '(no answer)')), NP.compare(q, { ticks: got[q.id] }, t => { got[q.id] = t; calc(); })] : [h('p', {}, h('b', {}, T('Rätt svar: ', 'Right answer: ')), NP.key(q)), q.x && h('p', {}, q.x)], h('details', { cls: 'why' }, h('summary', {}, '💡 ' + T('Idén bakom', 'The idea behind it')), idea(q.concept))); }),
    btn(T('Klar', 'Done'), end, 'primary big'));
    redraw = draw;
  };
  draw();
}
function printMock(p, ids = NP.buildMock(p, 16)) {
  const qs = ids.map(i => NP.view(NP.question[i])), min = p === 'X' ? null : 90;
  const body = q => q.t === 'c' || q.t === 'm' ? h('ul', { cls: 'pl' }, NP.shuffle(q.o).map(o => h('li', {}, '☐ ' + o))) : q.t === 's' ? h('ul', { cls: 'pl' }, NP.shuffle(q.o).map(o => h('li', {}, o[0] + ':  ' + q.bins.map(b => '☐ ' + b).join('   ')))) : q.t === 'j' ? h('ul', { cls: 'pl' }, NP.shuffle(q.o).map(o => h('li', {}, '___ ' + o))) : q.t === 'p' ? h('div', { cls: 'two' }, h('ul', { cls: 'pl' }, q.o.map(o => h('li', {}, '___ ' + o[0]))), h('ol', { type: 'A' }, NP.shuffle(q.o).map(o => h('li', {}, o[1])))) : q.t === 'o' ? h('ul', { cls: 'pl' }, NP.shuffle(q.o).map(o => h('li', {}, '___ ' + o))) : q.t === 'n' ? h('p', {}, T('Svar: ', 'Answer: ') + '______________ ' + q.unit) : h('div', { cls: 'lines' }, Array.from({ length: q.o.length * 3 }, () => h('i', {})));
  show(h('div', { cls: 'row noprint' }, btn('🖨️ ' + T('Skriv ut', 'Print'), () => window.print(), 'primary'), btn(T('Tillbaka', 'Back'), () => mockHome())),
    h('div', { cls: 'paper' }, h('h1', {}, T('Övningsprov i naturkunskap', 'Practice test in naturkunskap') + (min ? T(', delprov ', ', part ') + p : '')), h('p', {}, min ? T('Tid: 90 minuter. Inte ett officiellt prov. Formen liknar det nationella provet i NO i årskurs 9.', 'Time: 90 minutes. Not an official test. The form resembles the national science test in year 9.') : T('Inte ett officiellt prov.', 'Not an official test.')), qs.map((q, k) => h('section', {}, h('p', {}, h('b', {}, (k + 1) + '. '), q.q, T(` (${NP.points(q).length} poäng)`, ` (${NP.points(q).length} p)`)), q.ch && NP.chart(q.ch), body(q))), h('div', { cls: 'facit' }, h('h2', {}, T('Facit', 'Answers')), qs.map((q, k) => h('p', {}, h('b', {}, (k + 1) + '. '), NP.key(q), q.t === 'r' && h('span', {}, T(' Ett poäng för varje led: ', ' One point for each step: ') + q.o.map((s, i) => `(${i + 1}) ${s}`).join(' ')))))));
}

// ——— övrigt ———
const more = () => show(h('h1', {}, '📚 ' + T('Andra ämnen', 'Other subjects')), h('p', {}, T('I de här ämnena finns riktiga nationella prov. Här finns bara små startpaket än så länge. Datumen gäller våren 2027. Gjorde du provet i höstas gäller de inte dig.', 'These subjects do have real national tests. For now these are only small starter packs. The dates are for spring 2027. If you took the test last autumn they do not apply to you.')), h('div', { cls: 'tiles' }, NP.stubs.filter(t => t.id !== 'svx').map(t => tile(t.icon, T(t.name, t.en), t.dates.map(d => fmtDate(d[0])).join(', '), 'o/' + t.id))));
const findsPage = () => show(h('h1', {}, '🎒 ' + T('Mina fynd', 'My finds')), h('p', { cls: 'meta' }, T('Du hittar något nytt ungefär var åttonde fråga, oavsett om du svarar rätt.', 'You find something about every eighth question, right or wrong.')), NP.finds.map((_, i) => [find(i), i]).map(([f, i]) => i < found() ? h('div', { cls: 'find' }, h('span', {}, f[0]), h('div', {}, h('b', {}, f[1]), h('p', {}, f[2]))) : null), found() < NP.finds.length && h('p', {}, T('Nästa fynd väntar …', 'The next find is waiting …')));
function me() {
  const st = NP.settings(), set = (k, v) => { NP.setSetting(k, v); }, seg = (label, k, opts) => h('div', { cls: 'setrow' }, h('span', {}, label), h('div', { cls: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', cls: 'chip', 'aria-pressed': String(st[k] === v), onclick: () => { set(k, v); me(); bar(); } }, t))));
  const days = store.get('days', {}), mins = Math.round(Object.values(days).reduce((a, d) => a + d[0], 0) / 60);
  const file = h('input', { type: 'file', accept: '.json', hidden: true, onchange: async e => { try { const o = JSON.parse(await e.target.files[0].text()); if (o.app !== 'gymnasietnp') throw 0; for (const [k, v] of Object.entries(o.data)) store.set(k, v); go('hem'); } catch { info.textContent = T('Filen gick inte att läsa.', 'Could not read the file.'); } } }), info = h('p', { cls: 'meta', role: 'status' });
  const date = h('input', { type: 'date', value: st.exam, 'aria-label': T('Provdatum', 'Test date'), onchange: () => set('exam', date.value) });
  show(h('h1', {}, '⚙️ ' + T('Mitt', 'Me')),
    h('section', { cls: 'card' }, h('h2', {}, T('Nästa prov i naturkunskap', 'Next naturkunskap test')), h('p', { cls: 'meta' }, T('Fråga läraren när provet är och vilka områden som ingår. Då väljer turerna rätt saker i tid.', 'Ask the teacher when the test is and what it covers. Then trips pick the right things in time.')), h('label', { cls: 'setrow' }, h('span', {}, T('Datum', 'Date')), date), h('div', { cls: 'seg wrapy', role: 'group', 'aria-label': T('Områden', 'Areas') }, NP.active().map(t => h('button', { type: 'button', cls: 'chip', 'aria-pressed': String(st.focus.includes(t.id)), onclick: () => { set('focus', st.focus.includes(t.id) ? st.focus.filter(x => x !== t.id) : [...st.focus, t.id]); me(); } }, t.icon + ' ' + T(t.name, t.en))))),
    h('section', { cls: 'card' }, seg(T('Kurs', 'Course'), 'course', [['?', T('Vet inte', 'Not sure')], ['1a1', '1a1 (50 p)'], ['1b', '1b (100 p)']]), h('p', { cls: 'meta' }, T('Vet du inte? Då börjar turerna med det som finns i båda kurserna.', 'Not sure? Then trips start with what is in both courses.')), seg(T('Språk', 'Language'), 'ui', [['sv', 'Svenska'], ['en', 'English']]), seg(T('Djup', 'Depth'), 'depth', [['bas', T('Grunden först', 'Basics first')], ['allt', T('Alla nivåer', 'All levels')]]), seg(T('Turens längd', 'Trip length'), 'size', [[8, T('Kort', 'Short')], [12, T('Vanlig', 'Normal')], [18, T('Lång', 'Long')]]), seg(T('Börja på nivå', 'Start at level'), 'start', [[0, LVN('B')], [1, 'E'], [2, 'C'], [3, 'A']]), seg(T('Ordhjälp på engelska', 'Word help in English'), 'words', [[true, T('På', 'On')], [false, T('Av', 'Off')]])),
    h('section', { cls: 'card' }, h('h2', {}, T('Hur det går', 'How it is going')), h('p', {}, T(`${Object.keys(days).length} dagar, ${mins} minuter och ${store.get('total', 0)} svar.`, `${Object.keys(days).length} days, ${mins} minutes and ${store.get('total', 0)} answers.`)), h('p', { cls: 'meta' }, T('Prickarna visar hur stadigt en idé sitter. De går bara uppåt.', 'The dots show how firmly an idea sits. They only go up.')), NP.active().map(t => { const r = store.get('right', {}), n = l => { const q = t.concepts.flatMap(c => c.qs).filter(x => x.l === l); return [q.filter(x => r[x.id]).length, q.length]; }; return h('details', {}, h('summary', {}, h('span', {}, t.icon + ' ' + T(t.name, t.en)), h('small', {}, ['E', 'C', 'A'].map(l => `${l} ${n(l).join('/')}`).join('  '))), t.concepts.map(c => h('div', { cls: 'setrow' }, NP.cname(c), dots(c)))); })),
    h('section', { cls: 'card' }, h('h2', {}, T('Spara och flytta', 'Save and move')), h('p', { cls: 'meta' }, T('Allt sparas bara i den här webbläsaren.', 'Everything is saved only in this browser.')), h('div', { cls: 'row' }, btn(T('Spara till fil', 'Save to file'), () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'gymnasietnp', data: store.dump() })], { type: 'application/json' })), download: 'gymnasietnp.json' }); a.click(); }), btn(T('Öppna fil', 'Open file'), () => file.click()), file), info));
}

const bar = () => { document.documentElement.lang = NP.settings().ui; document.getElementById('nav').replaceChildren(...[['hem', '🏝️', T('Hem', 'Home')], ['prov', '📝', T('Prov', 'Test')], ['lab', '🧪', T('Labb', 'Lab')], ['jag', '⚙️', T('Mitt', 'Me')]].map(([p, i, t]) => h('a', { href: '#' + p }, h('span', { 'aria-hidden': 'true' }, i), ' ' + t)));
  const L = document.getElementById('lang'); L.replaceChildren(...[['sv', 'Svenska'], ['en', 'English']].map(([k, t]) => h('button', { type: 'button', lang: k, 'aria-pressed': String(NP.lang() === k), onclick: () => { if (NP.lang() === k) return; NP.setSetting('ui', k); const r = redraw; bar(); r ? r() : route(); } }, t))); };
function route() {
  const p = location.hash.slice(1) || 'hem';
  if (NP.canSpeak()) speechSynthesis.cancel();
  if (p === 'tur') trip(NP.buildSession()); else if (p.startsWith('o/')) topicPage(p.slice(2)); else if (p === 'prov') mockHome(); else if (p === 'lab') { show(); NP.lab(app); } else if (p === 'mer') more(); else if (p === 'grund') essentials(); else if (p === 'fynd') findsPage(); else if (p === 'jag') me(); else home();
}
// siffertangenter väljer svar, Enter går vidare
document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,select')) return; const n = +e.key, o = app.querySelectorAll('.t-c .opt, .t-m .opt'); if (n >= 1 && n <= o.length && !o[n - 1].disabled) { o[n - 1].click(); o[n - 1].focus(); } });
window.addEventListener('hashchange', route); bar(); route();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

// Minilabb: vattenväxt i en bägare. Förenklad modell: den faktor det är ont om bestämmer hur snabb fotosyntesen är.
(() => {
const { h, T } = NP;
const rate = (l, c, t) => { const temp = Math.max(0, 1 - ((t - 28) / (t < 28 ? 26 : 14)) ** 2); return 40 * Math.min(l / 60, c / 50, 1) * temp; };
NP.labRate = rate;
NP.labCheck = (rows, key) => { // minst fyra olika värden där de två andra är exakt lika
  const others = ['l', 'c', 't'].filter(k => k !== key), g = {};
  for (const r of rows) (g[others.map(k => r[k]).join()] ??= new Set()).add(r[key]);
  return Math.max(0, ...Object.values(g).map(s => s.size));
};
const F = { l: ['Ljus', 'Light', 0, 100, 10, '%'], c: ['Koldioxid', 'Carbon dioxide', 0, 100, 10, '%'], t: ['Temperatur', 'Temperature', 5, 40, 5, '°C'] };
const MISS = { l: ['Hur påverkar ljuset fotosyntesen?', 'How does light affect photosynthesis?', 'Först ger mer ljus fler bubblor. Sedan planar kurvan ut, eftersom något annat, till exempel koldioxid eller temperatur, begränsar farten.', 'At first more light gives more bubbles. Then the curve levels off, because something else, such as carbon dioxide or temperature, limits the rate.'],
  t: ['Hur påverkar temperaturen fotosyntesen?', 'How does temperature affect photosynthesis?', 'Värme gör att enzymerna arbetar fortare, upp till en viss gräns. När det blir för varmt fungerar enzymerna sämre och bubblorna blir färre.', 'Warmth makes the enzymes work faster, up to a limit. When it gets too warm the enzymes work less well and there are fewer bubbles.'],
  c: ['Hur påverkar koldioxiden fotosyntesen?', 'How does carbon dioxide affect photosynthesis?', 'Koldioxid är råvara i fotosyntesen. Mer ger fler bubblor tills något annat, till exempel ljuset, begränsar farten.', 'Carbon dioxide is a raw material in photosynthesis. More gives more bubbles until something else, such as light, limits the rate.'] };
NP.lab = root => {
  let key = 'l', rows = [], v = { l: 50, c: 60, t: 25 };
  const out = h('div', {}), tank = h('div', { cls: 'tank', 'aria-hidden': 'true' }), msg = h('p', { cls: 'fb', role: 'status' });
  const sl = Object.keys(F).map(k => { const val = h('b', {}, v[k] + ' ' + F[k][5]); return h('label', { cls: 'sl' }, h('span', {}, T(F[k][0], F[k][1]), ' ', val), h('input', { type: 'range', min: F[k][2], max: F[k][3], step: F[k][4], value: v[k], oninput: e => { v[k] = +e.target.value; val.textContent = v[k] + ' ' + F[k][5]; } })); });
  const draw = () => {
    out.replaceChildren(rows.length ? h('table', { cls: 'tbl' }, h('tr', {}, [T('Ljus', 'Light'), T('Koldioxid', 'Carbon dioxide'), T('Temperatur', 'Temperature'), T('Bubblor/min', 'Bubbles/min')].map(x => h('th', {}, x))), rows.map(r => h('tr', {}, [r.l + ' %', r.c + ' %', r.t + ' °C', r.b].map(x => h('td', {}, x))))) : '');
    const n = NP.labCheck(rows, key);
    msg.replaceChildren(...(n >= 4 ? [h('b', {}, '✓ ' + T('Rättvist försök! ', 'A fair test! ')), T('Titta i tabellen: ser du mönstret? ', 'Look at the table: do you see the pattern? ') + T(MISS[key][2], MISS[key][3])]
      : rows.length ? [T(`Du har ${n} av 4 mätningar där bara en sak ändras.`, `You have ${n} of 4 measurements where only one thing changes.`)] : [T('Ändra en sak. Håll de andra lika. Mät minst fyra gånger.', 'Change one thing. Keep the others the same. Measure at least four times.')]));
    if (n >= 4) { const d = NP.store.get('labs', {}); d[key] = 1; NP.store.set('labs', d); }
  };
  const measure = () => { const b = Math.max(0, Math.round(rate(v.l, v.c, v.t) + (rate(v.l, v.c, v.t) ? Math.random() * 2 - 1 : 0))); rows.push({ ...v, b }); tank.replaceChildren('🌿', ...Array.from({ length: Math.min(24, b) }, (_, i) => h('i', { style: `left:${40 + (i * 37) % 24}%;animation-delay:${(i * .13) % 1.6}s` }))); draw(); };
  const pick = h('div', { cls: 'seg' }, Object.keys(MISS).map(k => h('button', { cls: 'chip', 'aria-pressed': String(k === key), onclick: e => { key = k; rows = []; [...pick.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw(); } }, T(MISS[k][0], MISS[k][1]))));
  tank.append('🌿'); draw();
  root.append(h('h1', {}, '🧪 ' + T('Labbet', 'The lab')), h('p', {}, T('En vattenväxt står i en bägare. Bubblorna är syre från fotosyntesen. Välj en fråga och ta reda på svaret.', 'A water plant stands in a beaker. The bubbles are oxygen from photosynthesis. Pick a question and find out.')), pick, h('div', { cls: 'labgrid' }, tank, h('div', {}, sl, h('button', { cls: 'btn primary', onclick: measure }, T('Mät', 'Measure')))), msg, out,
    h('p', { cls: 'meta' }, T('Förenklad modell med lite slump, som i en riktig mätning. Siffrorna är påhittade.', 'A simplified model with a little randomness, as in a real measurement. The numbers are made up.')));
};
})();

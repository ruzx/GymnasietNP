// Byggstenar för skärmen: element, språk, ordhjälp, diagram, öarna.
(() => {
const h = NP.h = (tag, at = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'cls') e.className = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c);
  return e;
};
const T = NP.T = (sv, en) => NP.settings().ui === 'en' ? en : sv;
NP.svg = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ——— ordhjälp ———
const forms = NP.gloss.flatMap(g => g.re.map(f => [f, g])).sort((a, b) => b[0].length - a[0].length);
const byForm = new Map(forms.map(([f, g]) => [f.toLowerCase(), g]));
const re = new RegExp('(?<![\\p{L}])(' + forms.map(([f]) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}])', 'giu');
NP.words = text => [...new Set([...text.matchAll(re)].map(m => byForm.get(m[0].toLowerCase())))];
let bubble = null;
const closeBubble = () => { bubble?.remove(); bubble = null; };
document.addEventListener('click', closeBubble);
NP.look = g => { const l = NP.store.get('looked', {}); l[g.sv] = (l[g.sv] || 0) + 1; NP.store.set('looked', l); };
/** text med tryckbara ord */
NP.rich = (text, on = NP.settings().words) => {
  if (!on || NP.lang() === 'en') return [text];
  const out = []; let i = 0;
  for (const m of text.matchAll(re)) {
    const g = byForm.get(m[0].toLowerCase());
    out.push(text.slice(i, m.index));
    out.push(h('button', { type: 'button', cls: 'w', 'aria-label': m[0] + ', ' + T('visa på engelska', 'show English'), onclick: ev => {
      ev.stopPropagation(); closeBubble(); NP.look(g);
      bubble = h('span', { cls: 'bubble', role: 'status', lang: 'en' }, g.en); ev.currentTarget.append(bubble);
    } }, m[0]));
    i = m.index + m[0].length;
  }
  out.push(text.slice(i)); return out;
};

// ——— uppläsning ———
NP.canSpeak = () => 'speechSynthesis' in window;
NP.say = (text, lang = 'sv-SE') => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.95; speechSynthesis.speak(u); } catch { /* */ } };

// ——— diagram: färg + form/etikett, plus tabell för skärmläsare ———
const dec = v => NP.lang() === 'en' ? String(+v) : String(+v).replace('.', ',');
NP.chart = ch => {
  const W = 520, H = 250, L = 42, B = 34, Tp = 14, R = 12, max = Math.max(...ch.s.flatMap(s => s[1])), top = [5, 10, 20, 30, 40, 50, 60, 80, 100].find(v => v >= max) || max, n = ch.x.length;
  const y = v => Tp + (H - Tp - B) * (1 - v / top), step = (W - L - R) / n, x = i => L + step * (i + .5);
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = top * k / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${dec(v.toFixed(1))}</text>`; }
  ch.x.forEach((t, i) => g += `<text x="${x(i)}" y="${H - 12}" text-anchor="middle">${esc(t)}</text>`);
  ch.s.forEach(([, vals], si) => {
    if (ch.type === 'bar') vals.forEach((v, i) => g += `<rect x="${x(i) - step * .3}" y="${y(v)}" width="${step * .6}" height="${y(0) - y(v)}" rx="3" class="s0"/><text x="${x(i)}" y="${y(v) - 4}" text-anchor="middle" class="val">${dec(v)}</text>`);
    else {
      g += `<polyline points="${vals.map((v, i) => x(i) + ',' + y(v)).join(' ')}" class="l${si}"/>`;
      vals.forEach((v, i) => g += si ? `<rect x="${x(i) - 5}" y="${y(v) - 5}" width="10" height="10" class="s1"/>` : `<circle cx="${x(i)}" cy="${y(v)}" r="5.5" class="s0"/>`);
    }
  });
  const tbl = `<table class="sr"><tr><th></th>${ch.x.map(t => `<th>${esc(t)}</th>`).join('')}</tr>${ch.s.map(([nm, v]) => `<tr><th>${esc(nm)}</th>${v.map(a => `<td>${a}</td>`).join('')}</tr>`).join('')}</table>`;
  return NP.svg(`<figure class="chart"><div class="leg">${ch.s.map(([nm], i) => `<span><i class="k${ch.type === 'bar' ? 0 : i}"></i>${esc(nm)}</span>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>${tbl}</figure>`);
};

// ——— skärgården: en ö per område. Öarna blir bara grönare, aldrig tvärtom. ———
const POS = [[120, 118], [330, 92], [545, 120], [700, 205], [215, 235], [440, 225], [135, 345], [560, 340]];
const LIFE = { eko: '🌲🦊🌲🦌🐝', klimat: '🌬️🌳☀️🌳🦋', prod: '🏡🚲🌻🌳🐞', kropp: '🏃🌳🍎⛵🌻', sex: '🌼🌳🦢🦢🏡', global: '⛺🌳💧🏥🌼', gen: '🌱🐸🐿️🌳🦋', metod: '🔭🌳🦉🏕️🌲' };
NP.growth = t => { const m = t.concepts.reduce((a, c) => a + Math.min(3, NP.srs.dots(c.id)), 0) / (t.concepts.length * 3); return m === 0 ? 0 : Math.min(5, 1 + Math.floor(m * 5)); };
NP.archipelago = open => {
  let g = '';
  for (const [x, y] of [[60, 200], [250, 160], [470, 165], [660, 290], [330, 330], [730, 90], [30, 60], [400, 385]]) g += `<path class="wave" d="M${x} ${y}q9 -7 18 0t18 0t18 0"/>`;
  NP.active().forEach(t => {
    const [x, y] = POS[NP.nk.indexOf(t)], s = NP.growth(t), life = [...new Intl.Segmenter('sv', { granularity: 'grapheme' }).segment(LIFE[t.id])].map(a => a.segment);
    const spots = [[-34, -10], [32, -12], [0, -24], [-12, 4], [20, 6]];
    g += `<g class="isle" data-t="${t.id}" transform="translate(${x} ${y})"><ellipse rx="82" ry="35" cy="8" class="shallow"/><path d="M-68 8q4 -26 34 -30q14 -16 42 -9q32 -6 46 14q24 8 12 27q-66 22 -134 -2z" class="rock"/>${s ? `<path d="M-58 2q6 -20 32 -22q14 -12 36 -7q28 -4 38 12q16 6 8 17q-58 14 -114 0z" class="grass" style="opacity:${.35 + s * .13}"/>` : ''}${life.slice(0, s).map((e, k) => `<text x="${spots[k][0]}" y="${spots[k][1]}" font-size="26" text-anchor="middle">${e}</text>`).join('')}<text y="58" text-anchor="middle" class="nm">${t.icon} ${esc(T(t.name, t.en))}</text></g>`;
  });
  const el = NP.svg(`<svg class="sea" viewBox="0 0 800 420" role="img" aria-label="${T('Karta över öarna', 'Map of the islands')}"><rect width="800" height="420" class="water"/>${g}<g class="boat"><text x="310" y="345" font-size="34">⛵</text></g></svg>`);
  el.querySelectorAll('.isle').forEach(n => n.addEventListener('click', () => open(n.dataset.t)));
  return el;
};
})();

// Kör: node tests/e2e.cjs (kräver Playwright). Öppnar spelet som fil, precis som ett dubbelklick.
const { chromium } = require('playwright'), path = require('path'), url = 'file://' + path.join(__dirname, '..', 'index.html'), shot = process.env.SHOTS;
(async () => {
  const b = await chromium.launch(), errs = [], types = new Set();
  const page = await b.newPage({ viewport: { width: 1000, height: 900 } }); page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const snap = async n => { if (shot) await page.screenshot({ path: `${shot}/${n}.png`, fullPage: true }); };
  const fill = async right => { // fyll i ett svar i den fråga som syns
    const k = await page.evaluate(() => [...document.querySelector('.wq').classList].find(c => c.startsWith('t-')).slice(2)); types.add(k); if (Math.random() < .3) { await page.click('#lang [aria-pressed=false]'); await page.click('#lang [aria-pressed=false]'); }
    if (k === 'c') { const q = (await page.locator('h1.q').innerText()), i = await page.evaluate(([q, right]) => { const f = Object.values(NP.question).map(NP.view).find(x => q.includes(x.q)); const t = [...document.querySelectorAll('.opt')].map(o => o.innerText.trim()); return f && right ? t.findIndex(x => x.endsWith(f.o[0])) : 0; }, [q, right]); await page.locator('.opt').nth(Math.max(0, i)).click(); }
    if (k === 'm') await page.locator('.opt').first().click();
    if (k === 'n') await page.locator('.num input').fill('12,5');
    if (k === 's' || k === 'j') for (const r of await page.locator('.srow').all()) await r.locator('.chip').first().click();
    if (k === 'p') for (const s of await page.locator('.prow select').all()) await s.selectOption({ index: 1 });
    if (k === 'o') while (await page.locator('.ghosty').count()) await page.locator('.ghosty').first().click();
    if (k === 'r') await page.locator('textarea').fill('Ett svar. Det leder till att något händer.');
    return k;
  };
  const trip = async n => { await page.waitForSelector('.wq'); let i = 0; while (await page.locator('.wq').count()) { const k = await fill(i % 3 !== 0); if (n === 0 && i === 1) await snap('fraga'); const go = page.locator('.act .btn.primary'); await go.click(); if (k === 'r') await page.locator('.tick input').first().check(); if (n === 0 && i < 3) await snap('svar' + i); if (i % 4 === 0) { await page.click('#lang [aria-pressed=false]'); if (!await page.locator('.fbbox > *').count()) throw new Error('språkbytet tappade svaret'); if (n === 0 && i === 0) await snap('svar_en'); await page.click('#lang [aria-pressed=false]'); } await page.locator('.act .btn.primary').click(); if (++i > 60) throw new Error('turen tar aldrig slut'); } return i; };
  await page.goto(url); await snap('hem');
  for (let n = 0; n < 6; n++) { await page.goto(url + '#hem'); await page.click('.go'); console.log('tur', n, await trip(n), 'stopp'); if (n === 5) await snap('framme'); await page.evaluate(() => { const c = NP.store.get('srs', {}); for (const k in c) { c[k].last -= 3 * 864e5; c[k].due -= 3 * 864e5; } NP.store.set('srs', c); }); }
  for (const t of await page.evaluate(() => NP.topics.map(t => t.id))) { await page.goto(url + '#o/' + t); await page.locator('.btn.big').click(); await trip(9); }
  for (const p of [0, 1]) { await page.goto(url + '#hem'); await page.goto(url + '#prov'); if (!p) await snap('prov'); await page.getByRole('button', { name: /Helt/ }).nth(p).click();
    for (let i = 0; i < 16; i++) { await fill(true); if (i === 13 && !p) { await snap('uppgift'); await page.reload(); await page.goto(url + '#prov'); await page.getByRole('button', { name: 'Fortsätt' }).click(); if (!(await page.locator('.mnav .done').count() >= 13)) throw new Error('provet sparades inte'); } await page.locator('.act .btn.primary').click(); }
    await page.getByRole('button', { name: 'Lämna in' }).click(); await page.locator('.tick input').first().check(); if (!p) await snap('resultat'); await page.locator('.btn.big').click(); }
  await page.goto(url + '#prov'); await page.getByRole('button', { name: /papper/ }).first().click(); await snap('papper');
  await page.goto(url + '#hem'); await page.goto(url + '#prov'); await page.getByRole('button', { name: 'Bara långa' }).click(); await page.getByRole('button', { name: 'Börja', exact: true }).click(); await fill(true); await snap('eget'); await page.goto(url + '#grund'); await snap('grund'); await page.goto(url + '#lab'); for (const v of ['10', '30', '60', '90']) { await page.locator('.sl input').first().fill(v); await page.getByRole('button', { name: 'Mät' }).click(); } if (!/Rättvist/.test(await page.locator('.fb').innerText())) throw new Error('labben'); await snap('labb');
  await page.goto(url + '#jag'); await page.getByRole('button', { name: 'English' }).first().click(); await snap('mitt'); await page.goto(url + '#hem'); await page.click('.go'); await trip(8); await page.goto(url + '#o/svx'); await snap('svenska'); await page.goto(url + '#prov'); await snap('prov_en'); await page.goto(url + '#fynd'); await page.goto(url + '#mer'); await page.goto(url + '#hem'); await snap('home_en');
  const m = await b.newPage({ viewport: { width: 375, height: 750 }, colorScheme: 'dark' }); m.on('pageerror', e => errs.push(e.message)); await m.goto(url); if (shot) await m.screenshot({ path: shot + '/mobil.png' }); await m.click('.go'); if (shot) await m.screenshot({ path: shot + '/mobil2.png' });
  for (const p of ['hem', 'prov', 'jag', 'lab', 'grund', 'tur']) { await m.goto(url + '#' + p); const w = await m.evaluate(() => document.documentElement.scrollWidth); if (w > 376) errs.push(p + ' är för bred på mobil: ' + w); }
  console.log('frågetyper:', [...types].sort().join('')); console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga fel'); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

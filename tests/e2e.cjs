// End-to-end pass over the built site (TZ section 10). Serve the build with PHP: `php -S 127.0.0.1:8080 -t dist`,
// then run `node tests/e2e.cjs` with Playwright installed (`npm i -D playwright && npx playwright install chromium`).
const { chromium } = require('playwright');
const BASE = process.env.TARGET_URL || 'http://127.0.0.1:8080';
const SHOTS = process.env.PW_ARTIFACT_DIR || require('node:os').tmpdir();
const langs = ['kk', 'ru', 'en', 'tr'];
const pages = ['', 'about/', 'portfolio/', 'projects/', 'activities/', 'plans/', 'contact/'];
const results = [];
const ok = (id, pass, note = '') => { results.push({ id, pass, note }); console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${note}`); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    // TC-01 all 21 pages answer 200, have one h1, the right <html lang>, no console errors
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
      let bad = [];
      for (const l of langs) for (const p of pages) {
        const r = await page.goto(`${BASE}/${l}/${p}`);
        const h1 = await page.locator('h1').count();
        const lang = await page.getAttribute('html', 'lang');
        if (r.status() !== 200 || h1 !== 1 || lang !== { kk: 'kk', ru: 'ru', en: 'en', tr: 'tr' }[l]) bad.push(`${l}/${p} status=${r.status()} h1=${h1} lang=${lang}`);
      }
      ok('TC-01 pages, h1, lang', bad.length === 0, bad.join('; '));
      ok('TC-02 no console errors', errors.length === 0, errors.slice(0, 5).join(' | '));

      // h1 line count at 1440 on the three homes (the hero-lines waiver)
      const lines = [];
      for (const l of langs) {
        await page.goto(`${BASE}/${l}/`);
        lines.push(await page.$eval('h1', (h) => `${document.documentElement.lang}:${Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight))} lines "${h.textContent.trim()}"`));
      }
      ok('TC-03 home h1 <= 3 lines at 1440', lines.every((s) => +s.split(':')[1].split(' ')[0] <= 3), lines.join(' | '));
      await ctx.close();
    }

    // TC-04 language switch keeps the page; TC-05 the choice is saved and the root redirects to it
    {
      const ctx = await browser.newContext({ locale: 'en-US' });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/en/projects/`);
      await page.click('.lang-switch a[hreflang="ru"], .lang-switch a[href="/ru/projects/"]');
      await page.waitForURL('**/ru/projects/');
      ok('TC-04 switch keeps the page', page.url().endsWith('/ru/projects/'), page.url());
      const saved = await page.evaluate(() => localStorage.getItem('lang'));
      await page.goto(`${BASE}/`);
      await page.waitForURL('**/ru/', { timeout: 5000 }).catch(() => {});
      ok('TC-05 saved lang + root redirect', saved === 'ru' && page.url().endsWith('/ru/'), `saved=${saved} url=${page.url()}`);
      await ctx.close();
      const ctx2 = await browser.newContext({ locale: 'kk-KZ' });
      const p2 = await ctx2.newPage();
      await p2.goto(`${BASE}/`);
      await p2.waitForURL('**/kk/', { timeout: 5000 }).catch(() => {});
      ok('TC-06 first visit follows the browser language', p2.url().endsWith('/kk/'), p2.url());
      await ctx2.close();
    }

    // TC-07 404 page picks the language of the URL
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(`${BASE}/404.html`);
      const shown = await page.$$eval('.nf-block', (b) => b.filter((x) => x.offsetParent !== null).map((x) => x.getAttribute('lang')));
      ok('TC-07 404 page renders one language', shown.length === 1, `visible blocks: ${shown.join(',')}`);
      await ctx.close();
    }

    // TC-08 theme: dark by default, toggle to light, remembered after reload
    {
      const ctx = await browser.newContext({ colorScheme: 'light' });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/en/`);
      const before = await page.getAttribute('html', 'data-theme');
      await page.click('.theme-switch');
      await page.reload();
      const after = await page.getAttribute('html', 'data-theme');
      ok('TC-08 theme default dark, light remembered', before !== 'light' && after === 'light', `before=${before} after=${after}`);
      await ctx.close();
    }

    // TC-09..TC-12 contact form: client validation, the PHP handler, the honeypot, the rate limit
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(`${BASE}/en/contact/`);
      await page.click('form[data-contact] button[type="submit"]');
      const invalid = await page.$$eval('form[data-contact] :invalid', (e) => e.map((x) => x.name));
      ok('TC-09 empty form is refused on the client', invalid.includes('name') && invalid.includes('email') && invalid.includes('message'), invalid.join(','));

      await page.fill('input[name=name]', 'Қасым Тест');
      await page.fill('input[name=email]', 'visitor@example.com');
      await page.fill('textarea[name=message]', 'Hello, this is an automated test message.');
      await page.waitForFunction(() => document.querySelector('input[name=csrf]').value.length > 10, null, { timeout: 5000 }).catch(() => {});
      await page.click('form[data-contact] button[type="submit"]');
      await page.waitForTimeout(1500);
      const status = await page.textContent('.form__status').catch(() => '');
      ok('TC-10 valid message is accepted', /message is sent|отправлено|жіберілді/i.test((status || '').trim()), `status="${(status || '').trim()}"`);

      // server-side checks without the browser's own validation
      const post = (body) => page.evaluate(async (b) => {
        const fd = new FormData(); for (const [k, v] of Object.entries(b)) fd.append(k, v);
        const r = await fetch('/contact.php', { method: 'POST', body: fd, headers: { Accept: 'application/json' } }); return r.status;
      }, body);
      const tok = await page.evaluate(async () => (await (await fetch('/contact.php?token=1')).json()).token);
      ok('TC-11 server refuses a missing CSRF token', (await post({ name: 'A B', email: 'a@example.com', message: 'long enough text', lang: 'en' })) === 403);
      ok('TC-12 server refuses a bad e-mail', (await post({ csrf: tok, name: 'A B', email: 'nope', message: 'long enough text', lang: 'en' })) === 422);
      let codes = [];
      for (let i = 0; i < 4; i++) codes.push(await post({ csrf: tok, name: 'Rate Test', email: 'r@example.com', message: 'rate limit test ' + i, lang: 'en' }));
      ok('TC-13 rate limit answers 429', codes.includes(429), codes.join(','));
      await ctx.close();
    }

    // TC-14 no sideways scroll at 320/390/768 on every English page, plus phone screenshots
    {
      const bad = [];
      for (const w of [320, 390, 768]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
        const page = await ctx.newPage();
        for (const p of pages) {
          await page.goto(`${BASE}/en/${p}`);
          const sw = await page.evaluate(() => document.documentElement.scrollWidth);
          if (sw > w) bad.push(`${w}:${p || 'home'} ${sw}px`);
        }
        if (w === 390) await page.screenshot({ path: `${SHOTS}/contact-390.png`, fullPage: false });
        await ctx.close();
      }
      ok('TC-14 no horizontal scroll', bad.length === 0, bad.join('; '));
    }
  } finally {
    await browser.close();
  }
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
})();

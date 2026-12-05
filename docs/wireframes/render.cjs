// Renders docs/wireframes/wireframes.html to wireframes.png (needs Playwright).
// Usage: node render.cjs <absolute path of this folder>
const { chromium } = require('playwright');
const path = require('path');
const dir = process.argv[2] || __dirname;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1420, height: 900 } });
  await page.goto('file:///' + path.join(dir, 'wireframes.html').replace(/\\/g, '/'));
  await page.screenshot({ path: path.join(dir, 'wireframes.png'), fullPage: true });
  await browser.close();
  console.log('wireframes.png written');
})();

// Run from the repository root after npm run build. Playwright is a test host, not a site dependency.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { localPreview } from '../preview.mjs';
import { checkWorkspace } from './workspace.mjs';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const dev = process.argv.includes('--dev');
// A route test alone would miss a lazy chunk emitted but never requested.
if (!dev) {
  const files = (await readdir('dist', { recursive: true })).filter(path => /\.m?js$/.test(path));
  assert.ok(files.length, 'Build the production site first');
  const scripts = await Promise.all(files.map(file => readFile(`dist/${file}`, 'utf8')));
  for (const marker of ['sizer-workspace', 'local-analytic/1', 'sample-sizer/request', 'sample-sizer/record']) {
    assert.ok(scripts.some(source => source.includes(marker)), `Missing production marker: ${marker}`);
  }
  console.log(`PASS Sample Sizer workspace and engine present in production build`);
}
const options = { host: '127.0.0.1', port: 4178, strictPort: true };
const server = dev ? await localPreview(options.port) : await preview({ preview: options });
const origin = `http://${options.host}:${options.port}`;
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
try {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const errors = [];
  const external = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    external.push(url.origin);
    return route.abort();
  });
  const page = await context.newPage();
  // A cold Vite launch can still be bundling dependencies on a constrained host.
  // Time navigation separately; keep the shorter limit on UI interactions.
  page.setDefaultTimeout(12000);
  page.setDefaultNavigationTimeout(120000);
  page.on('pageerror', error => errors.push(error.message));
  const open = async (id, lang = 'en') => {
    await page.goto(`${origin}/#/${lang}/research-tools/${id}`);
    await page.locator(`main[lang="${lang}"] h1`).waitFor();
  };
  const started = performance.now();
  await open('pabon-lasso');
  console.log(`${dev ? 'dev' : 'production'} first route through visible heading: ${Math.round(performance.now() - started)} ms`);
  const button = name => page.getByRole('button', { name, exact: true });
  await button('Start learning and practicing').click();
  await button('Change path').click();
  await button('Open my analysis').click();
  await page.locator('#pabon-progress-title').waitFor();
  await page.reload();
  await page.locator('#pabon-progress-title').waitFor();
  for (const lang of ['en', 'fa']) {
    await open('sample-sizer', lang);
    assert.equal(await page.locator('main').getAttribute('dir'), lang === 'fa' ? 'rtl' : 'ltr');
    assert.equal(await page.locator('#pabon-path').count(), 0);
    const ui = page.locator(`#sizer-workspace[lang="${lang}"]`);
    await ui.locator('[data-mode="guided"]').waitFor();
    assert.doesNotMatch(await ui.innerText(), /آزمایشی|پیش‌نمایش|local preview|experimental/i);
    assert.match(await ui.locator('.sz-notice').innerText(), lang === 'fa' ? /اعتبارسنجی علمی.*توصیهٔ حجم نمونه نیست/ : /validation is pending.*Not a sample size recommendation/i);
    assert.equal(await ui.locator('.sz-group').count(), 5);
    assert.equal(await ui.locator('[aria-current="step"]').getAttribute('data-step'), '1');
    assert.ok(await ui.locator('[data-step="1"]').isVisible());
    assert.equal(await ui.locator('.sz-review:visible').count(), 0);
  }
  await checkWorkspace(page);
  await open('pabon-lasso');
  await page.locator('#pabon-progress-title').waitFor();
  if (dev) {
    assert.equal(await page.locator('link[href^="https://fonts."], script[src*="gc.zgo.at"]').count(), 0);
    assert.deepEqual(external, []);
    console.log('PASS loopback preview: no external HTTP requests observed or remote font hints');
  }
  assert.deepEqual(errors, []);
  console.log('PASS', browser.version(), dev ? 'dev' : 'production', 'practice / analysis / reload / bilingual routes / return');
} finally {
  await browser.close();
  await server.close();
}

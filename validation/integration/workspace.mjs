// Exercise the development and production UI with synthetic aggregate data, not a mock engine.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { checkPlanner } from './planner.mjs';

export async function checkWorkspace(page) {
  const ui = page.locator('#sizer-workspace');
  await ui.waitFor();
  const field = key => ui.locator(`#sz-${key}`);
  const button = name => ui.getByRole('button', { name, exact: true });
  const choose = method => field('method').selectOption(method);
  const summary = ui.locator('section[aria-labelledby="sz-summary"]');
  const submit = () => ui.locator('button[type=submit]').click();
  const outcome = async state => {
    await summary.locator('code').waitFor();
    assert.equal(await summary.getAttribute('data-state'), state);
  };
  const cleared = async () => {
    assert.equal(await summary.getAttribute('data-state'), null);
    assert.equal(await summary.locator('button, pre, [data-boundary], [data-assessment]').count(), 0);
  };
  const check = async (n, assessment) => {
    await submit();
    await outcome('BOUNDARY_CHECKED');
    assert.equal(await summary.locator('[data-boundary]').innerText(), String(n));
    if (assessment) assert.equal(await summary.locator('[data-assessment]').getAttribute('data-assessment'), assessment);
  };
  const download = async (name, file) => {
    const [dl] = await Promise.all([page.waitForEvent('download'), button(name).click()]);
    assert.equal(dl.suggestedFilename(), `sample-sizer-${file}`);
    return readFile(await dl.path(), 'utf8');
  };
  const upload = async text => {
    const [picker] = await Promise.all([page.waitForEvent('filechooser'), button('Open request · JSON').click()]);
    await picker.setFiles({ name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  };
  const fits = async () => {
    assert.ok(await ui.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'workspace overflows viewport');
  };
  const storage = () => page.evaluate(async () => ({
    local: { ...localStorage }, session: { ...sessionStorage }, databases: await indexedDB.databases(),
  }));
  const initial = await storage();
  const transfers = [];
  const watch = req => {
    if (['fetch', 'xhr', 'ping', 'eventsource'].includes(req.resourceType()) || req.method() !== 'GET') {
      transfers.push([req.resourceType(), req.method(), new URL(req.url()).origin]);
    }
  };
  page.on('request', watch);
  assert.equal(await ui.getAttribute('dir'), 'rtl');
  await page.setViewportSize({ width: 360, height: 800 });
  await checkPlanner(page, ui, fits);
  assert.deepEqual(await storage(), initial);
  await field('quick').click();
  assert.equal(await ui.locator('#plan-open').count(), 1);
  assert.equal(await field('effect').isVisible(), true);
  await field('precision').click();
  const focus = id => page.waitForFunction(key => document.activeElement.id === key, id);
  const precision = ui.locator('#precision-rho');
  const calculate = () => ui.locator('form:visible button[type=submit]').click();
  await focus('precision-title');
  await calculate();
  await focus('precision-rho');
  await precision.fill('−۰٫۳');
  await ui.locator('#precision-confidence').fill('۰٫۹۵');
  await calculate();
  await focus('precision-width');
  assert.match(await ui.locator('#precision-width-help').innerText(), /عرض هدف یا تعداد زوج‌های کامل را وارد کنید/);
  assert.match(await ui.locator('#precision-n-help').innerText(), /عرض هدف یا تعداد زوج‌های کامل را وارد کنید/);
  await ui.locator('#precision-width').fill('۰٫۲');
  await ui.locator('#precision-n').fill('۳۰۰');
  await calculate();
  await focus('precision-result');
  assert.equal(await ui.locator('[data-precision-count]').innerText(), '320');
  assert.match(await ui.locator('[data-precision]').innerText(), /عرض از هدف بیشتر است/);
  const score = ui.locator('[data-precision] .sz-score');
  const bounds = score.locator('[data-interval]');
  assert.equal(await bounds.innerText(), '[-0.39660, -0.19683]');
  // A bidi run can produce several adjacent rectangles on the same line.
  assert.ok(await bounds.evaluate(el => {
    const rects = [...el.getClientRects()];
    return rects.length > 0 && rects.every(r => r.top < rects[0].bottom && r.bottom > rects[0].top);
  }), 'Planning interval wraps to a second line');
  assert.match(await score.innerText(), /0\.19976[\s\S]*0\.20007/);
  await score.locator('summary').click();
  assert.match(await score.locator('details').innerText(), /-0\.3965952[\s\S]*0\.19976096[\s\S]*0\.20007492/);
  await fits();
  await precision.fill('.99');
  await ui.locator('#precision-width').fill('.00025');
  await calculate();
  const widths = (await score.locator('[data-width]').allInnerTexts()).map(Number);
  assert.ok(widths[0] < .00025 && widths[1] > .00025, 'Rounded widths must still distinguish adjacent counts');
  await precision.fill('−۰٫۳');
  await ui.locator('#precision-width').fill('');
  assert.equal(await ui.locator('[data-precision-count]').count(), 0);
  await calculate();
  await ui.locator('[data-precision="FIXED"]').waitFor();
  await ui.locator('#precision-width').fill('.0001');
  await calculate();
  await ui.locator('[data-precision="OUTSIDE"]').waitFor();
  assert.equal(await ui.locator('[data-precision-count]').count(), 0);
  await ui.locator('[data-precision] > button').click();
  await focus('sz-precision');
  assert.equal(await field('method').inputValue(), '');
  console.log('PASS Pearson precision: focus, Persian input, fixed count, ceiling, stale output and return');
  const checkFitGuidance = async copy => {
    await choose('overall-fit');
    assert.equal(await field('effect').count(), 0);
    const guidance = ui.getByRole('status');
    assert.equal(await guidance.getAttribute('data-state'), 'ENGINE_UNSUPPORTED');
    assert.match(await guidance.innerText(), copy);
    assert.equal(await ui.locator('form, [data-boundary], [data-assessment], pre').count(), 0);
    await fits();
  };
  await checkFitGuidance(/برازش نزدیک محاسبه نمی‌شود\. توان رد برازش دقیق پرسش دیگری است/);
  await choose('srs-fpc');
  await submit();
  await outcome('INSUFFICIENT_INFORMATION');
  assert.equal(await summary.locator('li').count(), 4);
  assert.equal(await ui.locator('input[aria-invalid=true]').count(), 4);
  for (const [key, value] of Object.entries({ population: '۱۰۰۰', proportion: '۰٫۵', confidence: '۰٫۹۵', margin: '۰٫۰۵', available: '۲۷۷' })) {
    await field(key).fill(value);
  }
  await cleared();
  await ui.locator('.sz-row:has(#sz-proportion) select').selectOption('estimate');
  await check(278, 'FAIL');
  assert.match(await summary.locator('.sz-caution').innerText(), /اعتبارسنجی علمی.*نه برای تعیین نهایی حجم نمونه/);
  await field('planner').click();
  await ui.locator('[data-screen="1"]').waitFor();
  await field('quick').click();
  assert.equal(await field('available').inputValue(), '۲۷۷');
  await outcome('BOUNDARY_CHECKED');
  await summary.locator('summary').click();
  await fits();
  const requestText = await download('ذخیرهٔ درخواست · JSON', 'request.json');
  const request = JSON.parse(requestText);
  assert.deepEqual(request.study.inputs.proportion, { value: .5, origin: 'estimate' });
  assert.equal(request.request.available, 277);
  const recordText = await download('پروندهٔ اجرا · JSON', 'record.json');
  const record = JSON.parse(recordText);
  assert.equal(record.verification.recommendationAllowed, false);
  assert.equal(record.verification.containsExample, false);
  assert.deepEqual(record.specification, request);
  const digest = createHash('sha256').update(JSON.stringify(request)).digest('hex');
  assert.equal(record.manifest.requestSha256, digest);
  const replay = spawnSync(process.execPath, ['independent-runner/analytic.ts'], { input: requestText, encoding: 'utf8' });
  assert.equal(replay.status, 0, replay.stderr);
  assert.deepEqual(JSON.parse(replay.stdout), record);
  const fa = await download('گزارش · TXT', 'report-fa.txt');
  assert.ok(fa.includes('مرز: 278 پاسخ‌دهنده') && fa.includes('برآورد') && fa.includes(digest));
  assert.equal(await summary.locator('pre').textContent(), fa);
  assert.deepEqual(await storage(), initial);

  await page.locator('header a[hreflang="en"]:visible').first().click();
  await page.locator('#sizer-workspace[lang=en][dir=ltr]').waitFor();
  await outcome('BOUNDARY_CHECKED');
  assert.equal(await field('population').inputValue(), '۱۰۰۰');
  const en = await download('Report · TXT', 'report-en.txt');
  assert.ok(en.includes('Boundary: 278 respondents') && en.includes('Estimate') && en.includes(digest));
  for (const text of [en, fa]) assert.doesNotMatch(text, /آزمایشی|پیش‌نمایش|local preview|experimental/i);
  assert.match(fa, /اعتبارسنجی علمی/);
  assert.match(en, /Scientific validation is pending/);
  await button('Expert').click();
  assert.equal(await button('Expert').getAttribute('aria-pressed'), 'true');
  await ui.locator('.sz-row:has(#sz-proportion) select').selectOption('sensitivity');
  await cleared();
  await field('available').fill('٢٧٨');
  await check(278, 'PASS');
  assert.match(await summary.locator('.sz-caution').innerText(), /Scientific validation is pending.*not as a final sample size recommendation/);
  const originalViewport = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 390 });
  await field('confidence').fill('۹۵٪');
  await cleared();
  await submit();
  assert.match(await ui.getByRole('alert').innerText(), /OUTSIDE_DOMAIN/);
  assert.equal(await field('confidence').evaluate(el => el === document.activeElement), true);
  for (const key of ['confidence', 'confidence-help']) {
    const box = await field(key).boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= 390, `Keep ${key} visible in a short viewport`);
  }
  await page.setViewportSize(originalViewport);
  assert.equal(await button('Save request · JSON').count(), 0);
  page.once('dialog', d => d.dismiss());
  await button('Clear inputs').click();
  assert.equal(await field('confidence').inputValue(), '۹۵٪');
  page.once('dialog', d => d.accept());
  await button('Clear inputs').click();
  assert.equal(await field('confidence').inputValue(), '');
  await upload(requestText);
  await page.waitForFunction(() => document.querySelector('#sz-population')?.value === '1000');
  await cleared();
  await check(278, 'FAIL');
  assert.deepEqual(JSON.parse(await download('Run record · JSON', 'record.json')), record);

  for (const [text, state] of [
    [recordText, 'INVALID_PACKAGE'],
    [requestText.replace('"version": 1', '"version": 2'), 'UNSUPPORTED_VERSION'],
    [requestText.replace('"method":', '"meth\\u006fd":"wilson", "method":'), 'INVALID_PACKAGE'],
    [requestText.replace('srs-fpc', 'not-a-method'), 'ENGINE_UNSUPPORTED'],
    [' '.repeat(16385), 'INVALID_PACKAGE'],
  ]) {
    await upload(text);
    await ui.getByRole('alert').filter({ hasText: state }).waitFor();
    assert.equal(await field('population').inputValue(), '1000');
    await cleared();
  }

  await choose('recruitment');
  await button('Load example').click();
  await field('available').fill('348');
  await check(363, 'FAIL');
  assert.match(await summary.innerText(), /Includes synthetic example inputs/);
  await field('capacity').fill('362');
  await cleared();
  assert.equal(await ui.locator('.sz-row:has(#sz-capacity) select').inputValue(), 'sensitivity');
  await submit();
  await outcome('NO_FEASIBLE_DESIGN_FOUND');
  assert.equal(await summary.locator('[data-boundary], [data-assessment]').count(), 0);
  await choose('wilson');
  await cleared();
  await button('Load example').click();
  await check(597);
  await field('width').fill('.0001');
  await submit();
  await outcome('COMPUTATION_INCONCLUSIVE');
  assert.equal(await summary.locator('[data-boundary], [data-assessment]').count(), 0);
  await choose('rare-union');
  await button('Load example').click();
  await check(615);
  assert.match(await summary.innerText(), /respondents per group/);
  assert.match(await summary.innerText(), /615 × 2 = 1230/);
  assert.match(await download('Report · TXT', 'report-en.txt'), /Total if equal groups are disjoint: 615 × 2 = 1230/);
  await choose('latent-correlation');
  await button('Load example').click();
  await field('available').fill('6');
  await submit();
  assert.match(await ui.getByRole('alert').innerText(), /OUTSIDE_DOMAIN/);
  assert.equal(await button('Save request · JSON').count(), 0);
  await field('available').fill('782');
  await field('correlation').fill('−۰٫۲');
  await check(782, 'PASS');
  await summary.locator('summary').click();
  await fits();

  // Hold the real digest until after an edit, then await its dependent microtasks.
  await page.evaluate(() => {
    const digest = crypto.subtle.digest.bind(crypto.subtle);
    crypto.subtle.digest = (...args) => new Promise(resolve => {
      window.resumeHash = async () => {
        delete crypto.subtle.digest;
        resolve(await digest(...args));
      };
    });
  });
  await submit();
  await page.waitForFunction(() => !!window.resumeHash);
  await field('power').fill('.9');
  await page.evaluate(() => window.resumeHash());
  await cleared();
  await checkFitGuidance(/Close fit is not calculated\. Exact-fit power is a different question/);
  assert.equal(await button('Save request · JSON').count(), 0);
  await choose('combined');
  assert.equal(await field('effect').count(), 0);
  const gate = ui.getByRole('status');
  assert.equal(await gate.getAttribute('data-state'), 'INSUFFICIENT_INFORMATION');
  const boxes = ui.getByRole('checkbox');
  assert.equal(await boxes.count(), 8);
  for (const box of await boxes.all()) await box.check();
  assert.equal(await gate.getAttribute('data-state'), 'INSUFFICIENT_INFORMATION');
  assert.match(await gate.innerText(), /study values have not been supplied/);
  assert.equal(await ui.locator('form, [data-boundary], [data-assessment], pre').count(), 0);
  assert.equal(await button('Save request · JSON').count(), 0);
  await fits();
  await choose('srs-fpc');
  assert.equal(await field('population').inputValue(), '1000');
  await cleared();
  page.off('request', watch);
  assert.deepEqual(transfers, []);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  await ui.locator('[data-screen="1"]').waitFor();
  await field('quick').click();
  await field('method').waitFor();
  assert.equal(await field('method').inputValue(), '');
  await ui.locator('.sz-shortcuts button').first().click();
  assert.equal(await field('method').inputValue(), 'srs-fpc');
  assert.equal(await field('population').inputValue(), '');
  console.log('PASS workspace: bilingual UI, five criteria, reports, replay, imports, edit race, overall-fit guidance, CASE-028, storage and request checks');
}

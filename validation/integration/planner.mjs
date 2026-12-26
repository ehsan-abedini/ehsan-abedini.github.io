// Synthetic study only. Exercise the UI, not a fixture injected into React state.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import JSZip from 'jszip';

const marker = 'PRIVATE-SYNTHETIC';
const jsonFile = text => ({ name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(text) });

export async function checkPlanner(page, ui, fits) {
  const stage = ui.locator('[data-screen]');
  const id = key => ui.locator(`#${key}`);
  const select = (key, value) => id(`plan-${key}`).selectOption(value);
  const step = async n => {
    const menu = ui.locator('.sz-menu');
    if (await menu.isVisible() && await menu.getAttribute('aria-expanded') === 'false') await menu.click();
    const target = ui.locator(`[data-step="${n}"]`);
    if (!await target.isVisible()) await ui.locator('.sz-group').filter({ has: page.locator(`[data-step="${n}"]`) }).locator('button[aria-expanded]').click();
    await target.click();
    await ui.locator(`[data-screen="${n}"]`).waitFor();
    assert.equal(await target.getAttribute('aria-current'), 'step');
    if (await menu.isVisible()) assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  };
  const next = async n => {
    await id('plan-next').click();
    await ui.locator(`[data-screen="${n}"]`).waitFor();
    await fits();
  };
  const get = async (locator, file, retain = false) => {
    const [download] = await Promise.all([page.waitForEvent('download'), locator.click()]);
    const name = `sample-sizer-${file}`;
    assert.equal(download.suggestedFilename(), name);
    const bytes = await readFile(await download.path());
    if (retain && process.env.SIZER_REPORT_DIR) {
      await mkdir(process.env.SIZER_REPORT_DIR, { recursive: true });
      await writeFile(join(process.env.SIZER_REPORT_DIR, name), bytes);
    }
    return bytes;
  };
  const open = async bytes => {
    const [picker] = await Promise.all([page.waitForEvent('filechooser'), id('plan-open').click()]);
    await picker.setFiles(jsonFile(bytes));
  };
  const language = async lang => {
    await page.locator(`header a[hreflang="${lang}"]:visible`).first().click();
    await page.locator(`#sizer-workspace[lang=${lang}]`).waitFor();
  };
  assert.equal(await ui.locator('[data-step]').count(), 16);
  await stage.locator('[data-mode="guided"]').click();
  await select('stage', 'planned');
  await select('decision', 'available');
  await id('plan-evidence-frame').check();
  await next(3);
  assert.equal(await id('plan-goal-0').locator('optgroup option').count(), 15);
  await select('goal-0', '13');
  await stage.locator('[data-discover="1"]').click();
  await select('choice-0', 'srs-fpc');
  await id('plan-population').fill(`${marker} <A & B>`);
  await id('plan-topic-0').fill(`${marker} topic`);
  await id('plan-confirm-0').check();
  await next(4);
  await select('instrument', 'established');
  await id('plan-instrumentId').fill(`${marker} v1`);
  await select('responses', 'binary');
  await select('measurement', 'score');
  await select('scale', 'binary');
  await next(5);
  await select('sharing', 'single');
  await next(6);
  await next(7);
  await select('sampling', 'finite');
  await next(8);
  await stage.locator('[data-example="0"]').click();
  await id('obj-0-available').fill('۲۷۸');
  await id('plan-ref-0').fill(`${marker} source`);
  await next(9);
  await next(10);
  await select('fieldwork', 'plan');
  await select('stopping', 'fixed');
  for (const [k, v] of Object.entries({ response: '۰٫۸', assurance: '۰٫۹۵', capacity: '۱۰۰۰' })) await id(`inv-${k}`).fill(v);
  await next(11);
  assert.equal(await stage.locator('[data-review]').getAttribute('data-review'), 'READY_FOR_EXPERIMENT', await stage.innerText());
  const project = await get(id('plan-save'), 'project.json');
  assert.deepEqual(Object.keys(JSON.parse(project)).sort(), ['format', 'plan', 'version']);
  await next(12);
  await id('plan-run').click();
  await ui.locator('[data-screen="14"]').waitFor();
  assert.deepEqual(await stage.locator('[data-boundary]').allInnerTexts(), ['278', '363']);
  assert.equal(await stage.locator('[data-assessment]').getAttribute('data-assessment'), 'PASS');
  await fits();
  await step(13);
  const records = [];
  for (const i of [0, 1]) {
    const input = await get(stage.locator(`[data-request="${i}"]`), `request-${i + 1}.json`);
    const replay = spawnSync(process.execPath, ['independent-runner/analytic.ts'], { input, encoding: 'utf8' });
    assert.equal(replay.status, 0, replay.stderr);
    const record = JSON.parse(replay.stdout);
    records.push(record);
    const picker = id(`replay-${i}`);
    const status = stage.locator('.sz-block').nth(i);
    const modified = structuredClone(record);
    modified.verification.recommendationAllowed = true;
    await picker.setInputFiles(jsonFile(JSON.stringify(modified)));
    await status.locator('[data-replay="rejected"]').waitFor();
    await picker.setInputFiles(jsonFile(replay.stdout));
    await status.locator('[data-replay="match"]').waitFor();
  }
  await fits();
  await step(15);
  await id('scenario-field').selectOption('3'); // margin, not the derived invitation target
  await id('scenario-after').fill('.04');
  await id('scenario-add').click();
  const alt = stage.locator('[data-variant="1"]');
  await alt.waitFor();
  const scenario = JSON.parse(await get(alt.locator('button').last(), 'scenario-1.json', true));
  assert.ok(scenario[0].result.n > records[0].result.n && scenario[1].result.n > records[1].result.n);
  assert.equal(scenario[1].specification.study.inputs.required.value, scenario[0].result.n);
  for (const r of [...records, ...scenario]) {
    assert.equal(r.verification.recommendationAllowed, false);
    assert.equal(r.verification.validation, 'PENDING_VALIDATION');
  }
  await next(16);
  const report = async (kind, lang) => {
    const bytes = await get(stage.locator(`[data-report="${kind}"]`), `${kind}-${lang}.docx`, !await id('report-text').isChecked());
    const doc = await JSZip.loadAsync(bytes, { checkCRC32: true });
    const xml = await doc.file('word/document.xml').async('text');
    assert.doesNotMatch(await doc.file('word/_rels/document.xml.rels').async('text'), /External/);
    assert.equal(xml.includes('<w:bidi/>'), lang === 'fa');
    assert.equal(xml.includes('<m:oMath>'), kind !== 'proposal');
    const text = xml.replace(/<[^>]+>/g, '');
    assert.doesNotMatch(text, /آزمایشی|پیش‌نمایش|local preview|experimental/i);
    assert.match(text, lang === 'fa' ? /اعتبارسنجی علمی/ : /Scientific validation is pending/);
    for (const token of ['PENDING_VALIDATION', 'recommendationAllowed: false', 'PASS', 'FAIL', 'S1', ...[...records, ...scenario].map(r => String(r.result.n))]) {
      assert.ok(text.includes(token), `${kind}-${lang}: missing ${token}`);
    }
    if (kind === 'verification') for (const r of [...records, ...scenario]) assert.ok(text.includes(r.manifest.requestSha256));
    return text;
  };
  for (const lang of ['fa', 'en']) {
    if (lang === 'en') await language(lang);
    assert.equal(await id('report-text').isChecked(), false);
    for (const kind of ['proposal', 'methods', 'verification']) assert.ok(!(await report(kind, lang)).includes(marker));
    await fits();
  }
  await id('report-text').check();
  assert.ok((await report('methods', 'en')).includes(`${marker} &lt;A &amp; B&gt;`));
  const baseline = await get(stage.getByRole('button', { name: /Baseline records/ }), 'records.json', true);
  assert.deepEqual(JSON.parse(baseline), records);
  assert.ok(!baseline.includes(marker));
  await step(8);
  await id('obj-0-margin').fill('.06');
  for (const n of [13, 14, 15, 16]) {
    await step(n);
    assert.equal(await stage.locator('[data-request], [data-replay], [data-boundary], [data-variant], [data-report]').count(), 0);
  }
  await open(baseline);
  await ui.getByRole('alert').filter({ hasText: 'Invalid project' }).waitFor();
  page.once('dialog', d => d.accept());
  await open(project);
  await stage.locator('[data-review="READY_FOR_EXPERIMENT"]').waitFor();
  await step(16);
  assert.equal(await stage.locator('[data-report]').count(), 0);
  await step(8);
  assert.equal(await id('obj-0-margin').inputValue(), '0.05');
  page.once('dialog', d => d.accept());
  await ui.getByRole('button', { name: 'New plan', exact: true }).click();
  await step(3);
  await select('goal-0', '9');
  await select('choice-0', 'combined');
  await step(6);
  const boxes = stage.getByRole('checkbox');
  assert.equal(await boxes.count(), 8);
  for (const box of await boxes.all()) await box.check();
  assert.equal(await stage.getByRole('status').getAttribute('data-state'), 'INSUFFICIENT_INFORMATION');
  await step(11);
  assert.equal(await stage.locator('[data-review]').getAttribute('data-review'), 'INSUFFICIENT_INFORMATION');
  assert.equal(await stage.locator('[data-issue="case"]').count(), 1);
  await next(12);
  assert.ok(await id('plan-run').isDisabled());
  await step(16);
  assert.equal(await stage.locator('[data-report], [data-boundary]').count(), 0);
  await language('fa');
  await step(1);
  console.log('PASS planner: 16 steps, discovery, derived invitations, JSON round-trip, rejected and matching replay, scenario, stale results, CASE-028 stop');
  console.log('PASS browser DOCX: proposal / methods / verification in fa and en; checked run values, privacy default, text opt-in, hashes in appendix');
}

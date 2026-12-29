import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { fromPacket, numberFromText, prepare } from '../src/features/toolbox/sample-sizer/application/draft.ts';
import { assessCombinedStudy, combinedRequirements, makeStudy, MAX_BYTES, packet, type Values } from '../src/features/toolbox/sample-sizer/scientific-core/contracts.ts';
import { execute } from '../src/features/toolbox/sample-sizer/scientific-core/execute.ts';
import { boundary, countContext, narrative } from '../src/features/toolbox/sample-sizer/presentation/report.ts';
import { correlationPrecision } from '../src/features/toolbox/sample-sizer/application/correlationPrecision.ts';
import { parseRequest } from '../src/features/toolbox/sample-sizer/scientific-core/parseRequest.ts';
import type { Method } from '../src/features/toolbox/sample-sizer/scientific-core/registry.ts';

function example(method: Method, changes: Values = {}, available: number | null = null) {
  const study = makeStudy(method, true);
  for (const [key, value] of Object.entries(changes)) {
    Object.assign(study.inputs, { [key]: { value, origin: 'sensitivity' } });
  }
  return packet(study, available);
}

// These are regression fixtures, not independent statistical oracles.
for (const [method, boundary, unit] of [
  ['srs-fpc', 278, 'respondents'], ['recruitment', 363, 'invitations'],
  ['wilson', 597, 'respondents'], ['rare-union', 615, 'per-group'],
  ['latent-correlation', 782, 'respondents'],
] as const) {
  test(`${method}: adjacent counts, units and conditional assessment`, async () => {
    for (const available of [null, boundary - 1, boundary]) {
      const { result, verification, manifest } = await execute(example(method, {}, available));
      assert.equal(result.state, 'BOUNDARY_CHECKED');
      assert.equal(result.n, boundary);
      assert.equal(manifest.executed?.unit, unit);
      assert.equal(manifest.executed?.method, method);
      assert.equal(result.atAvailable, available === null ? null : available === boundary ? result.achieved : result.previous);
      assert.equal(verification.assessment, available === null ? 'NOT_EVALUATED' : available === boundary ? 'PASS' : 'FAIL');
      assert.equal(verification.validation, 'PENDING_VALIDATION');
      assert.equal(verification.containsExample, true);
      assert.equal(verification.recommendationAllowed, false);
    }
  });
}

test('group and cluster totals are conditional context, not a replacement for the boundary unit', async () => {
  for (const [method, total] of [['two-means', '99 × 2 = 198'], ['rare-union', '615 × 2 = 1230'], ['cluster-mean', '24 × 20 = 480']] as const) {
    const record = await execute(example(method));
    for (const fa of [false, true]) {
      const line = countContext(record, fa);
      assert.ok(line.endsWith(fa ? `\u200e${total}\u200e` : total));
      assert.ok(narrative(record, fa).includes(line));
      assert.ok(boundary(record, fa).includes(line));
      if (method === 'rare-union') assert.match(line, fa ? /در صورت مجزا/ : /if equal groups are disjoint/);
    }
  }
  assert.equal(countContext(await execute(example('wilson')), false), '');
  assert.equal(countContext(await execute(example('two-means', { effect: .0001 })), false), '');
});

test('Pearson precision rejects invalid inputs and abstains on an indistinguishable width', () => {
  const base = { rho: -.3, confidence: .95, width: .2, n: 320 };
  for (const edit of [{ rho: 1 }, { rho: null }, { confidence: 95 }, { confidence: NaN }, { n: 3 },
    { n: 4.5 }, { n: 100001 }, { width: 0 }, { width: Infinity }, { width: null, n: null }]) {
    assert.equal(correlationPrecision({ ...base, ...edit }).state, 'INVALID');
  }
  const check = correlationPrecision({ ...base, width: null });
  assert.equal(check.state, 'FIXED');
  assert.ok(check.available);
  for (const delta of [-1e-13, 0, 1e-13]) {
    const result = correlationPrecision({ ...base, width: check.available.width + delta });
    assert.equal(result.state, 'INCONCLUSIVE');
    assert.equal(result.available?.count, 320);
    assert.ok(!('current' in result));
  }
});

test('the demo and both reports distinguish simple division from assurance and suppress inconclusive counts', async () => {
  const bytes = readFileSync(new URL('../validation/examples/recruitment.json', import.meta.url));
  const demo = await execute(parseRequest(bytes));
  assert.deepEqual(demo, await execute(example('recruitment', {}, 348)));
  assert.equal(demo.verification.assessment, 'FAIL');
  const undecided = await execute(example('wilson', { width: .0001 }));
  assert.equal(undecided.result.state, 'COMPUTATION_INCONCLUSIVE');
  for (const fa of [true, false]) {
    const text = narrative(demo, fa);
    assert.ok(text.includes(fa ? 'مثال ساختگی' : 'synthetic example'));
    assert.ok(text.includes(fa ? 'توصیهٔ حجم نمونه نیست' : 'Not a sample size recommendation'));
    assert.ok(text.includes(fa ? 'مرز: 363 دعوت' : 'Boundary: 363 invitations'));
    assert.ok(text.includes(fa ? 'بدون تضمین احتمال موفقیت): 348' : 'not a probability guarantee): 348'));
    const report = narrative(undecided, fa);
    assert.match(report, /COMPUTATION_INCONCLUSIVE/);
    assert.doesNotMatch(report, /Boundary:|مرز:|PASS|FAIL|n = \d/);
  }
});

test('request fingerprint ignores key order, not provenance or available count', async () => {
  const request = example('wilson');
  const original = await execute(request);
  assert.equal(original.manifest.requestSha256, createHash('sha256').update(JSON.stringify(request)).digest('hex'));
  request.study.inputs = Object.fromEntries(Object.entries(request.study.inputs).reverse());
  assert.deepEqual(await execute(request), original);
  request.study.inputs.width = { value: .08, origin: 'estimate' };
  const changed = await execute(request);
  assert.deepEqual(changed.result, original.result);
  assert.notEqual(changed.manifest.requestSha256, original.manifest.requestSha256);
  request.request.available = 596;
  assert.notEqual((await execute(request)).manifest.requestSha256, changed.manifest.requestSha256);
});

test('decimal recruitment ceiling does not round away a real fractional invitation', async () => {
  for (const [required, response, expected] of [[29, .29, 100], [1, .09999999999999999, 11]]) {
    const { result } = await execute(example('recruitment', { required, response }));
    assert.equal(result.state, 'BOUNDARY_CHECKED');
    assert.equal(result.expectedInvitations, expected);
  }
});

test('a score tie, a search ceiling and a physical cap do not imply the same decision', async () => {
  for (const [spec, state] of [
    [example('recruitment', { required: 1, response: .5, assurance: .5 }), 'COMPUTATION_INCONCLUSIVE'],
    [example('wilson', { width: .0001 }, 100000), 'COMPUTATION_INCONCLUSIVE'],
    [example('srs-fpc', { population: 1000000, margin: .0001 }), 'COMPUTATION_INCONCLUSIVE'],
    [example('recruitment', { capacity: 362 }, 362), 'NO_FEASIBLE_DESIGN_FOUND'],
  ] as const) {
    const record = await execute(spec);
    assert.deepEqual(record.result, { state });
    assert.equal(record.manifest.run, 'COMPLETED');
    assert.equal(record.verification.assessment, state === 'COMPUTATION_INCONCLUSIVE' ? 'INCONCLUSIVE' : 'NOT_EVALUATED');
    assert.equal(record.verification.recommendationAllowed, false);
  }
});

test('at the model lower limit there is no comparison to an inadmissible sample', async () => {
  const { result } = await execute(example('latent-correlation', { indicators: 10, correlation: .99, loading: .99 }));
  assert.equal(result.state, 'BOUNDARY_CHECKED');
  assert.equal(result.n, 21);
  assert.equal(result.previous, null);
});

test('missing assumptions do not start a calculation or result in a default', async () => {
  const request = example('latent-correlation');
  request.study.inputs.loading = { value: null, origin: 'unknown' };
  const record = await execute(request);
  assert.deepEqual(record.result, { state: 'INSUFFICIENT_INFORMATION', missing: ['loading'] });
  assert.deepEqual(record.specification, request);
  assert.equal(record.manifest.run, 'NOT_STARTED');
  assert.equal(record.manifest.executed, null);
  assert.equal(record.manifest.requestSha256, null);
  assert.equal(record.verification.recommendationAllowed, false);
});

test('invalid, unsupported and conflicting packets are not executed, echoed or substituted', async () => {
  const spec = example('wilson');
  const inputs = spec.study.inputs;
  for (const [input, state] of [
    [{ ...spec, result: { n: 1 } }, 'INVALID_PACKAGE'],
    [{ ...spec, study: { ...spec.study, version: 2 } }, 'UNSUPPORTED_VERSION'],
    [{ ...spec, request: { ...spec.request, engine: 'other' } }, 'ENGINE_UNSUPPORTED'],
    [{ ...spec, study: { ...spec.study, method: 'combined' } }, 'ENGINE_UNSUPPORTED'],
    [{ ...spec, study: { ...spec.study, method: 'constructor' } }, 'ENGINE_UNSUPPORTED'],
    [{ ...spec, study: { ...spec.study, inputs: { ...inputs, width: { value: .05, origin: 'example' } } } }, 'CONFLICTING_SPECIFICATION'],
    [example('recruitment', { capacity: 300 }, 301), 'CONFLICTING_SPECIFICATION'],
    [example('srs-fpc', { population: 100.5 }), 'OUTSIDE_DOMAIN'],
    [example('latent-correlation', { correlation: 0 }), 'OUTSIDE_DOMAIN'],
    [example('latent-correlation', { indicators: 5 }, 10), 'OUTSIDE_DOMAIN'],
    [example('wilson', { width: Infinity }), 'OUTSIDE_DOMAIN'],
  ] as const) {
    const record = await execute(input);
    assert.deepEqual(record.result, { state });
    assert.equal(record.specification, null);
    assert.equal(record.manifest.run, 'NOT_STARTED');
    assert.equal(record.manifest.executed, null);
    assert.equal(record.verification.recommendationAllowed, false);
  }
});

test('runner rejects duplicate escaped keys, oversized input and malformed UTF-8 without echoing bytes', () => {
  const runner = fileURLToPath(new URL('../independent-runner/analytic.ts', import.meta.url));
  const text = JSON.stringify(example('wilson'));
  for (const input of [text.replace('"method"', '"m\\u0065thod":"other","method"'),
    text.padEnd(MAX_BYTES + 1), Buffer.concat([Buffer.from(text), Buffer.from([0xff])])]) {
    const run = spawnSync(process.execPath, [runner], { input, encoding: 'utf8' });
    assert.equal(run.status, 1, run.stderr);
    const record = JSON.parse(run.stdout);
    assert.deepEqual(record.result, { state: 'INVALID_PACKAGE' });
    assert.equal(record.specification, null);
  }
});

test('numeric grammar and import/export preserve a small nonzero correlation', () => {
  assert.equal(numberFromText('−۰٫٢'), -.2);
  assert.equal(numberFromText(' '), null);
  for (const raw of ['۹۵٪', '1,000', '1e3', '1.2.3']) assert.ok(Number.isNaN(numberFromText(raw)));
  const spec = example('latent-correlation', { correlation: -1.2e-8 });
  assert.deepEqual(prepare(fromPacket(spec)), spec);
});

test('CASE-028: even a completed documentation checklist supplies no study values', () => {
  for (const documented of [[], combinedRequirements]) {
    const gate = assessCombinedStudy(new Set(documented));
    assert.deepEqual(gate, { state: 'INSUFFICIENT_INFORMATION',
      unchecked: documented.length ? [] : combinedRequirements, recommendationAllowed: false });
  }
});

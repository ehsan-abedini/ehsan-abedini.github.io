import assert from 'node:assert/strict';
import { isDataOrigin, nextDataOrigin, matchesSample } from './src/features/toolbox/pabon-lasso/lib/dataOrigin';
import { SAMPLE_WARDS } from './src/features/toolbox/pabon-lasso/lib/pabon';
let checks = 0;
function check(value: boolean) { assert.ok(value); checks++; }
for (const origin of ['sample', 'sample-derived', 'user', 'unknown'] as const) {
  check(isDataOrigin(origin));
  check(nextDataOrigin(origin, 0) === 'user');
  check(nextDataOrigin(origin, 8, 'sample') === 'sample');
}
check(!isDataOrigin('real'));
check(!isDataOrigin(undefined));
check(nextDataOrigin('sample', 9) === 'sample-derived');
check(nextDataOrigin('sample-derived', 7) === 'sample-derived');
check(nextDataOrigin('unknown', 7) === 'unknown');
check(nextDataOrigin('user', 1) === 'user');
check(matchesSample(SAMPLE_WARDS, SAMPLE_WARDS, 365));
check(matchesSample(SAMPLE_WARDS.map(w => ({ ...w, id: 'new-' + w.id })), SAMPLE_WARDS, 365));
check(!matchesSample(SAMPLE_WARDS, SAMPLE_WARDS, 30));
check(!matchesSample(SAMPLE_WARDS.slice(1), SAMPLE_WARDS, 365));
check(!matchesSample(SAMPLE_WARDS.map((w, i) => i ? w : { ...w, bor: w.bor + 1 }), SAMPLE_WARDS, 365));
console.log(`PASS: ${checks} provenance and sample identity checks`);

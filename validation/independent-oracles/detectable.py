"""Run from repository root. Independent SciPy reference, not study validation."""
import json
import math
import subprocess
from scipy.optimize import brentq
from scipy.stats import chi2, ncx2, norm

spec = {
    'two-means': ('per-group', .0001, 2), 'paired-z': ('pairs', .0001, 2),
    'pearson-r': ('respondents', 0, .95), 'latent-correlation': ('respondents', 0, .99),
    'logrank': ('events', 0, math.log(10)), 'sem-exact': ('respondents', .001, .2),
}


def reference(method, v):
    n, alpha, power = (v[k] for k in ('n', 'alpha', 'power'))
    _, lo, hi = spec[method]
    if method == 'sem-exact':
        df = v['df']
        q = chi2.isf(alpha, df)
        def score(x):
            return ncx2.sf(q, df, (n-1)*df*x*x) - power
    else:
        z = norm.isf(alpha/2)
        # Solve once on the noncentrality scale, not by inverting each effect curve.
        delta = brentq(lambda d: norm.sf(z-d) + norm.cdf(-z-d) - power, 0, 20, xtol=1e-14)
        k, w, q = v['indicators'], v['loading'] ** 2, v['allocation']
        x = {
            'two-means': delta * math.sqrt(2/n), 'paired-z': delta/math.sqrt(n),
            'pearson-r': math.tanh(delta/math.sqrt(n-3)),
            'latent-correlation': math.sqrt(-math.expm1(-delta**2/(n-1))) * (1 + (k-1)*w)/(k*w),
            'logrank': delta/math.sqrt(n*q*(1-q)),
        }[method]
        return x if lo <= x <= hi else None
    return brentq(score, lo, hi, xtol=1e-14) if score(lo) <= 0 <= score(hi) else None


cases = [(m, dict(n=n, alpha=a, power=b, df=d, variables=24, indicators=k, loading=w, allocation=q))
         for m in spec for n in [25, 100, 500, 2100, 100000]
         for a, b in [(.05, .8), (.01, .9), (.2, .5), (.0001, .9999)]
         for d, k, w, q in [(1, 3, .01, .05), (50, 4, .65, .5), (200, 10, .99, .95)]]
node = r'''
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectable, effectFields } from './src/features/toolbox/sample-sizer/application/detectable.ts';
import { evaluate } from './src/features/toolbox/sample-sizer/computation/analytic.ts';
import { methods } from './src/features/toolbox/sample-sizer/scientific-core/registry.ts';
assert.deepEqual(Object.keys(effectFields).sort(), Object.keys(methods).filter(m => methods[m].criterion === 'test-power').sort());
const runs = JSON.parse(readFileSync(0,'utf8')).map(([m,v]) => {
  const result = detectable(m,v);
  assert.equal(result.recommendationAllowed,false);
  assert.equal(result.validation,'PENDING_VALIDATION');
  if (result.state === 'SOLVED' && v.alpha === .05 && v.n < 100000) {
    for (const sign of [-1,1]) {
      const x = result.value * (1 + sign * 1e-5);
      const effect = m === 'logrank' ? Math.exp(-x) : x;
      const r = evaluate(m, k => k === effectFields[m] ? effect : v[k], v.n);
      assert.equal(r.state,'BOUNDARY_CHECKED');
      assert.equal(r.meets, sign === 1);
    }
  }
  return result;
});
const base = {n:100, alpha:.05, power:.8};
for(const [m,x] of [['sem-exact',{variables:4,df:7}],['pearson-r',{n:3}],['paired-z',{n:2.5}],['two-means',{power:null}],['logrank',{allocation:.99}],['latent-correlation',{n:6,indicators:3,loading:.5}],['paired-z',{alpha:NaN}]]) {
  assert.equal(detectable(m,{...base,...x}).state,'INVALID');
}
console.log(JSON.stringify(runs));
'''
rows = json.loads(subprocess.run(['node', '--input-type=module', '-e', node], input=json.dumps(cases),
                                 text=True, check=True, stdout=subprocess.PIPE).stdout)
errors = []
assert len(rows) == len(cases)
for (method, v), row in zip(cases, rows):
    assert row['unit'] == spec[method][0]
    expected = reference(method, v)
    if expected is None:
        assert row['state'] == 'OUTSIDE' and 'value' not in row, (method, v, row)
    else:
        assert row['state'] == 'SOLVED', (method, v, row)
        errors.append(abs(row['value'] - expected))
        assert errors[-1] < 1e-8, (method, v, expected, row)
print(f'PASS MDE: {len(rows)} SciPy comparisons ({len(errors)} solved, {len(rows)-len(errors)} outside); '
      f'max abs error {max(errors):.3g}; forward checks, seven invalid cases and policy gates')

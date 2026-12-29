"""Independent numerical reference only, not validation of interval coverage."""
import json
import math
import subprocess
from itertools import product
from scipy.stats import norm

cases = [dict(rho=r, confidence=c, width=w, n=n)
         for r, c, w, n in product([-.99, -.8, -.3, 0, .3, .8, .99], [.8, .95, .99, .9999],
                                   [None, .0001, .02, .1, .2, .5, 1.99], [4, 30, 500, 100000])]
js = '''import {correlationPrecision} from './src/features/toolbox/sample-sizer/application/correlationPrecision.ts';
import { readFileSync } from 'node:fs';
console.log(JSON.stringify(JSON.parse(readFileSync(0, 'utf8')).map(correlationPrecision)));'''
results = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js],
                                             input=json.dumps(cases), text=True))
errors = []
for case, result in zip(cases, results, strict=True):
    rho, confidence, width, count = case.values()
    z = norm.isf((1-confidence)/2)

    def check(row, n):
        assert row['count'] == n
        # Addition identity instead of the application's inverse transform.
        a = math.tanh(z/math.sqrt(n-3))
        lo, hi = (rho-a)/(1-rho*a), (rho+a)/(1+rho*a)
        errors.extend([abs(row['lower']-lo), abs(row['upper']-hi), abs(row['width']-(hi-lo))])
        return hi-lo

    check(result['available'], count)
    if width is None:
        assert result['state'] == 'FIXED'
        continue
    # Solve the quadratic for a=tanh(z/sqrt(n-3)), not an integer search.
    q = 1-rho*rho
    a = width/(q + math.hypot(q, width*rho))
    n = math.ceil(3 + (z/math.atanh(a))**2)
    if n > 100000:
        assert result['state'] == 'OUTSIDE'
    else:
        assert result['state'] == 'SOLVED', (case, result)
        assert check(result['current'], n) <= width
        if n > 4:
            assert check(result['previous'], n-1) > width
        else:
            assert result['previous'] is None
assert max(errors) < 1e-12
print(f'PASS Fisher precision: {len(cases)} scenarios, maximum absolute error {max(errors):.3g}')

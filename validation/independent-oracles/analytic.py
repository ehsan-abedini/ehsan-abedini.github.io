"""Independent numerical checks. Only synthetic specifications; no site imports or HTTP."""
import json
import math
from fractions import Fraction
from pathlib import Path
import subprocess

import numpy as np
from scipy.optimize import brentq
from scipy.stats import binom, chi2, ncx2, norm


ROOT = Path(__file__).resolve().parents[2]


def run(method, values, available=None):
    request = {
        'format': 'sample-sizer/request', 'version': 1,
        'study': {
            'version': 1, 'method': method,
            'inputs': {k: {'value': v, 'origin': 'specified'} for k, v in values.items()},
        },
        'request': {'version': 1, 'engine': 'local-analytic/1', 'available': available},
    }
    output = subprocess.run(['node', 'independent-runner/analytic.ts'], cwd=ROOT,
                            input=json.dumps(request), text=True, capture_output=True, check=True)
    record = json.loads(output.stdout)
    assert record['verification']['recommendationAllowed'] is False
    assert record['verification']['validation'] == 'PENDING_VALIDATION'
    return record['result']


def compare(method, inputs, n, criterion, tol=1e-10):
    result = run(method, inputs)
    assert result['state'] == 'BOUNDARY_CHECKED' and result['n'] == n, result
    goal, less = {
        'srs-fpc': ('margin', True), 'wilson': ('width', True),
        'recruitment': ('assurance', False), 'rare-union': ('assurance', False),
        'latent-correlation': ('power', False), 'sem-exact': ('power', False),
        'mean-z': ('precision', True), 'cluster-mean': ('precision', True),
        'indirect-delta': ('precision', True), 'agreement': ('precision', True),
        'two-means': ('power', False), 'paired-z': ('power', False),
        'pearson-r': ('power', False), 'logrank': ('power', False),
        'calibration-oe': ('oeWidth', True),
    }[method]
    target = inputs[goal]
    for key, size in [('achieved', n), ('previous', n - 1)]:
        value = criterion(size)
        assert abs(result[key] - value) < tol, (method, key, result[key], value)
        assert (value <= target if less else value >= target) == (size == n), (method, size, value)
    print(method, n, 'previous / attained:', result['previous'], result['achieved'])
    return result


def survey():
    z = norm.isf(0.025)
    fraction = z**2 * .25 / .05**2
    assert math.ceil(fraction / (1 + (fraction - 1) / 1000)) == 278
    compare('srs-fpc', dict(population=1000, proportion=.5, confidence=.95, margin=.05), 278,
            lambda n: z * math.sqrt(.25 / n * (1000 - n) / 999))
    # Exact rational arithmetic: 80% = 4/5; criterion = 19/20.
    def exact(m):
        return sum(math.comb(m, j) * 4**j for j in range(278, m + 1)) / 5**m
    for m in [348, 362, 363]:
        assert abs(exact(m) - binom.sf(277, m, .8)) < 1e-13
        assert (exact(m) >= .95) == (m == 363)
    inputs = dict(required=278, response=.8, assurance=.95, capacity=1000)
    result = compare('recruitment', inputs, 363, exact)
    assert result['expectedInvitations'] == 348
    assert run('recruitment', inputs, 348)['meets'] is False
    print('P(at least 278 | 348):', exact(348))
    for required, rate, assurance in [(1, .04, .95), (74, .8, .99), (15, .001, .99),
                                       (990, .995, .95), (51000, .75, .98), (73, 1, .95)]:
        # Invert failures before the required success via a second distribution.
        from scipy.stats import nbinom
        m = int(nbinom.ppf(assurance, required, rate)) + required
        compare('recruitment', dict(required=required, response=rate, assurance=assurance,
                                    capacity=100000), m, lambda size: binom.sf(required - 1, size, rate))


def ordinal():
    def wilson(n):
        z = norm.isf(.025)
        p = np.arange(n + 1) / n
        widths = 2 * z * np.sqrt(p * (1 - p) / n + z**2 / (4*n*n)) / (1 + z**2 / n)
        return widths.max()
    compare('wilson', dict(confidence=.95, width=.08), 597, wilson)
    compare('rare-union', dict(items=12, groups=2, probability=.01, assurance=.95), 615,
            lambda n: max(0., 1 - 24 * .99**n))
    # Specific coupling only: disjoint rare categories within one respondent,
    # iid respondents in each group. DP over distinct categories seen, exact integers.
    counts = [1] + [0] * 12
    for n in range(1, 616):
        counts = [c * (88 + i) + (counts[i - 1] * (13 - i) if i else 0)
                  for i, c in enumerate(counts)]
        if n in (611, 612, 613, 614, 615):
            den = 100**n
            assert sum(counts) == den
            # Independent of the DP recurrence: count strings omitting each subset.
            inclusive = sum((-1)**j * math.comb(12, j) * (100-j)**n for j in range(13))
            assert inclusive == counts[-1]
            # Cross-group independence vs. Frechet lower bound for two success events.
            assert (20 * counts[-1]**2 >= 19 * den**2) == (n >= 612)
            assert (20 * (2 * counts[-1] - den) >= 19 * den) == (n >= 614)
            assert (20 * 24 * 99**n <= den) == (n >= 615)
            success = counts[-1] / den
            print('occupancy', n, 'independent / lower bound / union:',
                  success**2, 2 * success - 1, 1 - 24 * .99**n)


def same_icc_different_emptiness():
    # Exchangeable triples: sample K then choose K of 3 positions uniformly.
    # Equal first and second factorial moments need not fix P(K=0).
    def stats(weights):
        probs = [Fraction(w, 100000) for w in weights]
        assert sum(probs) == 1
        p = sum(k * v for k, v in enumerate(probs)) / 3
        joint = sum(k * (k-1) * v for k, v in enumerate(probs)) / 6
        return p, (joint - p*p) / (p * (1-p)), probs[0]
    a = stats([97327, 2346, 327, 0])
    b = stats([97218, 2673, 0, 109])
    assert a[:2] == b[:2] == (Fraction(1, 100), Fraction(1, 10))
    assert a[2] != b[2]
    print('Exchangeable triples: same p and ICC, empty probabilities:', float(a[2]), float(b[2]))


def sem():
    for k, loading, rho, alpha, power in [(3, .5, .2, .05, .8), (5, .7, -.3, .01, .9),
                                           (4, .65, .1, .1, .95)]:
        loadings = np.kron(np.eye(2), np.full((k, 1), loading))
        errors = (1 - loading**2) * np.eye(2 * k)
        null = loadings @ loadings.T + errors
        alt = loadings @ np.array([[1., rho], [rho, 1.]]) @ loadings.T + errors
        f0 = (np.linalg.slogdet(null)[1] - np.linalg.slogdet(alt)[1]
              + np.trace(np.linalg.solve(null, alt)) - 2*k)
        def criterion(n):
            return ncx2.sf(chi2.isf(alpha, 1), 1, (n - 1) * f0)
        root = brentq(lambda n: criterion(n) - power, 2, 1e6)
        if k == 3:
            assert abs(root - 781.955047) < 1e-6
            print('F0, continuous root, power at 783:', f0, root, criterion(783))
        compare('latent-correlation', dict(indicators=k, loading=loading, correlation=rho,
                                            alpha=alpha, power=power), math.ceil(root), criterion)


def other_protocols():
    """One synthetic boundary per additional protocol, not a model validation."""
    z = norm.isf(.025)
    mean = dict(sd=12, confidence=.95, precision=1.5)
    compare('mean-z', mean, math.ceil((12 * z / 1.5)**2), lambda n: z * 12 / math.sqrt(n))
    # Variance of a cluster mean via the entire exchangeable covariance matrix.
    cov = 12**2 * (.95 * np.eye(20) + .05 * np.ones((20, 20)))
    compare('cluster-mean', dict(mean, clusterSize=20, icc=.05),
            math.ceil(z**2 * cov.mean() / 1.5**2), lambda n: z * math.sqrt(cov.mean() / n))
    gradient = np.array([.4, .35])
    variance = gradient @ np.diag([.9, 1.1]) @ gradient
    compare('indirect-delta', dict(pathA=.35, pathB=.4, varianceA=.9, varianceB=1.1,
                                   confidence=.95, precision=.05),
            math.ceil(z**2 * variance / .05**2), lambda n: z * math.sqrt(variance / n))

    def limit_half_width(n):
        return z * math.hypot(5 / math.sqrt(n), 5 * z / math.sqrt(2 * (n - 1)))
    compare('agreement', dict(sd=5, confidence=.95, precision=1),
            math.ceil(brentq(lambda n: limit_half_width(n) - 1, 2, 10000)), limit_half_width)

    # Invert power with SciPy's noncentral chi-square, including the squared
    # two-sided z tests. Use unequal allocation for the event-based example.
    def check_power(method, inputs, df, start, noncentrality):
        def power(n):
            return ncx2.sf(chi2.isf(.05, df), df, noncentrality(n))
        compare(method, dict(inputs, alpha=.05, power=.8),
                math.ceil(brentq(lambda n: power(n) - .8, start, 10000)), power)
    check_power('two-means', dict(effect=.4), 1, 1, lambda n: n * .4**2 / 2)
    check_power('paired-z', dict(effect=.35), 1, 1, lambda n: n * .35**2)
    check_power('pearson-r', dict(observedR=-.3), 1, 4,
                lambda n: (n - 3) * (.5 * math.log(.7 / 1.3))**2)
    check_power('logrank', dict(hazard=.7, allocation=.4), 1, 1,
                lambda n: n * .4 * .6 * math.log(.7)**2)
    check_power('sem-exact', dict(variables=12, df=50, rmsea=.05), 50, 13,
                lambda n: (n - 1) * 50 * .05**2)

    # The separate high-precision oracle in oe.py establishes this count.
    def width(n):
        delta = 1.96 * math.sqrt(9 / n)
        return math.exp(math.log(.8) + delta) - math.exp(math.log(.8) - delta)
    compare('calibration-oe', dict(proportion=.1, ratio=.8, oeWidth=.2), 2225, width)


if __name__ == '__main__':
    survey()
    ordinal()
    same_icc_different_emptiness()
    sem()
    other_protocols()

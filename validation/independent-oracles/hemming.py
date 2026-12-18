"""REF-CRT-HEMMING-001: reconstruct Table 1; not a Sample Sizer method.

Hemming et al. 2011, doi:10.1186/1471-2288-11-102, equations 3, 4, 14.
Use equation 16 ONLY as corrected in doi:10.1186/s12874-017-0292-x.
"""
from math import ceil, sqrt
import unittest

from scipy.optimize import brentq
from scipy.stats import norm


K = 20  # clusters PER ARM, not the total of 40
BASELINE = .40
Z = norm.isf(.025)  # reconstruction: two-sided 5%, no continuity correction


def individual(power, delta):
    p, q = BASELINE, BASELINE + delta
    return (Z + norm.ppf(power))**2 * (p*(1-p) + q*(1-q)) / delta**2


def mean_size(n_i, rho, cv=0.):
    denominator = K - n_i * (1 + cv**2) * rho
    if denominator <= 0:
        return None  # no finite m; equality is an asymptote
    return (1 - rho) * n_i / denominator


class Hemming(unittest.TestCase):
    def check_boundary(self, n_i, rho, expected_m, cv=0.):
        # Independently invert the design effect at adjacent integer sizes.
        def effective(m):
            return K * m / (1 + ((1 + cv**2) * m - 1) * rho)

        m = mean_size(n_i, rho, cv)
        self.assertEqual(ceil(m), expected_m)
        self.assertLess(effective(expected_m - 1), n_i)
        self.assertGreaterEqual(effective(expected_m), n_i)
        return m

    def test_table_1(self):
        # power, ICC, change, displayed individual n, m, cluster-trial n per arm
        for power, rho, delta, shown, m, total in [
            (.80, .005, .10, 385, 22, 440),
            (.90, .005, .10, 515, 30, 600),
            (.80, .070, .12, 267, 189, 3780),
            (.90, .070, .14, 262, 146, 2920),
        ]:
            with self.subTest(power=power, rho=rho, delta=delta):
                n_i = individual(power, delta)
                self.assertEqual(ceil(n_i), shown)
                raw = self.check_boundary(n_i, rho, m)
                self.assertEqual(K * ceil(raw), total)
                print(f'power={power} ICC={rho} delta={delta}: nI={n_i:.9f} '
                      f'm={raw:.9f} -> {m}, nC={total} per arm')
                if rho == .07:
                    self.assertIsNone(mean_size(individual(power, .10), rho))
                    # Check that the published feasible change is the first
                    # whole percentage point strictly above the limiting root.
                    limit = brentq(lambda d: individual(power, d) * rho - K, .1, .2)
                    self.assertLessEqual(delta - .01, limit)
                    self.assertLess(limit, delta)
                    print(f'  limiting delta={limit:.9f}; 10 pp infeasible')
                    # Rounding nI *before* the conversion does not reproduce Table 1.
                    self.check_boundary(shown, rho, m + 1)

    def test_prose_discrepancy(self):
        n_i = individual(.90, .10)
        self.assertAlmostEqual(n_i, 514.863730011, places=8)
        for shown in (515, 519):
            raw = self.check_boundary(shown, .005, 30)
            print(f'ICC=.005: nI={shown} -> m={raw:.9f} -> 30')
        # Sensitivity analysis ONLY: using a pooled null variance can produce
        # 519, but fails to explain the 80% row. No claim about author intent.
        p, q = BASELINE, BASELINE + .10
        pooled = (p + q) / 2
        for power, expected in [(.80, 388), (.90, 519)]:
            other = ((Z * sqrt(2 * pooled * (1 - pooled))
                      + norm.ppf(power) * sqrt(p*(1-p) + q*(1-q))) / (q-p))**2
            self.assertEqual(ceil(other), expected)
            print(f'pooled-null sensitivity only: power={power} nI={other:.9f}')

    def test_corrected_unequal_sizes(self):
        # Synthetic stress cases, not rows from the paper.
        self.check_boundary(515, .005, 31, cv=.5)
        self.assertIsNone(mean_size(400, .025, cv=1))  # exactly at the limit
        self.assertIsNone(mean_size(401, .025, cv=1))
        self.assertEqual(mean_size(400, 0, cv=1), 20)


if __name__ == '__main__':
    unittest.main()

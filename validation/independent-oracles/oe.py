"""Independent full-width check of binary O/E criterion 1, not the final study N."""
from decimal import Decimal as D, localcontext, ROUND_CEILING
import unittest


SOURCE_Z = D('1.96')


def boundary(prevalence, ratio, target, z=SOURCE_Z):
    if not (0 < prevalence < 1 and ratio > 0 and target > 0 and z > 0):
        raise ValueError('Invalid binary O/E specification')
    # Invert 2r*sinh(z*s) = w without the source's SE grid.
    x = target / (2*ratio)
    s = (x + (1 + x*x).sqrt()).ln() / z
    return int(((1-prevalence) / (prevalence*s*s)).to_integral_value(rounding=ROUND_CEILING))


def width(n, prevalence, ratio, z=SOURCE_Z):
    s = ((1 - prevalence) / (prevalence * n)).sqrt()
    a = z * s
    return ratio * (a.exp() - (-a).exp())


class ObservedExpected(unittest.TestCase):
    def test_source_grid_vs_full_width(self):
        # First case uses the package example's O/E inputs. Two synthetic
        # non-unit ratios distinguish O/E and E/O. R verifies the source column.
        for prevalence, ratio, target, source_n, expected in [
            ('.018', '1', '1', 905, 906),
            ('.10', '.8', '.2', 2219, 2225),
            ('.10', '1.25', '.2', 5407, 5414),
        ]:
            with self.subTest(ratio=ratio), localcontext() as ctx:
                ctx.prec = 50
                p, r, w = map(D, (prevalence, ratio, target))
                n = boundary(p, r, w)
                self.assertEqual(n, expected)
                widths = [width(i, p, r) for i in (source_n, n - 1, n)]
                self.assertGreater(widths[0], w)
                self.assertGreater(widths[1], w)
                self.assertLessEqual(widths[2], w)
                # Inverting the endpoints yields [1/U, 1/L], not the same width.
                reciprocal = width(n, p, 1/r)
                self.assertEqual(reciprocal == widths[2], r == 1)
                self.assertLess(abs(reciprocal - widths[2]/r**2), D('1e-45'))
                print(f'O/E={r}: source n1={source_n}, boundary={n}; '
                      'width at source, boundary-1, boundary:', *(f'{v:.12f}' for v in widths))

    def test_critical_value_is_part_of_the_contract(self):
        # Synthetic narrower target: changing only z changes the integer boundary.
        p, r, w = D('.1'), D('1'), D('.1')
        for z, expected in [(SOURCE_Z, 13842), (D('1.959963984540054'), 13841)]:
            with self.subTest(z=z):
                n = boundary(p, r, w, z)
                self.assertEqual(n, expected)
                self.assertGreater(width(n-1, p, r, z), w)
                self.assertLessEqual(width(n, p, r, z), w)

    def test_oracle_rejects_nonpositive_ratio(self):
        for r in [D(0), D('-.8')]:
            with self.assertRaises(ValueError):
                boundary(D('.1'), r, D('.2'))


if __name__ == '__main__':
    unittest.main()

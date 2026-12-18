import { binomialAtLeast, chiPower, critical, normal } from './distributions.ts';
import { GUARD, LIMIT, firstCount, methods, type Field, type Method } from '../scientific-core/registry.ts';

type Design = {
  first?: number; cap?: number; score: (n: number) => number;
  expectedInvitations?: number; discrepancy?: number;
};

// Called after the request's required keys and domains have been checked.
function design(method: Method, get: (key: Field) => number): Design {
  switch (method) {
    case 'srs-fpc': {
      const N = get('population'), p = get('proportion'), z = critical(get('confidence'));
      return { cap: N, score: n => z * Math.sqrt(p * (1 - p) * (N - n) / (n * (N - 1))) };
    }
    case 'recruitment': {
      const r = get('required'), p = get('response');
      // Divide using the packet's decimal rate exactly: 29 / 0.29 is 100,
      // while 1 / 0.09999999999999999 really does round up to 11. The rate
      // domain [0.0001, 1] always serializes without an exponent.
      const [whole, fraction = ''] = String(p).split('.');
      const rate = BigInt(whole + fraction);
      const scaled = BigInt(r) * 10n ** BigInt(fraction.length);
      const expectedInvitations = Number((scaled + rate - 1n) / rate);
      return { cap: get('capacity'), expectedInvitations, score: n => binomialAtLeast(n, r, p) };
    }
    case 'wilson': {
      const z = critical(get('confidence'));
      // Full score-interval width, maximized over the attainable integer counts.
      return { score(n) {
        const p = Math.floor(n / 2) / n;
        return 2 * z * Math.sqrt(p * (1 - p) / n + z ** 2 / (4 * n ** 2)) / (1 + z ** 2 / n);
      } };
    }
    case 'rare-union': {
      const events = get('groups') * get('items'), logAbsence = Math.log1p(-get('probability'));
      return { score: n => Math.max(0, 1 - events * Math.exp(n * logAbsence)) };
    }
    case 'mean-z':
    case 'cluster-mean': {
      const scale = critical(get('confidence')) * get('sd');
      const m = method === 'cluster-mean' ? get('clusterSize') : 1;
      const deff = m > 1 ? 1 + (m - 1) * get('icc') : 1;
      return { first: firstCount(method), score: n => scale * Math.sqrt(deff / (m * n)) };
    }
    case 'two-means':
    case 'paired-z':
    case 'pearson-r':
    case 'logrank': {
      const z = critical(1 - get('alpha'));
      const signal = () => {
        if (method === 'pearson-r') return Math.abs(Math.atanh(get('observedR')));
        if (method === 'logrank') {
          const p = get('allocation');
          return Math.abs(Math.log(get('hazard'))) * Math.sqrt(p * (1 - p));
        }
        return get('effect') / (method === 'two-means' ? Math.SQRT2 : 1);
      };
      const delta = signal(), correction = method === 'pearson-r' ? 3 : 0;
      return { first: firstCount(method), score(n) {
        const shift = delta * Math.sqrt(n - correction);
        return Math.min(1, normal(shift - z) + normal(-shift - z));
      } };
    }
    case 'indirect-delta': {
      const variance = get('pathB') ** 2 * get('varianceA') + get('pathA') ** 2 * get('varianceB');
      const scale = critical(get('confidence')) * Math.sqrt(variance);
      return { first: firstCount(method), score: n => scale / Math.sqrt(n) };
    }
    case 'sem-exact': {
      const df = get('df'), discrepancy = df * get('rmsea') ** 2;
      const power = chiPower(df, get('alpha'));
      return { first: firstCount(method, null, get('variables')), discrepancy,
        score: n => power((n - 1) * discrepancy) };
    }
    case 'calibration-oe': {
      const p = get('proportion'), r = get('ratio');
      return { score: n => 2 * r * Math.sinh(1.96 * Math.sqrt((1 - p) / (p * n))) };
    }
    case 'agreement': {
      const scale = critical(get('confidence')) * get('sd');
      const limitZ = critical(.95);
      return { first: firstCount(method), score: n => scale * Math.sqrt(1 / n + limitZ ** 2 / (2 * (n - 1))) };
    }
    case 'latent-correlation': {
      const k = get('indicators'), variance = get('loading') ** 2;
      const r = get('correlation') * k * variance / (1 + (k - 1) * variance);
      const discrepancy = -Math.log1p(-r * r), z = critical(1 - get('alpha'));
      // Two equal-sized blocks, ML, Δdf = 1. χ²₁(λ) is a squared shifted normal.
      return { first: firstCount(method, k), discrepancy, score(n) {
        const shift = Math.sqrt((n - 1) * discrepancy);
        return Math.min(1, normal(shift - z) + normal(-shift - z));
      } };
    }
  }
}

export type Unresolved = 'COMPUTATION_INCONCLUSIVE' | 'NO_FEASIBLE_DESIGN_FOUND' | 'OUTSIDE_DOMAIN';
export type Result = { state: Unresolved } | {
  state: 'BOUNDARY_CHECKED'; n: number; achieved: number; previous: number | null;
  expectedInvitations?: number; discrepancy?: number;
  atAvailable: number | null; meets: boolean | null;
};

export function evaluate(method: Method, get: (key: Field) => number, available: number | null): Result {
  const { first = 1, cap, score, ...details } = design(method, get);
  const { direction, target } = methods[method];
  const goal = get(target);
  const pass = (value: number) => direction === '<=' ? value <= goal : value >= goal;
  const ambiguous = (value: number) => !Number.isFinite(value) || Math.abs(value - goal) <= GUARD;
  const inconclusive = { state: 'COMPUTATION_INCONCLUSIVE' } as const;
  let lo = first, hi = Math.min(LIMIT, cap ?? LIMIT);
  if (available !== null && (available < first || available > hi)) return { state: 'OUTSIDE_DOMAIN' };
  const end = score(hi);
  if (ambiguous(end)) return inconclusive;
  if (!pass(end)) {
    // A computational search limit is not a scientific impossibility.
    return cap !== undefined && hi === cap ? { state: 'NO_FEASIBLE_DESIGN_FOUND' } : inconclusive;
  }
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (pass(score(mid))) hi = mid;
    else lo = mid + 1;
  }
  const achieved = score(lo), previous = lo === first ? null : score(lo - 1);
  const atAvailable = available === null ? null : score(available);
  if (ambiguous(achieved) || !pass(achieved) || (previous !== null && (ambiguous(previous) || pass(previous))) ||
      (atAvailable !== null && ambiguous(atAvailable))) return inconclusive;
  return { state: 'BOUNDARY_CHECKED', n: lo, achieved, previous, ...details, atAvailable,
    meets: atAvailable === null ? null : pass(atAvailable) };
}

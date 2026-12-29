import { critical } from '../computation/distributions.ts';
import { fields, LIMIT } from '../scientific-core/registry.ts';

// Separate from the power protocol for Pearson r. This is the plug-in width
// at an assumed correlation, not the expected width over repeated samples.
export const precisionRanges = {
  rho: { min: -.99, max: .99 }, confidence: fields.confidence,
  width: { min: .0001, max: 1.99 }, n: { min: 4, max: LIMIT },
};
export type PrecisionKey = keyof typeof precisionRanges;
type Values = Record<PrecisionKey, number | null>;
export function correlationPrecision(values: Values) {
  const { rho, confidence, width, n } = values;
  const invalid = (Object.keys(precisionRanges) as PrecisionKey[]).filter(key => {
    const x = values[key], { min, max } = precisionRanges[key];
    if (x === null) return key === 'rho' || key === 'confidence' || (width === null && n === null);
    return !Number.isFinite(x) || x < min || x > max || (key === 'n' && !Number.isSafeInteger(x));
  });
  if (invalid.length || rho === null || confidence === null) return { state: 'INVALID' as const, invalid };
  const z = critical(confidence), center = Math.atanh(rho);
  const interval = (count: number) => {
    const radius = z / Math.sqrt(count - 3);
    const lower = Math.tanh(center - radius), upper = Math.tanh(center + radius);
    return { count, lower, upper, width: upper - lower };
  };
  const available = n === null ? null : interval(n);
  if (width === null) return { state: 'FIXED' as const, available };
  // Each endpoint moves monotonically toward rho. Do not claim an integer
  // boundary when the distinction is within numerical roundoff.
  const guard = 1e-12;
  if (interval(LIMIT).width > width + guard) return { state: 'OUTSIDE' as const, available };
  let lo = precisionRanges.n.min, hi = LIMIT;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (interval(mid).width > width) lo = mid + 1;
    else hi = mid;
  }
  const current = interval(lo), previous = lo > precisionRanges.n.min ? interval(lo - 1) : null;
  if (current.width >= width - guard || (previous && previous.width <= width + guard)) {
    return { state: 'INCONCLUSIVE' as const, available };
  }
  return { state: 'SOLVED' as const, current, previous, available };
}

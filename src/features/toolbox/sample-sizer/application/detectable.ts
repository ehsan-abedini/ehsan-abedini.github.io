import { chiPower, critical, normal } from '../computation/distributions.ts';
import { fields, firstCount, GUARD, inDomain, LIMIT, methods, type Field, type Method } from '../scientific-core/registry.ts';

// A separate fixed-count sensitivity analysis. Never constructs a Packet or RunRecord.
export const effectFields = {
  'two-means': 'effect', 'paired-z': 'effect', 'pearson-r': 'observedR',
  'latent-correlation': 'correlation', 'sem-exact': 'rmsea', logrank: 'hazard',
} as const satisfies Partial<Record<Method, Field>>;
export type EffectMethod = keyof typeof effectFields;
export type Input = 'n' | 'alpha' | 'power' | 'allocation' | 'indicators' | 'loading' | 'variables' | 'df';
type Values = Partial<Record<Input, number | null>>;
export function inputsFor(method: EffectMethod): Input[] {
  const extra: Input[] = method === 'latent-correlation' ? ['indicators', 'loading']
    : method === 'sem-exact' ? ['variables', 'df'] : method === 'logrank' ? ['allocation'] : [];
  return ['n', ...extra, 'alpha', 'power'];
}
export function range(method: EffectMethod, key: Input, v: Values) {
  if (key === 'n') return { min: firstCount(method, v.indicators, v.variables), max: LIMIT, integer: true };
  return fields[key];
}
export function invalidInputs(method: EffectMethod, v: Values) {
  const invalid = inputsFor(method).filter(key => {
    const value = v[key];
    return key === 'n' ? typeof value !== 'number' || !Number.isSafeInteger(value) || value < range(method, key, v).min || value > LIMIT
      : !inDomain(key, value);
  });
  const conflict = method === 'sem-exact' && inDomain('variables', v.variables) && inDomain('df', v.df) && v.df > v.variables * (v.variables - 1) / 2;
  if (conflict) invalid.push('variables', 'df');
  return { invalid, conflict };
}

export function detectable(method: EffectMethod, v: Values) {
  const policy = { validation: 'PENDING_VALIDATION', recommendationAllowed: false, unit: methods[method].unit } as const;
  if (invalidInputs(method, v).invalid.length) return { ...policy, state: 'INVALID' } as const;
  const n = v.n!, goal = v.power!, alpha = v.alpha!;
  // For logrank solve on |log HR|, not the raw hazard ratio. The allowed
  // interval is reciprocal. Reject thresholds outside the forward domain.
  const key = effectFields[method];
  const low = key === 'hazard' ? 0 : Math.max(0, fields[key].min);
  const high = key === 'hazard' ? Math.log(fields.hazard.max) : fields[key].max;
  const uncertain = { ...policy, state: 'INCONCLUSIVE' } as const;
  try {
    const z = critical(1 - alpha);
    const chi = method === 'sem-exact' ? chiPower(v.df!, alpha) : null;
    function score(x: number) {
      if (chi) return chi((n - 1) * v.df! * x * x);
      let shift: number;
      switch (method) {
        case 'two-means': shift = x * Math.sqrt(n / 2); break;
        case 'paired-z': shift = x * Math.sqrt(n); break;
        case 'pearson-r': shift = Math.atanh(x) * Math.sqrt(n - 3); break;
        case 'logrank': shift = x * Math.sqrt(n * v.allocation! * (1 - v.allocation!)); break;
        case 'latent-correlation': {
          const k = v.indicators!, variance = v.loading! ** 2;
          const r = x * k * variance / (1 + (k - 1) * variance);
          shift = Math.sqrt(-(n - 1) * Math.log1p(-r * r));
          break;
        }
        default: return NaN;
      }
      return normal(shift - z) + normal(-shift - z);
    }
    const a = score(low), b = score(high);
    if (!Number.isFinite(a + b) || Math.min(Math.abs(goal - a), Math.abs(goal - b)) <= GUARD) return uncertain;
    if (a > goal || b < goal) return { ...policy, state: 'OUTSIDE', low, high } as const;
    let left = low, right = high;
    for (let i = 0; i < 56; i++) {
      const mid = (left + right) / 2;
      if (score(mid) < goal) left = mid; else right = mid;
    }
    const attained = score(right);
    if (!(score(left) < goal && attained >= goal && attained - goal <= GUARD)) return uncertain;
    return { ...policy, state: 'SOLVED', value: right, attained } as const;
  } catch { return uncertain; }
}

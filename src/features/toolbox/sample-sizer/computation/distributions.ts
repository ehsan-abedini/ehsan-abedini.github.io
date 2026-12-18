// Φ via the positive series for (Φ(x)−1/2)/φ(x). Only absolute errors
// matter here; both tails beyond 8.5 are below double precision at 1.
export function normal(x: number) {
  const a = Math.abs(x);
  if (a >= 8.5) return x > 0 ? 1 : 0;
  let sum = a, term = a;
  for (let d = 3; d < 401; d += 2) {
    term *= a * a / d;
    if (sum + term === sum) break;
    sum += term;
  }
  const area = Math.exp(-a * a / 2) * sum / Math.sqrt(2 * Math.PI);
  return Math.min(1, Math.max(0, .5 + (x < 0 ? -area : area)));
}

export function critical(confidence: number) {
  const target = (1 + confidence) / 2;
  let lo = 0, hi = 5;
  for (let i = 0; i < 54; i++) {
    const mid = (hi + lo) / 2;
    if (normal(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Lower regularized gamma P(df/2, x/2) by its positive series. Here df is
// integral and x is bounded by 400, so neither exp nor the series overflows.
function chiCdf(df: number, x: number) {
  if (x === 0) return 0;
  const a = df / 2, y = x / 2;
  let scale = Math.exp(-y);
  if (df % 2) scale *= 2 * Math.sqrt(y / Math.PI);
  for (let k = df % 2 ? 1.5 : 1; k <= a; k++) scale *= y / k;
  let sum = 1, term = 1;
  for (let i = 1; i <= 1000; i++) {
    term *= y / (a + i);
    if (sum + term === sum) return Math.min(1, scale * sum);
    sum += term;
  }
  throw new Error('Gamma series did not converge');
}

// Fixed central cut-off, then a Poisson mixture for the alternative. Cache
// the central terms for reuse across the integer search, not across studies.
export function chiPower(df: number, alpha: number) {
  let lo = 0, hi = 400;
  if (chiCdf(df, hi) < 1 - alpha) throw new Error('Critical value out of range');
  for (let i = 0; i < 55; i++) {
    const mid = (lo + hi) / 2;
    if (chiCdf(df, mid) < 1 - alpha) lo = mid;
    else hi = mid;
  }
  const terms: number[] = [];
  return (lambda: number) => {
    // P(X <= 400) <= exp(100 - lambda/6) by the Laplace transform at 1/4.
    if (lambda >= 1200) return 1;
    const mu = lambda / 2;
    let weight = Math.exp(-mu), cdf = 0;
    for (let k = 0; k < 1200; k++) {
      terms[k] ??= chiCdf(df + 2 * k, hi);
      cdf += terms[k] * weight;
      weight *= mu / (k + 1);
      if (k > mu && weight < 1e-20) return Math.max(0, 1 - cdf);
    }
    throw new Error('Poisson mixture did not converge');
  };
}

// P(X >= required). Normalize relative PMFs outwards from the mode, so
// factorials cannot overflow and no small tail is subtracted from one.
export function binomialAtLeast(n: number, required: number, p: number) {
  if (n < required) return 0;
  if (p === 1) return 1;
  const mode = Math.min(n, Math.floor((n + 1) * p));
  const odds = p / (1 - p);
  let success = 0, failure = 0;
  function add(k: number, mass: number) {
    if (k >= required) success += mass;
    else failure += mass;
  }
  add(mode, 1);
  let weight = 1;
  for (let k = mode; k > 0 && weight > 0; k--) {
    weight *= k / ((n - k + 1) * odds);
    add(k - 1, weight);
  }
  weight = 1;
  for (let k = mode; k < n && weight > 0; k++) {
    weight *= (n - k) * odds / (k + 1);
    add(k + 1, weight);
  }
  return success / (success + failure);
}

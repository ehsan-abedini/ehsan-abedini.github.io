// Domains of this experimental engine, not universal bounds on study designs.
export const ENGINE = 'local-analytic/1';
export const LIMIT = 100_000;
export const GUARD = 1e-11;

export const fields = {
  population: { min: 2, max: 10_000_000, integer: true },
  proportion: { min: .001, max: .999 },
  confidence: { min: .8, max: .9999 },
  margin: { min: .0001, max: .25 },
  required: { min: 1, max: LIMIT, integer: true },
  response: { min: .0001, max: 1 },
  assurance: { min: .5, max: .9999 },
  capacity: { min: 1, max: LIMIT, integer: true },
  width: { min: .0001, max: .5 },
  items: { min: 1, max: 1000, integer: true },
  groups: { min: 1, max: 1000, integer: true },
  probability: { min: .000001, max: .5 },
  indicators: { min: 3, max: 50, integer: true },
  loading: { min: .01, max: .99 },
  correlation: { min: -.99, max: .99, nonzero: true },
  alpha: { min: .0001, max: .2 },
  power: { min: .5, max: .9999 },
  sd: { min: .0001, max: 1e6 },
  precision: { min: .000001, max: 1e6 },
  effect: { min: .0001, max: 2 },
  observedR: { min: -.95, max: .95, nonzero: true },
  pathA: { min: -10, max: 10, nonzero: true },
  pathB: { min: -10, max: 10, nonzero: true },
  varianceA: { min: .0001, max: 1000 },
  varianceB: { min: .0001, max: 1000 },
  variables: { min: 3, max: 100, integer: true },
  df: { min: 1, max: 200, integer: true },
  rmsea: { min: .001, max: .2 },
  ratio: { min: .01, max: 10 },
  oeWidth: { min: .0001, max: 10 },
  hazard: { min: .1, max: 10 },
  allocation: { min: .05, max: .95 },
  clusterSize: { min: 2, max: 1000, integer: true },
  icc: { min: 0, max: .99 },
};
export type Field = keyof typeof fields;
export type Unit = 'respondents' | 'invitations' | 'per-group' | 'pairs' | 'events' | 'clusters';
export type Criterion = 'half-width' | 'success-probability' | 'full-width' | 'coverage-bound' | 'test-power';

// Each protocol fixes one objective, sampling model, unit and criterion. No fallback.
export const methods = {
  'srs-fpc': {
    example: { population: 1000, proportion: .5, confidence: .95, margin: .05 },
    unit: 'respondents', criterion: 'half-width', target: 'margin', direction: '<=',
  },
  recruitment: {
    example: { required: 278, response: .8, assurance: .95, capacity: 1000 },
    unit: 'invitations', criterion: 'success-probability', target: 'assurance', direction: '>=',
  },
  wilson: {
    example: { confidence: .95, width: .08 },
    unit: 'respondents', criterion: 'full-width', target: 'width', direction: '<=',
  },
  'rare-union': {
    example: { items: 12, groups: 2, probability: .01, assurance: .95 },
    unit: 'per-group', criterion: 'coverage-bound', target: 'assurance', direction: '>=',
  },
  'latent-correlation': {
    example: { indicators: 3, loading: .5, correlation: .2, alpha: .05, power: .8 },
    unit: 'respondents', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'mean-z': {
    example: { sd: 12, confidence: .95, precision: 1.5 },
    unit: 'respondents', criterion: 'half-width', target: 'precision', direction: '<=',
  },
  'cluster-mean': {
    example: { sd: 12, clusterSize: 20, icc: .05, confidence: .95, precision: 1.5 },
    unit: 'clusters', criterion: 'half-width', target: 'precision', direction: '<=',
  },
  'two-means': {
    example: { effect: .4, alpha: .05, power: .8 },
    unit: 'per-group', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'paired-z': {
    example: { effect: .35, alpha: .05, power: .8 },
    unit: 'pairs', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'pearson-r': {
    example: { observedR: .3, alpha: .05, power: .8 },
    unit: 'respondents', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'indirect-delta': {
    example: { pathA: .35, pathB: .4, varianceA: .9, varianceB: 1.1, precision: .05, confidence: .95 },
    unit: 'respondents', criterion: 'half-width', target: 'precision', direction: '<=',
  },
  'sem-exact': {
    example: { variables: 12, df: 50, rmsea: .05, alpha: .05, power: .8 },
    unit: 'respondents', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'calibration-oe': {
    example: { proportion: .1, ratio: .8, oeWidth: .2 },
    unit: 'respondents', criterion: 'full-width', target: 'oeWidth', direction: '<=',
  },
  'logrank': {
    example: { hazard: .7, allocation: .5, alpha: .05, power: .8 },
    unit: 'events', criterion: 'test-power', target: 'power', direction: '>=',
  },
  'agreement': {
    example: { sd: 5, confidence: .95, precision: 1 },
    unit: 'pairs', criterion: 'half-width', target: 'precision', direction: '<=',
  },
} as const satisfies Record<string, {
  example: Partial<Record<Field, number>>; unit: Unit; criterion: Criterion;
  target: Field; direction: '<=' | '>=';
}>;

export type Method = keyof typeof methods;
export const methodIds = Object.keys(methods) as Method[];
export function keysFor(method: Method) {
  return Object.keys(methods[method].example) as Field[];
}

// For CFA the sample covariance must have room for all 2k observed variables.
// When k is unknown only reject counts below the smallest possible model.
export function firstCount(method: Method, indicators?: number | null, variables?: number | null) {
  if (method === 'sem-exact') return (inDomain('variables', variables) ? variables : fields.variables.min) + 1;
  if (method === 'pearson-r' || method === 'indirect-delta') return 4;
  if (method === 'agreement' || method === 'cluster-mean') return 2;
  return method === 'latent-correlation'
    ? 2 * (inDomain('indicators', indicators) ? indicators : fields.indicators.min) + 1
    : 1;
}

export function inDomain(key: Field, value: unknown): value is number {
  const rule = fields[key];
  return typeof value === 'number' && Number.isFinite(value) && value >= rule.min && value <= rule.max &&
    (!('integer' in rule) || Number.isSafeInteger(value)) && (!('nonzero' in rule) || value !== 0);
}

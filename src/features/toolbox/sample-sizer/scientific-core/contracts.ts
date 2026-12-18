import { ENGINE, LIMIT, firstCount, inDomain, keysFor, methods, type Field, type Method } from './registry.ts';

export const MAX_BYTES = 16_384;
export const origins = ['specified', 'estimate', 'sensitivity', 'example'] as const;
export type Origin = typeof origins[number];
export type Assumption = { origin: Origin; value: number } | { origin: 'unknown'; value: null };
export type Study = { version: 1; method: Method; inputs: Partial<Record<Field, Assumption>> };
export type Request = { version: 1; engine: typeof ENGINE; available: number | null };
export type Packet = { format: 'sample-sizer/request'; version: 1; study: Study; request: Request };
export type Values = Partial<Record<Field, number>>;
export type Rejection = 'INVALID_PACKAGE' | 'UNSUPPORTED_VERSION' | 'ENGINE_UNSUPPORTED' |
  'OUTSIDE_DOMAIN' | 'CONFLICTING_SPECIFICATION';

export function packet(study: Study, available: number | null): Packet {
  return { format: 'sample-sizer/request', version: 1, study, request: { version: 1, engine: ENGINE, available } };
}

export function makeStudy(method: Method, example = false): Study {
  const inputs: Study['inputs'] = {};
  for (const [key, value] of Object.entries(methods[method].example)) {
    inputs[key as Field] = example ? { value, origin: 'example' } : { value: null, origin: 'unknown' };
  }
  return { version: 1, method, inputs };
}

function exact(raw: unknown, keys: readonly string[]): raw is Record<string, unknown> {
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw) &&
    Object.keys(raw).length === keys.length && keys.every(key => Object.hasOwn(raw, key));
}

function isOrigin(raw: unknown): raw is Origin {
  return origins.some(origin => raw === origin);
}

// Rebuild in registry order. A file, an IndexedDB snapshot and a worker message
// must pass the same allowlist. A record with embedded results is NOT a request.
export function decode(raw: unknown): Packet | Rejection {
  if (!exact(raw, ['format', 'version', 'study', 'request']) || raw.format !== 'sample-sizer/request') return 'INVALID_PACKAGE';
  const { study, request } = raw;
  if (!exact(study, ['version', 'method', 'inputs']) || !exact(request, ['version', 'engine', 'available'])) return 'INVALID_PACKAGE';
  if (raw.version !== 1 || study.version !== 1 || request.version !== 1) return 'UNSUPPORTED_VERSION';
  if (request.engine !== ENGINE || typeof study.method !== 'string' || !Object.hasOwn(methods, study.method)) return 'ENGINE_UNSUPPORTED';
  const method = study.method as Method;
  const keys = keysFor(method);
  if (!exact(study.inputs, keys)) return 'INVALID_PACKAGE';
  const inputs: Study['inputs'] = {};
  for (const key of keys) {
    const item = study.inputs[key];
    if (!exact(item, ['value', 'origin'])) return 'INVALID_PACKAGE';
    const { value, origin } = item;
    if (value === null && origin === 'unknown') {
      inputs[key] = { value, origin };
      continue;
    }
    if (!isOrigin(origin) || typeof value !== 'number') return 'INVALID_PACKAGE';
    if (!inDomain(key, value)) return 'OUTSIDE_DOMAIN';
    if (origin === 'example' && value !== (methods[method].example as Values)[key]) return 'CONFLICTING_SPECIFICATION';
    inputs[key] = { value, origin };
  }
  const p = inputs.variables?.value, df = inputs.df?.value;
  if (p != null && df != null && df > p * (p - 1) / 2) return 'CONFLICTING_SPECIFICATION';
  if (inputs.hazard?.value === 1) return 'CONFLICTING_SPECIFICATION';
  if (inputs.ratio?.value != null && inputs.proportion?.value != null &&
      inputs.proportion.value > inputs.ratio.value) return 'CONFLICTING_SPECIFICATION';
  const { available } = request;
  if (available !== null) {
    const first = firstCount(method, inputs.indicators?.value, inputs.variables?.value);
    if (typeof available !== 'number' || !Number.isSafeInteger(available) || available < first || available > LIMIT) return 'OUTSIDE_DOMAIN';
    const cap = inputs.population?.value ?? inputs.capacity?.value;
    if (cap != null && available > cap) return 'CONFLICTING_SPECIFICATION';
  }
  return packet({ version: 1, method, inputs }, available);
}

// Explicit readiness gate for combined ordinal, clustered, multigroup mediation.
// A documentation checklist is not a study specification. No actual values or
// dedicated engine are available here, even if all boxes have been checked.
export const combinedRequirements = [
  'effect-contrast', 'ordinal-measurement', 'invariance-constraints', 'hospital-dependence',
  'group-allocation', 'missingness', 'inference', 'resources',
] as const;
export function assessCombinedStudy(documented: ReadonlySet<typeof combinedRequirements[number]>) {
  const unchecked = combinedRequirements.filter(key => !documented.has(key));
  return { state: 'INSUFFICIENT_INFORMATION', unchecked, recommendationAllowed: false } as const;
}

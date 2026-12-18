import { evaluate, type Result } from '../computation/analytic.ts';
import { decode, type Packet, type Rejection } from './contracts.ts';
import { ENGINE, GUARD, LIMIT, keysFor, methods, type Field } from './registry.ts';

export type Outcome = Result | { state: Rejection | 'EXECUTION_FAILED' } |
  { state: 'INSUFFICIENT_INFORMATION'; missing: Field[] };

function finalize(spec: Packet | null, result: Outcome, run: 'NOT_STARTED' | 'COMPLETED' | 'EXECUTION_FAILED', digest?: string) {
  const protocol = spec && methods[spec.study.method];
  const assessment = result.state === 'BOUNDARY_CHECKED' && result.meets !== null
    ? (result.meets ? 'PASS' : 'FAIL') : result.state === 'COMPUTATION_INCONCLUSIVE' ? 'INCONCLUSIVE' : 'NOT_EVALUATED';
  return {
    format: 'sample-sizer/record', version: 1,
    specification: spec,
    manifest: {
      version: 1, run, requestSha256: digest ?? null,
      executed: run === 'COMPLETED' && spec && protocol ? {
        method: spec.study.method, engine: ENGINE, unit: protocol.unit, criterion: protocol.criterion,
        direction: protocol.direction, target: spec.study.inputs[protocol.target]!.value,
        absoluteGuard: GUARD, searchLimit: LIMIT,
      } : null,
    },
    result,
    verification: {
      version: 1, validation: 'PENDING_VALIDATION', assessment, recommendationAllowed: false,
      containsExample: !!spec && Object.values(spec.study.inputs).some(x => x.origin === 'example'),
    },
  } as const;
}
export type RunRecord = ReturnType<typeof finalize>;

export function failedRun() {
  return finalize(null, { state: 'EXECUTION_FAILED' }, 'EXECUTION_FAILED');
}

// The digest covers the normalized request (including field origins), not the UI
// language or timestamps. It is a reproducibility key, not proof of authenticity.
export async function execute(input: unknown): Promise<RunRecord> {
  const spec = decode(input);
  if (typeof spec === 'string') return finalize(null, { state: spec }, 'NOT_STARTED');
  const { method, inputs } = spec.study;
  const missing = keysFor(method).filter(key => inputs[key]?.value == null);
  if (missing.length) return finalize(spec, { state: 'INSUFFICIENT_INFORMATION', missing }, 'NOT_STARTED');
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(spec));
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const digest = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    const result = evaluate(method, key => {
      const value = inputs[key]?.value;
      if (value == null) throw new Error('Missing protocol input');
      return value;
    }, spec.request.available);
    return finalize(spec, result, 'COMPLETED', digest);
  } catch { return failedRun(); }
}

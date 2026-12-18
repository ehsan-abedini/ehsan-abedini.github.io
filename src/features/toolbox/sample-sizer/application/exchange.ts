import { execute, type RunRecord } from '../scientific-core/execute.ts';
import { origins, MAX_BYTES, type Packet } from '../scientific-core/contracts.ts';
import { parseDocument } from '../scientific-core/parseRequest.ts';
import { keysFor, type Method } from '../scientific-core/registry.ts';
import { prepare, type Draft } from './draft.ts';
import { goals, initialPlan, isMethod, matches, MAX_OBJECTIVES, objective, options, referenceValid, type Plan } from './plan.ts';

export const PROJECT_BYTES = 64 * 1024;
function sameKeys(value: unknown, template: object): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === Object.keys(template).length && Object.keys(template).every(k => Object.hasOwn(value, k));
}
function validDraft(raw: unknown, method: Method): raw is Draft {
  if (!sameKeys(raw, { method, entries: {}, available: '' }) || raw.method !== method ||
      typeof raw.available !== 'string' || raw.available.length > 32) return false;
  const keys = keysFor(method);
  if (!sameKeys(raw.entries, Object.fromEntries(keys.map(k => [k, true])))) return false;
  for (const key of keys) {
    const e = raw.entries[key];
    if (!sameKeys(e, { text: '', origin: '' }) || typeof e.text !== 'string' || e.text.length > 360 ||
        !origins.some(o => o === e.origin)) return false;
  }
  return typeof prepare(raw as Draft) !== 'string';
}
function validPlan(value: unknown): value is Plan {
  if (!sameKeys(value, initialPlan())) return false;
  for (const [key, choices] of Object.entries(options)) {
    if (key !== 'role' && key !== 'evidence' && !choices.some(c => c === value[key])) return false;
  }
  if (!['independentEffect', 'compatible', 'multi', 'simpleStructure'].every(k => typeof value[k] === 'boolean')) return false;
  if (!['population', 'instrumentId', 'recruitmentSource'].every(k => typeof value[k] === 'string' && referenceValid(value[k]))) return false;
  if (typeof value.itemMap !== 'string' || value.itemMap.length > 500 || /[^0-9۰-۹٠-٩ ,،;؛]/u.test(value.itemMap) ||
      typeof value.categories !== 'string' || !/^\d{0,2}$/.test(value.categories)) return false;
  const { evidence, objectives, recruitment } = value;
  if (!Array.isArray(evidence) || evidence.some(e => !options.evidence.includes(e)) ||
      new Set(evidence).size !== evidence.length || (evidence.includes('none') && evidence.length > 1)) return false;
  if (!validDraft(recruitment, 'recruitment') || recruitment.available || recruitment.entries.required?.text) return false;
  if (!Array.isArray(objectives) || !objectives.length || objectives.length > MAX_OBJECTIVES) return false;
  if (value.multi !== (objectives.length > 1)) return false;
  return objectives.every(item => {
    if (!sameKeys(item, objective())) return false;
    const { goal, role, choice, confirmed, draft, reference, topic } = item;
    if (typeof confirmed !== 'boolean' || typeof reference !== 'string' || !referenceValid(reference) ||
        typeof topic !== 'string' || !referenceValid(topic) || !options.role.some(x => x === role)) return false;
    if (goal === 15 || (goal !== null && !goals.some(x => x === goal))) return false;
    if (typeof choice !== 'string' || (choice && !goals.some(g => g === goal && matches(g, choice)))) return false;
    return isMethod(choice) ? validDraft(draft, choice) : draft === null;
  });
}
export function savePlan(plan: Plan) {
  if (!validPlan(plan)) return null;
  const body = JSON.stringify({ format: 'sample-sizer/project', version: 1, plan }, null, 2);
  return new TextEncoder().encode(body).length <= PROJECT_BYTES ? body : null;
}
export function loadPlan(bytes: Uint8Array): Plan | null {
  const raw = parseDocument(bytes, PROJECT_BYTES, 9, true);
  return sameKeys(raw, { format: '', version: 1, plan: {} }) && raw.format === 'sample-sizer/project' &&
    raw.version === 1 && validPlan(raw.plan) ? raw.plan : null;
}

// Compare every key and value to a fresh local execution. Never display the
// imported payload or let a result file change the current study or its flags.
function identical(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true;
  if (!expected || typeof expected !== 'object' || !sameKeys(actual, expected)) return false;
  return Object.entries(expected).every(([key, value]) => identical(value, actual[key]));
}
export async function checkReturn(spec: Packet, bytes: Uint8Array): Promise<RunRecord | null> {
  const supplied = parseDocument(bytes, MAX_BYTES, 6);
  if (!supplied) return null;
  const local = await execute(spec);
  return local.manifest.run === 'COMPLETED' && identical(local, supplied) ? local : null;
}

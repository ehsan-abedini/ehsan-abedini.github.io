import { numberFromText } from './draft.ts';
import { review, runPlan, type PlanRun } from './plan.ts';
import { keysFor, type Field } from '../scientific-core/registry.ts';

export function allRecords(run: PlanRun) {
  return run.invitations ? [...run.records, run.invitations] : run.records;
}
export function scenarioFields(run: PlanRun) {
  const drafts = run.plan.objectives.map(o => o.draft);
  if (run.plan.fieldwork === 'plan') drafts.push(run.plan.recruitment);
  return drafts.flatMap((draft, index) => draft ? keysFor(draft.method)
    .filter(key => index < run.records.length || key !== 'required')
    .map(key => ({ index, key, before: draft.entries[key]!.text })) : []);
}
export type Comparison = {
  run: PlanRun; index: number; key: Field; before: string; after: string;
};
// Only one input varies. Re-run every gate and re-derive downstream counts;
// never compare arbitrary projects, or replace the original run in place.
export async function compare(run: PlanRun, position: number, after: string): Promise<Comparison | null> {
  const field = scenarioFields(run)[position];
  if (!field || !after.trim() || after.length > 360 || numberFromText(after) === numberFromText(field.before)) return null;
  const plan = structuredClone(run.plan);
  const draft = field.index === plan.objectives.length ? plan.recruitment : plan.objectives[field.index].draft;
  if (!draft) return null;
  draft.entries[field.key] = { text: after, origin: 'sensitivity' };
  if (review(plan).issues.length) return null;
  const next = await runPlan(plan);
  return next ? { run: next, ...field, after } : null;
}

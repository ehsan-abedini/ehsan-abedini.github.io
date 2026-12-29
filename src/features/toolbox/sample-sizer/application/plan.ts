import { numberFromText, prepare, start, type Draft } from './draft.ts';
import { makeStudy, packet, type Packet } from '../scientific-core/contracts.ts';
import { execute, type RunRecord } from '../scientific-core/execute.ts';
import { methods, type Method } from '../scientific-core/registry.ts';

// The first 12 entries describe research questions. Discovery, feasibility
// and multi-objective planning change the workflow, not the estimand.
export const routes = {
  1: ['srs-fpc', 'wilson', 'mean-z', 'cluster-mean'],
  2: ['two-means'], 3: ['paired-z'], 4: ['pearson-r', 'latent-correlation'],
  5: ['indirect-delta', 'combined'], 6: ['rare-union', 'efa'],
  7: ['rare-union', 'latent-correlation', 'sem-exact', 'agreement'],
  8: ['efa', 'latent-correlation', 'sem-exact', 'close-fit'],
  9: ['sem-exact', 'latent-correlation', 'close-fit', 'combined'],
  10: ['calibration-oe'], 11: ['logrank'], 12: ['agreement'],
  13: ['discover'], 14: ['recruitment', 'cluster-mean', 'mean-z', 'wilson', 'srs-fpc'], 15: ['multiple'],
} as const;
export type Goal = keyof typeof routes;
export const goals = Object.keys(routes).map(Number) as Goal[];
export type Choice = (typeof routes)[Goal][number] | 'other' | '';
export const analysisGoals: Goal[] = goals.filter(g => g !== 13 && g !== 15);
export const options = {
  mode: ['guided', 'expert', 'review'],
  stage: ['', 'planned', 'feasibility', 'after-pilot', 'ongoing', 'completed', 'existing'],
  seen: ['', 'yes', 'no'],
  decision: ['', 'size', 'available', 'compare', 'precision', 'detectable', 'pilot', 'review', 'future'],
  evidence: ['paper', 'pilot', 'historical', 'secondary', 'frame', 'theory', 'expert', 'none'],
  instrument: ['', 'none', 'new', 'established', 'translation', 'revised'],
  scale: ['', 'continuous', 'ordinal', 'binary', 'mixed'],
  sharing: ['', 'single', 'shared', 'separate', 'partial', 'adaptive'],
  sampling: ['', 'iid', 'finite', 'equal', 'unequal', 'stratified', 'multistage', 'convenience'],
  role: ['primary', 'co-primary', 'secondary', 'exploratory', 'prerequisite', 'operational', 'quality'],
  rule: ['', 'marginal', 'joint', 'any', 'hierarchy'],
  fieldwork: ['', 'skip', 'plan'],
  stopping: ['', 'fixed', 'waves', 'quota', 'outcomes'],
  measurement: ['', 'reflective', 'composite', 'score', 'undecided'],
  responses: ['', 'ordinal', 'continuous', 'binary', 'mixed'],
} as const;
type PickOption<K extends keyof typeof options> = (typeof options)[K][number];
export type Objective = {
  goal: Goal | null; choice: Choice; role: PickOption<'role'>; confirmed: boolean;
  draft: Draft | null; reference: string; topic: string;
};
export type Plan = {
  [K in Exclude<keyof typeof options, 'role' | 'evidence'>]: PickOption<K>
} & {
  population: string; instrumentId: string; itemMap: string; categories: string; simpleStructure: boolean;
  evidence: PickOption<'evidence'>[]; objectives: Objective[]; recruitment: Draft;
  independentEffect: boolean; compatible: boolean; multi: boolean; recruitmentSource: string;
};
export function objective(goal: Goal | null = null, choice: Choice = ''): Objective {
  return { goal, choice, role: 'primary', confirmed: false, reference: '', topic: '',
    draft: isMethod(choice) ? start(choice) : null };
}
export function isMethod(choice: string): choice is Method { return Object.hasOwn(methods, choice); }
export function initialPlan(mode: Plan['mode'] = 'guided'): Plan {
  return { mode, stage: '', seen: '', decision: mode === 'review' ? 'available' : '', evidence: [],
    instrument: '', scale: '', sharing: '', sampling: '', rule: '', fieldwork: '', multi: false,
    stopping: '', population: '', instrumentId: '', measurement: '', responses: '', itemMap: '', categories: '', simpleStructure: false,
    independentEffect: false, compatible: false, objectives: [objective()], recruitment: start('recruitment'), recruitmentSource: '' };
}
export function matches(goal: Goal | null, choice: string) {
  return goal !== null && (routes[goal].some(id => id === choice) || (choice === 'other' && analysisGoals.includes(goal)));
}

// Entry actions are not statistical methods. Resolve them to concrete questions
// before running. Never infer a study model from a discovery answer alone.
export function selectGoal(plan: Plan, index: number, goal: Goal | null): Plan {
  if (goal === 15) {
    const objectives = plan.objectives.length > 1 ? plan.objectives : [...plan.objectives, { ...objective(), role: 'secondary' as const }];
    return { ...plan, objectives, multi: true, sharing: '', compatible: false, rule: '' };
  }
  const next = { ...objective(goal, goal === 13 ? 'discover' : ''), role: plan.objectives[index].role, topic: plan.objectives[index].topic };
  return { ...plan, compatible: false, independentEffect: false,
    objectives: plan.objectives.map((o, i) => i === index ? next : o) };
}
export function referenceValid(text: string) {
  return text.length <= 160 && !/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069\ufffe\uffff]/u.test(text);
}
function hasEvidence(p: Plan, draft: Draft, source: string) {
  if (!referenceValid(source)) return false;
  if (!Object.values(draft.entries).some(entry => entry.text.trim() && entry.origin === 'estimate')) return true;
  return !!source.trim() && p.evidence.some(e => e !== 'none');
}
export function sampleFor(method: Method) {
  return method === 'cluster-mean' ? 'equal' : method === 'srs-fpc' ? 'finite' : 'iid';
}
export const MAX_OBJECTIVES = 8;
export type IssueCode = 'population' | 'model' | 'structure' | 'stopping' | 'capacity' | 'stage' | 'interim' | 'posthoc' | 'decision' | 'aim' | 'confirm' | 'instrument' |
  'scale' | 'sharing' | 'sampling' | 'incompatible' | 'inputs' | 'invalid' | 'available' | 'power' | 'role' |
  'multi' | 'joint' | 'compatible' | 'sharedCount' | 'externalSource' | 'externalEvidence' | 'unit' | 'fieldwork' | 'invites' | 'invitationScope' | 'case' | 'unsupported' | 'efa' |
  'source' | 'evidence' | 'closeFit' | 'discovery' | 'reviewMode' | 'questionnaire';
export type Issue = { step: number; code: IssueCode; index?: number };

// Item numbers are consecutive 1..p; semicolons separate disjoint factors.
// This is a continuous simple-structure CFA with unit factor variances, free
// loadings, uniquenesses and all interfactor correlations. Not a general SEM.
export function factorMap(text: string) {
  if (!text.trim() || text.length > 500 || /[^0-9۰-۹٠-٩ ,،;؛]/u.test(text)) return null;
  const groups = text.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15)).split(/[;؛]/)
    .map(group => group.trim().split(/[,،\s]+/).map(s => /^[1-9]\d?$|^100$/.test(s) ? Number(s) : NaN));
  const items = groups.flat(), p = items.length, k = groups.length;
  if (p > 100 || groups.some(g => g.length < 3) || new Set(items).size !== p || items.some(i => !(i <= p))) return null;
  const free = 2 * p + k * (k - 1) / 2;
  return { groups, p, free, df: p * (p + 1) / 2 - free };
}

export function review(p: Plan) {
  const issues: Issue[] = [], packets: Packet[] = [];
  const flag = (step: number, code: IssueCode, index?: number) => issues.push({ step, code, index });
  const multiple = p.objectives.length > 1;
  const retrospective = p.stage === 'completed' || p.stage === 'existing';
  if (!p.stage || !p.decision) flag(2, 'stage');
  if (!p.evidence.length || (p.evidence.includes('none') && p.evidence.length !== 1)) flag(2, 'evidence');
  if (p.mode === 'review' && !['available', 'precision', 'review'].includes(p.decision)) flag(2, 'reviewMode');
  if (p.stage === 'ongoing' && p.seen !== 'no') flag(2, 'interim');
  if (retrospective && !['available', 'precision', 'future', 'review'].includes(p.decision)) flag(2, 'posthoc');
  if (p.decision === 'detectable') flag(2, 'decision');
  if (p.multi !== multiple || p.objectives.length > MAX_OBJECTIVES || !p.objectives.length) flag(3, 'multi');
  if (!p.instrument || (p.instrument !== 'none' && !p.scale)) flag(4, 'instrument');
  if (multiple ? !['shared', 'separate'].includes(p.sharing) : p.sharing !== 'single') flag(5, 'sharing');
  if (!p.population.trim() || !referenceValid(p.population)) flag(7, 'population');
  const model = factorMap(p.itemMap);
  if (p.instrument && p.instrument !== 'none') {
    if (!p.instrumentId.trim() || !referenceValid(p.instrumentId) || !p.responses || !p.measurement || p.measurement === 'undecided' ||
        (p.responses === 'ordinal' && !/^(?:[3-9]|[1-9]\d)$/.test(p.categories))) flag(4, 'instrument');
    if (p.measurement === 'reflective' && (!p.simpleStructure || !model)) flag(6, 'structure');
  }
  if (!p.sampling) flag(7, 'sampling');
  if (multiple && p.rule !== 'marginal') flag(9, 'joint');
  if (multiple && !p.compatible) flag(9, 'compatible');
  if (!p.objectives.some(o => o.role === 'primary' || o.role === 'co-primary')) flag(9, 'role');
  if (!p.fieldwork) flag(10, 'fieldwork');
  if (p.fieldwork === 'plan') {
    if (p.recruitment.method !== 'recruitment' || p.recruitment.available || p.recruitment.entries.required?.text) flag(10, 'invites');
    if (!['iid', 'finite'].includes(p.sampling) || p.sharing === 'separate' || (retrospective && p.decision !== 'future')) flag(10, 'invitationScope');
    if (p.stopping !== 'fixed') flag(10, 'stopping');
    if (!hasEvidence(p, p.recruitment, p.recruitmentSource)) flag(10, 'source');
    const recruitment = prepare(p.recruitment);
    if (typeof recruitment === 'string' || (['response', 'capacity', 'assurance'] as const).some(key =>
      recruitment.study.inputs[key]?.value == null)) flag(10, 'invites');
  }
  p.objectives.forEach(({ goal, choice, confirmed, draft, reference, topic }, index) => {
    if (!referenceValid(topic)) flag(3, 'aim', index);
    if (choice === 'combined') return flag(6, 'case', index);
    if (!matches(goal, choice)) return flag(3, 'aim', index);
    if (choice === 'discover') return flag(3, 'discovery', index);
    if (choice === 'multiple') return flag(3, 'multi', index);
    if (choice === 'close-fit') return flag(6, 'closeFit', index);
    if (choice === 'efa') return flag(6, 'efa', index);
    if (!draft || draft.method !== choice) return flag(3, 'unsupported', index);
    if (!confirmed) flag(3, 'confirm', index);
    const method = draft.method, protocol = methods[method];
    if (p.sampling && sampleFor(method) !== p.sampling) flag(7, 'incompatible', index);
    if (!hasEvidence(p, draft, reference)) flag(8, 'source', index);
    if ((goal === 6 && p.instrument !== 'new') || (goal === 7 && !['translation', 'established', 'revised'].includes(p.instrument)) ||
        (goal === 8 && p.instrument === 'none')) flag(4, 'questionnaire', index);
    const categorical = ['srs-fpc', 'wilson', 'calibration-oe'].includes(method);
    if (method === 'rare-union' ? (p.instrument === 'none' || !['binary', 'ordinal'].includes(p.scale)) :
        (p.instrument !== 'none' && !['recruitment', 'logrank'].includes(method) && p.scale !== (categorical ? 'binary' : 'continuous'))) flag(4, 'scale', index);
    if (p.decision === 'precision' && protocol.direction !== '<=') flag(2, 'decision', index);
    if (method === 'recruitment' && (p.stopping !== 'fixed' || (retrospective && p.decision !== 'future'))) flag(10, 'stopping', index);
    if ((retrospective || p.stage === 'ongoing') && protocol.criterion === 'test-power') {
      if (!p.evidence.some(e => e !== 'none') && !issues.some(i => i.code === 'externalEvidence')) flag(2, 'externalEvidence');
      if (!reference.trim() && !issues.some(i => i.code === 'source' && i.index === index)) flag(8, 'externalSource', index);
      if (!p.independentEffect && !issues.some(i => i.code === 'power')) flag(8, 'power');
    }
    if (multiple && (protocol.unit !== 'respondents' || p.sampling !== 'iid')) flag(9, 'unit', index);
    if (p.fieldwork === 'plan' && protocol.unit !== 'respondents') flag(10, 'invitationScope', index);
    const request = prepare(draft);
    if (typeof request === 'string') return flag(8, 'invalid', index);
    const values = request.study.inputs;
    if (p.fieldwork === 'plan' && method === 'srs-fpc' && (numberFromText(p.recruitment.entries.capacity?.text ?? '') ?? 0) > (values.population?.value ?? Infinity)) flag(10, 'capacity', index);
    if (p.instrument !== 'none') {
      if (['latent-correlation', 'sem-exact'].includes(method)) {
        if (p.measurement !== 'reflective' || p.responses !== 'continuous' || !model ||
            (method === 'latent-correlation' ? model.groups.length !== 2 || model.groups.some(g => g.length !== values.indicators?.value) :
              model.p !== values.variables?.value || model.df !== values.df?.value)) flag(6, 'model', index);
      } else if (method === 'rare-union') {
        if (p.responses !== p.scale || (p.measurement === 'reflective' && model?.p !== values.items?.value)) flag(6, 'model', index);
      } else if (p.measurement === 'reflective') flag(6, 'model', index);
    }
    if (Object.values(values).some(i => i.value === null)) flag(8, 'inputs', index);
    if ((['available', 'precision', 'review'].includes(p.decision) || (goal === 14 && method !== 'recruitment')) && request.request.available === null) flag(8, 'available', index);
    packets.push(request);
  });
  if (multiple && p.sharing === 'shared' && packets.length === p.objectives.length) {
    const mismatch = packets.findIndex(r => r.request.available !== packets[0].request.available);
    if (mismatch !== -1) flag(8, 'sharedCount', mismatch);
  }
  const state = issues.some(i => i.code === 'case') ? 'INSUFFICIENT_INFORMATION' :
    issues.some(i => ['unsupported', 'closeFit', 'efa', 'joint', 'incompatible', 'unit'].includes(i.code)) ? 'ENGINE_UNSUPPORTED' :
    issues.length ? 'INSUFFICIENT_INFORMATION' : 'READY_FOR_EXPERIMENT';
  return { state, issues: issues.sort((a, b) => a.step - b.step), packets: issues.length ? [] : packets };
}

export type PlanRun = {
  plan: Plan; records: RunRecord[]; invitations: RunRecord | null;
  // A resource count, never a joint success probability or a recommendation.
  respondents: number | null; recommendationAllowed: false;
};
export async function runPlan(input: Plan): Promise<PlanRun | null> {
  const plan = structuredClone(input);
  const { packets, issues } = review(plan);
  if (issues.length || !packets.length) return null;
  const records = await Promise.all(packets.map(execute));
  const result: PlanRun = { plan, records, invitations: null, respondents: null, recommendationAllowed: false };
  const counts: number[] = [];
  for (const record of records) {
    if (record.result.state !== 'BOUNDARY_CHECKED' || record.manifest.executed?.unit !== 'respondents') return result;
    counts.push(record.result.n);
  }
  const n = plan.sharing === 'separate' ? counts.reduce((sum, x) => sum + x, 0) : Math.max(...counts);
  result.respondents = n;
  if (plan.fieldwork === 'plan') {
    const spec = prepare(plan.recruitment);
    if (typeof spec === 'string') return null;
    const study = makeStudy('recruitment');
    // A derived target is a scenario, not an independently observed count.
    study.inputs = { ...spec.study.inputs, required: { value: n, origin: 'sensitivity' } };
    result.invitations = await execute(packet(study, null));
  }
  return result;
}

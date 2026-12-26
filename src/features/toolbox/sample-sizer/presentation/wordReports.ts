import { factorMap, type PlanRun } from '../application/plan.ts';
import { allRecords, type Comparison } from '../application/scenarios.ts';
import { keysFor } from '../scientific-core/registry.ts';
import { labels } from './labels.ts';
import { planCopy } from './planCopy.ts';
import { boundary, reportCopy, resources, type Replay, type Template } from './report.ts';
import { wordDocument } from './wordDocument.ts';

type ReportInput = { fa: boolean; run: PlanRun; variants: Comparison[]; replays: Replay[]; includeText: boolean };

// Reports are projections of a run snapshot, never inputs to execution or verification.
export function makeReport(kind: Template, { fa, run, variants, replays, includeText }: ReportInput) {
  const { text, table, equation, finish } = wordDocument(fa);
  const copy = labels(fa);
  const { t } = copy;
  const words = reportCopy(fa);
  const { label, goal } = planCopy(fa);
  const { plan } = run;
  const baseline = allRecords(run);
  const short = kind === 'proposal';
  const audit = kind === 'verification';
  const caption = (i: number) => i === run.records.length ? words.recruitment : `${words.objective} ${i + 1}`;
  const header = [t('Parameter', 'پارامتر'), t('Value', 'مقدار')];
  const heading = (value: string) => text(value, 'Heading1');
  const note = (value: string) => text(value, 'Note');
  const flag = (value: string) => text(value, 'Alert');
  note(t('Questionnaire & SEM Sample Sizer', 'تعیین حجم نمونه برای پرسشنامه و مدل‌سازی معادلات ساختاری'));
  text(words.title[kind], 'Title');
  flag(copy.notice);
  note('PENDING_VALIDATION    •    recommendationAllowed: false');
  if (baseline.some(r => r.verification.containsExample)) flag(copy.example);
  text(words.pass);
  if (!includeText) note(t('Free-text descriptions and citations omitted for privacy.', 'شرح‌های متنی و ارجاعات برای حفظ حریم خصوصی حذف شده‌اند.'));
  else text(`${t('Target population and unit', 'جامعه و واحد هدف')}: ${plan.population}`);

  if (short) {
    text([label[plan.stage], label[plan.decision], label[plan.sampling], label[plan.sharing]].join(' · '));
    if (plan.instrument !== 'none') text([label[plan.instrument], label[plan.measurement], label[plan.scale], includeText && plan.instrumentId].filter(Boolean).join(' · '));
  } else {
    heading(t('Study design', 'طرح پژوهش'));
    const design = [
      [t('Stage and decision', 'مرحله و تصمیم'), `${label[plan.stage]} · ${label[plan.decision]}`],
      [t('Sampling and overlap', 'نمونه‌گیری و اشتراک افراد'), `${label[plan.sampling]} · ${label[plan.sharing]}`],
      [t('Evidence declared', 'شواهد اعلام‌شده'), plan.evidence.map(e => e === 'expert' ? t('Expert judgment', 'نظر متخصص') : label[e]).join(' · ')],
      [t('Questionnaire', 'پرسشنامه'), label[plan.instrument]],
    ];
    if (plan.instrument !== 'none') {
      if (includeText) design.push([t('Instrument and version', 'ابزار و نسخه'), plan.instrumentId]);
      design.push([t('Item responses', 'پاسخ گویه‌ها'), `${label[plan.responses]} ${plan.responses === 'ordinal' ? plan.categories : ''}`],
        [t('Measurement and analysis scale', 'مدل اندازه‌گیری و مقیاس تحلیل'), `${label[plan.measurement]} · ${label[plan.scale]}`]);
    }
    if (plan.stage === 'ongoing') design.push([t('Interim results examined', 'مشاهدهٔ نتایج بین‌مرحله‌ای'), label[plan.seen]]);
    if (plan.independentEffect) design.push([t('External planning effect', 'اثر مستقل از نتایج مطالعه'), t('Declared by user', 'به اظهار کاربر')]);
    if (plan.multi) design.push([t('Success rule', 'قاعدهٔ موفقیت'), label[plan.rule]]);
    design.push([t('Recruitment', 'جذب'), label[plan.fieldwork]]);
    if (plan.fieldwork === 'plan' || plan.objectives.some(o => o.choice === 'recruitment')) design.push([t('Stopping rule', 'قاعدهٔ توقف'), label[plan.stopping]]);
    table(header, design);
    const model = plan.measurement === 'reflective' && factorMap(plan.itemMap);
    if (model) {
      note(model.groups.map((g, i) => `F${i + 1}: ${g.join(', ')}`).join('   /   '));
      if (plan.responses === 'continuous') note(`p = ${model.p}   •   free = ${model.free}   •   df = ${model.df}`);
      note(t('Simple structure. Parameter counting does not establish identification.', 'ساختار ساده است. شمارش پارامترها شناسایی مدل را ثابت نمی‌کند.'));
    }
  }
  if (audit) {
    heading(t('Replay protocol', 'شیوهٔ بازاجرا'));
    text(words.replayHint);
    note(t('Compare the full normalized record in step 13. SHA-256 covers the UTF-8 JSON of the normalized request, including input origins, not the study text, output, or edited document. It is not a signature.', 'کل پروندهٔ نرمال‌شده را در مرحلهٔ ۱۳ مقایسه کنید. SHA-256 مربوط به JSON درخواست نرمال‌شده با کدگذاری UTF-8 و شامل منشأ ورودی‌هاست؛ متن مطالعه، خروجی و سند ویرایش‌شده را پوشش نمی‌دهد و امضا نیست.'));
  }
  for (const [i, record] of baseline.entries()) {
    const { specification, manifest, result, verification } = record;
    const executed = manifest.executed;
    const objective = plan.objectives[i];
    const role = objective?.role === 'secondary' ? t('Secondary', 'فرعی') : objective && label[objective.role];
    heading([caption(i), role, includeText && objective?.topic].filter(Boolean).join(' · '));
    if (objective?.goal && !short) text(`GOAL-${String(objective.goal).padStart(2, '0')} · ${goal[objective.goal]}`, 'Note', fa, true);
    if (!specification || !executed) { flag(`${result.state} · ${copy.state[result.state]}`); continue; }
    const { method, inputs } = specification.study;
    const info = copy.method[method];
    const ref = objective ? objective.reference : plan.recruitmentSource;
    text(`${info.title} · ${info.criterion}`, 'Heading2');
    text(`${executed.engine}   /   ${method}   /   ${executed.criterion} ${executed.direction} ${executed.target}`, 'Note', false, true);
    const values = keysFor(method).map(key => {
      const input = inputs[key]!;
      const origin = !objective && key === 'required' ? t('Derived scenario', 'سناریوی مشتق‌شده') : copy.origin[input.origin];
      return [audit ? key : copy.fields[key], String(input.value), audit ? input.origin : origin];
    });
    if (short) {
      note(values.map(([field, value, origin]) => `${field}: ${value} (${origin})`).join(' · '));
    } else {
      equation(info.formula);
      table([...header, t('Origin', 'منشأ')], values, [4510, 2160, 2770]);
    }
    if (includeText && ref) note(`${t('Cited by user', 'منبع اعلام‌شده')}: ${ref}`);
    if (result.state === 'BOUNDARY_CHECKED') {
      text(`${t('Conditional boundary', 'مرز مشروط')}: ${boundary(record, fa)}`, 'Heading2');
      if (!short) {
        const rows = [[`n = ${result.n}`, String(result.achieved)]];
        if (result.previous !== null) rows.unshift([`n = ${result.n - 1}`, String(result.previous)]);
        else note(t('Lower search limit; no smaller count tested.', 'حد پایین جست‌وجو؛ تعداد کمتری بررسی نشد.'));
        if (result.atAvailable !== null) rows.push([`${copy.available}: ${specification.request.available}`, String(result.atAvailable)]);
        table([copy.unit[executed.unit], info.criterion], rows);
        if (result.discrepancy !== undefined) note(`F₀ = ${result.discrepancy}`);
        if (result.expectedInvitations !== undefined) note(`${copy.division}: ${result.expectedInvitations}`);
      }
    } else flag(`${result.state} · ${copy.state[result.state]}`);
    note(info.scope);
    if (audit) {
      text(`${record.format} v${record.version}   /   ${manifest.run}   /   ${result.state}   /   ${verification.assessment}`, 'Data', false);
      note(`available = ${specification.request.available}   •   unit = ${executed.unit}   •   guard = ${executed.absoluteGuard}   •   limit = ${executed.searchLimit}`);
      note(`SHA-256: ${manifest.requestSha256}`);
      note(`node independent-runner/analytic.ts < sample-sizer-request-${i + 1}.json > record-${i + 1}.json`);
      text(`${t('Record comparison', 'تطبیق پرونده')}: ${words.replay[replays[i] ?? 'none']}`);
    }
  }
  for (const line of resources(run, fa)) text(line);
  if (!short || variants.length) heading(words.sensitivity);
  if (!variants.length) note(t('No alternatives tested. Results are conditional on the stated inputs; uncertainty in estimates was not propagated.', 'حالت جایگزین بررسی نشده است. نتایج به ورودی‌ها مشروط‌اند و عدم‌قطعیت برآوردها در محاسبه انتشار نیافته است.'));
  else {
    text(words.sensitivityHint, 'Note', fa, true);
    for (const [j, variant] of variants.entries()) {
      const { index, key, before, after } = variant;
      const change = `${before} → ${after}`;
      text(`S${j + 1} · ${caption(index)} · ${copy.fields[key]}: ${fa ? `\u200e${change}\u200e` : change}`, 'Heading2');
      const next = allRecords(variant.run);
      // Put the available count and its assessment on their own line. A soft
      // wrap between the brackets and PASS/FAIL is ambiguous in RTL cells.
      const rows = Array.from({ length: Math.max(baseline.length, next.length) }, (_, k) => [
        caption(k), boundary(baseline[k], fa).split(' · '), boundary(next[k], fa).split(' · '),
      ]);
      table([t('Check', 'بررسی'), words.baseline, `S${j + 1}`], rows, [2200, 3620, 3620]);
      for (const line of resources(variant.run, fa)) note(line);
      if (audit) next.forEach((r, k) => note(`S${j + 1}.${k + 1}   /   ${r.result.state}   /   ${r.verification.assessment}   /   SHA-256: ${r.manifest.requestSha256 ?? '—'}`));
    }
  }
  note(words.edit);
  return finish();
}

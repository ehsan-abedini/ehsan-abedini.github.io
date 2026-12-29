import type { PlanRun } from '../application/plan.ts';
import type { RunRecord } from '../scientific-core/execute.ts';
import { keysFor, methods } from '../scientific-core/registry.ts';
import { labels } from './labels.ts';

export const templates = ['proposal', 'methods', 'verification'] as const;
export type Template = typeof templates[number];
export type Replay = 'none' | 'match' | 'rejected';

export function reportCopy(fa: boolean) {
  const { t } = labels(fa);
  return {
    title: {
      proposal: t('Proposal summary', 'خلاصهٔ پروپوزال'),
      methods: t('Detailed methodological report', 'گزارش تفصیلی روش‌شناسی'),
      verification: t('Reproducibility and verification appendix', 'پیوست بازتولیدپذیری و راستی‌آزمایی'),
    },
    objective: t('Objective', 'هدف'), recruitment: t('Derived invitation plan', 'برنامهٔ دعوت بر اساس تعداد پاسخ هدف'),
    baseline: t('Baseline', 'حالت پایه'), sensitivity: t('Sensitivity scenarios', 'سناریوهای حساسیت'),
    sensitivityHint: t('Vary one assumption at a time, up to three alternatives. Each run recalculates dependent targets. These are conditional comparisons, not uncertainty intervals.', 'هر بار یک مفروضه را تغییر دهید؛ حداکثر سه حالت جایگزین. اهداف وابسته دوباره محاسبه می‌شوند. این مقایسه‌ها مشروط‌اند و فاصلهٔ عدم‌قطعیت نیستند.'),
    pass: t('PASS refers only to the available count and criterion in that run. It does not validate a method or study.', 'PASS فقط به تعداد موجود و معیار همان اجرا مربوط است و اعتبار روش یا مطالعه را تأیید نمی‌کند.'),
    edit: t('This Word document is editable. Manual edits cannot update or certify the saved results. Change the inputs and run again to revise results.', 'سند Word قابل ویرایش است. ویرایش دستی نتایج ثبت‌شده را تغییر یا تأیید نمی‌کند. برای اصلاح نتیجه، ورودی را تغییر دهید و دوباره اجرا کنید.'),
    optIn: t('Include free text: population, topics, instrument name and cited sources', 'متن‌های واردشده شامل جامعه، موضوع، نام ابزار و منابع ذکرشده را در گزارش درج کن'),
    replayHint: t('Run the request with Node 24 from the project root. Compare one returned JSON record at a time. This repeats the same engine in another process, not an independent statistical validation.', 'درخواست را در پوشهٔ اصلی پروژه با Node 24 اجرا و هر بار یک پروندهٔ JSON برگشتی را تطبیق دهید. این تکرار همان موتور در فرایندی جداگانه است، نه اعتبارسنجی آماری مستقل.'),
    replay: { none: t('Not compared', 'تطبیق انجام نشده است'), match: t('Exact record match on local rerun', 'تطبیق کامل با اجرای مجدد محلی'),
      rejected: t('Unreadable or mismatched record; not accepted', 'پرونده ناخوانا یا نامنطبق است؛ پذیرفته نشد') },
  };
}

export function countContext(record: RunRecord, fa: boolean) {
  const { specification, result } = record;
  if (!specification || result.state !== 'BOUNDARY_CHECKED') return '';
  const { method, inputs } = specification.study;
  const { t } = labels(fa);
  const factor = method === 'two-means' ? 2 : method === 'rare-union' ? inputs.groups?.value :
    method === 'cluster-mean' ? inputs.clusterSize?.value : null;
  if (!factor) return '';
  const text = method === 'cluster-mean' ? t('People across equal clusters', 'کل افراد در خوشه‌های هم‌اندازه') :
    method === 'two-means' ? t('Total for two equal groups', 'مجموع دو گروه هم‌اندازه') :
      t('Total if equal groups are disjoint', 'مجموع در صورت مجزا و هم‌اندازه بودن گروه‌ها');
  // Keep the equation in one LTR run in RTL text, including Word and TXT.
  const equation = `${result.n} × ${factor} = ${result.n * factor}`;
  return `${text}: ${fa ? `\u200e${equation}\u200e` : equation}`;
}

export function boundary(record: RunRecord | undefined, fa: boolean) {
  const copy = labels(fa);
  if (!record) return copy.t('Not run', 'اجرا نشد');
  const { result, manifest, verification } = record;
  if (result.state !== 'BOUNDARY_CHECKED' || !manifest.executed) return copy.state[result.state];
  const assessment = result.atAvailable === null ? '' : ` · ${copy.available}: ${record.specification?.request.available} (${verification.assessment})`;
  const context = countContext(record, fa);
  return `${result.n} ${copy.unit[manifest.executed.unit]}${context ? ` · ${context}` : ''}${assessment}`;
}

export function resources(run: PlanRun, fa: boolean) {
  const { t, unit } = labels(fa);
  const lines: string[] = [];
  if (run.plan.multi) {
    const rule = run.plan.sharing === 'shared' ? t('Maximum for one shared sample', 'بیشینه برای یک نمونهٔ مشترک') : t('Sum for disjoint samples', 'جمع برای نمونه‌های مجزا');
    lines.push(`${rule}: ${run.respondents === null ? '—' : `${run.respondents} ${unit.respondents}`}`,
      t('Counts cover all marginal targets, regardless of role. No joint power, multiplicity adjustment or recommendation.', 'شمارش شامل تمام معیارهای حاشیه‌ای، فارغ از نقش هدف است. توان مشترک و تصحیح تعدد آزمون محاسبه نشده و توصیه‌ای صادر نمی‌شود.'));
  }
  if (run.plan.fieldwork === 'plan') lines.push(run.invitations
    ? t('The response target is derived from the checked boundaries. The invitation model does not correct selection bias.', 'تعداد پاسخ هدف از مرزهای بررسی‌شده به دست آمده است. مدل دعوت سوگیری انتخاب را تصحیح نمی‌کند.')
    : t('Invitation calculation skipped: no complete respondent boundary.', 'محاسبهٔ دعوت انجام نشد؛ مرز پاسخ‌دهندگان کامل نیست.'));
  return lines;
}

export function narrative(record: RunRecord, fa: boolean) {
  const { specification, result, manifest, verification } = record;
  const copy = labels(fa);
  const { t } = copy;
  const lines = [t('Sample size planner', 'برآورد حجم نمونه'), copy.notice,
    `${copy.state[result.state]} [${result.state}]`];
  if (!specification) return lines.join('\n');
  const { study, request } = specification;
  const protocol = methods[study.method];
  const info = copy.method[study.method];
  const unit = copy.unit[protocol.unit];
  lines.push('', `${info.title} [${study.method}]`, info.scope, `${info.criterion}: ${info.formula}`);
  if (verification.containsExample) lines.push(copy.example);
  for (const key of keysFor(study.method)) {
    const input = study.inputs[key]!;
    lines.push(`${copy.fields[key]}: ${input.value ?? '—'} (${copy.origin[input.origin]})`);
  }
  if (request.available !== null) lines.push(`${copy.available}: ${request.available} ${unit}`);
  if (result.state === 'INSUFFICIENT_INFORMATION') {
    lines.push(t('Missing', 'داده‌های لازم') + ': ' + result.missing.map(key => copy.fields[key]).join(fa ? '، ' : ', '));
  }
  if (manifest.executed) {
    const { target, direction, absoluteGuard, searchLimit } = manifest.executed;
    lines.push('', `${info.criterion}: ${direction} ${target}`, `${t('Search ceiling', 'سقف محاسباتی جست‌وجو')}: ${searchLimit}`,
      `${t('Absolute tolerance', 'تلرانس مطلق')}: ${absoluteGuard}`);
  }
  if (result.state === 'BOUNDARY_CHECKED') {
    const { n, achieved, previous, atAvailable, meets, expectedInvitations, discrepancy } = result;
    lines.push(`${t('Boundary', 'مرز')}: ${n} ${unit}`, `n = ${n}: ${achieved}`);
    const context = countContext(record, fa);
    if (context) lines.push(context);
    if (previous !== null) lines.push(`n = ${n - 1}: ${previous}`);
    else lines.push(t('At lower search limit; no smaller count tested.', 'در حد پایین جست‌وجو؛ تعداد کمتر ارزیابی نشد.'));
    if (atAvailable !== null) lines.push(`${copy.available}: ${atAvailable} — ${meets ? copy.passes : copy.fails}`);
    if (expectedInvitations !== undefined) lines.push(`${copy.division}: ${expectedInvitations}`);
    if (discrepancy !== undefined) lines.push(`F₀ = ${discrepancy}`);
  }
  lines.push('', `${request.engine} · ${manifest.run} · ${verification.validation}`);
  if (manifest.requestSha256) lines.push(`SHA-256: ${manifest.requestSha256}`);
  return lines.join('\n');
}

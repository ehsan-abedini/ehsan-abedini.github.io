import { Info } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLanguage } from '../../../i18n/useLanguage';
import { fromPacket, prepare, start, type Draft } from './application/draft';
import { download, readRequest } from './application/files';
import { Assumptions } from './presentation/Assumptions';
import { CombinedReadiness } from './presentation/CombinedReadiness';
import { labels } from './presentation/labels';
import { RunSummary } from './presentation/RunSummary';
import type { Rejection } from './scientific-core/contracts';
import { execute, type RunRecord } from './scientific-core/execute';
import { ENGINE, LIMIT, methodIds, type Method } from './scientific-core/registry';
type Choice = Method | 'overall-fit' | 'combined' | '';

export default function QuickCheck({ openEffect, openPrecision }: { openEffect: () => void; openPrecision: () => void }) {
  const { isPersian: fa } = useLanguage();
  const copy = labels(fa);
  const { t } = copy;
  const [expert, setExpert] = useState(false);
  const [choice, setChoice] = useState<Choice>('');
  const [drafts, setDrafts] = useState<Partial<Record<Method, Draft>>>({});
  const [record, setRecord] = useState<RunRecord | null>(null);
  const [error, setError] = useState<Rejection | null>(null);
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const picker = useRef<HTMLInputElement>(null);
  const draft = choice && choice !== 'combined' && choice !== 'overall-fit' ? drafts[choice] ?? start(choice) : null;
  const request = draft && prepare(draft);
  const info = draft && copy.method[draft.method];
  const hasExample = draft && Object.values(draft.entries).some(entry => entry.origin === 'example');

  function invalidate() {
    generation.current++;
    setBusy(false);
    setRecord(null);
    setError(null);
  }
  const shortcuts: [Method, string][] = [
    ['srs-fpc', t('Proportion · finite population', 'نسبت در جامعهٔ محدود')],
    ['two-means', t('Two means', 'مقایسهٔ دو میانگین')],
    ['pearson-r', t('Pearson correlation', 'همبستگی پیرسون')],
    ['sem-exact', t('CFA / SEM · exact fit', 'برازش دقیق CFA / SEM')],
  ];
  function choose(next: Choice) {
    invalidate();
    setChoice(next);
  }
  function change(next: Draft) {
    invalidate();
    setChoice(next.method);
    setDrafts(previous => ({ ...previous, [next.method]: next }));
  }
  function replace(next: Draft) {
    const previous = drafts[next.method];
    if (previous && (previous.available || Object.values(previous.entries).some(entry => entry.text)) &&
        !window.confirm(`${copy.method[next.method].title}\n${t('Replace the current inputs for this method?', 'ورودی‌های فعلی این روش جایگزین شوند؟')}`)) return;
    change(next);
  }
  async function load(file: File) {
    invalidate();
    const id = generation.current;
    setBusy(true);
    const parsed = await readRequest(file);
    if (id !== generation.current) return;
    setBusy(false);
    if (typeof parsed === 'string') setError(parsed);
    else replace(fromPacket(parsed));
  }
  async function run() {
    invalidate();
    if (!request) return;
    if (typeof request === 'string') {
      setError(request);
      document.querySelector<HTMLElement>('.sz-quick-view input[aria-invalid="true"]')?.focus();
      return;
    }
    const id = generation.current;
    setBusy(true);
    const next = await execute(request);
    // Never restore an obsolete run after edits, imports or method changes.
    if (id !== generation.current) return;
    setBusy(false);
    setRecord(next);
    requestAnimationFrame(() => {
      if (id === generation.current) {
        const target = next.result.state === 'INSUFFICIENT_INFORMATION' ? `sz-${next.result.missing[0]}` : 'sz-summary';
        document.getElementById(target)?.focus();
      }
    });
  }

  return <>

      <section className="sz-panel" aria-label={t('Choose a design', 'انتخاب طرح')}>
        <div className="sz-actions justify-between">
          <h2 id="quick-heading" tabIndex={-1}>{expert ? t('Which method are you using?', 'از چه روشی استفاده می‌کنید؟') : t('What do you want to check?', 'چه چیزی را می‌خواهید بررسی کنید؟')}</h2>
          <div className="sz-switch" role="group" aria-label={t('Workflow', 'مسیر کار')}>
            <button type="button" aria-pressed={!expert} onClick={() => setExpert(false)}>{t('Guided', 'راهنمای گام‌به‌گام')}</button>
            <button type="button" aria-pressed={expert} onClick={() => setExpert(true)}>{t('Expert', 'تخصصی')}</button>
          </div>
        </div>
        {!choice && <div className="sz-actions sz-shortcuts">
          {shortcuts.map(([id, title]) => <button key={id} type="button" onClick={() => {
            choose(id);
            document.getElementById('sz-method')?.focus();
          }}>{title}</button>)}
        </div>}
        <select id="sz-method" value={choice} aria-label={expert ? t('Method', 'روش') : t('Goal', 'هدف')} onChange={event => choose(event.target.value as Choice)}>
          <option value="">{expert ? t('Browse all methods…', 'همهٔ روش‌ها…') : t('Browse all study questions…', 'همهٔ پرسش‌های پژوهش…')}</option>
          <optgroup label={t('Calculations', 'محاسبات')}>
            {methodIds.map(id => <option key={id} value={id}>{expert ? copy.method[id].title : copy.method[id].goal}</option>)}
          </optgroup>
          <optgroup label={t('Guidance only · no calculation', 'فقط راهنما، بدون محاسبه')}>
          <option value="overall-fit">{t('Test close CFA/SEM fit · guidance only', 'آزمون برازش نزدیک مدل CFA/SEM · فقط راهنما')}</option>
          <option value="combined">{t('Ordinal multigroup mediation in hospitals · readiness only', 'میانجی‌گری ترتیبی چندگروهی در بیمارستان‌ها · فقط بررسی آمادگی')}</option>
          </optgroup>
        </select>
        {choice !== 'combined' && choice !== 'overall-fit' && <div className="sz-tools">
          <button type="button" id="sz-effect" disabled={busy} onClick={openEffect}><strong>{t('Minimum detectable effect', 'حداقل اثر قابل تشخیص')}</strong>
            <span className="sz-hint">{t('Fixed count and target power', 'تعداد ثابت و توان هدف')}</span></button>
          <button type="button" id="sz-precision" disabled={busy} onClick={openPrecision}><strong>{t('Precision of Pearson r', 'دقت برآورد همبستگی پیرسون')}</strong>
            <span className="sz-hint">{t('Plan by interval width or check a fixed count', 'برآورد با عرض فاصلهٔ اطمینان یا تعداد ثابت')}</span></button>
        </div>}
        {choice === 'overall-fit' && <div className="sz-note grid gap-2" role="status" data-state="ENGINE_UNSUPPORTED">
          <strong>{t('Close fit is not calculated. Exact-fit power is a different question.', 'برازش نزدیک محاسبه نمی‌شود. توان رد برازش دقیق پرسش دیگری است.')}</strong>
          <p>{t(
            'For a test of close fit, specify the model, its degrees of freedom, the estimator, the null and alternative levels of misfit, the error rate and the target power.',
            'برای آزمون برازش نزدیک، مدل، درجهٔ آزادی، برآوردگر، میزان عدم برازش در فرض صفر و فرض مقابل، احتمال خطای نوع اول و توان هدف را مشخص کنید.',
          )}</p>
          <p>{t(
            'Power to detect a correlation between two factors does not establish overall fit. A non-significant fit test alone does not establish it either.',
            'توان تشخیص همبستگی دو عامل، برازش کل مدل را نشان نمی‌دهد. معنادار نشدن آزمون برازش هم به‌تنهایی دلیل برازش مناسب نیست.',
          )}</p>
          <code dir="ltr">ENGINE_UNSUPPORTED</code>
        </div>}
        {info && <>
          <h3 className="font-bold text-emerald-900">{expert ? info.goal : info.title}</h3>
          <p>{info.scope}</p>
          <details key={`${choice}-${expert}`} open={expert}>
            <summary>{t('Calculation and limits', 'رابطهٔ محاسبه و محدودیت‌ها')}</summary>
            <p>{info.criterion}</p>
            <p dir="ltr" className="sz-formula">{info.formula}</p>
            <p className="sz-hint"><bdi>{ENGINE}</bdi> · <bdi>{choice}</bdi> · {t('Search ceiling', 'سقف جست‌وجو')}: <bdi>{LIMIT}</bdi></p>
          </details>
        </>}
        <div className="sz-actions border-t border-line pt-3">
          <input ref={picker} type="file" hidden accept=".json,application/json" onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void load(file);
          }} />
          <button type="button" disabled={busy} onClick={() => picker.current?.click()}>{t('Open request · JSON', 'باز کردن درخواست · JSON')}</button>
          {request && typeof request !== 'string' && <button type="button" onClick={() => download('request.json', JSON.stringify(request, null, 2))}>
            {t('Save request · JSON', 'ذخیرهٔ درخواست · JSON')}</button>}
          <span className="sz-hint">{t('Aggregate inputs only. Drafts stay in memory; save a request before leaving or reloading.', 'فقط اطلاعات تجمیعی. پیش‌نویس‌ها در حافظه‌اند؛ پیش از خروج یا بازخوانی صفحه، درخواست را ذخیره کنید.')}</span>
        </div>
        {error && <p role="alert" className="sz-error">{copy.state[error]} <bdi>{error}</bdi></p>}
      </section>
      <div hidden={choice !== 'combined'}><CombinedReadiness fa={fa} /></div>
      {draft && <div className="sz-columns">
        <form className="sz-panel" autoComplete="off" onSubmit={event => { event.preventDefault(); void run(); }}>
          <div className="sz-actions">
            <button type="button" onClick={() => replace(start(draft.method, true))}>{t('Load example', 'بارگذاری مثال')}</button>
            <button type="button" onClick={() => replace(start(draft.method))}>{t('Clear inputs', 'پاک کردن ورودی‌ها')}</button>
          </div>
          {hasExample && <p className="sz-note">{copy.example} {t('Changes to example values are marked as sensitivity scenarios.', 'تغییر مقدار مثال به‌عنوان سناریوی حساسیت ثبت می‌شود.')}</p>}
          <Assumptions fa={fa} draft={draft} onChange={change}
            missing={record?.result.state === 'INSUFFICIENT_INFORMATION' ? record.result.missing : []} />
          <p className="sz-notice"><Info size={18} aria-hidden="true" />{copy.caution}</p>
          <button className="sz-primary" type="submit" disabled={busy}>{t('Check criterion', 'بررسی معیار')}</button>
        </form>
        <RunSummary fa={fa} method={draft.method} record={record} />
      </div>}
  </>;
}

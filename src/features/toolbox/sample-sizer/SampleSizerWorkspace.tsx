import { useRef, useState } from 'react';
import { SiteHeader } from '../../../components/layout/Header/SiteHeader';
import { SiteFooter } from '../../../components/layout/Footer/SiteFooter';
import { useLanguage } from '../../../i18n/useLanguage';
import QuickCheck from './QuickCheck';
import { loadPlan, PROJECT_BYTES, savePlan } from './application/exchange';
import { download } from './application/files';
import { initialPlan, review, runPlan, type Plan, type PlanRun } from './application/plan';
import { labels } from './presentation/labels';
import { planCopy } from './presentation/planCopy';
import { Info } from 'lucide-react';
import { StepNavigation } from './presentation/StepNavigation';
import { PlanSteps } from './presentation/PlanSteps';
import { Results } from './presentation/Results';
import './presentation/workspace.css';

export default function SampleSizerWorkspace() {
  const { language, isPersian: fa } = useLanguage();
  const { steps, t, issue, label, goal } = planCopy(fa);
  const copy = labels(fa);
  const [plan, setPlan] = useState(() => initialPlan());
  const [step, setStep] = useState(1);
  const [visited, setVisited] = useState(() => new Set([1]));
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const [quick, setQuick] = useState(false);
  const [run, setRun] = useState<PlanRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'file' | 'run' | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const generation = useRef(0);
  const { state, issues } = review(plan);
  function go(next: number, reset = false) {
    setVisited(previous => reset ? new Set([next]) : new Set(previous).add(next));
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  function invalidate() {
    generation.current++;
    setRun(null);
    setBusy(false);
    setError(null);
  }
  function change(next: Plan) {
    invalidate();
    setPlan(next);
  }
  function save() {
    const json = savePlan(plan);
    setError(json ? null : 'file');
    if (json) download('project.json', json);
  }
  async function open(file: File) {
    const id = ++generation.current;
    setBusy(true);
    setError(null);
    try {
      const next = file.size <= PROJECT_BYTES ? loadPlan(new Uint8Array(await file.arrayBuffer())) : null;
      if (id !== generation.current) return;
      if (!next) return setError('file');
      if (window.confirm(t('Replace the current plan? Results are not imported.', 'طرح فعلی جایگزین شود؟ نتیجه‌ای وارد نمی‌شود.'))) {
        change(next);
        go(11, true);
      }
    } catch { if (id === generation.current) setError('file'); }
    finally { if (id === generation.current) setBusy(false); }
  }
  async function calculate() {
    invalidate();
    if (issues.length) return go(11);
    const id = generation.current;
    setBusy(true);
    try {
      const result = await runPlan(plan);
      if (id !== generation.current) return;
      if (!result) return setError('run');
      setRun(result);
      go(14);
    } catch { if (id === generation.current) setError('run'); }
    finally { if (id === generation.current) setBusy(false); }
  }
  const fix = <button onClick={() => go(11)}>{steps[10]} · {number(issues.length)}</button>;
  return <div className={fa ? 'font-fa' : ''} dir={fa ? 'rtl' : 'ltr'}>
    <SiteHeader compact />
    <main id="sizer-workspace" lang={language} dir={fa ? 'rtl' : 'ltr'}>
      <div className="sz-masthead">
        <p className="sz-kicker">{t('Research tools', 'ابزارهای پژوهشی')}</p>
        <h1>{t('Questionnaire & SEM Sample Sizer', 'تعیین حجم نمونه برای پرسشنامه و مدل‌سازی معادلات ساختاری')}</h1>
        <p className="sz-intro">{t('Plan a study or assess an available sample for a survey, questionnaire or structural equation model.', 'برای پیمایش، مطالعات پرسشنامه‌ای و مدل‌سازی معادلات ساختاری، مطالعه طراحی کنید یا نمونهٔ موجود را بسنجید.')}</p>
        <p className="sz-notice"><Info size={18} aria-hidden="true" />{copy.notice}</p>
      </div>
      <div className="sz-actions sz-toolbar justify-between">
        <div className="sz-switch" role="group" aria-label={t('Workspace', 'فضای کاری')}>
          <button id="sz-planner" aria-pressed={!quick} onClick={() => {
            if (quick && window.confirm(t('Leave the quick check and discard its inputs?', 'از بررسی سریع خارج شوید؟ ورودی‌های بررسی سریع پاک می‌شوند.'))) setQuick(false);
          }}>{t('Study planner', 'طراحی مطالعه')}</button>
          <button id="sz-quick" disabled={busy} aria-pressed={quick} onClick={() => setQuick(true)}>{t('Quick check', 'بررسی سریع')}</button>
        </div>
        {!quick && <div className="sz-actions">
          <input ref={picker} type="file" hidden accept=".json,application/json" onChange={e => {
            const file = e.target.files?.[0]; e.target.value = ''; if (file) void open(file);
          }} />
          <button id="plan-open" disabled={busy} onClick={() => picker.current?.click()}>{t('Open project', 'باز کردن پروژه')}</button>
          <button id="plan-save" onClick={save}>{t('Save inputs · JSON', 'ذخیرهٔ ورودی‌ها · JSON')}</button>
          <button onClick={() => {
            if (window.confirm(t('Discard this plan and its results?', 'طرح و نتایج آن پاک شوند؟'))) { change(initialPlan()); go(1, true); }
          }}>{t('New plan', 'طرح جدید')}</button>
        </div>}
      </div>
      {quick && <QuickCheck />}
      <div hidden={quick}>
        {error && <p className="sz-error" role="alert">{error === 'run' ? copy.state.EXECUTION_FAILED : t('Invalid project. Check values, text and file format (project v1, up to 64 KiB).', 'پروژه نامعتبر است. مقادیر، متن و قالب فایل را بررسی کنید (نسخهٔ ۱ پروژه، حداکثر ۶۴ کیبی‌بایت).')}</p>}
        <div className="sz-layout">
          <StepNavigation key={step} fa={fa} step={step} steps={steps} issues={issues} visited={visited} hasRun={!!run} go={go} />
          <section className="sz-panel sz-stage" aria-labelledby="plan-heading" data-screen={step}>
            <h2 ref={heading} tabIndex={-1} id="plan-heading">
              <span>{t(`Step ${number(step)} of ${number(steps.length)}`, `مرحلهٔ ${number(step)} از ${number(steps.length)}`)}</span>
              {steps[step - 1]}
            </h2>
            {step <= 10 && <PlanSteps fa={fa} step={step} plan={plan} change={change} go={go} />}
            {step === 11 && <>
              <div className={issues.length ? 'sz-note' : 'sz-score'} data-review={state}>
                <strong>{issues.length ? t('Resolve these points before running.', 'پیش از محاسبه موارد زیر را بررسی کنید.') : t('Inputs are ready for calculation. This does not establish scientific validity.', 'ورودی‌ها برای محاسبه آماده‌اند. این بررسی به‌معنای تأیید علمی نیست.')}</strong>
                {(state === 'INSUFFICIENT_INFORMATION' || state === 'ENGINE_UNSUPPORTED') && <p>{copy.state[state]}</p>}
              </div>
              {issues.map(({ step, code, index }, i) => <button key={i} data-issue={code} className="sz-fix" onClick={() => go(step)}>
                {number(step)} · {steps[step - 1]} {index !== undefined && `(${number(index + 1)})`} — {issue[code]}</button>)}
              <p>{plan.population} · {label[plan.stage]} · {label[plan.decision]} · {label[plan.sampling]} · {label[plan.sharing]}</p>
              {plan.objectives.map((o, i) => <div key={i} className="sz-block">
                <h3>{number(i + 1)} · {o.goal && goal[o.goal]} · {o.topic}</h3>
                {o.draft && <><p>{copy.method[o.draft.method].title}</p><p>{copy.method[o.draft.method].scope}</p>
                  <p>{Object.entries(o.draft.entries).map(([key, v]) => `${key}: ${v.text || '—'} (${v.text ? copy.origin[v.origin] : copy.origin.unknown})`).join(' · ')}</p>
                  <p>{copy.available}: {o.draft.available || '—'} · {o.reference}</p></>}
              </div>)}
              <p>{label[plan.fieldwork]} {plan.fieldwork === 'plan' && Object.entries(plan.recruitment.entries).filter(([k]) => k !== 'required').map(([k, v]) => ` · ${k}: ${v.text || '—'}`)}</p>
            </>}
            {step === 12 && <>
              <p>{t('Checks each criterion locally. Edits clear all results, comparisons and replay checks. No joint guarantee is computed.', 'هر معیار به‌صورت محلی بررسی می‌شود. ویرایش، همهٔ نتایج، مقایسه‌ها و تطبیق‌ها را پاک می‌کند. موفقیت مشترک تضمین نمی‌شود.')}</p>
              {issues.length > 0 && fix}
              <button className="sz-primary" id="plan-run" disabled={busy || !!issues.length} onClick={calculate}>{busy ? t('Working…', 'در حال اجرا…') : t('Run checks', 'اجرای محاسبات')}</button>
            </>}
            {!run && step >= 13 && <>{issues.length ? fix : <button className="sz-primary" onClick={() => go(12)}>{t('Run the plan first', 'ابتدا محاسبه را اجرا کنید')}</button>}</>}
            {run && <Results fa={fa} step={step} run={run} />}
            <div className="sz-actions justify-between border-t border-line pt-3">
              <button disabled={step === 1} onClick={() => go(step - 1)}>{t('Back', 'قبلی')}</button>
              {step < steps.length && <button className="sz-primary" id="plan-next" onClick={() => go(step + 1)}>{t('Next', 'بعدی')} · {steps[step]}</button>}
            </div>
          </section>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>;
}

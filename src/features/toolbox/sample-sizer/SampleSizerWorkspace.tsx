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
import { ArrowRight, Download, FolderOpen, Info, Plus, ShieldCheck, Zap } from 'lucide-react';
import { keysFor, methods } from './scientific-core/registry';
import { CorrelationPrecision } from './presentation/CorrelationPrecision';
import { Detectable } from './presentation/Detectable';
import { SampleGraphic } from './presentation/SampleGraphic';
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
  const [tool, setTool] = useState<'mde' | 'precision' | null>(null);
  const opener = useRef<HTMLElement | null>(null);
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
  const home = step === 1 && !quick && !tool;
  function showTool(next: typeof tool) {
    if (next) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setTool(next);
    requestAnimationFrame(() => {
      const el = next ? document.getElementById(`${next}-title`) :
        opener.current?.isConnected && opener.current.closest('#sizer-workspace') ? opener.current :
          document.getElementById(quick ? 'quick-heading' : 'plan-decision');
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  const resume = visited.size > 1 || !!run;
  const fix = <button onClick={() => go(11)}>{steps[10]} · {number(issues.length)}</button>;
  const navigation = <StepNavigation key={step} fa={fa} step={step} steps={steps} issues={issues} visited={visited} hasRun={!!run} go={go} />;
  function switchView(next: boolean) {
    setQuick(next);
    requestAnimationFrame(() => {
      const target = next ? document.getElementById('quick-heading') : heading.current;
      target?.focus({ preventScroll: true });
      document.getElementById('sizer-workspace')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  const files = <div className="sz-actions sz-files">
    <input ref={picker} type="file" hidden accept=".json,application/json" onChange={e => {
      const file = e.target.files?.[0]; e.target.value = ''; if (file) void open(file);
    }} />
    <button id="plan-open" disabled={busy} onClick={() => picker.current?.click()}><FolderOpen size={18} aria-hidden="true" />{t('Open project', 'باز کردن پروژه')}</button>
    {(!home || resume) && <>
      <button id="plan-save" onClick={save}><Download size={17} aria-hidden="true" />{t('Save inputs', 'ذخیرهٔ ورودی‌ها')}</button>
      <button onClick={() => {
        if (window.confirm(t('Discard this plan and its results?', 'طرح و نتایج آن پاک شوند؟'))) { change(initialPlan()); go(1, true); }
      }}><Plus size={17} aria-hidden="true" />{t('New plan', 'طرح جدید')}</button>
    </>}
  </div>;
  return <div className={fa ? 'font-fa' : ''} dir={fa ? 'rtl' : 'ltr'}>
    <SiteHeader compact />
    <main id="sizer-workspace" lang={language} dir={fa ? 'rtl' : 'ltr'} className={home ? 'sz-home' : ''}>
      <div className="sz-masthead">
        <div>
          <h1>{t('Sample size planner', 'برآورد حجم نمونه')}</h1>
          {home && <p>{t('For surveys, questionnaires and structural equation models', 'برای پیمایش، مطالعات پرسشنامه‌ای و مدل‌سازی معادلات ساختاری')}</p>}
        </div>
        {tool ? null : home ? <>
          <SampleGraphic />
          <div className="sz-quick-action">
            <button id="sz-quick" disabled={busy} onClick={() => switchView(true)}>
              <Zap size={18} aria-hidden="true" />{t('Quick check', 'بررسی سریع')}<ArrowRight size={17} aria-hidden="true" />
            </button>
            <span className="text-sm">{t('One calculation without setting up a study plan', 'یک محاسبه، بدون تکمیل مراحل طراحی مطالعه')}</span>
          </div>
        </> : <div className="sz-switch" role="group" aria-label={t('Workspace', 'فضای کاری')}>
          <button id="sz-planner" aria-pressed={!quick} onClick={() => switchView(false)}>{t('Study planner', 'طراحی مطالعه')}</button>
          <button id="sz-quick" disabled={busy} aria-pressed={quick} onClick={() => switchView(true)}>{t('Quick check', 'بررسی سریع')}</button>
        </div>}
      </div>
      <Detectable fa={fa} active={tool === 'mde'} close={() => showTool(null)} />
      <CorrelationPrecision fa={fa} active={tool === 'precision'} close={() => showTool(null)} />
      <div hidden={!quick || !!tool} className="sz-quick-view"><QuickCheck openEffect={() => showTool('mde')} openPrecision={() => showTool('precision')} /></div>
      <div hidden={quick || !!tool}>
        {step !== 1 && <div className="sz-actions sz-toolbar justify-between">
          <strong>{label[plan.mode]}</strong>{files}
        </div>}
        {error && <p className="sz-error" role="alert">{error === 'run' ? copy.state.EXECUTION_FAILED : t('Invalid project. Check values, text and file format (project v1, up to 64 KiB).', 'پروژه نامعتبر است. مقادیر، متن و قالب فایل را بررسی کنید (نسخهٔ ۱ پروژه، حداکثر ۶۴ کیبی‌بایت).')}</p>}
        <div className="sz-layout">
          {step !== 1 && navigation}
          <section className={step === 1 ? 'sz-start' : 'sz-panel sz-stage'} aria-labelledby="plan-heading" data-screen={step}>
            <div className="sz-actions justify-between">
              <h2 ref={heading} tabIndex={-1} id="plan-heading">
                {step === 1 ? t('Where would you like to start?', 'از کجا شروع می‌کنید؟') : <>
                  <span>{t(`Step ${number(step)} of ${number(steps.length)}`, `مرحلهٔ ${number(step)} از ${number(steps.length)}`)}</span>
                  {steps[step - 1]}
                </>}
              </h2>
              {step === 1 ? files : <span aria-hidden="true" className="sz-progress"><span style={{ width: `${100 * step / steps.length}%` }} /></span>}
            </div>
            {step <= 10 && <PlanSteps fa={fa} step={step} plan={plan} change={change} go={go} openEffect={() => showTool('mde')} openPrecision={() => showTool('precision')} reviewed={visited.has(11)} />}
            {step === 11 && <>
              <div className={issues.length ? 'sz-note' : 'sz-score'} data-review={state}>
                <strong>{issues.length ? t('Resolve these points before running.', 'پیش از محاسبه موارد زیر را بررسی کنید.') : t('Inputs are ready for calculation. This does not establish scientific validity.', 'ورودی‌ها برای محاسبه آماده‌اند. این بررسی به‌معنای تأیید علمی نیست.')}</strong>
                {(state === 'INSUFFICIENT_INFORMATION' || state === 'ENGINE_UNSUPPORTED') && <p>{copy.state[state]}</p>}
              </div>
              {issues.map(({ step, code, index }, i) => <button key={i} data-issue={code} className="sz-fix" onClick={() => {
                go(step);
                requestAnimationFrame(() => {
                  const prefix = `obj-${index}-`;
                  const input = code === 'power' ? document.getElementById('plan-independentEffect') :
                    code === 'externalEvidence' ? document.getElementById('plan-evidence-paper') :
                    step === 10 && code === 'source' ? document.getElementById('plan-recruitmentSource') :
                    step === 9 && code === 'compatible' ? document.getElementById('plan-compatible') :
                    step !== 8 || index === undefined ? null :
                    code === 'source' || code === 'externalSource' ? document.getElementById(`plan-ref-${index}`) :
                    code === 'available' || code === 'sharedCount' ? document.getElementById(`${prefix}available`) :
                    document.querySelector<HTMLInputElement>(`input[id^="${prefix}"][aria-invalid="true"]`);
                  input?.focus({ preventScroll: true });
                  input?.scrollIntoView({ block: 'center', behavior: 'instant' });
                });
              }}>
                {number(step)} · {steps[step - 1]} {index !== undefined && `(${number(index + 1)})`} — {issue[code]}</button>)}
              <p>{plan.population} · {label[plan.stage]} · {label[plan.decision]} · {label[plan.sampling]} · {label[plan.sharing]}</p>
              {plan.objectives.map((o, i) => <div key={i} className="sz-block">
                <h3>{number(i + 1)} · {o.goal && goal[o.goal]} · {o.topic}</h3>
                {o.draft && <><p>{copy.method[o.draft.method].title}</p><p>{copy.method[o.draft.method].scope}</p>
                  <dl className="sz-steps">{keysFor(o.draft.method).map(key => {
                    const v = o.draft!.entries[key]!;
                    return <div key={key}><dt>{copy.fields[key]}</dt><dd><bdi dir="ltr">{v.text || '—'}</bdi> · {v.text.trim() ? copy.origin[v.origin] : copy.origin.unknown}</dd></div>;
                  })}</dl>
                  <p>{copy.available} · {copy.unit[methods[o.draft.method].unit]}: <bdi>{o.draft.available || '—'}</bdi> · {o.reference}</p></>}
              </div>)}
              <p>{label[plan.fieldwork]}</p>
              {plan.fieldwork === 'plan' && <dl className="sz-steps">{keysFor('recruitment').filter(k => k !== 'required').map(k => {
                const e = plan.recruitment.entries[k]!;
                return <div key={k}><dt>{copy.fields[k]}</dt><dd><bdi>{e.text || '—'}</bdi> · {e.text.trim() ? copy.origin[e.origin] : copy.origin.unknown}</dd></div>;
              })}</dl>}
            </>}
            {step === 12 && <>
              <p>{t('Checks each criterion locally. Edits clear all results, comparisons and replay checks. No joint guarantee is computed.', 'هر معیار به‌صورت محلی بررسی می‌شود. ویرایش، همهٔ نتایج، مقایسه‌ها و تطبیق‌ها را پاک می‌کند. موفقیت مشترک تضمین نمی‌شود.')}</p>
              <p className="sz-notice"><Info size={18} aria-hidden="true" />{copy.caution}</p>
              {issues.length > 0 && fix}
              <button className="sz-primary" id="plan-run" disabled={busy || !!issues.length} onClick={calculate}>{busy ? t('Working…', 'در حال اجرا…') : t('Run checks', 'اجرای محاسبات')}</button>
            </>}
            {!run && step >= 13 && <>{issues.length ? fix : <button className="sz-primary" onClick={() => go(12)}>{t('Run the plan first', 'ابتدا محاسبه را اجرا کنید')}</button>}</>}
            {run && <Results fa={fa} step={step} run={run} />}
            {step !== 1 && <div className="sz-actions justify-between border-t border-line pt-3">
              <button onClick={() => go(step - 1)}>{t('Back', 'قبلی')}</button>
              {step < steps.length && (step !== 12 || run) && <button className="sz-primary" id="plan-next" onClick={() => go(step + 1)}>{t('Next', 'بعدی')} · {steps[step]}</button>}
            </div>}
          </section>
          {step === 1 && <div className="sz-bottom">
            {navigation}
            <p className="sz-hint"><ShieldCheck size={19} aria-hidden="true" />{t('Use aggregate values only. Save your inputs before leaving or refreshing. Downloads are not encrypted.', 'فقط داده‌های تجمیعی وارد کنید. پیش از خروج یا بازخوانی صفحه، ورودی‌ها را ذخیره کنید. فایل‌ها رمزگذاری نمی‌شوند.')}</p>
          </div>}
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>;
}

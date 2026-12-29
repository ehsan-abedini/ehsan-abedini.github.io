import { useEffect, useRef, useState } from 'react';
import { checkReturn } from '../application/exchange';
import { download } from '../application/files';
import type { PlanRun } from '../application/plan';
import { allRecords, compare, scenarioFields, type Comparison } from '../application/scenarios';
import { MAX_BYTES } from '../scientific-core/contracts';
import { labels } from './labels';
import { RunSummary } from './RunSummary';
import { boundary, reportCopy, resources, templates, type Replay, type Template } from './report';

// Keep comparisons and replay checks while switching screens, but only for
// the lifetime of this run. The workspace unmounts Results on any plan edit.
export function Results({ fa, step, run }: { fa: boolean; step: number; run: PlanRun }) {
  const copy = labels(fa);
  const { t } = copy;
  const words = reportCopy(fa);
  const records = allRecords(run);
  const fields = scenarioFields(run);
  const [position, setPosition] = useState(0);
  const [after, setAfter] = useState('');
  const [variants, setVariants] = useState<Comparison[]>([]);
  const [replays, setReplays] = useState<Replay[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'compare' | 'export' | null>(null);
  const [includeText, setIncludeText] = useState(false);
  const active = useRef(false);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const caption = (i: number) => i === run.records.length ? words.recruitment : `${words.objective} ${i + 1}`;
  async function replay(i: number, file: File) {
    const request = records[i].specification;
    if (!request || busy) return;
    setBusy(true);
    let match = false;
    try {
      match = file.size <= MAX_BYTES && !!await checkReturn(request, new Uint8Array(await file.arrayBuffer()));
    } catch { /* Unreadable files cannot establish a match. */ }
    if (!active.current) return;
    setReplays(prev => { const next = [...prev]; next[i] = match ? 'match' : 'rejected'; return next; });
    setBusy(false);
  }
  async function add() {
    if (busy || variants.length >= 3) return;
    setBusy(true);
    setError(null);
    try {
      const result = await compare(run, position, after);
      if (!active.current) return;
      if (!result || variants.some(x => x.index === result.index && x.key === result.key && x.after === result.after)) return setError('compare');
      setVariants(prev => [...prev, result]);
      setAfter('');
    } catch { setError('compare'); }
    finally { setBusy(false); }
  }
  async function exportFile(kind: Template) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const { makeReport } = await import('./wordReports');
      const file = await makeReport(kind, { fa, run, variants, replays, includeText });
      if (active.current) download(`${kind}-${fa ? 'fa' : 'en'}.docx`, file);
    } catch { setError('export'); }
    finally { setBusy(false); }
  }
  if (step < 13) return null;
  return <>
    <div className="sz-note"><p>{copy.caution}</p><p>{words.pass}</p>
      {records.some(r => r.verification.containsExample) && <strong>{copy.example}</strong>}
    </div>
    {step === 13 && <>
      <p>{words.replayHint}</p>
      {records.map(({ specification, manifest }, i) => <section key={i} className="sz-block">
        <h3>{caption(i)}</h3>
        {specification && manifest.executed ? <>
          <p>{copy.method[specification.study.method].title}</p>
          <code dir="ltr">SHA-256: {manifest.requestSha256}</code>
          <button data-request={i} onClick={() => download(`request-${i + 1}.json`, JSON.stringify(specification, null, 2))}>{t('Download request', 'دریافت درخواست')} · JSON</button>
          <pre dir="ltr" className="sz-formula">{`node independent-runner/analytic.ts < sample-sizer-request-${i + 1}.json > record-${i + 1}.json`}</pre>
          <label className="sz-field">{t('Compare returned record · JSON', 'تطبیق پروندهٔ برگشتی · JSON')}
            <input type="file" id={`replay-${i}`} disabled={busy} accept=".json,application/json" onChange={e => {
              const file = e.target.files?.[0]; e.target.value = ''; if (file) void replay(i, file);
            }} />
          </label>
          <p role="status" data-replay={replays[i] ?? 'none'}>{words.replay[replays[i] ?? 'none']}</p>
        </> : <p>{copy.state.EXECUTION_FAILED}</p>}
      </section>)}
    </>}
    {step === 14 && <>
      {resources(run, fa).map(line => <p key={line} className="sz-hint">{line}</p>)}
      {records.map((record, i) => {
        const method = record.specification?.study.method;
        return <div key={i} className="sz-block"><h3>{caption(i)} · {run.plan.objectives[i]?.topic}</h3>
          {method ? <><p>{copy.method[method].title}</p><p>{copy.method[method].scope}</p>
            <RunSummary fa={fa} record={record} method={method} id={`result-${i}`} /></> : <p className="sz-error">{copy.state[record.result.state]}</p>}
        </div>;
      })}
    </>}
    {step === 15 && <>
      <p>{words.sensitivityHint}</p>
      <label className="sz-field">{t('Assumption to vary', 'مفروضهٔ مورد بررسی')}
        <select id="scenario-field" disabled={busy} value={position} onChange={e => { setPosition(Number(e.target.value)); setAfter(''); setError(null); }}>
          {fields.map((f, j) => <option key={j} value={j}>{caption(f.index)} · {copy.fields[f.key]} ({f.before})</option>)}
        </select>
      </label>
      <label className="sz-field">{t('Alternative value', 'مقدار جایگزین')}
        <input id="scenario-after" dir="ltr" maxLength={360} value={after} disabled={busy} onChange={e => { setAfter(e.target.value); setError(null); }} />
      </label>
      <button className="sz-primary" id="scenario-add" disabled={busy || !after.trim() || variants.length >= 3} onClick={add}>{t('Compare with baseline', 'مقایسه با حالت پایه')}</button>
      {error === 'compare' && <p role="alert" className="sz-error">{t('Use a new, distinct value within the limits of the field and design.', 'مقداری متفاوت و تازه، در محدودهٔ مجاز فیلد و طرح وارد کنید.')}</p>}
      {variants.map(({ run: next, index, key, before, after }, j) => {
        const alternative = allRecords(next);
        return <section key={j} className="sz-block" data-variant={j + 1}>
          <h3>S{j + 1} · {caption(index)} · {copy.fields[key]} <bdi dir="ltr">{before} → {after}</bdi></h3>
          {[...Array(Math.max(records.length, alternative.length)).keys()].map(i => <div key={i}>
            <strong>{caption(i)}</strong><p>{words.baseline}: {boundary(records[i], fa)}</p><p>S{j + 1}: {boundary(alternative[i], fa)}</p>
          </div>)}
          {resources(next, fa).map(line => <p key={line}>{line}</p>)}
          <div className="sz-actions"><button disabled={busy} onClick={() => setVariants(variants.filter((_, k) => k !== j))}>{t('Remove', 'حذف')}</button>
            <button onClick={() => download(`scenario-${j + 1}.json`, JSON.stringify(alternative, null, 2))}>{t('Scenario records', 'پرونده‌های سناریو')} · JSON</button></div>
        </section>;
      })}
    </>}
    {step === 16 && <>
      <p>{words.edit}</p>
      <p className="sz-hint">{t('Reports include assumptions and results. Files are unencrypted. Check for identifying details before sharing.', 'مفروضات و نتایج در گزارش می‌آیند. فایل‌ها رمزنگاری نشده‌اند. پیش از اشتراک‌گذاری مشخصات هویتی را بررسی کنید.')}</p>
      <label className="sz-check"><input type="checkbox" id="report-text" checked={includeText} disabled={busy} onChange={e => setIncludeText(e.target.checked)} />{words.optIn}</label>
      <p>{words.sensitivity}: {variants.length}</p>
      {templates.map(kind => <button key={kind} className="sz-fix" data-report={kind} disabled={busy} onClick={() => exportFile(kind)}>
        {words.title[kind]} · DOCX</button>)}
      {error === 'export' && <p className="sz-error" role="alert">{t('Could not create the document. No record was changed.', 'ساخت سند ممکن نشد. هیچ رکوردی تغییر نکرد.')}</p>}
      <button onClick={() => download('records.json', JSON.stringify(records, null, 2))}>{t('Baseline records (no project text)', 'پرونده‌های پایه (بدون متن پروژه)')} · JSON</button>
    </>}
    {busy && <p role="status">{t('Working locally…', 'در حال اجرای محلی…')}</p>}
  </>;
}

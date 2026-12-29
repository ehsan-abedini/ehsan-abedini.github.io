import { download } from '../application/files';
import type { RunRecord } from '../scientific-core/execute';
import { methods, type Method } from '../scientific-core/registry';
import { labels } from './labels';
import { countContext, narrative } from './report';

export function RunSummary({ fa, method, record, id = 'sz-summary' }: { fa: boolean; method: Method; record: RunRecord | null; id?: string }) {
  const copy = labels(fa);
  const { t } = copy;
  const info = copy.method[method];
  const unit = copy.unit[methods[method].unit];
  const result = record?.result;
  const executed = record?.manifest.executed;
  const context = record && countContext(record, fa);
  const available = record?.specification?.request.available;
  return <section className="sz-panel" aria-labelledby={id} data-state={result?.state}>
    <h2 id={id} tabIndex={-1}>{t('Criterion check', 'بررسی معیار')}</h2>
    <div role="status">
      {!result ? <p className="sz-hint">{t('Run the calculation to check the boundary and compare an available count. Any edit clears the result.', 'برای بررسی مرز و مقایسه با تعداد موجود، محاسبه را اجرا کنید. هر ویرایش نتیجه را پاک می‌کند.')}</p> : <>
        <strong>{copy.state[result.state]}</strong>
        {record?.verification.containsExample && <p className="font-semibold text-amber-900">{copy.example}</p>}
        {result.state === 'INSUFFICIENT_INFORMATION' && <ul className="list-inside list-disc">
          {result.missing.map(key => <li key={key}>{copy.fields[key]}</li>)}
        </ul>}
      </>}
    </div>
    {result?.state === 'BOUNDARY_CHECKED' && executed && <>
      <div className="sz-score">
        <p className="font-semibold">{t('Boundary for this model', 'مرز محاسبه‌شده برای این مدل')}</p>
        <p><bdi dir="ltr" className="text-4xl font-bold" data-boundary={result.n}>{result.n}</bdi> {unit}</p>
        {context && <p data-count-context>{context}</p>}
        {method === 'logrank' && <p>{t('Count events, not enrolled people. Estimating enrollment requires follow-up and accrual assumptions.', 'این عدد تعداد رخداد است، نه تعداد افراد. برای برآورد تعداد افراد، مفروضات ورود و پیگیری لازم است.')}</p>}
        {id === 'sz-summary' && <p className="sz-caution">{copy.caution}</p>}
      </div>
      <p>{info.criterion} <bdi dir="ltr">{executed.direction} {executed.target}</bdi></p>
      <dl className="sz-steps">
        {result.previous !== null ? <div><dt>{t('Below target', 'معیار تأمین نشد')} · <bdi dir="ltr">n = {result.n - 1}</bdi></dt><dd dir="ltr">{result.previous}</dd></div>
          : <p>{t('At the lower search limit. No smaller count tested.', 'در حد پایین جست‌وجو؛ تعداد کمتری آزمون نشد.')}</p>}
        <div><dt>{t('Meets target', 'معیار تأمین شد')} · <bdi dir="ltr">n = {result.n}</bdi></dt><dd dir="ltr">{result.achieved}</dd></div>
        {result.discrepancy !== undefined && <div><dt dir="ltr">F₀</dt><dd dir="ltr">{result.discrepancy}</dd></div>}
      </dl>
      {result.atAvailable !== null && <div className="sz-note" data-assessment={record?.verification.assessment}>
        <p>{copy.available}: <bdi>{available}</bdi> {unit}</p>
        <p>{info.criterion}: <bdi dir="ltr">{result.atAvailable}</bdi></p>
        <strong>{result.meets ? copy.passes : copy.fails}</strong>
        {!result.meets && available != null && available < result.n && <p>{t('Gap to this boundary', 'فاصله تا این مرز')}: <bdi>{result.n - available}</bdi> {unit}</p>}
      </div>}
      {result.expectedInvitations !== undefined && <p>{copy.division}: <bdi>{result.expectedInvitations}</bdi></p>}
    </>}
    {record && <>
      <code dir="ltr" className="sz-hint">{record.result.state}</code>
      {record.specification && <>
        <details>
          <summary>{t('Report and trace', 'گزارش و جزئیات اجرا')}</summary>
          <pre className="sz-formula" dir="auto">{narrative(record, fa)}</pre>
        </details>
        <div className="sz-actions">
          <button type="button" onClick={() => download('record.json', JSON.stringify(record, null, 2))}>
            {t('Run record · JSON', 'پروندهٔ اجرا · JSON')}</button>
          <button type="button" onClick={() => download(`report-${fa ? 'fa' : 'en'}.txt`, narrative(record, fa))}>
            {t('Report · TXT', 'گزارش · TXT')}</button>
        </div>
      </>}
    </>}
  </section>;
}

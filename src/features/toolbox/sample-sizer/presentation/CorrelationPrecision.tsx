import { useState } from 'react';
import { correlationPrecision, precisionRanges, type PrecisionKey } from '../application/correlationPrecision';
import { numberFromText } from '../application/draft';
import { labels } from './labels';

const keys = Object.keys(precisionRanges) as PrecisionKey[];
const blank = { rho: '', confidence: '', width: '', n: '' };
type Interval = { lower: number; upper: number; width: number };
const bound = (x: number) => {
  if (x !== 0 && Math.abs(x) < .00001) return x.toExponential(2);
  return x.toFixed(Math.abs(x) >= .999995 ? 6 : 5);
};

// A rounded width must stay on the same side of the target as the computed width.
function displayWidth(width: number, target: number | null) {
  for (let digits = 5; digits <= 15; digits++) {
    const rounded = Number(width.toPrecision(digits));
    if (target === null || Math.sign(rounded - target) === Math.sign(width - target)) return rounded;
  }
  return width;
}

export function CorrelationPrecision({ fa, active, close }: { fa: boolean; active: boolean; close: () => void }) {
  const [draft, setDraft] = useState(blank);
  const [submitted, setSubmitted] = useState(false);
  if (!active) return null;
  const { t, caution, notice, fields } = labels(fa);
  const names = {
    rho: t('Assumed Pearson correlation (ρ)', 'همبستگی پیرسون مفروض (ρ)'), confidence: fields.confidence,
    width: t('Target full width', 'عرض کامل هدف'), n: t('Available complete pairs', 'تعداد زوج‌های کامل موجود'),
  };
  const targetWidth = numberFromText(draft.width);
  const result = submitted ? correlationPrecision({ rho: numberFromText(draft.rho), confidence: numberFromText(draft.confidence),
    width: targetWidth, n: numberFromText(draft.n) }) : null;
  const invalid = result?.state === 'INVALID' ? result.invalid : [];
  const missingChoice = !draft.width.trim() && !draft.n.trim();
  const choiceError = t('Enter a target width or a count of complete pairs.', 'عرض هدف یا تعداد زوج‌های کامل را وارد کنید.');
  function fieldError(key: PrecisionKey) {
    if (!draft[key].trim()) {
      if (key === 'rho') return t('Enter the assumed Pearson correlation.', 'ضریب همبستگی پیرسون مفروض را وارد کنید.');
      if (key === 'confidence') return t('Enter the two-sided confidence level.', 'سطح اطمینان دوطرفه را وارد کنید.');
      return choiceError;
    }
    return key === 'n' ? t('Enter an integer in this range:', 'یک عدد صحیح در این دامنه وارد کنید:')
      : t('Enter a number in this range:', 'یک عدد در این دامنه وارد کنید:');
  }
  const fixed = result?.state !== 'INVALID' && result?.available;
  const solved = result?.state === 'SOLVED' && result;
  const back = t('Return without changing the plan', 'بازگشت بدون تغییر طرح');
  const pair = t('complete pairs', 'زوج کامل');
  const fullWidth = t('Full width', 'عرض کامل');
  const oneLess = t('One fewer pair · width', 'یک زوج کمتر · عرض');
  const interval = (row: Interval, previous?: Interval | null) => <>
    <p>{t('Planning interval', 'فاصلهٔ مفروض برای طراحی')}<br />
      <bdi data-interval dir="ltr">[{bound(row.lower)}, {bound(row.upper)}]</bdi></p>
    <p>{fullWidth}: <bdi data-width dir="ltr">{displayWidth(row.width, targetWidth)}</bdi></p>
    {previous && <p>{oneLess}: <bdi data-width dir="ltr">{displayWidth(previous.width, targetWidth)}</bdi></p>}
    <details className="mt-3 text-sm">
      <summary>{t('Numerical details', 'جزئیات عددی')}</summary>
      <dl className="sz-steps">
        <div><dt>{t('Lower bound', 'کران پایین')}</dt><dd dir="ltr">{row.lower}</dd></div>
        <div><dt>{t('Upper bound', 'کران بالا')}</dt><dd dir="ltr">{row.upper}</dd></div>
        <div><dt>{fullWidth}</dt><dd dir="ltr">{row.width}</dd></div>
        {previous && <div><dt>{oneLess}</dt><dd dir="ltr">{previous.width}</dd></div>}
      </dl>
    </details>
  </>;
  return <>
    <div className="sz-actions justify-between"><h2 tabIndex={-1} id="precision-title">{t('Precision of Pearson r', 'دقت برآورد همبستگی پیرسون')}</h2><button onClick={close}>{back}</button></div>
    <p>{t('Estimate a two-sided interval for two continuous scores. This is not a power test. This separate tool does not save inputs or results to the project or Word reports.', 'برای دو نمرهٔ پیوسته، فاصلهٔ اطمینان دوطرفه را بررسی کنید. این محاسبه آزمون توان نیست و ورودی‌ها و نتایج آن در پروژه یا گزارش Word ذخیره نمی‌شوند.')}</p>
    <div className="sz-columns">
      <form className="sz-panel" autoComplete="off" onSubmit={e => {
        e.preventDefault();
        const form = e.currentTarget;
        setSubmitted(true);
        requestAnimationFrame(() => {
          const target = form.querySelector<HTMLInputElement>('input[aria-invalid="true"]') ?? document.getElementById('precision-result');
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: target.tagName === 'INPUT' ? 'center' : 'start', behavior: 'instant' });
        });
      }}>
        <h3>{t('Planning assumptions', 'مفروضات طراحی')}</h3>
        <p>{t('Use an external estimate of ρ. Zero gives the widest interval at fixed n. Enter confidence as a decimal, e.g. 0.95.', 'برای ρ از برآوردی مستقل استفاده کنید. در تعداد ثابت، صفر بیشترین عرض را می‌دهد. سطح اطمینان را اعشاری وارد کنید، مثلاً ۰٫۹۵.')}</p>
        {keys.map(key => {
          const id = `precision-${key}`, error = invalid.includes(key), rule = precisionRanges[key];
          return <div className="sz-field" key={key}>
            {key === 'width' && <p className="sz-hint" id="precision-choice">{t('Enter width, count or both. A range from 0.20 to 0.40 has full width 0.20, not 0.10.', 'عرض، تعداد یا هر دو را وارد کنید. عرض کامل فاصلهٔ ۰٫۲۰ تا ۰٫۴۰ برابر ۰٫۲۰ است، نه ۰٫۱۰.')}</p>}
            <label htmlFor={id}>{names[key]}</label>
            <input dir="ltr" id={id} maxLength={32} inputMode={key === 'n' ? 'numeric' : key === 'rho' ? 'text' : 'decimal'}
              aria-invalid={error} aria-describedby={`${id}-help${key === 'n' || key === 'width' ? ' precision-choice' : ''}`}
              value={draft[key]} onChange={e => { setSubmitted(false); setDraft({ ...draft, [key]: e.target.value }); }} />
            <span className="sz-hint" data-error={error} id={`${id}-help`}>{error ? `${fieldError(key)} ` : key === 'n' && t('Integer · ', 'عدد صحیح · ')}<bdi dir="ltr">{rule.min} – {rule.max}</bdi></span>
          </div>;
        })}
        <p className="sz-notice">{notice}</p>
        <div className="sz-actions"><button type="submit" className="sz-primary">{t('Check precision', 'بررسی دقت')}</button>
          <button type="button" onClick={() => { setDraft(blank); setSubmitted(false); }}>{t('Clear inputs', 'پاک کردن ورودی‌ها')}</button></div>
      </form>
      <section className="sz-panel" aria-labelledby="precision-result" data-precision={result?.state}>
        <h2 tabIndex={-1} id="precision-result">{t('Interval width', 'عرض فاصلهٔ اطمینان')}</h2>
        <div role="status" className="grid gap-3">
          {!result && <p>{t('Specify the desired width to find a count, or enter an available count to see its precision.', 'برای یافتن تعداد، عرض هدف را وارد کنید. برای بررسی دقت در نمونهٔ ثابت، تعداد موجود را بنویسید.')}</p>}
          {invalid.length > 0 && <p className="sz-note">{t('Check the marked fields.', 'ورودی‌های مشخص‌شده را بررسی کنید.')}{missingChoice && ` ${choiceError}`}</p>}
          {result?.state === 'OUTSIDE' && <p className="sz-note">{t('Target not reached by the search limit. No extrapolation.', 'تا سقف جست‌وجو به عرض هدف نرسیدیم. برون‌یابی انجام نشد.')} <bdi dir="ltr">n = {precisionRanges.n.max}</bdi></p>}
          {result?.state === 'INCONCLUSIVE' && <p className="sz-note">{t('Numerically indistinguishable at the boundary. No count reported.', 'مرز از نظر عددی قابل تفکیک نیست؛ تعدادی گزارش نمی‌شود.')}</p>}
          {solved && <div className="sz-score"><p>{t('First count meeting the target in the search range', 'نخستین تعداد در دامنهٔ جست‌وجو که عرض هدف را تأمین می‌کند')}</p>
            <p><bdi className="text-3xl font-bold" data-precision-count>{solved.current.count}</bdi> {pair}</p>{interval(solved.current, solved.previous)}
            {!solved.previous && <p>{t('At the lower search limit.', 'در حد پایین جست‌وجو.')}</p>}
          </div>}
          {fixed && <div className="sz-block"><h3>{fixed.count} {pair}</h3>{interval(fixed)}
            {solved && <strong>{fixed.count >= solved.current.count ? t('Meets this width target only.', 'فقط معیار عرض را تأمین می‌کند.') : t('Wider than the target.', 'عرض از هدف بیشتر است.')}</strong>}
          </div>}
          {(fixed || solved) && <p className="sz-caution">{caution}</p>}
        </div>
        <p>{t('Fisher approximation for independent pairs from a bivariate normal population. Less reliable for small n. Not for latent, ordinal or clustered data. The realized width varies with the sample correlation; this is not a guarantee or an average over samples.', 'تقریب فیشر برای زوج‌های مستقل از جامعهٔ نرمال دومتغیره است. در نمونه‌های کوچک دقت کمتری دارد. برای همبستگی نهفته، دادهٔ ترتیبی یا خوشه‌ای نیست. عرض واقعی به همبستگی نمونه بستگی دارد؛ این عدد تضمین یا میانگین عرض در نمونه‌های تکراری نیست.')}</p>
        <details><summary>{t('Fisher transformation', 'تبدیل فیشر')}</summary><p className="sz-formula" dir="ltr">L, U = tanh(atanh(ρ) ± z₍₁₊C₎⁄₂ / √(n − 3))<br />W = U − L</p></details>
        <button onClick={close}>{back}</button>
      </section>
    </div>
  </>;
}

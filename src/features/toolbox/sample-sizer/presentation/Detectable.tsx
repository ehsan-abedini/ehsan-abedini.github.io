import { useState } from 'react';
import { numberFromText } from '../application/draft';
import { detectable, effectFields, inputsFor, invalidInputs, range, type EffectMethod, type Input } from '../application/detectable';
import { LIMIT, methods } from '../scientific-core/registry';
import { labels } from './labels';

type Text = Partial<Record<Input, string>>;
const symbols = { 'two-means': '|d|', 'paired-z': '|d_z|', 'pearson-r': '|ρ|', 'latent-correlation': '|ρ_latent|', 'sem-exact': 'RMSEA₁', logrank: '|ln HR|' };
const fmt = (x: number) => Number(x.toPrecision(6)).toString();

export function Detectable({ fa, active, close }: { fa: boolean; active: boolean; close: () => void }) {
  const [method, setMethod] = useState<EffectMethod>('two-means');
  const [drafts, setDrafts] = useState<Partial<Record<EffectMethod, Text>>>({});
  const [submitted, setSubmitted] = useState(false);
  if (!active) return null;
  const copy = labels(fa), { t } = copy;
  const text = drafts[method] ?? {}, keys = inputsFor(method);
  const v = Object.fromEntries(keys.map(k => [k, numberFromText(text[k] ?? '')]));
  const { invalid, conflict } = invalidInputs(method, v);
  const result = submitted ? detectable(method, v) : null;
  const unit = copy.unit[methods[method].unit], info = copy.method[method];
  const back = t('Return without changing the plan', 'بازگشت بدون تغییر طرح');
  const counts = v.n ? [...new Set([Math.floor(.8 * v.n), v.n, Math.ceil(1.2 * v.n)])]
    .filter(n => n >= range(method, 'n', v).min && n <= LIMIT) : [];
  return <>
    <div className="sz-actions justify-between"><h2 id="mde-title" tabIndex={-1}>{t('Minimum detectable effect', 'حداقل اثر قابل تشخیص')}</h2>
      <button onClick={close}>{back}</button></div>
    <p>{t('At a fixed count, what effect gives the target power? This is not observed power. Inputs stay separate and are not saved with a project or report.', 'با تعداد ثابت، چه اندازه اثری به توان هدف می‌رسد؟ این محاسبه توان پس از مشاهدهٔ نتایج نیست. ورودی‌ها مستقل‌اند و در پروژه یا گزارش ذخیره نمی‌شوند.')}</p>
    <div className="sz-columns">
      <form className="sz-panel" autoComplete="off" onSubmit={e => {
        e.preventDefault(); setSubmitted(true);
        requestAnimationFrame(() => {
          const target = document.getElementById(invalid.length ? `mde-${invalid[0]}` : 'mde-result');
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: invalid.length ? 'center' : 'start', behavior: 'instant' });
        });
      }}>
        <label className="sz-field">{t('Test', 'آزمون')}<select id="mde-method" value={method} onChange={e => {
          setMethod(e.target.value as EffectMethod); setSubmitted(false);
        }}>{(Object.keys(effectFields) as EffectMethod[]).map(m => <option key={m} value={m}>{copy.method[m].title}</option>)}</select></label>
        <p>{method === 'two-means' ? t(
          'This test assumes equal group sizes, independent normal outcomes and a known common SD. Enter the number of respondents per group, not the total across both groups.',
          'این آزمون دو گروه هم‌اندازه، پیامدهای نرمال مستقل و انحراف معیار مشترک معلوم را فرض می‌کند. تعداد پاسخ‌دهندگان هر گروه را وارد کنید، نه مجموع پاسخ‌دهندگان دو گروه را.',
        ) : info.scope}</p>
        <p className="sz-hint">{t('Use decimals, for example α = 0.05 and power = 0.80.', 'مقادیر را اعشاری بنویسید؛ مثلاً خطای نوع اول ۰٫۰۵ و توان ۰٫۸۰.')}</p>
        {keys.map(key => {
          const rule = range(method, key, v), id = `mde-${key}`;
          const error = invalid.includes(key) && (submitted || v[key] !== null);
          return <div className="sz-field" key={key}>
            <label htmlFor={id}>{key === 'n' ? `${copy.available} · ${unit}` : copy.fields[key]}</label>
            <input id={id} dir="ltr" maxLength={32} inputMode={'integer' in rule ? 'numeric' : 'decimal'} aria-invalid={error} aria-describedby={`${id}-help`} value={text[key] ?? ''}
              onChange={e => { setSubmitted(false); setDrafts({ ...drafts, [method]: { ...text, [key]: e.target.value } }); }} />
            <span className="sz-hint" data-error={error} id={`${id}-help`}>
              {error && (v[key] === null ? t('Required · ', 'لازم است · ') : t('Check value · ', 'بررسی کنید · '))}
              {'integer' in rule && t('Integer · ', 'عدد صحیح · ')}<bdi dir="ltr">{rule.min} – {rule.max}</bdi>
              {conflict && (key === 'variables' || key === 'df') && <> · <bdi dir="ltr">df ≤ p(p−1)/2 = {v.variables! * (v.variables! - 1) / 2}</bdi></>}
            </span>
          </div>;
        })}
        <p className="sz-notice">{copy.notice}</p>
        <button className="sz-primary" type="submit">{t('Find detectable effect', 'محاسبهٔ حداقل اثر')}</button>
      </form>
      <section className="sz-panel" aria-labelledby="mde-result" data-mde={result?.state}>
        <h2 tabIndex={-1} id="mde-result">{t('Detection threshold', 'آستانهٔ تشخیص')}</h2>
        <div role="status">{!result ? <p>{t('Enter the count and assumptions for this test.', 'تعداد و مفروضات این آزمون را وارد کنید.')}</p>
          : result.state === 'SOLVED' ? <div className="sz-score">
            <p>{copy.fields[effectFields[method]]}</p>
            <p className="text-2xl font-bold"><bdi dir="ltr">{symbols[method]} ≈ <span data-effect={result.value}>{fmt(result.value)}</span></bdi></p>
            {method === 'logrank' && <p dir="ltr">HR ≈ {fmt(Math.exp(-result.value))} {t('or', 'یا')} {fmt(Math.exp(result.value))}</p>}
            <p><bdi>{v.n}</bdi> {unit} · <bdi dir="ltr">α = {v.alpha}</bdi> · {copy.fields.power}: <bdi>{v.power}</bdi></p>
            {method === 'two-means' && <p>{t('Total across two arms', 'مجموع دو گروه')}: {2 * v.n!}</p>}
            <p className="sz-caution">{copy.caution}</p>
          </div> : <p className="sz-note">{result.state === 'INVALID' ? t('Complete or correct the marked inputs.', 'ورودی‌های مشخص‌شده را تکمیل یا اصلاح کنید.')
            : result.state === 'OUTSIDE' ? <>{t('No threshold in the supported range. No extrapolation.', 'آستانه در دامنهٔ پشتیبانی‌شده نیست. برون‌یابی انجام نشد.')} <bdi dir="ltr">{symbols[method]}: {fmt(result.low)} – {fmt(result.high)}</bdi></>
            : copy.state.COMPUTATION_INCONCLUSIVE}</p>}</div>
        {result?.state === 'SOLVED' && <>
          <p>{method === 'sem-exact' ? t('This is misfit detectable against exact fit, not a cutoff for good fit.', 'این مقدار، انحراف قابل‌تشخیص از برازش دقیق است، نه ملاک برازش خوب.') : t('Compare this magnitude with the smallest meaningful effect set independently of the data. Smaller effects have lower power under these assumptions.', 'این مقدار را با کوچک‌ترین اثر مهمی که مستقل از داده‌ها تعیین کرده‌اید مقایسه کنید. با این مفروضات، توان تشخیص اثرهای کوچک‌تر کمتر است.')}</p>
          <h3>{t('If the count changes by about 20%', 'اگر تعداد حدود ۲۰٪ تغییر کند')}</h3>
          <dl className="sz-steps">{counts.map(n => {
            const row = detectable(method, { ...v, n });
            return <div key={n}><dt><bdi>{n}</bdi> {unit}</dt><dd>{row.state === 'SOLVED' ? <bdi dir="ltr">{symbols[method]} ≈ {fmt(row.value)}</bdi> : t('Unresolved', 'بدون نتیجه')}</dd></div>;
          })}</dl>
        </>}
        <details><summary>{t('Power equation being inverted', 'رابطهٔ توان برای حل معکوس')}</summary><p dir="ltr" className="sz-formula">{info.formula}</p></details>
        <button onClick={close}>{back}</button>
      </section>
    </div>
  </>;
}

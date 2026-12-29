import { numberFromText, type Draft } from '../application/draft';
import { origins, type Origin } from '../scientific-core/contracts';
import { fields, firstCount, inDomain, keysFor, LIMIT, methods, type Field } from '../scientific-core/registry';
import { labels } from './labels';

type Props = {
  fa: boolean;
  draft: Draft;
  missing: Field[];
  prefix?: string;
  derived?: boolean;
  requireCount?: boolean;
  reviewed?: boolean;
  onChange: (next: Draft) => void;
};

export function Assumptions({ fa, draft, missing, onChange, prefix = 'sz', derived = false, requireCount = false, reviewed = false }: Props) {
  const copy = labels(fa);
  const { t } = copy;
  const { entries, method } = draft;
  const counts = numberFromText(draft.available);
  const k = numberFromText(entries.indicators?.text ?? '');
  const cap = numberFromText(entries.capacity?.text ?? entries.population?.text ?? '');
  const min = firstCount(method, k, numberFromText(entries.variables?.text ?? ''));
  const max = cap && Number.isSafeInteger(cap) && cap > 0 ? Math.min(LIMIT, cap) : LIMIT;
  const valid = (key: Field) => {
    const x = numberFromText(entries[key]?.text ?? '');
    return inDomain(key, x) ? x : null;
  };
  const p = valid('variables'), df = valid('df'), ratio = valid('ratio'), proportion = valid('proportion');
  const invalidCount = counts === null ? requireCount && reviewed : !Number.isSafeInteger(counts) || counts < min || counts > max;
  // Explain cross-field rules without changing the request decoder or accepting a new design.
  function conflict(key: Field) {
    if ((key === 'variables' || key === 'df') && p !== null && df !== null && df > p * (p - 1) / 2)
      return <bdi dir="ltr">df ≤ p(p−1)/2 = {p * (p - 1) / 2}</bdi>;
    if ((key === 'ratio' || key === 'proportion') && ratio !== null && proportion !== null && proportion > ratio)
      return t('O/E must be at least the event proportion.', 'نسبت O/E نباید از نسبت رخداد کمتر باشد.');
    if (key === 'hazard' && valid('hazard') === 1)
      return t('HR = 1 means no difference. Specify a non-null alternative.', 'نسبت مخاطرهٔ ۱ یعنی نبود تفاوت. مقدار فرض مقابل باید با ۱ فرق داشته باشد.');
    if ((key === 'capacity' || key === 'population') && valid(key) !== null && counts !== null && counts > max && max === cap)
      return t('Available count exceeds this limit.', 'تعداد موجود بیشتر از این سقف است.');
    return null;
  }
  const update = (key: Field, text: string, origin: Origin) => {
    onChange({ ...draft, entries: { ...entries, [key]: { text, origin } } });
  };
  return <fieldset className="grid min-w-0 gap-4">
    <legend className="mb-1 text-lg font-bold">{t('Study assumptions', 'مفروضات پژوهش')}</legend>
    <p className="sz-hint">{t('Use decimals (0.95 for 95%). Leave unknowns blank. Mark the source of each value.', 'نسبت‌ها را اعشاری بنویسید (برای ۹۵٪، ۰٫۹۵). موارد نامعلوم را خالی بگذارید و منشأ هر مقدار را مشخص کنید.')}</p>
    {keysFor(method).filter(key => !derived || key !== 'required').map(key => {
      const id = `${prefix}-${key}`;
      const { text, origin } = entries[key]!;
      const value = numberFromText(text);
      const rule = fields[key];
      const reason = conflict(key);
      const invalid = !!reason || (value !== null ? !inDomain(key, value) : missing.includes(key));
      return <div className="sz-row" key={key}>
        <label htmlFor={id} className="font-semibold">{copy.fields[key]}</label>
        <span className="sz-hint" id={`${id}-help`} data-error={invalid}>
          {invalid && (value === null ? t('Required · ', 'لازم است · ') : t('Check value · ', 'بررسی کنید · '))}
          {'integer' in rule && t('Integer · ', 'عدد صحیح · ')}
          <bdi dir="ltr">{rule.min} – {rule.max}</bdi>
          {'nonzero' in rule && t(' except 0', ' به‌جز صفر')}
          {reason && <> · {reason}</>}
          {Number.isNaN(value) && t(' · Use digits and a decimal point, without % or thousands separators.', ' · عدد را بدون علامت درصد و جداکنندهٔ هزارگان وارد کنید؛ برای اعشار از نقطه یا «٫» استفاده کنید.')}
        </span>
        <input id={id} maxLength={360} dir="ltr" inputMode={'integer' in rule ? 'numeric' : 'decimal'} value={text}
          aria-invalid={invalid} aria-describedby={`${id}-help`} onChange={event => {
            const next = event.target.value;
            // Never attribute an edited example to the researcher as a specified value.
            const source = !next.trim() ? 'specified' : origin === 'example' && numberFromText(next) !== value ? 'sensitivity' : origin;
            update(key, next, source);
          }} />
        <select aria-label={`${t('Source', 'منشأ')} · ${copy.fields[key]}`} value={value === null ? 'unknown' : origin}
          disabled={value === null} onChange={event => update(key, text, event.target.value as Origin)}>
          {value === null && <option value="unknown">{copy.origin.unknown}</option>}
          {origins.filter(o => o !== 'example' || origin === 'example').map(o =>
            <option key={o} value={o}>{copy.origin[o]}</option>)}
        </select>
      </div>;
    })}
    {!derived && <div className="sz-row border-t border-line pt-4">
      <label htmlFor={`${prefix}-available`} className="font-semibold">{copy.available} · {copy.unit[methods[method].unit]}</label>
      <span className="sz-hint" id={`${prefix}-available-help`} data-error={invalidCount}>
        {requireCount ? t('Required · integer ', 'لازم است · عدد صحیح ') : t('Optional comparison · integer ', 'مقایسهٔ اختیاری · عدد صحیح ')}<bdi dir="ltr">{min} – {max}</bdi>
        {invalidCount && counts !== null && t(' · Check the count and its unit.', ' · تعداد و واحد آن را بررسی کنید.')}
      </span>
      <input id={`${prefix}-available`} aria-required={requireCount} maxLength={32} dir="ltr" inputMode="numeric" value={draft.available} aria-invalid={invalidCount}
        aria-describedby={`${prefix}-available-help`} onChange={event => onChange({ ...draft, available: event.target.value })} />
    </div>}
  </fieldset>;
}

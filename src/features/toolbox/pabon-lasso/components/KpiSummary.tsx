import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { fmt } from '../lib/format';
import { usePabonLanguage } from '../lib/usePabonLanguage';
interface KpiSummaryProps { wards: ClassifiedWard[]; cutoffs: QuadrantCutoffs; periodDays: number }
export default function KpiSummary({ wards, cutoffs, periodDays }: KpiSummaryProps) {
  const { text: t, dir, language } = usePabonLanguage();
  const count = wards.length;
  const eligible = wards.filter(w => w.bto > 0);
  const meanAlos = eligible.length ? eligible.reduce((sum, w) => sum + w.alos, 0) / eligible.length : null;
  const hasEstimatedAlos = eligible.some(w => w.rawActivity);
  const hasDirectAlos = eligible.some(w => !w.rawActivity);
  const alosSourceNote = hasEstimatedAlos
    ? (hasDirectAlos
      ? t('این میانگین شامل مقادیر مستقیم و برآوردی است.', 'This mean includes directly entered and estimated values.')
      : t('این میانگین فقط از مقادیر برآوردی محاسبه شده است.', 'This mean uses estimated values only.'))
    : '';
  const q4 = wards.filter(w => w.quadrant === 'Q4').length;
  const items = [
    [t('تعداد {units}', '{units} compared'), String(count), t('تعداد واحدهای واردشده به تحلیل', 'Number of units included in the analysis')],
    [t('میانگین BOR', 'Mean BOR'), count ? `${fmt(cutoffs.borMean)}%` : '—', t('میانگین ساده و بدون وزن {units}', 'Unweighted arithmetic mean across units')],
    [t('میانگین BTO', 'Mean BTO'), count ? fmt(cutoffs.btoMean) : '—', t(`خروج به‌ازای هر تخت در دورهٔ ${periodDays}روزه`, `Discharges per bed over the ${periodDays}-day period`)],
    [(hasEstimatedAlos ? t('میانگین ALOS*', 'Mean ALOS*') : t('میانگین ALOS', 'Mean ALOS')), meanAlos === null ? '—' : `${fmt(meanAlos)} ${t('روز', 'days')}`, [t('میانگین سادهٔ {units} دارای BTO مثبت', 'Unweighted mean among units with positive BTO'), alosSourceNote].filter(Boolean).join('. ')],
    [t('سهم ربع چهارم', 'Upper-right quadrant share'), count ? `${fmt(q4 / count * 100)}%` : '—', t('سهم واحدها؛ نه امتیاز کیفیت یا کارایی', 'Share of units; not a quality or efficiency score')],
  ];
  return <section dir={dir} lang={language} aria-label={t('خلاصه شاخص‌های پابن‌لاسو', 'Pabon–Lasso indicator summary')}><h2 className="mb-3 text-lg font-bold">{t('خلاصه شاخص‌ها', 'Indicator summary')}</h2><p className="mb-3 text-xs text-slate-500">{t('مقایسهٔ نسبی واحدهای واردشده', 'Relative comparison of the included units')}</p><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{items.map(([title, value, detail]) => <div key={title} className="panel space-y-2 p-4"><h3 className="text-sm font-semibold">{title}</h3><p className={`text-2xl font-bold tabular-nums text-rose-600 ${dir === 'rtl' ? 'text-right' : 'text-left'}`} dir="ltr">{value}</p><p className="text-xs text-slate-500">{detail}</p></div>)}</div></section>;
}

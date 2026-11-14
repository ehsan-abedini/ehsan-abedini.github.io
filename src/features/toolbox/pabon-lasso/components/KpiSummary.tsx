import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { fmt } from '../lib/format';

interface KpiSummaryProps {
  wards: ClassifiedWard[];
  cutoffs: QuadrantCutoffs;
  periodDays: number;
}

export default function KpiSummary({
  wards,
  cutoffs,
  periodDays,
}: KpiSummaryProps) {
  const count = wards.length;
  const wardsWithTurnover = wards.filter((ward) => ward.bto > 0);

  const meanAlos =
    wardsWithTurnover.length > 0
      ? wardsWithTurnover.reduce((sum, ward) => sum + ward.alos, 0) /
        wardsWithTurnover.length
      : null;

  const q4Count = wards.filter((ward) => ward.quadrant === 'Q4').length;


  const items = [
    {
      key: 'count',
      title: 'تعداد بخش‌ها',
      english: 'Units compared',
      value: String(count),
      detail: 'تعداد واحدهای واردشده به تحلیل',
    },
    {
      key: 'bor',
      title: 'میانگین BOR',
      english: 'Mean bed occupancy',
      value: count > 0 ? `${fmt(cutoffs.borMean)}٪` : '—',
      detail: 'میانگین ساده و بدون وزن بخش‌ها',
    },
    {
      key: 'bto',
      title: 'میانگین BTO',
      english: 'Mean bed turnover',
      value: count > 0 ? fmt(cutoffs.btoMean) : '—',
      detail: `ترخیص به‌ازای هر تخت در دورهٔ ${periodDays}روزه`,
    },
    {
      key: 'alos',
      title: 'میانگین ALOS',
      english: 'Mean length of stay',
      value: meanAlos === null ? '—' : `${fmt(meanAlos)} روز`,
      detail: 'میانگین سادهٔ بخش‌های دارای BTO مثبت',
    },
    {
      key: 'q4',
      title: 'سهم ربع چهارم',
      english: 'Upper-right quadrant',
      value: count > 0 ? `${fmt((q4Count / count) * 100)}٪` : '—',
      detail: 'سهم واحدها؛ نه امتیاز کیفیت یا کارایی',
    },
  ];

  return (
    <section dir="rtl" aria-label="خلاصه شاخص‌های پابن-لاسلو">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          خلاصه شاخص‌ها
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Performance snapshot · مقایسهٔ نسبی واحدهای واردشده
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((item) => (
          <div key={item.key} className="panel space-y-2 p-4">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {item.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {item.english}
            </p>
            <p
              dir="ltr"
              className="text-right text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400"
            >
              {item.value}
            </p>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { useLanguage } from '../../../../i18n/useLanguage';
import type { WardRecord } from '../types';
import { classifyAll, computeCutoffs, deriveMetrics } from '../lib/pabon';
import { nextDataOrigin } from '../lib/dataOrigin';
import type { DataOrigin } from '../lib/dataOrigin';
import DataEntryPanel from './DataEntryPanel';
import BenchmarkPlot from './BenchmarkPlot';

const reference = { borMean: 70, btoMean: 25 };
const defaultPatientDays = 4380;
const button = 'rounded-lg border px-4 py-2 font-semibold aria-pressed:bg-emerald-100 aria-pressed:text-emerald-950';

export default function PabonPractice() {
  const { isPersian, language } = useLanguage();
  const t = (fa: string, en: string) => isPersian ? fa : en;
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2, useGrouping: false });
  const [mode, setMode] = useState<'guided' | 'free' | null>(null);
  const [patientDays, setPatientDays] = useState(defaultPatientDays);
  const [wards, setWards] = useState<WardRecord[]>([]);
  const [periodDays, setPeriodDays] = useState(365);
  const [origin, setOrigin] = useState<DataOrigin>('user');
  const [resetCount, setResetCount] = useState(0);
  const rawActivity = { patientDays, beds: 20, discharges: 400 };
  const metrics = deriveMetrics({ ...rawActivity, periodDays: 365 });
  const fixedWards = metrics ? classifyAll([{ id: 'guided-example', label: t('بخش فرضی', 'Example ward'), ...metrics }], reference) : [];
  const freeCutoffs = computeCutoffs(wards);
  return <section className="space-y-6">
    <div className="panel space-y-3">
      <p className="font-semibold">{t('داده‌های آموزشی', 'Training data')}</p>
      <p>{t('از مثال هدایت‌شده شروع کنید یا مستقیماً داده‌های فرضی خودتان را وارد کنید. تمرین فقط در همین صفحه نگه داشته می‌شود و تحلیل واقعی را تغییر نمی‌دهد.', 'Start with the guided example or enter your own synthetic figures. Practice stays on this page and does not modify your analysis.')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} aria-pressed={mode === 'guided'} onClick={() => setMode('guided')}>{t('مثال هدایت‌شده', 'Guided example')}</button>
        <button type="button" className={button} aria-pressed={mode === 'free'} onClick={() => setMode('free')}>{t('تمرین آزاد', 'Free practice')}</button>
      </div>
    </div>
    {mode === 'guided' && metrics && <>
      <div className="panel space-y-3">
        <h3 className="text-lg font-bold">{t('با افزایش تخت‌روز اشغال‌شده چه اتفاقی می‌افتد؟', 'What happens when occupied bed-days increase?')}</h3>
        <p>{t('دوره ۳۶۵ روز، میانگین تخت فعال ۲۰ و تعداد ترخیص با احتساب فوت ۴۰۰ است. فقط تخت‌روز اشغال‌شده را تغییر دهید و حرکت نقطه را ببینید.', 'The period is 365 days, with 20 average active beds and 400 discharges including deaths. Change only occupied bed-days and watch the point move.')}</p>
        <label className="block font-semibold">{t('تخت‌روز اشغال‌شده', 'Occupied bed-days')}: {format.format(patientDays)}
          <input className="block w-full max-w-lg" type="range" dir="ltr" min={0} max={7300} step={10} value={patientDays} onChange={event => setPatientDays(Number(event.currentTarget.value))} />
        </label>
        <ul className="space-y-2" aria-live="polite">
          <li>{t('درصد اشغال تخت', 'Bed occupancy rate')}: <bdi dir="ltr">{format.format(patientDays)} ÷ (20 × 365) × 100 = {format.format(metrics.bor)}%</bdi></li>
          <li>{t('گردش تخت', 'Bed turnover')}: <bdi dir="ltr">400 ÷ 20 = {format.format(metrics.bto)}</bdi></li>
          <li>{t('برآورد مدت اقامت (روز)', 'Estimated length of stay (days)')}: <bdi dir="ltr">{format.format(patientDays)} ÷ 400 = {format.format(metrics.alos)}</bdi></li>
        </ul>
        <p>{t('با افزایش تخت‌روز اشغال‌شده، نقطه به راست می‌رود؛ گردش تخت ثابت می‌ماند. برآورد مدت اقامت هم افزایش می‌یابد، اما محور نمودار نیست و لزوماً با میانگین اقامت بیماران ترخیص‌شده برابر نیست.', 'More occupied bed-days move the point to the right while turnover stays unchanged. Estimated length of stay also rises, but it is not a chart axis and need not equal the average stay of discharged patients.')}</p>
        <button type="button" className={button} onClick={() => setPatientDays(defaultPatientDays)}>{t('بازنشانی مثال', 'Reset example')}</button>
      </div>
      <BenchmarkPlot wards={fixedWards} cutoffs={reference} periodDays={365} dataOrigin="sample" fixedReference showPublication={false} />
    </>}
    <div hidden={mode !== 'free'} className="space-y-6">
      {mode === 'free' && <button type="button" className={button} onClick={() => {
        if (!window.confirm(t('ردیف‌ها و ورودی‌های تمرین آزاد پاک شوند؟ تحلیل واقعی تغییر نمی‌کند.', 'Clear free practice rows and form entries? Your analysis will not change.'))) return;
        setWards([]); setPeriodDays(365); setOrigin('user'); setResetCount(count => count + 1);
      }}>{t('بازنشانی تمرین آزاد', 'Reset free practice')}</button>}
      <DataEntryPanel key={resetCount} wards={wards} dataOrigin={origin} periodDays={periodDays} onPeriodDaysChange={setPeriodDays} showSample={false} onChange={(rows, explicit) => {
        setWards(rows);
        setOrigin(current => nextDataOrigin(current, rows.length, explicit));
      }} />
      {wards.length > 0 && <BenchmarkPlot wards={classifyAll(wards, freeCutoffs)} cutoffs={freeCutoffs} periodDays={periodDays} dataOrigin={origin} showPublication={false} />}
    </div>
  </section>;
}

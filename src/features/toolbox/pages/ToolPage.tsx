import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  PabonHeader,
  DataEntryPanel,
  KpiSummary,
  BenchmarkPlot,
  QuadrantLegend,
  RecommendationsPanel,
  SAMPLE_WARDS,
  classifyAll,
  summarize,
  computeCutoffs,
} from '../pabon-lasso';
import type { WardRecord } from '../pabon-lasso';
import PabonGuide from '../pabon-lasso/components/PabonGuide';


export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();

  // State
  const [periodDays, setPeriodDays] = useState<number>(365);
  const [wards, setWards] = useState<WardRecord[]>(SAMPLE_WARDS);

  if (toolId !== 'pabon-lasso') {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          ابزار مورد نظر یافت نشد.
        </h2>
        <Link
          to="/"
          className="inline-block px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600 transition-colors"
        >
          بازگشت به خانه
        </Link>
      </div>
    );
  }

  // Pure calculations
  const cutoffs = computeCutoffs(wards);
  const classifiedWards = classifyAll(wards, cutoffs);
  const summary = summarize(wards);


  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 space-y-8"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* ۱. سربرگ و راهنما */}
        <PabonHeader />
        <PabonGuide />

        {/* ۲. پنل مدیریت داده‌ها و بخش‌ها */}
        <DataEntryPanel
          wards={wards}
          onChange={setWards}
          periodDays={periodDays}
          onPeriodDaysChange={setPeriodDays}
        />

        {/* ۳. خلاصه شاخص‌های میانگین کل */}
        <KpiSummary
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />

        {/* ۴. نمودار پراکنش چهارگانه */}
        <BenchmarkPlot
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />

        {/* ۵. کارت‌های آمار توزیع در ربع‌ها */}
        <QuadrantLegend
          counts={summary.quadrantCounts}
          total={wards.length}
        />

        {/* ۶. پنل تحلیل و پرسش‌های مدیریتی */}
        <RecommendationsPanel
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />
      </div>
    </div>
  );
}

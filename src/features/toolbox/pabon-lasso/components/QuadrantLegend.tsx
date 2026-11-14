import { QUADRANT_META, QUADRANT_ORDER } from '../types';
import type { QuadrantCode } from '../types';

interface QuadrantLegendProps {
  counts: Record<QuadrantCode, number>;
  total: number;
}

export default function QuadrantLegend({ counts, total }: QuadrantLegendProps) {
  const colorStyles: Record<QuadrantCode, { border: string; bg: string; badge: string; text: string }> = {
    Q1: { border: 'border-red-200 dark:border-red-900', bg: 'bg-red-50/50 dark:bg-red-950/20', badge: 'bg-red-500 text-white', text: 'text-red-700 dark:text-red-300' },
    Q2: { border: 'border-amber-200 dark:border-amber-900', bg: 'bg-amber-50/50 dark:bg-amber-950/20', badge: 'bg-amber-500 text-white', text: 'text-amber-700 dark:text-amber-300' },
    Q3: { border: 'border-sky-200 dark:border-sky-900', bg: 'bg-sky-50/50 dark:bg-sky-950/20', badge: 'bg-sky-500 text-white', text: 'text-sky-700 dark:text-sky-300' },
    Q4: { border: 'border-emerald-200 dark:border-emerald-900', bg: 'bg-emerald-50/50 dark:bg-emerald-950/20', badge: 'bg-emerald-500 text-white', text: 'text-emerald-700 dark:text-emerald-300' },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {QUADRANT_ORDER.map(qCode => {
        const meta = QUADRANT_META[qCode];
        const count = counts[qCode] || 0;
        const percent = total > 0 ? (count / total) * 100 : 0;
        const style = colorStyles[qCode];

        return (
          <div key={qCode} className={`panel p-5 border-2 ${style.border} ${style.bg} space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${style.badge}`}>
                  {qCode}
                </span>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {meta.titleFa}
                </h4>
              </div>
              <div className="text-right font-mono">
                <span className="text-lg font-black text-slate-900 dark:text-slate-100">{count}</span>
                <span className="text-xs text-slate-500 ml-1">بخش ({percent.toFixed(1)}٪)</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {meta.interpretationFa}

            </p>

            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
              <span>وضعیت اشغال و گردش تخت: {meta.titleFa}</span>
              <span className="font-mono text-[10px] opacity-75">{meta.titleEn}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

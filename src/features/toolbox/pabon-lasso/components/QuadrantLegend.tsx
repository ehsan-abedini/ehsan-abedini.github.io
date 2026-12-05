import { QUADRANT_ORDER } from '../types';
import type { QuadrantCode } from '../types';
import { quadrantCopy } from '../lib/quadrantCopy';
import { usePabonLanguage } from '../lib/usePabonLanguage';
interface QuadrantLegendProps { counts: Record<QuadrantCode, number>; total: number }
export default function QuadrantLegend({ counts, total }: QuadrantLegendProps) {
 const { text: t, dir, language } = usePabonLanguage();
 return <section dir={dir} lang={language} aria-label={t('راهنمای ربع‌ها', 'Quadrant guide')}><p className="mb-3 text-xs text-slate-500">{t('بالا و پایین نسبت به میانگین واحدهای همین مجموعه تعریف می‌شوند؛ نه یک استاندارد بیرونی. جایگاه در ربع به‌تنهایی کارایی، کیفیت یا علت عملکرد را نشان نمی‌دهد.', 'High and low are relative to the means of this dataset, not an external standard. Quadrant placement alone does not establish efficiency, quality, or what caused the observed performance.')}</p><div className="grid grid-cols-1 gap-4 md:grid-cols-2">{QUADRANT_ORDER.map(code => { const copy = quadrantCopy[code]; const count = counts[code] || 0; return <div key={code} className="panel space-y-3 border-2 p-5" style={{ borderColor: copy.color }}><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold"><bdi>{code}</bdi> — {t(copy.fa, copy.en)}</h3><span className="text-xs"><bdi>{count} ({(total > 0 ? count / total * 100 : 0).toFixed(1)}%)</bdi> {t('{units}', count === 1 ? '{unit}' : '{units}')}</span></div><p className="text-xs leading-relaxed">{t(copy.faDetail, copy.enDetail)}</p></div>; })}</div></section>;
}

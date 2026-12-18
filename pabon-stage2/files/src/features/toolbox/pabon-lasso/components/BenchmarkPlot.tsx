import { useState } from 'react';
import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { fmt } from '../lib/format';
import { quadrantCopy } from '../lib/quadrantCopy';
import { usePabonLanguage } from '../lib/usePabonLanguage';
interface BenchmarkPlotProps { wards: ClassifiedWard[]; cutoffs: QuadrantCutoffs; periodDays: number }
export default function BenchmarkPlot({ wards, cutoffs, periodDays }: BenchmarkPlotProps) {
 const { text: t, dir, language } = usePabonLanguage();
 const [activeId, setActiveId] = useState<string | null>(null);
 const active = wards.find(w => w.id === activeId);
 if (!wards.length) return <div className="panel p-12 text-center" lang={language} dir={dir}>{t('داده‌ای برای ترسیم نمودار موجود نیست. داده وارد کنید یا نمونه بارگذاری نمایید.', 'No data to plot. Enter unit data or load the educational sample.')}</div>;
 const width = 640, height = 480;
 const m = { top: 40, right: 40, bottom: 60, left: 60 };
 const pw = width - m.left - m.right, ph = height - m.top - m.bottom;
 const maxBor = Math.max(120, ...wards.map(w => w.bor * 1.1), cutoffs.borMean * 1.5);
 const maxBto = Math.max(120, ...wards.map(w => w.bto * 1.3), cutoffs.btoMean * 1.5);
 const x = (v: number) => m.left + Math.min(v, maxBor) / maxBor * pw;
 const y = (v: number) => m.top + ph - Math.min(v, maxBto) / maxBto * ph;
 const mx = x(cutoffs.borMean), my = y(cutoffs.btoMean);
 return <section className="panel space-y-4 p-6" lang={language} dir={dir}>
 <h3 className="text-lg font-bold">{t('نمودار چهارگانهٔ پابن‌لاسو', 'Pabon–Lasso scatter plot')}</h3>
 <p className="text-sm font-semibold">{t('واحد هر نقطه: یک {unit}', 'Each point represents one {unit}')}</p>
 <p className="text-xs text-slate-500">{t('محور افقی: اشغال تخت؛ محور عمودی: گردش تخت؛ خطوط مرجع: میانگین سادهٔ {units}', 'Horizontal axis: bed occupancy; vertical axis: bed turnover; reference lines: unweighted unit means')}</p>
 <p className="text-xs">{t(`دورهٔ گزارش‌دهی: ${periodDays} روز`, `Reporting period: ${periodDays} days`)}</p>
 <div dir="ltr" className="overflow-x-auto rounded-xl border p-3"><svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full min-w-[480px] max-w-[640px]" role="img"
 aria-label={t('نمودار اشغال تخت و گردش تخت؛ جزئیات هر {unit} با تمرکز یا اشاره نمایش داده می‌شود.', 'Bed occupancy versus bed turnover; focus or point to a unit to view details.')}>
 <rect x={m.left} y={m.top} width={mx-m.left} height={my-m.top} fill="#0ea5e9" fillOpacity={0.06}/><rect x={mx} y={m.top} width={width-m.right-mx} height={my-m.top} fill="#10b981" fillOpacity={0.06}/><rect x={m.left} y={my} width={mx-m.left} height={height-m.bottom-my} fill="#ef4444" fillOpacity={0.06}/><rect x={mx} y={my} width={width-m.right-mx} height={height-m.bottom-my} fill="#f59e0b" fillOpacity={0.06}/>
 {[0,25,50,75,100].map(v => <g key={`x${v}`}><line x1={x(v)} x2={x(v)} y1={m.top} y2={height-m.bottom} stroke="#94a3b8" strokeOpacity={0.3} strokeDasharray="3 3"/><text x={x(v)} y={height-m.bottom+18} textAnchor="middle" fontSize={10} fill="currentColor">{v}%</text></g>)}
 {[0,.25,.5,.75,1].map(f => { const v = Math.round(maxBto*f); return <g key={f}><line x1={m.left} x2={width-m.right} y1={y(v)} y2={y(v)} stroke="#94a3b8" strokeOpacity={0.3} strokeDasharray="3 3"/><text x={m.left-10} y={y(v)+4} textAnchor="end" fontSize={10} fill="currentColor">{v}</text></g>; })}
 <path d={`M ${m.left} ${m.top} V ${height-m.bottom} H ${width-m.right}`} fill="none" stroke="#94a3b8"/>
 <text x={m.left+pw/2} y={height-15} textAnchor="middle" fontSize={12} fill="currentColor">{t('درصد اشغال تخت (BOR %)', 'Bed occupancy rate (BOR %)')}</text><text transform={`translate(18,${m.top+ph/2}) rotate(-90)`} textAnchor="middle" fontSize={12} fill="currentColor">{t('گردش تخت (BTO)', 'Bed turnover (BTO)')}</text>
 <line x1={mx} x2={mx} y1={m.top} y2={height-m.bottom} stroke="#f43f5e" strokeDasharray="5 5"/><line x1={m.left} x2={width-m.right} y1={my} y2={my} stroke="#f43f5e" strokeDasharray="5 5"/>
 <text x={mx+4} y={m.top+12} fontSize={10} fill="#f43f5e">{t('میانگین BOR', 'Mean BOR')}: {fmt(cutoffs.borMean)}%</text><text x={width-m.right-4} y={my-6} textAnchor="end" fontSize={10} fill="#f43f5e">{t('میانگین BTO', 'Mean BTO')}: {fmt(cutoffs.btoMean)}</text>
 {wards.map(w => <g key={w.id} tabIndex={0} role="img" aria-label={`${w.label}: BOR ${fmt(w.bor)}%, BTO ${fmt(w.bto)}, ALOS ${fmt(w.alos)} ${t('روز', 'days')}, ${w.quadrant}`} onFocus={() => setActiveId(w.id)} onBlur={() => setActiveId(null)} onMouseEnter={() => setActiveId(w.id)} onMouseLeave={() => setActiveId(null)} onClick={() => setActiveId(w.id)}><title>{w.label}: BOR {fmt(w.bor)}%, BTO {fmt(w.bto)}, ALOS {fmt(w.alos)}</title><circle cx={x(w.bor)} cy={y(w.bto)} r={activeId === w.id ? 9 : 7} fill={quadrantCopy[w.quadrant].color} stroke="white" strokeWidth={2}/><text x={x(w.bor)} y={y(w.bto)-12} textAnchor="middle" fontSize={10} fill="currentColor" style={{ unicodeBidi: 'plaintext' }}>{w.label.length > 10 ? `${w.label.slice(0,8)}…` : w.label}</text></g>)}
 </svg></div>
 {active && <div className="rounded-xl border p-3 text-xs" role="status"><h4 className="font-bold"><bdi>{active.label}</bdi> — {active.quadrant}: {t(quadrantCopy[active.quadrant].fa, quadrantCopy[active.quadrant].en)}</h4><p className="my-2" dir="ltr">BOR: {fmt(active.bor)}% · BTO: {fmt(active.bto)} · ALOS: {fmt(active.alos)} {t('روز', 'days')}</p><p>{t(quadrantCopy[active.quadrant].faDetail, quadrantCopy[active.quadrant].enDetail)}</p></div>}
 </section>;
}

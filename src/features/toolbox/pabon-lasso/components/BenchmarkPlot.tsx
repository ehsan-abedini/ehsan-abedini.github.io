import type { DataOrigin } from '../lib/dataOrigin';
import type { ReportInput } from '../lib/reportSeries';
import PublicationPlot from './PublicationPlot';
import { useState } from 'react';
import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { fmt } from '../lib/format';
import { quadrantCopy } from '../lib/quadrantCopy';
import { usePabonLanguage } from '../lib/usePabonLanguage';
interface BenchmarkPlotProps { wards: ClassifiedWard[]; cutoffs: QuadrantCutoffs; periodDays: number; dataOrigin: DataOrigin; fixedReference?: boolean; showPublication?: boolean; wordReport?: ReportInput }
export default function BenchmarkPlot({ wards, cutoffs, periodDays, dataOrigin, fixedReference = false, showPublication = true, wordReport }: BenchmarkPlotProps) {
 const { text: t, dir, language } = usePabonLanguage();
 const [activeId, setActiveId] = useState<string | null>(null);
 const [hoverId, setHoverId] = useState<string | null>(null);
 const displayAlos = (ward: ClassifiedWard) => `${fmt(ward.alos)}${ward.rawActivity ? '*' : ''}`;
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
 const [left, top, right, bottom] = [m.left, m.top, width - m.right, height - m.bottom];
 const quadrantLabels = [
   { label: 'Q₁', x1: left, x2: mx, y1: my, y2: bottom },
   { label: 'Q₂', x1: mx, x2: right, y1: my, y2: bottom },
   { label: 'Q₃', x1: left, x2: mx, y1: top, y2: my },
   { label: 'Q₄', x1: mx, x2: right, y1: top, y2: my },
 ];
 const selected = wards.find(w => w.id === activeId);
 const nearby = selected ? wards.filter(w => w.id !== selected.id && Math.hypot(x(w.bor) - x(selected.bor), y(w.bto) - y(selected.bto)) <= 18) : [];
 const highlightedId = activeId ?? hoverId;
 return <section className="panel space-y-4 p-6" lang={language} dir={dir}>
 <h3 className="text-lg font-bold">{t('نمودار چهارگانهٔ پابن‌لاسو', 'Pabon–Lasso scatter plot')}</h3>
 <p className="text-sm font-semibold">{t('واحد هر نقطه: یک {unit}', 'Each point represents one {unit}')}</p>
 <p className="text-xs text-slate-500">{fixedReference ? t('خطوط مرجع تمرین ثابت‌اند: اشغال تخت ۷۰٪ و گردش تخت ۲۵ بار در دوره.', 'Fixed exercise reference lines: 70% occupancy and 25 turnovers per period.') : t('محور افقی: اشغال تخت؛ محور عمودی: گردش تخت؛ خطوط مرجع: میانگین سادهٔ {units}، نه هدف یا استاندارد عملکرد.', 'Horizontal axis: bed occupancy; vertical axis: bed turnover; reference lines: unweighted unit means, not performance targets or standards')}</p>
 <p className="text-sm">{t('جای نقطه فقط از درصد اشغال تخت و گردش تخت به دست می‌آید. مدت اقامت برای تفسیر و بررسی سازگاری داده‌هاست، نه تعیین ناحیه.', 'Only bed occupancy and bed turnover determine the point’s position. Length of stay supports interpretation and consistency checks; it does not determine the quadrant.')}</p>
 <p className="text-xs">{t(`دورهٔ گزارش‌دهی: ${periodDays} روز`, `Reporting period: ${periodDays} days`)}</p>
 <p className="text-sm text-slate-600">{t('برای نقاط نزدیک یا هم‌پوشان، واحد را از فهرست یا جدول زیر انتخاب کنید. انتخاب ثابت می‌ماند؛ مختصات نقاط تغییر نمی‌کنند.', 'For nearby or overlapping points, select a unit from the list or table below. Selection persists; point coordinates are not changed.')}</p>
 <div className="sm:hidden"><label className="block text-sm font-semibold">{t('انتخاب {unit}', 'Select {unit}')}
 <select className="mt-2 block w-full rounded-xl border bg-transparent p-3" value={selected?.id ?? ''} onChange={event => setActiveId(event.target.value || null)}>
 <option value="">{t('بدون انتخاب', 'No selection')}</option>
 {wards.map(w => <option key={w.id} value={w.id}>{w.label} — BOR {fmt(w.bor)}%, BTO {fmt(w.bto)}</option>)}
 </select></label></div>
 <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50" disabled={activeId === null} onClick={() => setActiveId(null)}>{t('لغو انتخاب واحد روی نمودار', 'Deselect unit on chart')}</button>
 <p className="text-xs text-[var(--color-muted)]">{t('این دکمه فقط برجسته‌سازیِ واحد انتخاب‌شده را لغو می‌کند؛ داده‌ها حذف نمی‌شوند.', 'This only removes the selected unit’s highlight. It does not delete any data.')}</p>
 <div dir="ltr" className="overflow-x-auto rounded-xl border p-3"><svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full min-w-[480px] max-w-[640px]" role="img"
 aria-label={t('نمودار اشغال تخت و گردش تخت؛ جزئیات هر {unit} با تمرکز یا اشاره نمایش داده می‌شود.', 'Bed occupancy versus bed turnover; focus or point to a unit to view details.')}>
 <rect x={m.left} y={m.top} width={mx-m.left} height={my-m.top} fill="#0ea5e9" fillOpacity={0.06}/><rect x={mx} y={m.top} width={width-m.right-mx} height={my-m.top} fill="#10b981" fillOpacity={0.06}/><rect x={m.left} y={my} width={mx-m.left} height={height-m.bottom-my} fill="#ef4444" fillOpacity={0.06}/><rect x={mx} y={my} width={width-m.right-mx} height={height-m.bottom-my} fill="#f59e0b" fillOpacity={0.06}/>
 {[0,25,50,75,100].map(v => <g key={`x${v}`}><line x1={x(v)} x2={x(v)} y1={m.top} y2={height-m.bottom} stroke="#94a3b8" strokeOpacity={0.3} strokeDasharray="3 3"/><text x={x(v)} y={height-m.bottom+18} textAnchor="middle" fontSize={10} fill="currentColor">{v}%</text></g>)}
 {[0,.25,.5,.75,1].map(f => { const v = Math.round(maxBto*f); return <g key={f}><line x1={m.left} x2={width-m.right} y1={y(v)} y2={y(v)} stroke="#94a3b8" strokeOpacity={0.3} strokeDasharray="3 3"/><text x={m.left-10} y={y(v)+4} textAnchor="end" fontSize={10} fill="currentColor">{v}</text></g>; })}
 <path d={`M ${m.left} ${m.top} V ${height-m.bottom} H ${width-m.right}`} fill="none" stroke="#94a3b8"/>
 <text x={m.left+pw/2} y={height-15} textAnchor="middle" fontSize={12} fill="currentColor">{t('درصد اشغال تخت (BOR %)', 'Bed occupancy rate (BOR %)')}</text><text transform={`translate(18,${m.top+ph/2}) rotate(-90)`} textAnchor="middle" fontSize={12} fill="currentColor">{t('گردش تخت (BTO)', 'Bed turnover (BTO)')}</text>
 <line x1={mx} x2={mx} y1={m.top} y2={height-m.bottom} stroke="#f43f5e" strokeDasharray="5 5"/><line x1={m.left} x2={width-m.right} y1={my} y2={my} stroke="#f43f5e" strokeDasharray="5 5"/>
 <g pointerEvents="none" aria-hidden="true">
   {quadrantLabels.map(({ label, x1, x2, y1, y2 }) => {
     const fontSize = Math.min(15, (x2 - x1) / 1.8, (y2 - y1) * 0.7);
     if (fontSize < 7) return null;
     return <text key={label} x={(x1 + x2) / 2} y={(y1 + y2) / 2}
       textAnchor="middle" dominantBaseline="central" direction="ltr" fontSize={fontSize} fontWeight="700" fill="currentColor" opacity={0.7}>{label}</text>;
   })}
 </g>
 <text x={mx+4} y={m.top+12} fontSize={10} fill="#f43f5e">{fixedReference ? t('مرجع BOR', 'Reference BOR') : t('میانگین BOR', 'Mean BOR')}: {fmt(cutoffs.borMean)}%</text><text x={width-m.right-4} y={my-6} textAnchor="end" fontSize={10} fill="#f43f5e">{fixedReference ? t('مرجع BTO', 'Reference BTO') : t('میانگین BTO', 'Mean BTO')}: {fmt(cutoffs.btoMean)}</text>
 {wards.map(w => <g key={w.id} tabIndex={0} role="img" aria-label={`${w.label}: BOR ${fmt(w.bor)}%, BTO ${fmt(w.bto)}, ALOS ${displayAlos(w)}${w.rawActivity ? t(' (برآوردی)', ' (estimated)') : ''} ${t('روز', 'days')}, ${w.quadrant}`} onFocus={() => setHoverId(w.id)} onBlur={() => setHoverId(null)} onMouseEnter={() => setHoverId(w.id)} onMouseLeave={() => setHoverId(null)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setActiveId(w.id); } }} onClick={() => setActiveId(w.id)}><title>{w.label}: BOR {fmt(w.bor)}%, BTO {fmt(w.bto)}, ALOS {displayAlos(w)}</title><circle cx={x(w.bor)} cy={y(w.bto)} r={highlightedId === w.id ? 9 : 7} fill={quadrantCopy[w.quadrant].color} stroke="white" strokeWidth={2}/><text x={x(w.bor)} y={y(w.bto)-12} textAnchor="middle" fontSize={10} fill="currentColor" style={{ unicodeBidi: 'plaintext' }}>{w.label.length > 10 ? `${w.label.slice(0,8)}…` : w.label}</text></g>)}
 {selected && <circle cx={x(selected.bor)} cy={y(selected.bto)} r={12} fill="none" stroke="#0f172a" strokeWidth={2} pointerEvents="none" />}
 </svg></div>
 {selected && nearby.length > 0 && <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm"><p>{t('واحدهای نزدیک یا هم‌پوشان — شامل واحد انتخاب‌شده (فاصله حداکثر ۱۸ واحد در مختصات داخلی نمودار؛ نه معیار تشابه آماری):', 'Nearby or overlapping units — including the selected unit (within 18 internal chart units; not a statistical similarity criterion):')}</p><div className="mt-2 flex flex-wrap gap-2">{[selected, ...nearby].map(w => <button type="button" aria-pressed={w.id === selected.id} className={`rounded-lg border px-3 py-2 ${w.id === selected.id ? 'bg-emerald-100 font-bold' : 'bg-white'}`} key={w.id} onClick={() => setActiveId(w.id)}><bdi>{w.label}</bdi>{w.id === selected.id ? ` ✓ ${t('(انتخاب‌شده)', '(selected)')}` : ''}</button>)}</div></div>}
 <div className="hidden overflow-x-auto sm:block"><table className="w-full text-center text-sm"><caption className="mb-2 text-start font-semibold">{t('مقایسه و انتخاب واحد در نمودار', 'Compare and select a chart unit')}</caption><thead><tr><th scope="col" className="p-2">{t('واحد', 'Unit')}</th><th scope="col" className="p-2"><bdi dir="ltr">BOR (%)</bdi></th><th scope="col" className="p-2"><bdi dir="ltr">BTO</bdi></th><th scope="col" className="p-2"><bdi dir="ltr">ALOS</bdi></th></tr></thead><tbody>{wards.map(w => <tr key={w.id} className={selected?.id === w.id ? 'bg-emerald-50' : ''}><th scope="row" className="p-2"><button type="button" aria-pressed={selected?.id === w.id} className="rounded-lg border px-3 py-2" onClick={() => setActiveId(w.id)}><bdi>{w.label}</bdi>{selected?.id === w.id ? ' ✓' : ''}</button></th><td className="p-2 tabular-nums"><bdi dir="ltr">{fmt(w.bor)}</bdi></td><td className="p-2 tabular-nums"><bdi dir="ltr">{fmt(w.bto)}</bdi></td><td className="p-2 tabular-nums"><bdi dir="ltr">{displayAlos(w)}</bdi></td></tr>)}</tbody></table></div>
 {wards.some(w => w.rawActivity) && <p className="text-xs text-slate-600">{t('ستاره: برآورد مدت اقامت از تقسیم تخت‌روز اشغالی بر تعداد خروج‌ها (با احتساب فوت).', '* Estimated length of stay: occupied bed-days divided by discharges (including deaths).')}</p>}
 {active && <div className="rounded-xl border p-3 text-xs" role="status"><h4 className="font-bold"><bdi>{active.label}</bdi> — {active.quadrant}: {t(quadrantCopy[active.quadrant].fa, quadrantCopy[active.quadrant].en)}</h4><p className="my-2" dir="ltr">BOR: {fmt(active.bor)}% · BTO: {fmt(active.bto)} · ALOS: {displayAlos(active)} {t('روز', 'days')}</p><p>{t(quadrantCopy[active.quadrant].faDetail, quadrantCopy[active.quadrant].enDetail)}</p></div>}
 {showPublication && <details className="rounded-xl border p-3"><summary className="cursor-pointer font-semibold">{t('نمای انتشار و دانلود خروجی‌ها', 'Publication view and downloads')}</summary><div className="mt-4"><PublicationPlot wards={wards} cutoffs={cutoffs} periodDays={periodDays} dataOrigin={dataOrigin} wordReport={wordReport} /></div></details>}
 </section>;
}

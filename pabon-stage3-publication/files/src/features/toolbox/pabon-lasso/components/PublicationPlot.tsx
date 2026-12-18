import { useRef, useState } from 'react';
import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { usePabonLanguage } from '../lib/usePabonLanguage';
import { publicationGroups, publicationLabelY } from '../lib/publicationLayout';

interface Props { wards: ClassifiedWard[]; cutoffs: QuadrantCutoffs; periodDays: number }
export default function PublicationPlot({ wards, cutoffs, periodDays }: Props) {
 const { text: t, language } = usePabonLanguage();
 const svgRef = useRef<SVGSVGElement>(null);
 const [error, setError] = useState('');
 const groups = publicationGroups(wards);
 const labelGap = Math.max(26, ...groups.map(g => Math.ceil(g.members.length / 7) * 12 + 10));
 const plotHeight = Math.max(380, groups.length * labelGap);
 const left = 80, top = 85, plotWidth = 540, right = left + plotWidth, bottom = top + plotHeight;
 const maxBor = Math.max(120, ...wards.map(w => w.bor * 1.1), cutoffs.borMean * 1.5);
 const maxBto = Math.max(120, ...wards.map(w => w.bto * 1.3), cutoffs.btoMean * 1.5);
 const x = (value: number) => left + value / maxBor * plotWidth;
 const y = (value: number) => bottom - value / maxBto * plotHeight;
 const ordered = [...groups].sort((a,b) => y(a.bto) - y(b.bto) || a.bor - b.bor);
 const labelY = publicationLabelY(ordered.map(g => y(g.bto)), top + 10, bottom - labelGap, labelGap);
 // Fixed-width code list wraps; names are never abbreviated in the exported key.
 const keyLines = groups.flatMap(g => g.members).sort((a,b) => wards.indexOf(a.ward) - wards.indexOf(b.ward)).flatMap(({ code, ward }) => {
   const nameLines = Array.from(ward.label).reduce<string[]>((lines, char) => {
     if (!lines.length || Array.from(lines[lines.length - 1]).length >= 70) lines.push(char);
     else lines[lines.length - 1] += char;
     return lines;
   }, []);
   return [`${code} | BOR=${ward.bor}% | BTO=${ward.bto} | ALOS=${ward.alos} | ${ward.quadrant}`, ...nameLines];
 });
 const keyTop = bottom + 160;
 const height = keyTop + keyLines.length * 21 + 35;
 function download() {
   if (!svgRef.current) return;
   try {
     const copy = svgRef.current.cloneNode(true) as SVGSVGElement;
     copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
     const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n', new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml;charset=utf-8' });
     const url = URL.createObjectURL(blob);
     const link = document.createElement('a'); link.href = url; link.download = `pabon-publication-${language}.svg`;
     document.body.appendChild(link); link.click(); link.remove();
     window.setTimeout(() => URL.revokeObjectURL(url), 1000); setError('');
   } catch { setError(t('ساخت فایل SVG ناموفق بود.', 'Could not create SVG file.')); }
 }
 return <section className="space-y-3 rounded-xl border p-4">
 <h4 className="font-bold">{t('نمای مستقل برای انتشار — پیش‌نمایش آزمایشی', 'Standalone publication view — experimental preview')}</h4>
 <p className="text-sm">{t('مختصات واقعی حفظ شده‌اند. خطوط راهنما شناسه‌ها را به نقاط متصل می‌کنند؛ فقط برابری دقیق BOR و BTO نشانگر مشترک می‌سازد. شناسه‌های U بر اساس ترتیب فعلی ردیف‌ها هستند؛ شکل و راهنمای آن را با هم استفاده کنید.', 'Actual coordinates are preserved. Leader lines connect identifiers to points; only exactly equal BOR and BTO share a marker. U identifiers follow current row order; use the figure and its key together.')}</p>
 <p className="text-xs">{t('برای مجموعه‌های متراکم، فایل خروجی و خطوط راهنما را پیش از انتشار بازبینی کنید. نمای بزرگ‌شده و خروجی PNG هنوز اضافه نشده‌اند.', 'For dense datasets, inspect the exported figure and leader lines before publication. Magnified inset and PNG export are not included yet.')}</p>
 <button type="button" className="rounded-xl border px-4 py-2 font-semibold" onClick={download}>{t('دانلود SVG همراه راهنمای کامل', 'Download SVG with complete key')}</button>
 {error && <p role="alert">{error}</p>}
 <div className="overflow-x-auto rounded-xl border bg-white" dir="ltr">
 <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 1100 ${height}`} width="1100" height={height} role="img" aria-label={t('نمودار مستقل پابن‌لاسو با شناسه و راهنمای واحدها', 'Standalone Pabon–Lasso plot with unit identifiers and key')} style={{ display: 'block', fontFamily: 'Arial, sans-serif', color: '#111827', background: '#ffffff' }}>
 <title>{t('نمودار پابن‌لاسو', 'Pabon–Lasso plot')}</title>
 <desc>{t('مختصات بدون جابه‌جایی؛ نشانگر مشترک فقط برای BOR و BTO دقیقاً یکسان.', 'No point displacement; shared markers only for exactly equal BOR and BTO.')}</desc>
 <rect width="1100" height={height} fill="white"/>
 <text x="80" y="30" fontSize="20" fill="#111827">{t('نمودار پابن‌لاسو', 'Pabon–Lasso plot')}</text>
 <text x="80" y="57" fontSize="14" fill="#111827">{t(`دوره: ${periodDays} روز؛ سطح: {unit}؛ تعداد: ${wards.length}`, `Period: ${periodDays} days; level: {unit}; N=${wards.length}`)}</text>
 {[0,.25,.5,.75,1].map(f => <g key={f}>
 <line x1={left + f * plotWidth} x2={left + f * plotWidth} y1={top} y2={bottom} stroke="#d1d5db" strokeDasharray="3 3"/>
 <line x1={left} x2={right} y1={top + f * plotHeight} y2={top + f * plotHeight} stroke="#d1d5db" strokeDasharray="3 3"/>
 <text x={left + f * plotWidth} y={bottom + 23} textAnchor="middle" fontSize="12" fill="#111827">{Number((f * maxBor).toFixed(2))}%</text>
 <text x={left - 12} y={y(f * maxBto) + 4} textAnchor="end" fontSize="12" fill="#111827">{Number((f * maxBto).toFixed(2))}</text>
 </g>)}
 <path d={`M ${left} ${top} V ${bottom} H ${right}`} fill="none" stroke="#111827"/>
 <line x1={x(cutoffs.borMean)} x2={x(cutoffs.borMean)} y1={top} y2={bottom} stroke="#4b5563" strokeDasharray="6 4"/>
 <line x1={left} x2={right} y1={y(cutoffs.btoMean)} y2={y(cutoffs.btoMean)} stroke="#4b5563" strokeDasharray="6 4"/>
 <text x={(left + right)/2} y={bottom + 48} textAnchor="middle" fontSize="14" fill="#111827">BOR (%)</text>
 <text transform={`translate(24,${(top + bottom)/2}) rotate(-90)`} textAnchor="middle" fontSize="14" fill="#111827">BTO</text>
 {ordered.map((g, i) => <g key={g.members[0].ward.id}>
 <path d={`M ${x(g.bor)} ${y(g.bto)} L ${right + 25} ${labelY[i]} H ${right + 40}`} stroke="#6b7280" fill="none" strokeWidth="1"/>
 {Array.from({length: Math.ceil(g.members.length / 7)}, (_, line) => <text key={line} x={right + 48} y={labelY[i] + line * 12} fontSize="11" fill="#111827">{g.members.slice(line * 7, line * 7 + 7).map(member => member.code).join(', ')}{line === 0 && g.members.length > 1 ? ` (n=${g.members.length})` : ''}</text>)}
 </g>)}
 {groups.map(g => <g key={g.members[0].ward.id}><circle cx={x(g.bor)} cy={y(g.bto)} r="5" fill="white" stroke="#111827" strokeWidth="1.7"/>{g.members.length > 1 && <circle cx={x(g.bor)} cy={y(g.bto)} r="8" fill="none" stroke="#111827" strokeWidth="1"/>}</g>)}
 <text x="80" y={bottom + 78} fontSize="13" fill="#111827">{t(`خطوط مرجع: میانگین سادهٔ واحدها؛ BOR=${cutoffs.borMean.toFixed(3)}%؛ BTO=${cutoffs.btoMean.toFixed(3)}`, `Reference lines: unweighted unit means; BOR=${cutoffs.borMean.toFixed(3)}%; BTO=${cutoffs.btoMean.toFixed(3)}`)}</text>
 <text x="80" y={bottom + 101} fontSize="13" fill="#111827">{t('نشانگر دوحلقه: مختصات دقیقاً یکسان؛ n تعداد واحدهاست. هیچ نقطه‌ای جابه‌جا نشده است.', 'Double-ring marker: exactly identical coordinates; n is the unit count. No points displaced.')}</text>
 <text x="80" y={bottom + 124} fontSize="13" fill="#111827">{t('ALOS بر حسب روز است. شناسه‌ها مختص ترتیب ردیف‌های این خروجی هستند.', 'ALOS is in days. Identifiers refer to the row order in this export.')}</text>
 {keyLines.map((line, i) => <text key={i} x="80" y={keyTop + i * 21} fontSize="13" fill="#111827" style={{ unicodeBidi: 'plaintext' }}>{line}</text>)}
 </svg></div>
 </section>;
}

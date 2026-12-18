import { useRef, useState } from 'react';
import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import type { DataOrigin } from '../lib/dataOrigin';
import { usePabonLanguage } from '../lib/usePabonLanguage';
import { publicationPng, saveBlob } from '../lib/publicationExport';
import { publicationGroups } from '../lib/publicationLayout';

interface Props { wards: ClassifiedWard[]; cutoffs: QuadrantCutoffs; periodDays: number; dataOrigin: DataOrigin }
export default function PublicationPlot({ wards, cutoffs, periodDays, dataOrigin }: Props) {
 const { text: t, language } = usePabonLanguage();
 const ref = useRef<SVGSVGElement>(null);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 const groups = publicationGroups(wards);
 const maxX = Math.max(120, ...wards.map(w => w.bor * 1.1), cutoffs.borMean * 1.5);
 const maxY = Math.max(120, ...wards.map(w => w.bto * 1.3), cutoffs.btoMean * 1.5);
 const x = (v: number) => 80 + v / maxX * 560;
 const y = (v: number) => 530 - v / maxY * 380;
 // Connected visual clusters: screen distance, never a statistical similarity rule.
 const unseen = new Set(groups.map((_,i) => i));
 const clusters: number[][] = [];
 while (unseen.size) {
   const start = unseen.values().next().value;
   if (start === undefined) break;
   const cluster = [start]; unseen.delete(start);
   for (let k = 0; k < cluster.length; k++) for (const j of [...unseen]) {
     const a = groups[cluster[k]], b = groups[j];
     if (Math.hypot(x(a.bor)-x(b.bor), y(a.bto)-y(b.bto)) < 22) { cluster.push(j); unseen.delete(j); }
   }
   if (cluster.length > 1) clusters.push(cluster);
 }
 const memberCode = (i: number) => groups[i].members.map(m => m.code).join(', ');
 const boxHeight = 260;
 const keyTop = 760 + clusters.length * boxHeight;
 const entries = groups.flatMap(g => g.members).sort((a,b) => wards.indexOf(a.ward)-wards.indexOf(b.ward));
 const rows = entries.map(entry => ({...entry, lines: entry.ward.label.match(/.{1,38}/gu) ?? ['']}));
 const rowHeights = rows.map(r => Math.max(34, r.lines.length * 18 + 12));
 const totalHeight = keyTop + 45 + rowHeights.reduce((a,b)=>a+b,0) + 35;
 const origin = dataOrigin === 'sample' ? t('نمونهٔ آموزشی؛ دادهٔ واقعی نیست', 'Educational sample; not real-world data') : dataOrigin === 'sample-derived' ? t('برگرفته از نمونهٔ آموزشی؛ دادهٔ واقعی تأییدشده نیست', 'Derived from educational sample; not verified real-world data') : dataOrigin === 'user' ? t('ورودی کاربر؛ منشأ مستقل تأیید نشده است', 'User input; source not independently verified') : t('منشأ نامشخص', 'Unknown provenance');
 async function downloadPng() {
   if (!ref.current || busy) return;
   setBusy(true); setError('');
   // Capture the current language/figure even if UI state changes during encoding.
   const filename = `pabon-lasso-${language}.png`;
   const snapshot = ref.current.cloneNode(true) as SVGSVGElement;
   try { saveBlob(await publicationPng(snapshot), filename); }
   catch (cause) {
     setError(cause instanceof Error && cause.message === 'PNG_SIZE_LIMIT'
       ? t('شکل برای خروجی PNG با وضوح کامل بیش از حد بزرگ است. از نسخهٔ برداری استفاده کنید یا تعداد واحدها را کاهش دهید.', 'Figure exceeds the full-resolution PNG size limit. Use the vector version or fewer units.')
       : t('ساخت PNG ناموفق بود؛ دوباره تلاش کنید یا نسخهٔ برداری را دانلود کنید.', 'PNG export failed; retry or download the vector version.'));
   } finally { setBusy(false); }
 }
 function download() {
   if (!ref.current) return;
   try {
     const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n',new XMLSerializer().serializeToString(ref.current)],{type:'image/svg+xml;charset=utf-8'});
     const url=URL.createObjectURL(blob), link=document.createElement('a');
     link.href=url;link.download=`pabon-publication-v2-${language}.svg`;document.body.appendChild(link);link.click();link.remove();
     setTimeout(()=>URL.revokeObjectURL(url),1000);setError('');
   } catch { setError(t('ساخت فایل ناموفق بود.', 'Export failed.')); }
 }
 const textLine = (value: string, yy: number, size=13) => <text x="80" y={yy} fontSize={size} direction={language === 'fa' ? 'rtl' : 'ltr'} textAnchor={language === 'fa' ? 'end' : 'start'} style={{unicodeBidi:'plaintext'}}>{value}</text>;
 return <section className="space-y-3 rounded-xl border p-4">
 <h4 className="font-bold">{t('نمای انتشار — نسخهٔ بازطراحی‌شدهٔ آزمایشی', 'Publication view — redesigned experimental version')}</h4>
 <p className="text-sm">{t('مختصات ثابت‌اند. برای نقاط نزدیک، نمای بزرگ‌شده با محور مستقل اضافه می‌شود. نزدیکی بصری معیار تشابه آماری نیست. پیش از انتشار، فایل و خوانایی آن در اندازهٔ نهایی بررسی شود.', 'Coordinates are unchanged. Nearby points receive a magnified panel with its own axes. Visual proximity is not statistical similarity. Inspect the export at final publication size.')}</p>
 <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} aria-busy={busy} className="rounded-xl border px-4 py-2 font-semibold disabled:opacity-50" onClick={downloadPng}>{busy ? t('در حال ساخت تصویر…', 'Creating image…') : t('دانلود نمودار پابن–لاسو', 'Download Pabon–Lasso chart')}</button>
 <button type="button" disabled={busy} className="rounded-xl border px-4 py-2 text-sm" onClick={download}>{t('نسخهٔ برداری برای ویرایش و چاپ (SVG)', 'Vector version for editing and print (SVG)')}</button></div>

 <div dir="ltr" className="overflow-auto rounded-xl border bg-white">
 <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width="1100" height={totalHeight} viewBox={`0 0 1100 ${totalHeight}`} role="img" aria-label={t('نمودار پابن‌لاسو با نمای بزرگ‌شده و جدول واحدها', 'Pabon–Lasso plot with magnified panels and unit table')} style={{fontFamily:'Arial, sans-serif', color:'#111827'}} fill="#111827">
 <title>Pabon–Lasso</title><desc>Actual coordinates; no jitter. Magnified panels have independent scales. Exact overlaps share markers.</desc>
 <rect width="1100" height={totalHeight} fill="white"/>
 {textLine(t('نمودار پابن‌لاسو', 'Pabon–Lasso plot'),30,20)}
 {textLine(t(`دوره: ${periodDays} روز؛ سطح: {unit}؛ تعداد: ${wards.length}`,`Period: ${periodDays} days; level: {unit}; N=${wards.length}`),60)}
 {textLine(origin,87)}
 {[0,.25,.5,.75,1].map(f=><g key={f}><path d={`M ${x(f*maxX)} 150 V 530 M 80 ${y(f*maxY)} H 640`} stroke="#d1d5db" strokeDasharray="3 3" fill="none"/><text x={x(f*maxX)} y="551" textAnchor="middle" fontSize="12">{+(f*maxX).toFixed(2)}%</text><text x="68" y={y(f*maxY)+4} textAnchor="end" fontSize="12">{+(f*maxY).toFixed(2)}</text></g>)}
 <path d="M 80 150 V 530 H 640" fill="none" stroke="#111827"/>
 <path d={`M ${x(cutoffs.borMean)} 150 V 530 M 80 ${y(cutoffs.btoMean)} H 640`} fill="none" stroke="#555" strokeDasharray="6 4"/>
 <text x="360" y="580" textAnchor="middle">BOR (%)</text><text transform="translate(25,340) rotate(-90)" textAnchor="middle">BTO</text>
 {groups.map((g,i)=><g key={i}><circle cx={x(g.bor)} cy={y(g.bto)} r="5" fill="white" stroke="#111827" strokeWidth="1.6"/>{g.members.length>1 && <circle cx={x(g.bor)} cy={y(g.bto)} r="8" fill="none" stroke="#111827"/>}{!clusters.some(c=>c.includes(i)) && <text x={x(g.bor)+9} y={y(g.bto)-9} fontSize="12">{memberCode(i)}</text>}</g>)}
 {clusters.map((c,k)=>{
   const xs=c.map(i=>x(groups[i].bor)), ys=c.map(i=>y(groups[i].bto));
   const bx=Math.max(80,Math.min(...xs)-12), by=Math.max(150,Math.min(...ys)-12);
   return <g key={k}><rect x={bx} y={by} width={Math.min(640,bx+Math.max(...xs)-Math.min(...xs)+24)-bx} height={Math.min(530,by+Math.max(...ys)-Math.min(...ys)+24)-by} fill="none" stroke="#555" strokeDasharray="3 2"/><text x={Math.max(...xs)+15} y={Math.min(...ys)-15} fontSize="12">Z{k+1}</text></g>;
 })}
 {textLine(t('خطوط مرجع: میانگین سادهٔ واحدها؛ هدف یا استاندارد عملکرد نیستند.', 'Reference lines: unweighted unit means, not performance targets.'),615)}
 <text x="80" y="640" fontSize="13" direction="ltr">{`Mean BOR = ${cutoffs.borMean.toFixed(3)}% | Mean BTO = ${cutoffs.btoMean.toFixed(3)}`}</text>
 {textLine(t('نشانگر دوحلقه: مختصات دقیقاً برابر. Z: محدودهٔ بزرگ‌نمایی؛ بدون جابه‌جایی نقاط.', 'Double ring: exactly equal coordinates. Z: magnified region; no point displacement.'),665)}
 {textLine(t('ربع‌ها: Q1 کم/کم؛ Q2 اشغال بالا/گردش کم؛ Q3 اشغال کم/گردش بالا؛ Q4 بالا/بالا.', 'Quadrants: Q1 low/low; Q2 high BOR/low BTO; Q3 low BOR/high BTO; Q4 high/high.'),690)}
 {textLine(t('ALOS: روز. شناسه‌ها وابسته به ترتیب فعلی ردیف‌ها هستند. شکل و جدول را با هم استفاده کنید.', 'ALOS: days. IDs follow current row order. Use the plot and table together.'),715)}
 {clusters.map((c,k)=>{
   const values=c.map(i=>groups[i]); const loX=Math.min(...values.map(g=>g.bor)),hiX=Math.max(...values.map(g=>g.bor));
   const loY=Math.min(...values.map(g=>g.bto)),hiY=Math.max(...values.map(g=>g.bto));
   const padX=Math.max((hiX-loX)*.3,.001),padY=Math.max((hiY-loY)*.3,.001);
   const a=loX-padX,b=hiX+padX,d=loY-padY,e=hiY+padY, top=780+k*boxHeight;
   const xx=(v:number)=>100+(v-a)/(b-a)*430, yy=(v:number)=>top+160-(v-d)/(e-d)*150;
   return <g key={k}><text x="80" y={top-10} fontSize="14">{`Z${k+1} — ${t('نمای بزرگ‌شده؛ مقیاس مستقل', 'Magnified panel; independent scales')}`}</text>
   <path d={`M 100 ${top+10} V ${top+160} H 530`} stroke="#111827" fill="none"/>
   {[0,.5,1].map(f=><g key={f}><text x={xx(a+f*(b-a))} y={top+182} textAnchor="middle" fontSize="11">{+(a+f*(b-a)).toPrecision(6)}</text><text x="90" y={yy(d+f*(e-d))+4} textAnchor="end" fontSize="11">{+(d+f*(e-d)).toPrecision(6)}</text></g>)}
   <text x="315" y={top+204} textAnchor="middle" fontSize="12">BOR (%)</text><text x="45" y={top+80} fontSize="12">BTO</text>
   {values.map((g,j)=><g key={j}><circle cx={xx(g.bor)} cy={yy(g.bto)} r="4" fill="white" stroke="#111827"/>{g.members.length>1&&<circle cx={xx(g.bor)} cy={yy(g.bto)} r="7" fill="none" stroke="#111827"/>}<text x={xx(g.bor)+8} y={yy(g.bto)-8} fontSize="12">{memberCode(c[j])}</text></g>)}
   </g>;
 })}
 <text x="80" y={keyTop+5} fontSize="14">ID</text><text x="160" y={keyTop+5} fontSize="14">{t('نام واحد', 'Unit name')}</text><text x="650" y={keyTop+5}>BOR (%)</text><text x="770" y={keyTop+5}>BTO</text><text x="870" y={keyTop+5}>ALOS (d)</text><text x="1000" y={keyTop+5}>Q</text>
 {rows.map((r,i)=>{const yy=keyTop+32+rowHeights.slice(0,i).reduce((a,b)=>a+b,0);return <g key={r.code} fontSize="13"><line x1="80" x2="1050" y1={yy-19} y2={yy-19} stroke="#ddd"/><text x="80" y={yy}>{r.code}</text>{r.lines.map((line,j)=><text key={j} x="160" y={yy+j*18} style={{unicodeBidi:'plaintext'}}>{line}</text>)}<text x="650" y={yy}>{r.ward.bor}</text><text x="770" y={yy}>{r.ward.bto}</text><text x="870" y={yy}>{r.ward.alos}</text><text x="1000" y={yy}>{r.ward.quadrant}</text></g>})}
 </svg></div></section>;
}

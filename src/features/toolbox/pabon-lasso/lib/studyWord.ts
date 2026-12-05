import JSZip from 'jszip';
import { publicationPng } from './publicationExport';
import { classifyAll } from './pabon';
import { quadrants, reportSeries, stats, type ReportInput } from './reportSeries';

type Group = ReturnType<typeof reportSeries>[number][number];
// eslint-disable-next-line no-control-regex -- Strip characters forbidden by XML 1.0 before escaping report text.
const xml = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);
const header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns = 'http://schemas.openxmlformats.org';
const office = `${ns}/officeDocument/2006/relationships`;
const qLabels = ['Q₁', 'Q₂', 'Q₃', 'Q₄'];
export async function buildStudyWord(input: ReportInput, all: boolean, fa: boolean, render: (svg: string) => Promise<Blob> = rasterize) {
  const t = (a: string, b: string) => fa ? a : b;
  const n = (v: number | null | undefined) => v == null ? '—' : new Intl.NumberFormat(fa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 2, useGrouping: false }).format(v);
  const windowLabel = (value: string) => fa && value.trim().toLowerCase() === 'annual' ? 'سالانه' : value;
  const period = (g: Group) => g.period ? `${n(g.period.year)} · ${windowLabel(g.period.window)}` : t('دورهٔ فعال', 'Active period');
  const latinIdentifier = (s: string) => /[A-Za-z0-9]/.test(s) && /^[\x20-\x7e]+$/.test(s);
  const run = (s: string, size: number, bold: boolean, num: boolean, ltr: boolean) => `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${bold ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>${fa && ltr ? '<w:rtl w:val="0"/>' : fa && !num ? '<w:rtl/>' : ''}<w:lang w:val="${fa && !ltr ? 'fa-IR' : 'en-US'}" w:bidi="${fa && !ltr ? 'fa-IR' : 'en-US'}"/></w:rPr><w:t xml:space="preserve">${xml(s)}</w:t></w:r>`;
  const p = (s: string, size = 21, bold = false, num = false, ltr = false, options?: { keepWithTable?: boolean; ltrTail?: string }) => `<w:p><w:pPr>${bold || options?.keepWithTable ? '<w:keepNext/>' : ''}${options?.keepWithTable ? '<w:keepLines/>' : ''}${fa ? (ltr ? '<w:bidi w:val="0"/>' : '<w:bidi/>') : ''}<w:spacing w:after="80"/>${fa && ltr ? '<w:jc w:val="right"/>' : ''}</w:pPr>${run(s, size, bold, num, ltr)}${options?.ltrTail === undefined ? '' : run(`\u200e${options.ltrTail}\u200e`, size, bold, false, true)}</w:p>`;
  const table = (head: string[], rows: string[][], identifierColumn = -1) => `<w:tbl><w:tblPr>${fa ? '<w:bidiVisual/>' : ''}<w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single"/><w:bottom w:val="single"/><w:insideH w:val="single" w:color="D8E0E7"/></w:tblBorders></w:tblPr><w:tblGrid>${head.map(() => `<w:gridCol w:w="${Math.floor(14000 / head.length)}"/>`).join('')}</w:tblGrid>${[head, ...rows].map((row, i) => `<w:tr><w:trPr><w:cantSplit/>${i ? '' : '<w:tblHeader/>'}</w:trPr>${row.map((s, col) => `<w:tc>${i ? '' : '<w:tcPr><w:shd w:fill="EAF2F5"/></w:tcPr>'}${p(s, 19, !i, /^Q[₁₂₃₄]$/.test(s), i > 0 && col === identifierColumn && latinIdentifier(s))}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;
  const zip = new JSZip();
  const files: string[] = [];
  const parts: string[] = [p(t('گزارش تحلیل پابون–لاسو', 'Pabon–Lasso analysis report'), 36, true),
    p(`${t('دامنه', 'Scope')}: ${all ? t('همهٔ گروه‌های معتبرِ برگهٔ فعال', 'All valid cohorts on the active worksheet') : t('گروه فعال', 'Active cohort')} · ${input.wardLevel ? t('بخش', 'Ward') : t('بیمارستان', 'Hospital')}`)];
  if (input.sample) parts.push(p(t('دادهٔ آموزشی؛ برای گزارش پژوهشی استفاده نشود.', 'Educational sample; not for research reporting.'), 24, true));
  if (input.source) {
    const source = `${input.source.file} / ${input.source.sheet}`;
    parts.push(fa ? p('منبع: ', 21, false, false, false, { ltrTail: source }) : p(`Source: ${source}`));
  }
  parts.push(p(t('روش و حدود تفسیر', 'Methods and interpretation'), 26, true), p(t('مرزها میانگین حسابی اشغال و گردش تخت در همان گروه–دوره، با گردکردن ابزار است؛ مقدار برابر مرز در سمت بالا قرار می‌گیرد. گروه تک‌واحدی مرجع و ربع ندارد. انحراف معیار نمونه‌ای است (مخرج n−1). درصد ربع‌ها از تعداد واحدهای طبقه‌بندی‌شده محاسبه می‌شود. طول اقامت برآوردی از تقسیم تخت‌روز اشغالی بر تعداد خروج‌ها به دست می‌آید. تغییر ربع تغییر جایگاه نسبی است، نه اثبات بهبود یا افت کارایی.', 'Cutoffs are the rounded within-cohort arithmetic means of occupancy and turnover; ties are high. Single-unit cohorts have no cutoffs or quadrant. SD is sample SD (n−1). Quadrant percentages use classified units as the denominator. Estimated stay is occupied bed-days divided by discharges. Quadrant changes are relative positions, not evidence of improved or reduced efficiency.')));
  for (const series of reportSeries(input, all)) {
    const first = series[0];
    if (!first.wards.length) continue;
    const mode = first.period?.calendar === 'solar-hijri' ? t('هجری شمسی', 'Solar Hijri') : t('میلادی', 'Gregorian');
    parts.push(p(first.period ? [mode, windowLabel(first.period.window), first.wardType].filter(Boolean).join(' · ') : t('نتایج گروه فعال', 'Active cohort results'), 28, true));
    const stat = (a: number[]) => { const s = stats(a); return s.n ? `${n(s.mean)} ± ${n(s.sd)} (${n(s.n)})` : t('داده‌ای موجود نیست', 'No data available'); };
    parts.push(p(t('شاخص‌ها: میانگین ± انحراف معیار (تعداد)', 'Indicators: mean ± SD (n)'), 24, true), table([
      t('دوره', 'Period'), t('روز / تعداد', 'Days / n'), t('اشغال تخت (٪)', 'Occupancy (%)'), t('گردش تخت در دوره', 'Turnover per period'), t('اقامت واردشده (روز)', 'Entered stay (days)'), t('اقامت برآوردی (روز)', 'Estimated stay (days)')], series.map(g => [period(g), `${n(g.days)} / ${n(g.wards.length)}`, stat(g.wards.map(w => w.bor)), stat(g.wards.map(w => w.bto)), stat(g.wards.filter(w => w.bto > 0 && !w.rawActivity).map(w => w.alos)), stat(g.wards.filter(w => w.bto > 0 && w.rawActivity).map(w => w.alos))])));
    parts.push(p(t('توزیع ربع‌ها: تعداد (درصد)', 'Quadrant distribution: n (%)'), 24, true), table([t('دوره', 'Period'), t('مخرج', 'Denominator'), t('مرجع اشغال / گردش', 'Occupancy / turnover cutoffs'), ...qLabels], series.map(g => [period(g), g.cutoffs ? n(g.wards.length) : '—', g.cutoffs ? `${n(g.cutoffs.borMean)} / ${n(g.cutoffs.btoMean)}` : '—', ...g.counts.map(c => g.cutoffs ? `${n(c)} (${n(100 * c / g.wards.length)}${t('٪', '%')})` : '—')])));
    if (new Set(series.map(g => g.days)).size > 1) parts.push(p(t('طول دوره‌ها متفاوت است؛ گردش تخت خام را به‌عنوان تغییر قابل‌مقایسه تفسیر نکنید.', 'Period lengths differ; do not interpret raw turnover differences as comparable changes.')));
    const maxX = series.reduce((m, g) => g.wards.reduce((v, w) => Math.max(v, w.bor), m), 100);
    const maxY = series.reduce((m, g) => Math.max(m, g.wards.reduce((v, w) => Math.max(v, w.bto), 0) * 1.1), 1);
    for (let start = 0; start < series.length; start += 2) {
      const group = series.slice(start, start + 2);
      const i = files.length + 1;
      const title = `${t('شکل', 'Figure')} ${n(i)} — ${group.map(period).join(' / ')}`;
      parts.push(p(title, 24, true));
      const panels = group.map(g => panel(g, maxX, maxY, n, t('درصد اشغال تخت', 'Bed occupancy (%)'), t('گردش تخت در دوره', 'Bed turnover per period')));
      const svg = panels.length === 1 ? panels[0] : `<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="480" viewBox="0 0 1480 480" font-family="Arial,sans-serif"><rect width="1480" height="480" fill="white"/>${panels.map((s, j) => { const x = (fa ? 1 - j : j) * 740; return `<text x="${x + 370}" y="23" text-anchor="middle" font-size="24">${xml(period(group[j]))}</text>${s.replace('<svg ', `<svg x="${x}" y="30" `)}`; }).join('')}</svg>`;
      const image = await render(svg);
      const name = `panel-${i}.png`;
      zip.file(`word/media/${name}`, await image.arrayBuffer()); files.push(name);
      parts.push(drawing(i, title, panels.length === 2));
      for (const g of group) {
      if (g.warningRows.length) parts.push(p(`${t('ردیف‌های دارای هشدار اعتبارسنجی که در تحلیل مانده‌اند', 'Rows with validation warnings retained in analysis')}: ${g.warningRows.map(n).join(t('، ', ', '))}`));
      const classified = g.cutoffs ? new Map(classify(g).map(w => [w.id, w.quadrant])) : null;
      parts.push(p(`${t('کلید شکل و نتایج واحدها', 'Figure key and unit results')} — ${period(g)}`, 23, true), table([t('نقطه', 'Point'), t('واحد', 'Unit'), t('اشغال (٪)', 'Occupancy (%)'), t('گردش', 'Turnover'), t('اقامت (روز)', 'Stay (days)'), t('ربع', 'Quadrant')], g.wards.map((w, index) => [n(index + 1), w.label, n(w.bor), n(w.bto), w.bto > 0 ? `${n(w.alos)}${w.rawActivity ? '*' : ''}` : '—', q(classified?.get(w.id))]), 1));
      if (g.wards.some(w => w.rawActivity)) parts.push(p(t('* طول اقامت برآوردی.', '* Estimated length of stay.')));
      }
    }
    if (series.length < 2) continue;
    const units = [...new Set(series.flatMap(g => [...g.byUnit.keys()]))];
    parts.push(p(t('مسیر ربع واحدها در دوره‌های گزارش‌شده', 'Unit quadrant trajectories across reported periods'), 24, true), p(t('تطبیق با شناسه یا نام ثابت ستون واحد انجام می‌شود؛ تغییر نام یا تغییر ماهیت واحد از روی این داده‌ها قابل‌تشخیص نیست. تغییر ترکیب همتایان نیز ممکن است مرزها را جابه‌جا کند.', 'Matching uses the stable identifier or name in the Unit column; renames and changes to unit identity cannot be inferred. Changes in peer composition can shift the cutoffs.'), 21, false, false, false, fa ? { keepWithTable: true } : undefined));
    for (let j = 0; j < series.length; j += 6) {
      const chunk = series.slice(j, j + 6);
      parts.push(table([t('شناسهٔ واحد', 'Unit identifier'), ...chunk.map(period)], units.map(id => [id, ...chunk.map(g => {
        const unit = g.byUnit.get(id);
        return unit ? (unit.quadrant ? q(unit.quadrant) : t('بدون مرجع', 'No cutoff')) : t('بدون داده', 'Missing');
      })]), 0));
    }
  }
  const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  zip.file('[Content_Types].xml', `${header}<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${mime}.main+xml"/></Types>`);
  const rels = (entries: string) => `${header}<Relationships xmlns="${ns}/package/2006/relationships">${entries}</Relationships>`;
  zip.file('_rels/.rels', rels(`<Relationship Id="rId1" Type="${office}/officeDocument" Target="word/document.xml"/>`));
  zip.file('word/_rels/document.xml.rels', rels(files.map((name, i) => `<Relationship Id="rId${i + 1}" Type="${office}/image" Target="media/${name}"/>`).join('')));
  zip.file('word/document.xml', `${header}<w:document xmlns:w="${ns}/wordprocessingml/2006/main" xmlns:r="${office}" xmlns:wp="${ns}/drawingml/2006/wordprocessingDrawing" xmlns:a="${ns}/drawingml/2006/main" xmlns:pic="${ns}/drawingml/2006/picture"><w:body>${parts.join('')}<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="950" w:right="1000" w:bottom="950" w:left="1000" w:header="450" w:footer="450" w:gutter="0"/>${fa ? '<w:bidi/>' : ''}</w:sectPr></w:body></w:document>`);
  return zip.generateAsync({ type: 'blob', mimeType: mime, compression: 'DEFLATE' });
}
const classify = (g: Group) => g.cutoffs ? classifyAll(g.wards, g.cutoffs) : [];
const q = (code?: typeof quadrants[number]) => code ? qLabels[quadrants.indexOf(code)] : '—';
function panel(g: Group, maxX: number, maxY: number, n: (v: number) => string, xLabel: string, yLabel: string) {
  const x = (v: number) => 78 + v / maxX * 612;
  const y = (v: number) => 375 - v / maxY * 345;
  const line = (a: number, b: number, c: number, d: number, color = '#94a3b8') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${color}"/>`;
  const text = (a: number, b: number, s: string, extra = '') => `<text x="${a}" y="${b}" text-anchor="middle" ${extra}>${xml(s)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="740" height="450" viewBox="0 0 740 450" font-family="Arial,sans-serif" font-size="16" fill="#142334"><rect width="740" height="450" fill="white"/>${[0, .25, .5, .75, 1].map(f => f * maxX).map(v => line(x(v), 30, x(v), 375, '#cbd5e1') + text(x(v), 398, n(v))).join('')}${[0, .25, .5, .75, 1].map(v => line(78, y(v * maxY), 690, y(v * maxY), '#cbd5e1') + text(48, y(v * maxY) + 5, n(v * maxY))).join('')}${g.cutoffs ? line(x(g.cutoffs.borMean), 30, x(g.cutoffs.borMean), 375, '#b91c1c') + line(78, y(g.cutoffs.btoMean), 690, y(g.cutoffs.btoMean), '#b91c1c') + quadrantLabels(x(g.cutoffs.borMean), y(g.cutoffs.btoMean), text) : ''}${g.wards.map((w, i) => `<circle cx="${x(w.bor)}" cy="${y(w.bto)}" r="4" fill="#036985"/>${g.wards.length <= 60 ? text(x(w.bor) + 10, y(w.bto) - 7, n(i + 1), 'font-size="11"') : ''}`).join('')}${text(384, 430, xLabel)}${text(17, 203, yLabel, 'transform="rotate(-90 17 203)"')}</svg>`;
}
function quadrantLabels(mx: number, my: number, text: (x: number, y: number, s: string, extra?: string) => string) {
  return [[78, mx, my, 375], [mx, 690, my, 375], [78, mx, 30, my], [mx, 690, 30, my]].map(([l, r, t, b], i) => r - l < 26 || b - t < 22 ? '' : text((l + r) / 2, (t + b) / 2 + 5, qLabels[i], 'fill="#64748b"')).join('');
}
function drawing(i: number, title: string, paired: boolean) {
  const cx = paired ? 9100000 : 6400000, cy = Math.round(cx * (paired ? 480 / 1480 : 450 / 740));
  return `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="Panel ${i}" descr="${xml(title)}"/><a:graphic><a:graphicData uri="${ns}/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="panel-${i}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}
function rasterize(svg: string) {
  const node = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const svgNode = document.importNode(node, true) as unknown as SVGSVGElement;
  return publicationPng(svgNode);
}

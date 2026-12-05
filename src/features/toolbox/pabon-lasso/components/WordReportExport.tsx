import { useRef, useState } from 'react';
import type { ReportInput } from '../lib/reportSeries';
import { saveBlob } from '../lib/publicationExport';
import { usePabonLanguage } from '../lib/usePabonLanguage';

export default function WordReportExport({ input }: { input: ReportInput }) {
  const { language, text: t } = usePabonLanguage();
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [scope, setScope] = useState<'active' | 'all'>('active');
  const multi = (input.source?.research?.groups.length ?? 0) > 1;
  return <form className="flex flex-wrap items-center gap-2" onSubmit={async event => {
    event.preventDefault();
    if (running.current) return;
    running.current = true; setBusy(true); setError(false);
    try {
      const { buildStudyWord } = await import('../lib/studyWord');
      const all = multi && scope === 'all';
      const blob = await buildStudyWord(input, all, language === 'fa');
      saveBlob(blob, `pabon-lasso-${all ? 'all-cohorts' : 'active-cohort'}-${language}.docx`);
    } catch { setError(true); }
    finally { running.current = false; setBusy(false); }
  }}>
    {multi && <label className="flex flex-wrap items-center gap-2 text-sm">{t('دامنهٔ Word', 'Word scope')}
      <select className="rounded-xl border bg-[var(--color-bg)] px-2 py-2" value={scope} disabled={busy} onChange={e => setScope(e.target.value === 'all' ? 'all' : 'active')}>
        <option value="active">{t('گروه فعال', 'Active cohort')}</option>
        <option value="all">{t('همهٔ گروه‌های معتبرِ برگهٔ فعال', 'All valid cohorts on the active worksheet')}</option>
      </select>
    </label>}
    <button type="submit" disabled={busy} aria-busy={busy} className="rounded-xl border px-4 py-2 text-sm disabled:opacity-50">{busy ? t('در حال ساخت گزارش…', 'Creating report…') : t('دانلود گزارش Word', 'Download Word report')}</button>
    {error && <p role="alert" className="basis-full text-sm">{t('ساخت گزارش Word ناموفق بود. دوباره تلاش کنید.', 'Word export failed. Please try again.')}</p>}
  </form>;
}

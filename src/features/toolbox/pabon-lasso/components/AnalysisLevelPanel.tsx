import { useRef, useState } from 'react';
import type { AnalysisLevel } from '../lib/analysisLevel';
import type { DataOrigin } from '../lib/dataOrigin';
import { usePabonLanguage } from '../lib/usePabonLanguage';

interface Props {
  value: AnalysisLevel;
  onChange: (value: AnalysisLevel) => void;
  rowCount: number;
  dataOrigin: DataOrigin;
  legacySession: boolean;
  onConfirmCurrent?: () => void;
}

export default function AnalysisLevelPanel({ value, onChange, rowCount, dataOrigin, legacySession, onConfirmCurrent }: Props) {
  const { text: t, language, dir } = usePabonLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<AnalysisLevel>('ward');
  const [feedback, setFeedback] = useState(false);
  const sampleBased = rowCount > 0 && (dataOrigin === 'sample' || dataOrigin === 'sample-derived');
  const requestChange = (next: AnalysisLevel) => {
    if (next === value) return;
    if (sampleBased && next === 'hospital') return;
    if (rowCount > 0) {
      setPending(next);
      dialog.current?.showModal();
    } else {
      onChange(next);
      setFeedback(true);
    }
  };
  return <section className="panel space-y-4" lang={language} dir={dir} aria-labelledby="analysis-level-title">
    <h2 id="analysis-level-title" className="text-xl font-bold">{t('سطح تحلیل', 'Analysis level')}</h2>
    <p className="text-sm leading-7">{t('هر ردیف و هر نقطهٔ نمودار باید نمایندهٔ یک واحد در سطح انتخاب‌شده باشد. بیمارستان و بخش بیمارستانی را در یک مجموعهٔ مقایسه مخلوط نکنید.', 'Each row and chart point must represent one unit at the selected level. Do not mix hospitals and hospital wards in one comparison dataset.')}</p>
    <div role="group" aria-label={t('انتخاب سطح تحلیل', 'Choose analysis level')} className="flex flex-wrap gap-3">
      {(['hospital', 'ward'] as const).map(level => <button key={level} type="button" aria-pressed={value === level} disabled={sampleBased && level === 'hospital' && level !== value} onClick={() => requestChange(level)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 ${value === level ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'}`}>
        {level === 'hospital' ? t('بیمارستان', 'Hospital') : t('بخش بیمارستانی', 'Hospital ward')}
      </button>)}
    </div>
    <p className="text-sm font-semibold">{t('سطح فعلی:', 'Current level:')} {value === 'hospital' ? t('بیمارستان — هر ردیف یک بیمارستان', 'Hospital — one hospital per row') : t('بخش بیمارستانی — هر ردیف یک بخش', 'Hospital ward — one ward per row')}</p>
    {rowCount > 0 && !sampleBased && <p className="text-sm leading-7">{t('برای داده‌های موجود، انتخاب سطح دیگر فقط برای اصلاح سطح واقعی همین ردیف‌هاست، نه تبدیل داده‌ها یا شروع تحلیل دیگری.', 'For existing data, choosing another level only corrects the actual level of these rows. It does not convert the data or start another analysis.')}</p>}
    {onConfirmCurrent && <div className="flex justify-start">
      <button type="button" onClick={onConfirmCurrent} className="rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-400 dark:text-emerald-300 dark:hover:bg-emerald-950">
        {t('تأیید سطح فعلی تحلیل', 'Confirm current analysis level')}
      </button>
    </div>}
    {sampleBased && <p className="rounded-lg bg-amber-50 p-3 text-sm leading-7 text-amber-950 dark:bg-amber-950 dark:text-amber-100">{t('نمونهٔ آموزشی موجود در سطح بخش بیمارستانی است. برای تحلیل بیمارستان‌ها، ابتدا همهٔ ردیف‌های نمونه را پاک کنید، سطح بیمارستان را انتخاب و داده‌های خود را وارد کنید. بارگذاری مجدد نمونه، سطح را به بخش بیمارستانی برمی‌گرداند.', 'The supplied educational sample represents hospital wards. To analyze hospitals, clear all sample rows, select Hospital, then enter your data. Loading the sample again resets the level to Hospital ward.')}</p>}
    {legacySession && <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">{t('این جلسه بدون سطح تحلیل ثبت‌شده بازیابی شد؛ برای سازگاری، بخش بیمارستانی به‌عنوان پیش‌فرض اولیه انتخاب شد. سطح مناسب داده‌ها را بررسی کنید.', 'This session was restored without a recorded analysis level; Hospital ward was selected as the initial compatibility default. Check the appropriate level for your data.')}</p>}
    <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">{t('دوره و تعریف شاخص‌ها باید یکسان و واحدها از نظر مأموریت، تخصص و ترکیب بیماران قابل مقایسه باشند. تغییر سطح، داده‌ها را تجمیع، تبدیل یا تعدیل نمی‌کند. خطوط مرجع همچنان میانگین سادهٔ بدون وزن واحدهای همین مجموعه‌اند، نه استاندارد مطلوب بیرونی.', 'Use the same reporting period and indicator definitions and compare units with similar missions, specialties and patient mix. Changing the level does not aggregate, convert or risk-adjust data. Reference lines remain unweighted means of this dataset, not external performance standards.')}</p>
    {feedback && <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">{t('سطح تحلیل به‌روز شد؛ مقادیر داده‌ها تغییر نکردند.', 'Analysis level updated; data values were not changed.')}</p>}
    <dialog ref={dialog} aria-labelledby="level-dialog-title" aria-describedby="level-dialog-description" className="m-auto w-[min(92vw,34rem)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:bg-slate-900 dark:text-slate-100" lang={language} dir={dir}>
      <h3 id="level-dialog-title" className="text-lg font-bold">{t('اصلاح سطح داده‌های موجود', 'Correct the level of existing data')}</h3>
      <p className="mt-3 font-semibold">{pending === 'hospital' ? t('سطح جدید: بیمارستان', 'New level: Hospital') : t('سطح جدید: بخش بیمارستانی', 'New level: Hospital ward')}</p>
      <p id="level-dialog-description" className="mt-3 text-sm leading-7">{t('با تأیید، اعلام می‌کنید تمام ردیف‌های موجود متعلق به سطح جدید هستند. نام‌ها و اعداد بدون تغییر می‌مانند؛ این عملیات بخش‌ها را به بیمارستان تبدیل یا تجمیع نمی‌کند.', 'By confirming, you declare that all existing rows belong to the new level. Names and values remain unchanged; this operation does not convert or aggregate wards into hospitals.')}</p>
      <form method="dialog" className="mt-5 flex flex-wrap gap-3">
        <button autoFocus type="submit" className="rounded-lg border border-slate-300 px-4 py-2">{t('انصراف', 'Cancel')}</button>
        <button type="button" onClick={() => { dialog.current?.close(); onChange(pending); setFeedback(true); }} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">{t('تأیید اصلاح سطح', 'Confirm level correction')}</button>
      </form>
    </dialog>
  </section>;
}

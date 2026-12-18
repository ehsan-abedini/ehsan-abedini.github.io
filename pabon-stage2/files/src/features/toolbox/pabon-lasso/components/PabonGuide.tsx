import { usePabonLanguage } from '../lib/usePabonLanguage';
import PabonGuidePersian from './PabonGuide.fa';
import PabonGuideEnglish from './PabonGuide.en';

/** Language comes from the existing URL-driven LanguageProvider. */
export default function PabonGuide() {
  const { language, dir, text: t } = usePabonLanguage();
  return <div className="space-y-4">
    <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 dark:border-slate-700 dark:bg-slate-900" lang={language} dir={dir}>
      {t('دامنهٔ کاربرد: پابن‌لاسو در سطح بیمارستان یا بخش بیمارستانی قابل استفاده است. در تحلیل فعلی، هر ردیف نمایندهٔ یک {unit} است. مثال‌های مقالهٔ راهنما ممکن است در سطح دیگری باشند؛ مبنای مقایسه باید در هر تحلیل همگن و مشخص باشد.', 'Scope: Pabon–Lasso can be used for hospitals or hospital wards. In the current analysis, each row represents one {unit}. Examples in the guide may use a different level; each analysis needs a clearly defined, comparable peer group.')}
    </p>
    {language === 'fa' ? <PabonGuidePersian /> : <PabonGuideEnglish />}
  </div>;
}

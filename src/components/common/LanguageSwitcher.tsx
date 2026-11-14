import { Link } from 'react-router-dom';

import { useLanguage } from '../../i18n/useLanguage';

export function LanguageSwitcher() {
  const { language, t, getLocalizedPath } = useLanguage();

  const baseClass =
    'inline-flex items-center justify-center rounded-lg ' +
    'px-3 py-1.5 text-sm transition-colors ' +
    'focus-visible:outline focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-emerald-700';

  const activeClass =
    'bg-emerald-900 text-white shadow-sm';

  const inactiveClass =
    'text-stone-600 hover:bg-emerald-950/5 hover:text-emerald-900';

  return (
    <nav
      aria-label={t.language.navigationLabel}
      dir="ltr"
      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-900/15 p-1"
    >
      <Link
        to={getLocalizedPath('en')}
        lang="en"
        hrefLang="en"
        aria-label={t.language.switchToEnglish}
        aria-current={language === 'en' ? 'page' : undefined}
        className={`${baseClass} ${
          language === 'en' ? activeClass : inactiveClass
        }`}
      >
        English
      </Link>

      <Link
        to={getLocalizedPath('fa')}
        lang="fa"
        hrefLang="fa"
        aria-label={t.language.switchToPersian}
        aria-current={language === 'fa' ? 'page' : undefined}
        className={`${baseClass} font-fa ${
          language === 'fa' ? activeClass : inactiveClass
        }`}
      >
        فارسی
      </Link>
    </nav>
  );
}

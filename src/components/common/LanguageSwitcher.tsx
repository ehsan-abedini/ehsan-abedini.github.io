import { Link } from 'react-router-dom';

import { useLanguage } from '../../i18n/useLanguage';

export function LanguageSwitcher({ condensed = false, mobileCompact = false }: { condensed?: boolean; mobileCompact?: boolean } = {}) {
  const { language, t, getLocalizedPath } = useLanguage();

  const baseClass =
    'inline-flex items-center justify-center rounded-lg ' +
    'px-3 py-1.5 text-sm transition-colors ' +
    (mobileCompact ? 'max-lg:min-h-9 max-lg:!px-1.5 max-lg:!text-xs ' : '') +
    (condensed ? 'lg:px-2.5 lg:py-1 lg:text-xs ' : '') +
    'focus-visible:outline focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ' +
    'lg:motion-safe:transition-[padding,font-size,line-height,color,background-color] lg:motion-safe:duration-300 lg:motion-safe:ease-in-out';

  const activeClass =
    'bg-emerald-900 text-white shadow-sm';

  const inactiveClass =
    'text-stone-600 hover:bg-emerald-950/5 hover:text-emerald-900';

  return (
    <nav
      aria-label={t.language.navigationLabel}
      dir="ltr"
      className={`inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-900/15 p-1 lg:motion-safe:transition-[padding,gap] lg:motion-safe:duration-300 lg:motion-safe:ease-in-out ${mobileCompact ? 'max-lg:!gap-0.5 max-lg:!p-0.5' : ''} ${condensed ? 'lg:gap-0.5 lg:p-0.5' : ''}`}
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
        {mobileCompact ? <><span className="lg:hidden">EN</span><span className="hidden lg:inline">English</span></> : 'English'}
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

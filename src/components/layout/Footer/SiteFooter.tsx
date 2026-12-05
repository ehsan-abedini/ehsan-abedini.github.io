import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/useLanguage';

/** Shared by the academic home page and tool pages. */
export function SiteFooter() {
  const { language, isPersian } = useLanguage();
  // Keep the supplied year/review date; do not imply a new editorial review.
  return (
    <footer lang={language} dir={isPersian ? 'rtl' : 'ltr'}
      className={`site-footer mx-auto w-full max-w-6xl px-4 pb-10 pt-8 text-xs text-[var(--color-muted)] sm:px-6 ${isPersian ? 'font-fa' : 'font-sans'}`}>
      <div className="flex flex-col justify-between gap-5 border-t border-[var(--color-line)] pt-6 sm:flex-row">
        <div className="space-y-1">
          <p className="font-semibold text-[var(--color-ink)]">
            <bdi>© 2026</bdi>{' '}
            <Link to={`/${language}/#about`} className="footer-author-link">
              {isPersian ? 'دکتر احسان عابدینی' : 'Dr. Ehsan Abedini'}
            </Link>
            {isPersian ? '. تمامی حقوق محفوظ است.' : '. All rights reserved.'}
          </p>
        </div>
        <div className="space-y-1 text-start sm:text-end">
          <p>{isPersian ? 'وب‌سایت دانشگاهی و ابزارهای پژوهشی' : 'Academic website & research tools'}</p>
          <p>{isPersian ? 'آخرین بازبینی: اکتبر ۲۰۲۶' : 'Last reviewed: October 2026'}</p>
          <a href="https://github.com/ehsan-abedini" target="_blank" rel="noopener noreferrer" className="inline-block font-medium hover:underline" lang="en" dir="ltr">GitHub ↗</a>
        </div>
      </div>
    </footer>
  );
}

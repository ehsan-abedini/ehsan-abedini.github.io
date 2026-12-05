import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NavMenu } from './NavMenu';
import { LanguageSwitcher } from '../../common/LanguageSwitcher';
import { useLanguage } from '../../../i18n/useLanguage';

interface SiteHeaderProps {
  /** Tool pages retain their own primary heading and do not show home-section navigation. */
  compact?: boolean;
}

export function SiteHeader({ compact = false }: SiteHeaderProps) {
  const { t, language, isPersian } = useLanguage();
  const [isCondensed, setIsCondensed] = useState(false);

  useEffect(() => {
    if (compact) return;
    let frame: number | null = null;
    const handleScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        setIsCondensed(window.scrollY > 60);
        frame = null;
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [compact]);

  const condensed = compact || isCondensed;
  const primaryName = isPersian ? 'دکتر احسان عابدینی' : 'Dr. Ehsan Abedini';
  const secondaryName = isPersian ? 'Dr. Ehsan Abedini' : 'دکتر احسان عابدینی';
  const NameTag = compact ? 'p' : 'h1';
  const navItems = [
    { id: 'about', label: t.navigation.about },
    { id: 'research', label: t.navigation.research },
    { id: 'publications', label: t.navigation.publications },
    { id: 'editorial', label: t.navigation.editorial },
    { id: 'profiles', label: t.navigation.profiles },
    { id: 'contact', label: t.navigation.contact },
  ];

  return (
    <header
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={
        compact
          ? 'relative w-full px-4 pt-4 sm:px-8'
          : 'sticky top-3 z-[1000] mx-auto w-full max-w-6xl px-4 sm:px-6'
      }
    >
      <div className={compact ? 'mx-auto w-full max-w-7xl' : ''}>
      <div className={`rounded-2xl border border-[var(--color-line)] bg-white/90 shadow-[var(--shadow-ambient)] backdrop-blur-md transition-all duration-300 ${condensed ? 'px-4 py-3 sm:px-5' : 'px-4 pb-3.5 pt-5 sm:px-6'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <div className={`relative shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm ring-1 ring-black/10 ${condensed ? 'h-10 w-10' : 'h-14 w-14 sm:h-16 sm:w-16'}`}>
              <img src="/assets/drea.jpg" alt={primaryName} width={64} height={64}
                className="h-full w-full object-cover object-top"
                onError={event => { event.currentTarget.style.display = 'none'; }} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <NameTag lang={language} dir={isPersian ? 'rtl' : 'ltr'}
                  className={`font-bold text-[var(--color-ink)] ${isPersian ? 'font-fa' : 'font-sans tracking-tight'} ${condensed ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'}`}>
                  {compact ? <Link to={`/${language}/#about`} className="identity-home-link rounded focus-visible:outline-offset-4">{primaryName}</Link> : primaryName}
                </NameTag>
                <span lang={isPersian ? 'en' : 'fa'} dir={isPersian ? 'ltr' : 'rtl'}
                  className={`font-normal text-[var(--color-muted)] ${isPersian ? 'font-sans' : 'font-fa'} ${condensed ? 'hidden text-xs sm:inline' : 'text-xs sm:text-sm'}`}>
                  {secondaryName}
                </span>
              </div>
              {!condensed && <div className="mt-1">
                <p className="text-xs font-semibold text-[var(--color-brand-dark)] sm:text-sm">
                  {isPersian ? 'پژوهش، مدل‌سازی و توسعهٔ فناوری سلامت' : 'Research, Modeling, and Health Technology Development'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 pb-0.5">
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">{isPersian ? 'دبیر علمی' : 'Academic Editor'}</span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-brand-dark)]">{isPersian ? 'پژوهشگر' : 'Researcher'}</span>
                  <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">{isPersian ? 'داده‌کاو' : 'Data Miner'}</span>
                </div>
              </div>}
              {compact && <p className="mt-0.5 text-xs text-[var(--color-muted)]">{isPersian ? 'جعبه‌ابزار پژوهشی' : 'Research toolbox'}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {!compact && condensed && <div className="hidden lg:block"><NavMenu items={navItems} isCondensed={true} /></div>}
            <LanguageSwitcher />
          </div>
        </div>
        {!compact && <div className={`${condensed ? 'lg:hidden' : ''} mt-3 border-t border-[var(--color-line-subtle)] pt-3`}>
          <NavMenu items={navItems} isCondensed={false} />
        </div>}
      </div>
      </div>
    </header>
  );
}

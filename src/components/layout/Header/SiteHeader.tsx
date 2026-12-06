import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeAtDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener('change', closeAtDesktop);
    return () => desktop.removeEventListener('change', closeAtDesktop);
  }, [menuOpen]);

  useEffect(() => {
    if (compact) return;
    let frame: number | null = null;
    const handleScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        // Separate thresholds keep small scroll corrections from toggling the header.
        setIsCondensed(previous => previous ? scrollY > 16 : scrollY > 60);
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
      onKeyDown={event => {
        if (menuOpen && event.key === 'Escape') {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}
      className={
        compact
          ? 'relative w-full px-4 pt-4 sm:px-8'
          : 'sticky top-3 z-[1000] mx-auto w-full max-w-6xl px-4 sm:px-6'
      }
    >
      <div className={compact ? 'mx-auto w-full max-w-7xl' : ''}>
      <div className={`rounded-2xl border border-[var(--color-line)] bg-white/90 shadow-[var(--shadow-ambient)] backdrop-blur-md motion-safe:transition-[padding] motion-safe:duration-300 motion-safe:ease-in-out ${condensed ? 'px-4 py-3 sm:px-5' : 'px-4 pb-3.5 pt-5 sm:px-6'} ${!compact ? 'max-lg:!px-2.5 max-lg:!py-2' : ''}`}>
        <div className={`flex flex-wrap items-center justify-between gap-3 sm:gap-4 ${!compact ? 'max-lg:flex-nowrap max-lg:gap-2' : ''}`}>
          <div className={`flex min-w-0 flex-1 items-center gap-3 sm:gap-4 ${!compact ? 'max-lg:gap-2' : ''}`}>
            <div className={`relative shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm ring-1 ring-black/10 motion-safe:transition-[width,height] motion-safe:duration-300 motion-safe:ease-in-out ${condensed ? 'h-10 w-10' : 'h-14 w-14 sm:h-16 sm:w-16'} ${!compact ? 'max-lg:!size-9' : ''}`}>
              <img src="/assets/drea.jpg" alt={primaryName} width={64} height={64}
                className="h-full w-full object-cover object-top"
                onError={event => { event.currentTarget.style.display = 'none'; }} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <NameTag lang={language} dir={isPersian ? 'rtl' : 'ltr'}
                  className={`font-bold text-[var(--color-ink)] ${isPersian ? 'font-fa' : 'font-sans tracking-tight'} motion-safe:transition-[font-size,line-height] motion-safe:duration-300 ${condensed ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'} ${!compact ? 'max-lg:!text-sm' : ''}`}>
                  {compact ? <Link to={`/${language}/#about`} className="identity-home-link rounded focus-visible:outline-offset-4">{primaryName}</Link> : primaryName}
                </NameTag>
                <span lang={isPersian ? 'en' : 'fa'} dir={isPersian ? 'ltr' : 'rtl'}
                  className={`font-normal text-[var(--color-muted)] ${isPersian ? 'font-sans' : 'font-fa'} motion-safe:transition-[font-size,line-height] motion-safe:duration-300 ${compact ? 'hidden text-xs sm:inline' : isCondensed ? 'text-xs max-lg:hidden' : 'text-xs max-lg:hidden sm:text-sm'}`}>
                  {secondaryName}
                </span>
              </div>
              {!compact && <div
                aria-hidden={isCondensed}
                className={`hidden lg:grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-in-out ${isCondensed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}
              >
              <div className="min-h-0 overflow-hidden">
              <div className="pt-1">
                <p className="text-xs font-semibold text-[var(--color-brand-dark)] sm:text-sm">
                  {isPersian ? 'پژوهش، مدل‌سازی و توسعهٔ فناوری سلامت' : 'Research, Modeling, and Health Technology Development'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 pb-0.5">
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">{isPersian ? 'دبیر علمی' : 'Academic Editor'}</span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-brand-dark)]">{isPersian ? 'پژوهشگر' : 'Researcher'}</span>
                  <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">{isPersian ? 'داده‌کاو' : 'Data Miner'}</span>
                </div>
              </div>
              </div>
              </div>}
              {compact && <p className="mt-0.5 text-xs text-[var(--color-muted)]">{isPersian ? 'جعبه‌ابزار پژوهشی' : 'Research toolbox'}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center">
            {!compact && <div
              inert={!isCondensed}
              className={`hidden w-max overflow-hidden motion-safe:transition-[max-width,opacity] motion-safe:duration-300 motion-safe:ease-in-out lg:block ${isCondensed ? 'max-w-[44rem] opacity-100' : 'max-w-0 opacity-0'}`}
            >
              <div className="w-max pe-2 py-1">
                <NavMenu items={navItems} isCondensed={true} />
              </div>
            </div>}
            <LanguageSwitcher condensed={!compact && isCondensed} mobileCompact={!compact} />
            {!compact && <button ref={menuButton} type="button" aria-expanded={menuOpen} aria-controls="home-mobile-navigation"
                aria-label={isPersian ? 'منوی بخش‌های سایت' : 'Site sections menu'}
                className="ms-1 inline-grid size-11 place-items-center rounded-xl text-[var(--color-brand-dark)] hover:bg-emerald-50 focus-visible:outline-2 lg:hidden"
                onClick={() => setMenuOpen(open => !open)}>
                {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>}
          </div>
        </div>
        {!compact && <div id="home-mobile-navigation" hidden={!menuOpen} className="absolute inset-x-0 top-full mt-2 max-h-[70dvh] overflow-y-auto rounded-2xl border border-[var(--color-line)] bg-white p-2 shadow-lg lg:hidden">
          {menuOpen && <NavMenu items={navItems} mobile onNavigate={() => {
            setMenuOpen(false);
            menuButton.current?.focus({ preventScroll: true });
          }} />}
        </div>}
        {!compact && <div className={`hidden lg:grid motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-300 motion-safe:ease-in-out ${isCondensed ? 'grid-rows-[1fr] lg:invisible lg:grid-rows-[0fr] lg:opacity-0' : 'grid-rows-[1fr]'}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="mt-3 border-t border-[var(--color-line-subtle)] pt-3">
              <NavMenu items={navItems} isCondensed={false} />
            </div>
          </div>
        </div>}
      </div>
      </div>
    </header>
  );
}

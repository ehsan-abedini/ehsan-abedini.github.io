import React, { useEffect, useState } from 'react';
import { NavMenu } from './NavMenu';
import { LanguageSwitcher } from '../../common/LanguageSwitcher';
import { useLanguage } from '../../../i18n/useLanguage';


type NavItem = { id: string; label: string };


export const SiteHeader: React.FC = () => {
  const { t } = useLanguage();
  const [isCondensed, setIsCondensed] = useState(false);
    const NAV_ITEMS: NavItem[] = [
    { id: 'about', label: t.navigation.about },
    { id: 'research', label: t.navigation.research },
    { id: 'publications', label: t.navigation.publications },
    { id: 'editorial', label: t.navigation.editorial },
    { id: 'profiles', label: t.navigation.profiles },
    { id: 'contact', label: t.navigation.contact },
  ];

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsCondensed(window.scrollY > 60);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-3 z-[1000] w-full max-w-6xl mx-auto px-4 sm:px-6">
      <div
        className={`bg-white/90 backdrop-blur-md border border-[var(--color-line)] rounded-2xl shadow-[var(--shadow-ambient)] transition-all duration-300 ease-in-out ${
          isCondensed ? 'py-2 px-5' : 'pt-5 pb-3.5 px-6'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          {/* سمت چپ/راست: آواتار و عناوین */}
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div
              className={`relative shrink-0 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-black/10 transition-all duration-300 ease-in-out ${
                isCondensed ? 'w-10 h-10' : 'w-14 h-14 sm:w-16 sm:h-16'
              }`}
            >
              <img
                src="/assets/drea.jpg"
                alt="Dr. Ehsan Abedini"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h1
                  className={`font-bold text-[var(--color-ink)] tracking-tight transition-all duration-300 ease-in-out ${
                    isCondensed ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'
                  }`}
                >
                  Dr. Ehsan Abedini
                </h1>
                <span
                  className={`text-[var(--color-muted)] font-normal font-fa transition-all duration-300 ${
                    isCondensed ? 'hidden sm:inline text-xs' : 'text-xs sm:text-sm'
                  }`}
                  dir="rtl"
                >
                  دکتر احسان عابدینی
                </span>
              </div>

              {/* بخش توضیحات و بج‌ها با جمع‌شوندگی کامپکت بدون شکستن پرش */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isCondensed
                    ? 'grid-rows-[0fr] opacity-0 pointer-events-none mt-0'
                    : 'grid-rows-[1fr] opacity-100 mt-1'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--color-brand-dark)] line-clamp-1">
                    Researcher in Healthcare Management, Policy making &amp; Model development
                  </p>
                  <p className="text-xs text-[var(--color-ink-secondary)] line-clamp-1 mt-0.5">
                    Health Sciences Research Center · Mazandaran University of Medical Sciences
                  </p>

                  <div className="flex items-center gap-1.5 mt-2 flex-wrap pb-0.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                      Academic Editor
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[var(--color-brand-dark)] border border-emerald-200">
                      Researcher
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                      Data Miner
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* منوی تک‌خطی در حالت فشرده */}
<div className="flex shrink-0 items-center gap-2">
  {/* منوی تک‌خطی در حالت فشرده */}

  <div
    className={`min-w-0 transition-opacity duration-300 ${
      isCondensed ? 'opacity-100 block' : 'opacity-0 hidden'
    }`}
  >
    <NavMenu items={NAV_ITEMS} isCondensed={true} />
  </div>

  <LanguageSwitcher />
</div>

        </div>

        {/* منوی اصلی در سطر پایین در حالت گسترده با انیمیشن آکاردئونی روان */}
        <div
          className={`grid transition-all duration-300 ease-in-out ${
            isCondensed
              ? 'grid-rows-[0fr] opacity-0 pointer-events-none'
              : 'grid-rows-[1fr] opacity-100 mt-3 pt-3 border-t border-[var(--color-line-subtle)]'
          }`}
        >
          <div className="overflow-hidden">
            <NavMenu items={NAV_ITEMS} isCondensed={false} />
          </div>
        </div>
      </div>
    </header>
  );
};

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../../i18n/useLanguage';


export interface NavItem {
  id: string;
  label: string;
}

interface NavMenuProps {
  items: NavItem[];
  isCondensed?: boolean;
}

export const NavMenu: React.FC<NavMenuProps> = ({ items, isCondensed = false }) => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>(items[0]?.id || 'about');
  const idsKey = JSON.stringify(items.map((item) => item.id));

  useEffect(() => {
    const ids: string[] = JSON.parse(idsKey);
    let frameId = 0;

    const updateActiveSection = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(() => {
        const sections = ids
          .map((id) => {
            const element = document.getElementById(id);
            if (!element) return null;
            return {
              id,
              top: element.getBoundingClientRect().top + window.scrollY,
            };
          })
          .filter((section): section is { id: string; top: number } => section !== null)
          .sort((a, b) => a.top - b.top);

        if (sections.length === 0) return;

        const headerHeight =
          document.querySelector('header')?.getBoundingClientRect().height ??
          (isCondensed ? 60 : 120);

        const activationLine = window.scrollY + headerHeight + 12;

        let activeId = sections[0].id;
        for (const section of sections) {
          if (section.top <= activationLine) {
            activeId = section.id;
          } else {
            break;
          }
        }

        const atPageBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;

        if (atPageBottom) {
          activeId = sections[sections.length - 1].id;
        }

        setActiveSection((current) => (current === activeId ? current : activeId));
      });
    };

    updateActiveSection();

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [idsKey, isCondensed]);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const targetElement = document.getElementById(id);
    if (!targetElement) return;

    const headerOffset = isCondensed ? 60 : 120;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });

    setActiveSection(id);
  };

  return (
    <nav
      role="tablist"
      aria-label={t.navigation.label}
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1"
    >
      {items.map((item) => {
        const isActive = activeSection === item.id;

        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            role="tab"
            aria-selected={isActive}
            onClick={(e) => handleScrollTo(e, item.id)}
            className={`
              relative inline-flex items-center justify-center font-medium
              transition-all duration-300 ease-in-out whitespace-nowrap select-none
              ${isCondensed ? 'px-3 py-1 text-xs rounded-lg' : 'px-4 py-2 text-sm rounded-xl'}
              ${
                isActive
                  ? isCondensed
                    ? 'bg-emerald-900 text-white shadow-sm font-semibold scale-105'
                    : 'bg-white text-emerald-950 shadow-md border border-emerald-900/15 font-semibold scale-105'
                  : 'text-stone-600 hover:text-emerald-900 hover:bg-emerald-950/5 hover:scale-102'
              }
            `}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
};

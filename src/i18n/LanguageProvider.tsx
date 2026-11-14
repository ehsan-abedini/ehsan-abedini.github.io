import { useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import {
  LanguageContext,
} from './language-context';
import type {
  LanguageContextValue,
} from './language-context';

import { translations } from './translations';

import {
  getDirection,
  LANGUAGE_STORAGE_KEY,
  localizePathname,
} from './types';
import type { Language } from './types';

interface LanguageProviderProps {
  language: Language;
  children: ReactNode;
}

export function LanguageProvider({
  language,
  children,
}: LanguageProviderProps) {
  const { pathname, search, hash } = useLocation();

  const direction = getDirection(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;

    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Language routing must work even if storage is unavailable.
    }
  }, [language, direction]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      direction,
      isPersian: language === 'fa',
      t: translations[language],

      getLocalizedPath: (targetLanguage) =>
        `${localizePathname(pathname, targetLanguage)}${search}${hash}`,
    }),
    [language, direction, pathname, search, hash],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

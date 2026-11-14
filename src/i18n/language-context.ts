import { createContext } from 'react';

import type { TranslationDictionary } from './translations';
import type { Direction, Language } from './types';

export interface LanguageContextValue {
  language: Language;
  direction: Direction;
  isPersian: boolean;
  t: TranslationDictionary;
  getLocalizedPath: (targetLanguage: Language) => string;
}

export const LanguageContext =
  createContext<LanguageContextValue | null>(null);

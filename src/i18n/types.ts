export const LANGUAGES = ['en', 'fa'] as const;

export type Language = (typeof LANGUAGES)[number];

export type Direction = 'ltr' | 'rtl';

export type Localized<T> = Record<Language, T>;

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGE_STORAGE_KEY = 'academic-site.language';

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'fa';
}

export function getDirection(language: Language): Direction {
  return language === 'fa' ? 'rtl' : 'ltr';
}

/**
 * Replaces an existing language prefix or adds one.
 * Search parameters and hash are passed separately by the caller.
 */
export function localizePathname(
  pathname: string,
  language: Language,
): string {
  const segments = pathname.split('/').filter(Boolean);

  if (isLanguage(segments[0])) {
    segments.shift();
  }

  const suffix = segments.join('/');

  return suffix ? `/${language}/${suffix}` : `/${language}/`;
}

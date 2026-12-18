import { useLanguage } from '../../../../i18n/useLanguage';

export type BilingualMessage = readonly [fa: string, en: string];

/** Uses the existing URL-driven provider; never reads storage. */
export function usePabonLanguage() {
  const { language, isPersian } = useLanguage();
  const text = (fa: string, en: string): string => isPersian ? fa : en;
  const message = (value: BilingualMessage | null): string =>
    value ? text(value[0], value[1]) : '';
  return { language, isPersian, dir: isPersian ? 'rtl' as const : 'ltr' as const, text, message };
}

import { useLanguage } from '../../../../i18n/useLanguage';
import { unitText, useAnalysisLevel } from './analysisLevel';

export type BilingualMessage = readonly [fa: string, en: string];

/** Uses the existing URL-driven provider; never reads storage. */
export function usePabonLanguage() {
  const { language, isPersian } = useLanguage();
  const analysisLevel = useAnalysisLevel();
  const text = (fa: string, en: string): string => unitText(isPersian ? fa : en, analysisLevel, isPersian ? 'fa' : 'en');
  const message = (value: BilingualMessage | null): string =>
    value ? text(value[0], value[1]) : '';
  return { language, isPersian, analysisLevel, dir: isPersian ? 'rtl' as const : 'ltr' as const, text, message };
}

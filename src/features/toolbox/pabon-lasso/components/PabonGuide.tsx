import { usePabonLanguage } from '../lib/usePabonLanguage';
import PabonGuidePersian from './PabonGuide.fa';
import PabonGuideEnglish from './PabonGuide.en';

/** Language comes from the existing URL-driven LanguageProvider. */
export default function PabonGuide() {
  const { language } = usePabonLanguage();
  return language === 'fa' ? <PabonGuidePersian /> : <PabonGuideEnglish />;
}

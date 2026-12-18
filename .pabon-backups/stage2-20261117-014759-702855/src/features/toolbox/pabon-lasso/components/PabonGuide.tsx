import { useLanguage } from '../../../../i18n/useLanguage';
import PabonGuidePersian from './PabonGuide.fa';
import PabonGuideEnglish from './PabonGuide.en';

/** Language comes from the existing URL-driven LanguageProvider. */
export default function PabonGuide() {
  const { language } = useLanguage();
  return language === 'fa' ? <PabonGuidePersian /> : <PabonGuideEnglish />;
}

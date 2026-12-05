import { createContext, useContext } from 'react';

export type AnalysisLevel = 'ward' | 'hospital';
export const AnalysisLevelContext = createContext<AnalysisLevel>('ward');
export const useAnalysisLevel = () => useContext(AnalysisLevelContext);
export function isAnalysisLevel(value: unknown): value is AnalysisLevel {
  return value === 'ward' || value === 'hospital';
}

/** Explicit placeholders keep terminology changes out of user-entered data. */
export function unitText(text: string, level: AnalysisLevel, language: 'fa' | 'en'): string {
  const singular = language === 'fa' ? (level === 'hospital' ? 'بیمارستان' : 'بخش') : (level === 'hospital' ? 'hospital' : 'ward');
  const plural = language === 'fa' ? (level === 'hospital' ? 'بیمارستان‌ها' : 'بخش‌ها') : (level === 'hospital' ? 'hospitals' : 'wards');
  return text.replaceAll('{units}', plural).replaceAll('{unit}', singular);
}

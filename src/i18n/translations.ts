import type { Localized } from './types';

export interface TranslationDictionary {
  navigation: {
    label: string;
    about: string;
    research: string;
    publications: string;
    editorial: string;
    profiles: string;
    contact: string;
  };

  sections: {
    about: string;
    research: string;
    publications: string;
    editorial: string;
    profiles: string;
    contact: string;
  };

  toolbox: {
    title: string;
    description: string;
    openTool: string;
    purpose: string;
    theory: string;
    deliverable: string;
  };

  language: {
    navigationLabel: string;
    switchToEnglish: string;
    switchToPersian: string;
  };

  common: {
    backToHome: string;
    pageNotFound: string;
  };
}

export const translations = {
  en: {
    navigation: {
      label: 'Page sections',
      about: 'About',
      research: 'Research',
      publications: 'Publications',
      editorial: 'Editorial Work',
      profiles: 'Profiles',
      contact: 'Contact',
    },

    sections: {
      about: 'About',
      research: 'Research Interests',
      publications: 'Selected Publications',
      editorial: 'Editorial Activities',
      profiles: 'Academic Profiles',
      contact: 'Contact',
    },

    toolbox: {
      title: 'Research Toolbox',
      description: 'Interactive tools for research and quantitative analysis.',
      openTool: 'Open tool',
      purpose: 'Purpose',
      theory: 'Theoretical basis',
      deliverable: 'Outputs',
    },

    language: {
      navigationLabel: 'Select language',
      switchToEnglish: 'Switch to English',
      switchToPersian: 'Switch to Persian',
    },

    common: {
      backToHome: 'Back to home',
      pageNotFound: 'Page not found',
    },
  },

  fa: {
    navigation: {
      label: 'بخش‌های صفحه',
      about: 'درباره من',
      research: 'پژوهش',
      publications: 'مقالات',
      editorial: 'فعالیت‌های تحریریه',
      profiles: 'پروفایل‌ها',
      contact: 'تماس',
    },

    sections: {
      about: 'درباره من',
      research: 'حوزه‌های پژوهشی',
      publications: 'مقالات منتخب',
      editorial: 'فعالیت‌های تحریریه',
      profiles: 'پروفایل‌های علمی',
      contact: 'تماس',
    },

    toolbox: {
      title: 'جعبه‌ابزار پژوهش',
      description: 'ابزارهای تعاملی برای پژوهش و تحلیل‌های کمّی.',
      openTool: 'بازکردن ابزار',
      purpose: 'کاربرد',
      theory: 'مبانی نظری',
      deliverable: 'خروجی‌ها',
    },

    language: {
      navigationLabel: 'انتخاب زبان',
      switchToEnglish: 'تغییر زبان به انگلیسی',
      switchToPersian: 'تغییر زبان به فارسی',
    },

    common: {
      backToHome: 'بازگشت به صفحه اصلی',
      pageNotFound: 'صفحه پیدا نشد',
    },
  },
} satisfies Localized<TranslationDictionary>;

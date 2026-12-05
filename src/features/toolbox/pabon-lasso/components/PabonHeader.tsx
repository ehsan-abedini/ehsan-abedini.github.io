import { Activity } from 'lucide-react';

import { useLanguage } from '../../../../i18n/useLanguage';

type HeaderCopy = {
  badge: string;
  title: string;
  subtitle: string;
  methodology: string;
};

const HEADER_COPY = {
  en: {
    badge: 'HOSPITAL PERFORMANCE LAB',
    title: 'Pabon Lasso & Benchmarking Sandbox',
    subtitle:
      'An interactive workspace for hospital bed utilization analysis and benchmarking',
    methodology:
      'Each unit is positioned using bed occupancy rate (BOR) and bed turnover (BTO). Average length of stay (ALOS) is displayed to support interpretation and data consistency checks; it is not a third axis for quadrant assignment.',
  },

  fa: {
    badge: 'آزمایشگاه عملکرد بیمارستانی',
    title: 'جعبه‌ابزار پابن–لاسو و بنچمارکینگ',
    subtitle:
      'فضای تعاملی تحلیل بهره‌برداری از تخت و مقایسهٔ عملکرد بیمارستانی',
    methodology:
      'موقعیت هر واحد تحلیل بر اساس ضریب اشغال تخت (BOR) و گردش تخت (BTO) تعیین می‌شود. متوسط اقامت (ALOS) برای تفسیر و کنترل سازگاری داده‌ها نمایش داده می‌شود، نه به‌عنوان محور سومِ تعیین ربع.',
  },
} satisfies Record<'en' | 'fa', HeaderCopy>;

export default function PabonHeader() {
  const { language, isPersian } = useLanguage();
  const copy = HEADER_COPY[language];

  return (
    <header
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={`
        panel space-y-6
        border-t-4 border-t-rose-400
        bg-gradient-to-br from-rose-50/70 via-white to-emerald-50/40
        dark:from-rose-950/20 dark:via-slate-900 dark:to-emerald-950/20
        ${isPersian ? 'fa' : ''}
      `}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
        <div
          className="
            flex h-16 w-16 items-center justify-center
            rounded-2xl border border-rose-200/70
            bg-rose-100/70 text-rose-700 shadow-sm
            dark:border-rose-800/50 dark:bg-rose-950/50
            dark:text-rose-400
          "
        >
          <Activity size={30} aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <p
            className={`
              inline-block rounded-full
              border border-rose-200/70 bg-rose-50
              px-3 py-1 text-xs font-bold text-rose-700
              dark:border-rose-800/50 dark:bg-rose-950/40
              dark:text-rose-300
              ${isPersian ? '' : 'tracking-widest'}
            `}
          >
            {copy.badge}
          </p>

          <h2
            className="
              text-2xl font-bold leading-tight
              text-slate-900
              sm:text-3xl lg:text-4xl
              dark:text-slate-100
            "
          >
            {copy.title}
          </h2>

          <p
            className="
              text-sm leading-7 text-slate-600
              sm:text-base dark:text-slate-300
            "
          >
            {copy.subtitle}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200/70 pt-5 dark:border-slate-700/70">
        <p
          className={`
            rounded-2xl
            border border-slate-200/60 bg-slate-50/80
            px-4 py-3 text-sm leading-8 text-slate-600
            dark:border-slate-700/60 dark:bg-slate-800/50
            dark:text-slate-300
            ${isPersian ? 'text-justify' : 'text-left'}
          `}
        >
          {copy.methodology}
        </p>
      </div>
    </header>
  );
}

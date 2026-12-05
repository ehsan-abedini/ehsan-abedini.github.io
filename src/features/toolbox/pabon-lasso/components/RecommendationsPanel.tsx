import type { ClassifiedWard, QuadrantCode, QuadrantCutoffs } from '../types';
import { QUADRANT_ORDER } from '../types';
import { fmt } from '../lib/format';
import { quadrantCopy } from '../lib/quadrantCopy';
import { usePabonLanguage } from '../lib/usePabonLanguage';
import type { BilingualMessage } from '../lib/usePabonLanguage';

interface RecommendationsPanelProps {
  wards: ClassifiedWard[];
  cutoffs: QuadrantCutoffs;
  periodDays: number;
}

const guidance: Record<QuadrantCode, {
  heading: BilingualMessage;
  question: BilingualMessage;
  className: string;
}> = {
  Q1: {
    heading: ['بررسی تقاضا و استفاده از ظرفیت', 'Review demand and capacity utilization'],
    question: [
      'آیا الگوی ارجاع، نوع خدمت، فصل فعالیت یا تعریف تخت فعال، اشغال و گردش پایین را توضیح می‌دهد؟ پیش از هر تغییر ظرفیت، این عوامل بررسی شوند.',
      'Could referral patterns, service type, seasonality or the definition of active beds explain low occupancy and low turnover? Review these factors before changing capacity.',
    ],
    className: 'border-red-200 dark:border-red-900',
  },
  Q2: {
    heading: ['بررسی مسیر بستری تا ترخیص', 'Review the admission-to-discharge pathway'],
    question: [
      'آیا ترکیب بیماران، شدت بیماری، تأخیر در اقدامات یا فرایند ترخیص، اشغال بالا و گردش پایین را توضیح می‌دهد؟ ALOS را با گروه‌های قابل‌مقایسه بررسی کنید.',
      'Could case mix, illness severity, delays in procedures or the discharge process explain high occupancy and low turnover? Compare ALOS with clinically comparable groups.',
    ],
    className: 'border-amber-200 dark:border-amber-900',
  },
  Q3: {
    heading: ['بررسی الگوی گردش و اشغال', 'Review turnover and occupancy patterns'],
    question: [
      'آیا دوره‌های خالی‌ماندن تخت، نوسان تقاضا یا تفاوت نوع خدمات، گردش بالا و اشغال پایین را توضیح می‌دهند؟ کیفیت و ایمنی ترخیص نیز بررسی شود.',
      'Could periods of bed vacancy, fluctuations in demand or differences in service type explain high turnover and low occupancy? Also review discharge quality and safety.',
    ],
    className: 'border-sky-200 dark:border-sky-900',
  },
  Q4: {
    heading: ['راستی‌آزمایی پایداری عملکرد', 'Verify the sustainability of performance'],
    question: [
      'آیا اشغال و گردش بالا همراه با نیروی انسانی کافی، کیفیت مراقبت، زمان انتظار قابل‌قبول و نرخ بازپذیری مناسب است؟ وضعیت این ربع به‌تنهایی نتیجه‌گیری قطعی نیست.',
      'Are high occupancy and high turnover accompanied by adequate staffing, quality care, acceptable waiting times and appropriate readmission rates? Placement in this quadrant alone does not support a definitive conclusion.',
    ],
    className: 'border-emerald-200 dark:border-emerald-900',
  },
};

export default function RecommendationsPanel({ wards, cutoffs, periodDays }: RecommendationsPanelProps) {
  const { language, dir, isPersian, text: t, message } = usePabonLanguage();

  if (wards.length === 0) {
    return <section lang={language} dir={dir} className="panel p-5 text-sm text-slate-500">
      {t('برای نمایش نکات تفسیری، ابتدا دادهٔ {units} را وارد کنید.', 'Enter unit data first to display interpretation prompts.')}
    </section>;
  }

  const hasInvalidValues = wards.some(ward =>
    !Number.isFinite(ward.bor) || !Number.isFinite(ward.bto) || !Number.isFinite(ward.alos) ||
    ward.bor < 0 || ward.bto < 0 || ward.alos < 0,
  );
  const borVaries = wards.some(ward => ward.bor !== wards[0].bor);
  const btoVaries = wards.some(ward => ward.bto !== wards[0].bto);
  // Preserve the existing interpretation gate; this is not a statistical sample-size guarantee.
  const cannotInterpret = wards.length < 3 || !borVaries || !btoVaries ||
    hasInvalidValues || !Number.isFinite(periodDays) || periodDays <= 0;

  return <section lang={language} dir={dir} className={`space-y-4 ${isPersian ? 'fa' : ''}`}>
    <div>
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t('نکات تفسیری و پرسش‌های مدیریتی', 'Interpretation prompts and management questions')}</h2>
      <p className="text-xs text-slate-500 dark:text-slate-400">{t('مبنای تقسیم‌بندی: میانگین همین گروه', 'Quadrant boundaries are based on the means of this group')}</p>
    </div>
    {cannotInterpret ? <div role="status" className="panel border-amber-200 p-5 text-sm leading-7 text-amber-800 dark:border-amber-900 dark:text-amber-200">
      {t('برای تفسیر چهارربعی، دست‌کم سه واحد با مقادیر معتبر و پراکندگی در هر دو شاخص BOR و BTO وارد کنید؛ دورهٔ ارزیابی نیز باید مثبت باشد. تا آن زمان، از نتیجه‌گیری مدیریتی بر اساس جایگاه ربع‌ها خودداری کنید.', 'For four-quadrant interpretation, enter at least three units with valid values and variation in both BOR and BTO; the reporting period must also be positive. Until then, avoid management conclusions based on quadrant placement.')}
    </div> : <>
      <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
        {t('مرزهای این مقایسه، میانگین BOR برابر با ', 'The boundaries for this comparison are a mean BOR of ')}
        <strong><bdi>{fmt(cutoffs.borMean)}%</bdi></strong>
        {t(' و میانگین BTO برابر با ', ' and a mean BTO of ')}
        <strong><bdi>{fmt(cutoffs.btoMean)}</bdi></strong>
        {t(` در دورهٔ ${periodDays}روزه هستند. فقط ربع‌های دارای داده نمایش داده می‌شوند.`, ` over a ${periodDays}-day reporting period. Only quadrants containing units are shown.`)}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {QUADRANT_ORDER.map(quadrant => {
          const members = wards.filter(ward => ward.quadrant === quadrant);
          if (members.length === 0) return null;
          const item = guidance[quadrant];
          const copy = quadrantCopy[quadrant];
          return <article key={quadrant} className={`panel p-5 ${isPersian ? 'border-r-4' : 'border-l-4'} ${item.className}`}>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded bg-slate-800 px-2 py-1 text-xs font-bold text-white">{quadrant}</span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100">{t(copy.fa, copy.en)}</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">{t(`${members.length} از ${wards.length} {units}`, `${members.length} of ${wards.length} units`)}</span>
            </div>
            <p className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">{message(item.heading)}</p>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{message(item.question)}</p>
            <p className="mt-3 border-t border-[var(--color-line)] pt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
              {t('واحدها: ', 'Units: ')}
              {members.slice(0, 4).map((ward, index) => <span key={ward.id}>{index > 0 ? t('، ', ', ') : ''}<bdi>{ward.label}</bdi></span>)}
              {members.length > 4 ? t(` و ${members.length - 4} واحد دیگر`, ` and ${members.length - 4} more units`) : ''}
            </p>
          </article>;
        })}
      </div>
      <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
        {t('این پیشنهادها فرضیه‌هایی برای بررسی‌اند، نه توصیهٔ خودکار برای کاهش تخت یا مدت بستری. واحدها باید از نظر دورهٔ گزارش، نوع خدمت و ترکیب بیماران قابل‌مقایسه باشند. مقادیر BOR بالاتر از ۱۰۰٪ یا هشدارهای سازگاری داده را پیش از تصمیم‌گیری بررسی کنید.', 'These prompts are hypotheses to investigate, not automatic recommendations to reduce bed capacity or length of stay. Units must be comparable in reporting period, service type and case mix. Review BOR values above 100% and data consistency warnings before making decisions.')}
      </p>
    </>}
  </section>;
}

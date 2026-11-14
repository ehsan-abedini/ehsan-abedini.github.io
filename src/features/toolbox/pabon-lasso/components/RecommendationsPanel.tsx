import type {
  ClassifiedWard,
  QuadrantCode,
  QuadrantCutoffs,
} from '../types';
import { QUADRANT_META, QUADRANT_ORDER } from '../types';
import { fmt } from '../lib/format';

interface RecommendationsPanelProps {
  wards: ClassifiedWard[];
  cutoffs: QuadrantCutoffs;
  periodDays: number;
}

const guidance: Record<
  QuadrantCode,
  { heading: string; question: string; className: string }
> = {
  Q1: {
    heading: 'بررسی تقاضا و استفاده از ظرفیت',
    question:
      'آیا الگوی ارجاع، نوع خدمت، فصل فعالیت یا تعریف تخت فعال، اشغال و گردش پایین را توضیح می‌دهد؟ پیش از هر تغییر ظرفیت، این عوامل بررسی شوند.',
    className: 'border-red-200 dark:border-red-900',
  },
  Q2: {
    heading: 'بررسی مسیر بستری تا ترخیص',
    question:
      'آیا ترکیب بیماران، شدت بیماری، تأخیر در اقدامات یا فرایند ترخیص، اشغال بالا و گردش پایین را توضیح می‌دهد؟ ALOS را با گروه‌های قابل‌مقایسه بررسی کنید.',
    className: 'border-amber-200 dark:border-amber-900',
  },
  Q3: {
    heading: 'بررسی الگوی گردش و اشغال',
    question:
      'آیا دوره‌های خالی‌ماندن تخت، نوسان تقاضا یا تفاوت نوع خدمات، گردش بالا و اشغال پایین را توضیح می‌دهند؟ کیفیت و ایمنی ترخیص نیز بررسی شود.',
    className: 'border-sky-200 dark:border-sky-900',
  },
  Q4: {
    heading: 'راستی‌آزمایی پایداری عملکرد',
    question:
      'آیا اشغال و گردش بالا همراه با نیروی انسانی کافی، کیفیت مراقبت، زمان انتظار قابل‌قبول و نرخ بازپذیری مناسب است؟ وضعیت این ربع به‌تنهایی نتیجه‌گیری قطعی نیست.',
    className: 'border-emerald-200 dark:border-emerald-900',
  },
};

export default function RecommendationsPanel({
  wards,
  cutoffs,
  periodDays,
}: RecommendationsPanelProps) {
  if (wards.length === 0) {
    return (
      <section dir="rtl" className="panel p-5 text-sm text-slate-500">
        برای نمایش نکات تفسیری، ابتدا دادهٔ بخش‌ها را وارد کنید.
      </section>
    );
  }

  const hasInvalidValues = wards.some(
    (ward) =>
      !Number.isFinite(ward.bor) ||
      !Number.isFinite(ward.bto) ||
      !Number.isFinite(ward.alos) ||
      ward.bor < 0 ||
      ward.bto < 0 ||
      ward.alos < 0,
  );

  const borVaries = wards.some((ward) => ward.bor !== wards[0].bor);
  const btoVaries = wards.some((ward) => ward.bto !== wards[0].bto);

  const cannotInterpret =
    wards.length < 3 ||
    !borVaries ||
    !btoVaries ||
    hasInvalidValues ||
    !Number.isFinite(periodDays) ||
    periodDays <= 0;

  return (
    <section dir="rtl" className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          نکات تفسیری و پرسش‌های مدیریتی
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Interpretation prompts · مبنای تقسیم‌بندی: میانگین همین گروه
        </p>
      </div>

      {cannotInterpret ? (
        <div
          role="status"
          className="panel border-amber-200 p-5 text-sm leading-7 text-amber-800 dark:border-amber-900 dark:text-amber-200"
        >
          برای تفسیر چهارربعی، دست‌کم سه واحد با مقادیر معتبر و
          پراکندگی در هر دو شاخص BOR و BTO وارد کنید؛ دورهٔ ارزیابی
          نیز باید مثبت باشد. تا آن زمان، از نتیجه‌گیری مدیریتی
          بر اساس جایگاه ربع‌ها خودداری کنید.
        </div>
      ) : (
        <>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            مرزهای این مقایسه، میانگین BOR برابر با{' '}
            <strong>{fmt(cutoffs.borMean)}٪</strong> و میانگین BTO
            برابر با <strong>{fmt(cutoffs.btoMean)}</strong> در دورهٔ{' '}
            {periodDays}روزه هستند. فقط ربع‌های دارای داده نمایش
            داده می‌شوند.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {QUADRANT_ORDER.map((quadrant) => {
              const members = wards.filter(
                (ward) => ward.quadrant === quadrant,
              );
              if (members.length === 0) return null;

              const item = guidance[quadrant];
              const visibleNames = members
                .slice(0, 4)
                .map((ward) => ward.label)
                .join('، ');

              return (
                <article
                  key={quadrant}
                  className={`panel border-r-4 p-5 ${item.className}`}
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-1 text-xs font-bold text-white">
                      {quadrant}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100">
                      {QUADRANT_META[quadrant].titleFa}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {members.length} از {wards.length} بخش
                    </span>
                  </div>

                  <p className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {item.heading}
                  </p>
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {item.question}
                  </p>
                  <p className="mt-3 border-t border-[var(--color-line)] pt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
                    واحدها: {visibleNames}
                    {members.length > 4
                      ? ` و ${members.length - 4} واحد دیگر`
                      : ''}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
            این پیشنهادها فرضیه‌هایی برای بررسی‌اند، نه توصیهٔ
            خودکار برای کاهش تخت یا مدت بستری. واحدها باید از نظر
            دورهٔ گزارش، نوع خدمت و ترکیب بیماران قابل‌مقایسه باشند.
            مقادیر BOR بالاتر از ۱۰۰٪ یا هشدارهای سازگاری داده را
            پیش از تصمیم‌گیری بررسی کنید.
          </p>
        </>
      )}
    </section>
  );
}

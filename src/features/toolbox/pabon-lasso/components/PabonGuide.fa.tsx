import { useId, useRef, type ReactNode } from 'react';

type SectionProps = {
  title: string;
  children: ReactNode;
};

function Section({ title, children }: SectionProps) {
  const titleId = useId();

  return (
    <section className="space-y-4" aria-labelledby={titleId}>
      <h3
        id={titleId}
        className="text-lg font-bold leading-8 text-slate-900 dark:text-slate-100"
      >
        {title}
      </h3>

      {children}
    </section>
  );
}

function Subheading({ children }: { children: ReactNode }) {
  return (
    <h4 className="font-bold text-slate-900 dark:text-slate-100">
      {children}
    </h4>
  );
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <div
      dir="ltr"
      className="
        overflow-x-auto rounded-xl border border-slate-200
        bg-slate-50 px-4 py-3 text-center font-mono
        text-sm leading-7 text-slate-900 sm:text-base
        dark:border-slate-700 dark:bg-slate-800/60
        dark:text-slate-100
      "
    >
      {children}
    </div>
  );
}

type IconProps = {
  className?: string;
};

function BookIcon({ className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 7v14" />
      <path d="M3 3h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v17h-5a4 4 0 0 0-4 1 4 4 0 0 0-4-1H3z" />
    </svg>
  );
}

function DocumentIcon({ className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  );
}

function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ArrowUpIcon({ className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 19V5m-7 7 7-7 7 7" />
    </svg>
  );
}

const quadrants = [
  {
    id: 'I',
    position: 'پایین–چپ',
    indicators: 'اشغال پایین، گردش پایین',
    interpretation: 'استفاده محدود از ظرفیت بستری',
    question:
      'آیا علت، تقاضای پایین، ضعف ارجاع، کمبود خدمات پشتیبان یا ضرورت حفظ دسترسی است؟',
  },
  {
    id: 'II',
    position: 'بالا–چپ',
    indicators: 'اشغال پایین، گردش بالا',
    interpretation: 'جریان خروج زیاد همراه با اقامت نسبتاً کوتاه',
    question:
      'آیا الگو با مأموریت خدمات کوتاه‌مدت سازگار است یا پذیرش‌های غیرضروری وجود دارد؟',
  },
  {
    id: 'III',
    position: 'بالا–راست',
    indicators: 'اشغال بالا، گردش بالا',
    interpretation: 'استفاده زیاد از تخت همراه با جریان خروج زیاد',
    question:
      'آیا این وضعیت با ایمنی، ظرفیت نیروی انسانی و پیامدهای مطلوب همراه است؟',
  },
  {
    id: 'IV',
    position: 'پایین–راست',
    indicators: 'اشغال بالا، گردش پایین',
    interpretation: 'اقامت نسبتاً طولانی',
    question:
      'چه سهمی از اقامت به پیچیدگی بالینی و چه سهمی به تأخیرهای قابل‌پیشگیری مربوط است؟',
  },
] as const;

const tableHeadings = [
  'ناحیه',
  'موقعیت',
  'الگوی شاخص‌ها',
  'تفسیر اولیه',
  'پرسش مدیریتی ضروری',
];

const referenceLinkClassName = `
  rounded-sm text-emerald-800 underline underline-offset-4
  hover:text-emerald-950
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-emerald-500
  dark:text-emerald-400 dark:hover:text-emerald-300
`;

export default function PabonGuid() {
  const articleTitleId = useId();
  const continuationId = useId();

  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  function closeArticle() {
    const details = detailsRef.current;

    if (!details) return;

    details.open = false;

    requestAnimationFrame(() => {
      const summary = summaryRef.current;

      if (!summary) return;

      summary.focus({ preventScroll: true });

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      summary.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  }

  return (
    <article
      dir="rtl"
      lang="fa"
      aria-labelledby={articleTitleId}
      className="
        overflow-hidden rounded-2xl
        border border-slate-200 border-t-4 border-t-rose-400
        bg-white text-slate-700 shadow-sm
        dark:border-slate-700 dark:border-t-rose-400
        dark:bg-slate-900 dark:text-slate-300
      "
    >
      {/* عنوان و معرفی؛ همیشه قابل مشاهده */}
      <header
        className="
          space-y-5 border-b border-slate-200/80
          bg-gradient-to-br from-rose-50/70 via-white to-emerald-50/40
          p-5 sm:p-8
          dark:border-slate-700/80
          dark:from-rose-950/20 dark:via-slate-900
          dark:to-emerald-950/20
        "
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="
              inline-flex h-11 w-11 shrink-0
              items-center justify-center rounded-xl
              border border-rose-200 bg-rose-50 text-rose-700
              dark:border-rose-800/60 dark:bg-rose-950/40
              dark:text-rose-300
            "
          >
            <BookIcon />
          </span>

          <span
            className="
              rounded-full border border-emerald-200
              bg-emerald-50 px-3 py-1
              text-xs font-semibold leading-6 text-emerald-800
              dark:border-emerald-800/60 dark:bg-emerald-950/40
              dark:text-emerald-300
            "
          >
            یادداشت تحلیلی و روش‌شناختی
          </span>
        </div>

        <h2
          id={articleTitleId}
          className="
            text-xl font-bold leading-relaxed text-slate-900
            sm:text-2xl sm:leading-relaxed dark:text-slate-100
          "
        >
          مدل پابن–لاسو در ارزیابی کارآیی بیمارستان‌ها:
          از تحلیل بهره‌برداری از تخت تا محدودیت‌های قضاوت مدیریتی
        </h2>

        <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
          مبانی مدل، روابط شاخص‌ها، تفسیر چهار ناحیه و الزامات استفاده
          مسئولانه در تصمیم‌گیری بیمارستانی
        </p>
      </header>

      {/* پیش‌نمایش مقاله؛ همیشه قابل مشاهده */}
      <div className="space-y-8 p-5 text-justify text-sm leading-8 sm:p-8 sm:text-base sm:leading-8">
        <Section title="چکیده">
          <p>
            مدل پابن–لاسو یکی از ابزارهای شناخته‌شده برای تحلیل عملکرد
            بیمارستان‌هاست که با ترکیب درصد اشغال تخت، گردش تخت و متوسط مدت
            اقامت، تصویری فشرده از الگوی بهره‌برداری از ظرفیت بستری ارائه
            می‌کند. سادگی محاسبات، نیاز محدود به داده و قابلیت نمایش بصری،
            استفاده از این مدل را برای مدیران و پژوهشگران جذاب کرده است.
            بااین‌حال، تفسیر جایگاه بیمارستان در نمودار به‌عنوان شاهدی قطعی
            درباره کارآیی، می‌تواند گمراه‌کننده باشد. مدل به‌صورت مستقیم
            هزینه، کیفیت مراقبت، پیامدهای بالینی، شدت بیماری یا مأموریت
            آموزشی و ارجاعی بیمارستان را لحاظ نمی‌کند. بنابراین، ارزش اصلی
            آن در شناسایی الگوهای نیازمند بررسی، مقایسه بیمارستان‌های همتا
            و آغاز گفت‌وگوی مدیریتی است؛ نه صدور حکم نهایی درباره عملکرد
            سازمان.
          </p>

          <p>
            <strong className="text-slate-900 dark:text-slate-100">
              واژگان کلیدی:
            </strong>{' '}
            پابن–لاسو؛ کارآیی بیمارستان؛ اشغال تخت؛ گردش تخت؛ متوسط مدت
            اقامت؛ ارزیابی عملکرد.
          </p>
        </Section>

        <Section title="۱. چرا ارزیابی کارآیی بیمارستان به بیش از یک شاخص نیاز دارد؟">
          <p>
            بیمارستان سازمانی چندمحصولی است که هم‌زمان خدمات تشخیصی،
            درمانی، مراقبتی و گاه آموزشی و پژوهشی ارائه می‌کند. ارزیابی
            چنین سازمانی با یک شاخص منفرد، ناگزیر بخشی از واقعیت را پنهان
            می‌سازد. برای مثال، اشغال بالای تخت ممکن است حاصل تقاضای زیاد
            و سازمان‌دهی مناسب خدمات باشد؛ اما می‌تواند از اقامت طولانی،
            تأخیر در ترخیص یا کمبود ظرفیت نیز ناشی شود. به همین ترتیب،
            اقامت کوتاه الزاماً نشانه عملکرد بهتر نیست؛ زیرا ممکن است
            با انتخاب بیماران کم‌خطر یا ترخیص زودهنگام همراه باشد.
          </p>

          <p>
            مدل پابن–لاسو، معرفی‌شده توسط پابن لاسو در سال ۱۹۸۶، برای
            تفسیر هم‌زمان چند شاخص بیمارستانی توسعه یافت.[۱] کاربرد آن
            در مطالعات بیمارستانی ایران نیز مستند شده است.[۲،۳] مزیت
            اساسی مدل این است که به‌جای مشاهده جداگانه شاخص‌ها، رابطه
            میان استفاده از ظرفیت بستری و جریان خروج بیماران را آشکار
            می‌کند.
          </p>

          <p>
            بااین‌حال، باید میان سه مفهوم تمایز گذاشت: بهره‌برداری از
            ظرفیت، کارآیی و عملکرد جامع. اولی میزان استفاده از ظرفیت
            موجود را توصیف می‌کند؛ دومی به رابطه منابع مصرف‌شده و خدمات
            یا پیامدهای حاصل مربوط است؛ و سومی ابعادی مانند کیفیت،
            ایمنی، دسترسی و عدالت را نیز دربرمی‌گیرد. پابن–لاسو عمدتاً
            به مفهوم نخست نزدیک است و تنها شواهدی محدود و غیرمستقیم
            برای ارزیابی مفهوم دوم فراهم می‌کند.
          </p>
        </Section>
      </div>

      {/* ادامهٔ مقاله؛ در حالت اولیه بسته است */}
      <details
        ref={detailsRef}
        className="
          group border-t border-slate-200 dark:border-slate-700
          [&_summary::-webkit-details-marker]:hidden
        "
      >
        <summary
          ref={summaryRef}
          aria-controls={continuationId}
          className="
            flex min-h-20 cursor-pointer list-none
            flex-wrap items-center justify-between gap-4
            bg-slate-50/80 px-5 py-5
            transition-colors hover:bg-emerald-50/70
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-inset
            focus-visible:ring-emerald-500
            sm:px-8
            motion-reduce:transition-none
            dark:bg-slate-800/40
            dark:hover:bg-emerald-950/30
          "
        >
          <span className="flex min-w-0 flex-1 items-center gap-3">
            <DocumentIcon className="shrink-0 text-emerald-700 dark:text-emerald-400" />

            <span className="block space-y-1">
              <span className="block text-base font-bold text-slate-900 dark:text-slate-100">
                <span className="group-open:hidden">
                  مطالعهٔ ادامهٔ مقاله
                </span>

                <span className="hidden group-open:inline">
                  بستن ادامهٔ مقاله
                </span>
              </span>

              <span className="block text-xs leading-6 text-slate-600 sm:text-sm dark:text-slate-400">
                فرمول‌ها، جدول چهار ناحیه، مثال محاسباتی، نقد روش‌شناختی
                و منابع
              </span>
            </span>
          </span>

          <span
            className="
              inline-flex h-10 w-10 shrink-0 items-center justify-center
              rounded-full border border-emerald-200
              bg-white text-emerald-700
              dark:border-emerald-800 dark:bg-slate-900
              dark:text-emerald-400
            "
          >
            <ChevronDownIcon
              className="
                transition-transform duration-200
                group-open:rotate-180 motion-reduce:transition-none
              "
            />
          </span>
        </summary>

        <div
          id={continuationId}
          className="
            space-y-8 border-t border-slate-200
            p-5 text-sm leading-8 sm:p-8 sm:text-base sm:leading-8
            dark:border-slate-700
          "
        >
          <Section title="۲. شاخص‌های مدل و الزامات محاسبه">
            <p>
              سه شاخص اصلی مدل عبارت‌اند از درصد اشغال تخت، گردش تخت
              و متوسط مدت اقامت. پیش از محاسبه باید دوره زمانی، تعریف
              تخت و قواعد شمارش بیماران مشخص شود.
            </p>

            <p>فرض کنیم:</p>

            <ul className="list-disc space-y-2 ps-6">
              <li>
                <bdi dir="ltr">T</bdi>: تعداد روزهای دوره بررسی؛
              </li>
              <li>
                <bdi dir="ltr">A</bdi>: مجموع تخت‌روزهای در دسترس؛
              </li>
              <li>
                <bdi dir="ltr">P</bdi>: مجموع تخت‌روزهای اشغال‌شده؛
              </li>
              <li>
                <bdi dir="ltr">D</bdi>: تعداد خروج‌های بستری، شامل
                ترخیص‌شدگان و فوت‌شدگان، طبق تعریف آماری یکسان؛
              </li>
              <li>
                <bdi dir="ltr">B̄ = A / T</bdi>: متوسط تعداد تخت‌های
                در دسترس طی دوره.
              </li>
            </ul>

            <p>
              اگر تعداد تخت‌ها ثابت باشد،{' '}
              <bdi dir="ltr">A = B × T</bdi> خواهد بود؛ در غیر این صورت،
              باید تخت‌های در دسترس هر روز تجمیع شوند.
            </p>

            <Subheading>درصد اشغال تخت</Subheading>

            <Formula>BOR = (P / A) × 100</Formula>

            <p>
              این شاخص نشان می‌دهد چه نسبتی از ظرفیت زمانی تخت‌های
              در دسترس استفاده شده است. استفاده از تخت‌های مصوب به‌جای
              تخت‌های واقعاً فعال و قابل‌ارائه خدمت، می‌تواند مخرج را
              افزایش دهد و تصویر نامعتبری از ظرفیت بلااستفاده ایجاد
              کند. بنابراین، تعریف «تخت در دسترس» باید از نظر آمادگی
              نیروی انسانی، تجهیزات و امکان پذیرش بیمار روشن باشد.
            </p>

            <Subheading>گردش تخت</Subheading>

            <Formula>BTO = D / B̄</Formula>

            <p>
              گردش تخت بیانگر تعداد خروج بیمار به‌ازای هر تخت در دوره
              بررسی است. واحد زمانی باید صریحاً گزارش شود: گردش تخت
              سالانه را نمی‌توان مستقیماً با گردش تخت ماهانه مقایسه کرد.
              همچنین، استفاده از پذیرش‌ها به‌جای خروج‌ها، به‌ویژه در
              دوره‌های کوتاه یا شرایط تغییر حجم بستری، می‌تواند نتایج
              را تغییر دهد.
            </p>

            <Subheading>متوسط مدت اقامت</Subheading>

            <p>در محاسبه مبتنی بر بیماران خارج‌شده:</p>

            <div
              className="
                rounded-xl border border-slate-200
                bg-slate-50 p-4 text-center text-slate-900
                dark:border-slate-700 dark:bg-slate-800/60
                dark:text-slate-100
              "
            >
              <bdi dir="ltr">ALOS</bdi>
              {' = '}
              مجموع روزهای اقامت بیماران خارج‌شده در دوره
              {' ÷ '}
              <bdi dir="ltr">D</bdi>
            </div>

            <p>
              این صورت کسر لزوماً با تخت‌روزهای اشغال‌شده در همان دوره
              برابر نیست؛ زیرا برخی بیماران پیش از آغاز دوره بستری
              شده‌اند و برخی تا پایان آن ترخیص نمی‌شوند.
            </p>

            <p>
              اگر برای سازگاری حسابداری، شاخص اقامت از نسبت{' '}
              <bdi dir="ltr">P / D</bdi> محاسبه شود، رابطه زیر دقیقاً
              برقرار است:
            </p>

            <Formula>
              ALOS* = P / D = (T × BOR) / (100 × BTO)
            </Formula>

            <p>
              ستاره یادآور آن است که این نسبت ممکن است با متوسط مدت
              اقامت محاسبه‌شده از پرونده بیماران خارج‌شده تفاوت داشته
              باشد. در دوره‌های بلند و جریان نسبتاً پایدار بیماران،
              اختلاف می‌تواند محدود باشد؛ اما نباید بدون بررسی، این
              دو تعریف را یکسان فرض کرد.
            </p>

            <aside
              className="
                rounded-xl border border-amber-200
                bg-amber-50 p-4 text-amber-950
                dark:border-amber-800/60 dark:bg-amber-950/30
                dark:text-amber-200
              "
            >
              <strong>نکته روش‌شناختی مهم:</strong>{' '}
              سه شاخص مدل، تحت تعاریف سازگار، سه بُعد مستقل نیستند؛
              یکی از آن‌ها از دو شاخص دیگر و طول دوره به دست می‌آید.
              بنابراین، ترکیب آن‌ها به معنای اندازه‌گیری سه جنبه
              مستقل از کارآیی نیست.
            </aside>

            <p className="text-sm text-slate-600 dark:text-slate-400">
              در محاسبات، مخرج‌ها باید معتبر باشند: تخت‌روز در دسترس
              و طول دوره باید مثبت باشند. اگر تعداد خروج بیمار صفر
              باشد، نسبت اقامت مبتنی بر خروج قابل محاسبه نیست و باید
              به‌عنوان مقدار تعریف‌نشده گزارش شود.
            </p>
          </Section>

          <Section title="۳. نمودار پابن–لاسو و تفسیر چهار ناحیه">
            <p>
              در شکل متداول نمودار، درصد اشغال تخت روی محور افقی و
              گردش تخت روی محور عمودی قرار می‌گیرد. خطوط مرجع،
              معمولاً میانگین این دو شاخص در بیمارستان‌های مورد
              مطالعه، صفحه را به چهار ناحیه تقسیم می‌کنند.[۱،۳]
            </p>

            <p>با فرض محوربندی یادشده، شماره‌گذاری رایج چنین است:</p>

            <div
              role="region"
              aria-label="جدول تفسیر چهار ناحیه پابن–لاسو؛ قابل پیمایش افقی"
              tabIndex={0}
              className="
                overflow-x-auto rounded-xl border border-slate-200
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-emerald-600
                dark:border-slate-700
              "
            >
              <table className="w-full min-w-[760px] border-collapse text-right text-sm leading-7">
                <caption className="sr-only">
                  تفسیر اولیه و پرسش مدیریتی در چهار ناحیه پابن–لاسو
                </caption>

                <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                  <tr>
                    {tableHeadings.map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="
                          border-b border-slate-200 p-3
                          dark:border-slate-700
                        "
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {quadrants.map((quadrant) => (
                    <tr
                      key={quadrant.id}
                      className="
                        border-b border-slate-200 last:border-b-0
                        dark:border-slate-700
                      "
                    >
                      <th
                        scope="row"
                        className="p-3 align-top text-slate-900 dark:text-slate-100"
                      >
                        <bdi dir="ltr">{quadrant.id}</bdi>
                      </th>

                      <td className="p-3 align-top">
                        {quadrant.position}
                      </td>

                      <td className="p-3 align-top">
                        {quadrant.indicators}
                      </td>

                      <td className="p-3 align-top">
                        {quadrant.interpretation}
                      </td>

                      <td className="p-3 align-top">
                        {quadrant.question}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>
              «بالا» و «پایین» در این جدول به معنای بیشتر یا کمتر بودن
              از خط مرجع است، نه عبور از استانداردی جهان‌شمول. همچنین،
              اقامت کوتاه در ناحیه دوم و اقامت طولانی در ناحیه چهارم،
              نسبت به مقدار ضمنی حاصل از تقاطع خطوط مرجع تفسیر
              می‌شود؛ در نواحی اول و سوم، وضعیت اقامت تنها از نام
              ناحیه قابل‌استنتاج نیست.
            </p>

            <p>
              نقاطی که دقیقاً روی خطوط مرجع قرار می‌گیرند، موقعیت
              مرزی دارند. قاعده انتساب این نقاط به نواحی باید در
              روش تحلیل یا تنظیمات ابزار صریحاً مشخص شود.
            </p>

            <p>
              ناحیه سوم اغلب مطلوب تلقی می‌شود؛ اما بیمارستانی با
              اشغال و گردش بالا ممکن است هم‌زمان با ازدحام، فشار کاری
              و ترخیص نامناسب مواجه باشد. در مقابل، بیمارستانی در
              ناحیه اول ممکن است برای پوشش جغرافیایی یا آمادگی بحران،
              ظرفیت ذخیره ضروری نگه دارد. نمودار، وضعیت را توصیف
              می‌کند؛ علت آن را اثبات نمی‌کند.
            </p>
          </Section>

          <Section title="۴. مثال محاسباتی: یک موقعیت، چند تفسیر">
            <p>
              بیمارستان فرضی «الف» را با ۱۰۰ تخت در دسترس ثابت در
              یک دوره ۳۶۵روزه در نظر بگیرید:
            </p>

            <ul className="list-disc space-y-2 ps-6">
              <li>تخت‌روز در دسترس: ۳۶٬۵۰۰؛</li>
              <li>تخت‌روز اشغال‌شده: ۲۷٬۳۷۵؛</li>
              <li>خروج بیمار: ۶٬۰۸۳.</li>
            </ul>

            <p>بنابراین:</p>

            <Formula>
              BOR = (27,375 / 36,500) × 100 = 75%
            </Formula>

            <Formula>BTO = 6,083 / 100 = 60.83</Formula>

            <Formula>
              ALOS* = 27,375 / 6,083 ≈ 4.50 days
            </Formula>

            <p>
              اگر خطوط مرجع گروه همتا، اشغال ۷۰ درصد و گردش سالانه
              ۵۵ بیمار به‌ازای هر تخت باشند، بیمارستان در ناحیه سوم
              قرار می‌گیرد.
            </p>

            <p>
              اما این نتیجه فقط نشان می‌دهد بیمارستان نسبت به مرجع
              انتخاب‌شده، اشغال و گردش بیشتری دارد. برای قضاوت درباره
              مطلوب‌بودن وضعیت باید پرسید: نرخ بستری مجدد چگونه است؟
              بیماران چه سطحی از پیچیدگی دارند؟ آیا بیماران آماده
              ترخیص معطل می‌مانند؟ نسبت نیروی پرستاری به بار مراقبتی
              کافی است؟
            </p>

            <p>
              اکنون اگر همین بیمارستان با گروه دیگری با خطوط مرجع
              ۸۰ درصد و گردش ۶۵ مقایسه شود، بدون هیچ تغییر واقعی در
              عملکرد، در ناحیه اول قرار می‌گیرد. این مثال نشان می‌دهد
              طبقه‌بندی پابن–لاسو به انتخاب مرجع وابسته است و نمی‌توان
              آن را ویژگی ثابت بیمارستان دانست.
            </p>
          </Section>

          <Section title="۵. انتخاب همتای مناسب: شرط اعتبار مقایسه">
            <p>
              مقایسه بیمارستان‌هایی با مأموریت‌های متفاوت، مهم‌ترین
              تهدید برای تفسیر مدل است. بیمارستان عمومی، مرکز
              فوق‌تخصصی ارجاعی، بیمارستان روان‌پزشکی و مرکز جراحی
              کوتاه‌مدت، منطق یکسانی برای بستری ندارند. ضرورت مقایسه
              واحدهای مشابه در مطالعات روش‌شناختی مدل نیز مورد تأکید
              قرار گرفته است.[۳]
            </p>

            <Subheading>مأموریت و سطح ارجاع</Subheading>

            <p>
              مراکز ارجاعی ممکن است بیماران پیچیده‌تر، انتقالی و
              نیازمند مراقبت چندتخصصی پذیرش کنند. اقامت بیشتر در این
              مراکز الزاماً ناکارآیی نیست. در مقابل، بیمارستانی با
              بیماران کم‌خطر ممکن است گردش بالاتری داشته باشد، بدون
              آنکه در درمان بیماران مشابه عملکرد بهتری ارائه کند.
            </p>

            <Subheading>آموزشی‌بودن</Subheading>

            <p>
              آموزش بالینی می‌تواند بر فرایند ارائه خدمت و مصرف
              منابع اثر بگذارد؛ ضمن آنکه محصول بیمارستان آموزشی
              صرفاً ترخیص بیمار نیست. البته آموزشی‌بودن نیز نباید
              توجیهی فراگیر برای تأخیرهای قابل‌اصلاح تلقی شود.
              تفکیک بار مأموریتی از اتلاف سازمانی به بررسی تکمیلی
              نیاز دارد.
            </p>

            <Subheading>ترکیب بیماران و خدمات</Subheading>

            <p>
              سن، بیماری‌های همراه، شدت بیماری، بستری اورژانسی و
              نوع خدمت بر شاخص‌ها اثر می‌گذارند. تغییر سهم جراحی‌های
              کوتاه‌مدت نیز می‌تواند جایگاه بیمارستان را بهبود دهد،
              بدون آنکه عملکرد هیچ بخش مشخصی تغییر کرده باشد.
            </p>

            <p>
              در کاربردهای ایران، همتاسازی باید دست‌کم نوع بیمارستان،
              آموزشی‌بودن، سطح ارجاع، اندازه و ترکیب خدمات را در نظر
              بگیرد. تحلیل بخش‌های نسبتاً همگن نیز می‌تواند از مقایسه
              صرفِ شاخص‌های کل بیمارستان گویاتر باشد.
            </p>
          </Section>

          <Section title="۶. خطوط مرجع: میانگین، استاندارد نیست">
            <p>
              میانگین گروه، توصیفی از عملکرد مشاهده‌شده است؛ نه
              الزاماً نماینده عملکرد مطلوب. اگر همه بیمارستان‌های
              یک گروه با مشکلات مشابه مواجه باشند، بالاتر بودن
              از میانگین، کیفیت یا کارآیی مناسب را تضمین نمی‌کند.
            </p>

            <p>
              نوع میانگین نیز مهم است. میانگین ساده درصد اشغال،
              به بیمارستان کوچک و بزرگ وزن یکسان می‌دهد؛ درحالی‌که
              اشغال تجمیعی شبکه از تقسیم مجموع تخت‌روزهای اشغال‌شده
              بر مجموع تخت‌روزهای در دسترس حاصل می‌شود. اولی وضعیت
              «بیمارستان متوسط» و دومی بهره‌برداری از «ظرفیت کل شبکه»
              را بازنمایی می‌کند. هیچ‌کدام بدون توجه به هدف تحلیل،
              انتخاب برتر محسوب نمی‌شود.
            </p>

            <p>
              در تحلیل طولی، محاسبه مجدد خطوط مرجع در هر سال نیز
              ممکن است تغییر واقعی را پنهان کند. پیشنهاد عملی،
              گزارش هم‌زمان شاخص‌های خام، نمودار با مرجع ثابت و
              تحلیل حساسیت با مرجع متغیر است. استفاده از میانه نیز
              می‌تواند بررسی شود، اما باید به‌عنوان انتخاب تحلیلی
              متفاوت گزارش شود.
            </p>
          </Section>

          <Section title="۷. محدودیت‌های مدل در قضاوت درباره کارآیی">
            <Subheading>فقدان سنجش مستقیم منابع و هزینه</Subheading>

            <p>
              دو بیمارستان با اشغال و گردش مشابه ممکن است هزینه،
              تعداد کارکنان و شدت مصرف تجهیزات بسیار متفاوتی داشته
              باشند. پابن–لاسو به‌تنهایی نشان نمی‌دهد کدام بیمارستان
              خدمت مشابه را با منابع کمتر ارائه کرده است؛ همچنین
              ظرفیت برآورد مستقیم صرفه‌جویی یا تعداد تخت قابل‌حذف
              را ندارد.
            </p>

            <Subheading>غیبت کیفیت و پیامد</Subheading>

            <p>
              مرگ‌ومیر تعدیل‌شده برحسب خطر، عفونت بیمارستانی، عوارض،
              بستری مجدد و تجربه بیمار در مدل حضور ندارند. بنابراین،
              بهبود نمودار در کنار افت پیامدهای بالینی، نباید موفقیت
              تلقی شود.
            </p>

            <Subheading>نبود تعدیل خودکار شدت بیماری</Subheading>

            <p>
              همتاسازی، تفاوت‌ها را کاهش می‌دهد اما جایگزین تعدیل
              خطر نیست. بدون اطلاعات بالینی، نسبت‌دادن اقامت طولانی
              به ضعف مدیریت، استنباطی فراتر از ظرفیت داده است.
            </p>

            <Subheading>پنهان‌شدن نوسانات و عدم‌قطعیت</Subheading>

            <p>
              اشغال سالانه یکسان ممکن است از الگوهای کاملاً متفاوتی
              حاصل شود: استفاده باثبات یا دوره‌های ازدحام شدید و
              کم‌تقاضایی. همچنین، جابه‌جایی جزئی بیمارستان نزدیک
              خطوط مرجع ممکن است از نوسان عادی یا خطای ثبت ناشی
              شود. نمودار متعارف این عدم‌قطعیت را نمایش نمی‌دهد.
            </p>

            <Subheading>محدودیت استنباط علّی</Subheading>

            <p>
              حرکت بیمارستان به ناحیه سوم پس از یک مداخله، به‌تنهایی
              اثربخشی مداخله را اثبات نمی‌کند. تغییر تقاضا، ظرفیت،
              سیاست ارجاع یا ترکیب بیماران نیز می‌تواند عامل
              جابه‌جایی باشد. ادعاهای علّی به طراحی ارزیابی مناسب
              نیاز دارند.
            </p>
          </Section>

          <Section title="۸. چگونه از پابن–لاسو مسئولانه استفاده کنیم؟">
            <p>
              کاربرد مدیریتی معتبر مدل را می‌توان در پنج گام
              سازمان داد:
            </p>

            <ol className="list-decimal space-y-3 ps-6">
              <li>
                <strong>ممیزی داده:</strong>{' '}
                تعریف تخت فعال، خروج بیمار، فوت، انتقال، بستری روزانه
                و دوره زمانی یکسان شود؛ تغییر ظرفیت نیز ثبت گردد.
              </li>

              <li>
                <strong>ساخت گروه همتا:</strong>{' '}
                بیمارستان‌ها برحسب مأموریت، خدمات و ویژگی‌های جمعیت
                تحت پوشش دسته‌بندی شوند.
              </li>

              <li>
                <strong>تحلیل حساسیت:</strong>{' '}
                پایداری جایگاه در برابر تغییر مرجع، حذف واحدهای
                نامتجانس و انتخاب دوره زمانی بررسی شود.
              </li>

              <li>
                <strong>تکمیل داشبورد:</strong>{' '}
                شاخص‌های کیفیت، ایمنی، هزینه، نیروی انسانی، تأخیر
                ترخیص و دسترسی کنار نمودار قرار گیرند.
              </li>

              <li>
                <strong>بررسی علل و ارزیابی اقدام:</strong>{' '}
                پرونده‌ها، فرایندها و دیدگاه کارکنان بررسی شوند و
                سپس مداخله متناسب طراحی شود.
              </li>
            </ol>

            <p>
              روش‌هایی مانند تحلیل پوششی داده‌ها و تحلیل مرز تصادفی
              می‌توانند ابعاد دیگری از کارآیی را بررسی کنند؛ استفاده
              مکمل از پابن–لاسو و تحلیل پوششی داده‌ها نیز در
              پژوهش‌های ایران مطرح شده است.[۳] بااین‌حال، این روش‌ها
              نیز به انتخاب متغیرها، همگنی واحدها و مفروضات مدل
              وابسته‌اند و لزوماً کاستی‌های مربوط به کیفیت یا ترکیب
              بیماران را خودبه‌خود برطرف نمی‌کنند.
            </p>
          </Section>

          <Section title="جمع‌بندی">
            <p>
              پابن–لاسو ابزاری مفید برای مشاهده الگوهای بهره‌برداری
              از تخت است، اما مرز میان استفاده مفید و استفاده
              گمراه‌کننده از آن، در شیوه تفسیر قرار دارد. قرارگرفتن
              در ناحیه سوم، گواه کافی برای کارآیی جامع نیست؛
              همان‌گونه که حضور در سایر نواحی، به‌تنهایی ناکارآیی
              را اثبات نمی‌کند.
            </p>

            <p>
              برای مدیر بیمارستان، نمودار باید پرسش ایجاد کند:
              ظرفیت کجا و چرا کمتر یا بیشتر استفاده می‌شود؟
              برای پژوهشگر، باید نقطه آغاز بررسی همگنی، کیفیت داده
              و عوامل زمینه‌ای باشد. تصمیم‌هایی مانند کاهش تخت،
              تغییر بودجه یا رتبه‌بندی عمومی بیمارستان‌ها به
              شواهدی فراتر از موقعیت یک نقطه نیاز دارند.
            </p>

            <p
              className="
                rounded-xl border border-emerald-200
                bg-emerald-50 p-4 font-medium text-emerald-950
                dark:border-emerald-800/60 dark:bg-emerald-950/30
                dark:text-emerald-200
              "
            >
              پابن–لاسو نشانه‌ای برای بررسی بیشتر فراهم می‌کند؛
              تبدیل این نشانه به شاهدی برای تصمیم‌گیری، به اطلاعات
              بالینی، اقتصادی و سازمانی تکمیلی نیاز دارد.
            </p>
          </Section>

          <Section title="منابع">
            <ol
              dir="ltr"
              lang="en"
              className="
                list-decimal space-y-4 break-words ps-6
                text-left text-sm leading-7
              "
            >
              <li>
                Pabón Lasso H. Evaluating hospital performance through
                simultaneous application of several indicators.
                Bull Pan Am Health Organ. 1986;20(4):341–357.
                Available from:{' '}
                <a
                  href="https://pubmed.ncbi.nlm.nih.gov/3828621/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={referenceLinkClassName}
                >
                  https://pubmed.ncbi.nlm.nih.gov/3828621/
                </a>
              </li>

              <li>
                Mohammadkarim B, Jamil S, Pejman H, Seyyed MH,
                Mostafa N. Combining multiple indicators to assess
                hospital performance in Iran using the Pabon Lasso
                Model. Australas Med J. 2011;4(4):175–179.
                doi:{' '}
                <a
                  href="https://doi.org/10.4066/AMJ.2011.620"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={referenceLinkClassName}
                >
                  10.4066/AMJ.2011.620
                </a>
                .
              </li>

              <li>
                Mehrtak M, Yusefzadeh H, Jaafaripooyan E.
                Pabon Lasso and data envelopment analysis:
                a complementary approach to hospital performance
                measurement. Glob J Health Sci. 2014;6(4):107–116.
                doi:{' '}
                <a
                  href="https://doi.org/10.5539/gjhs.v6n4p107"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={referenceLinkClassName}
                >
                  10.5539/gjhs.v6n4p107
                </a>
                .
              </li>
            </ol>
          </Section>

          {/* استناد به یادداشت؛ پس از منابع و پیش از footer */}
<aside
  aria-label="استناد به این یادداشت"
  className="
    overflow-hidden rounded-2xl
    border border-emerald-200 bg-emerald-50/60
    dark:border-emerald-800/60 dark:bg-emerald-950/20
  "
>
  <div
    className="
      border-b border-emerald-200/80 px-5 py-4
      dark:border-emerald-800/60
    "
  >
    <h3
      className="
        text-base font-bold text-emerald-950
        sm:text-lg dark:text-emerald-200
      "
    >
      استناد به این یادداشت
    </h3>

    <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
      برای ارجاع به تحلیل‌ها، مثال آموزشی یا چارچوب پیشنهادی این
      یادداشت علمی، از الگوی زیر به سبک ونکوور استفاده کنید.
    </p>
  </div>

  <div className="space-y-4 p-5">
    <div className="flex flex-wrap items-center gap-2">
      <span
        className="
          rounded-full border border-emerald-200
          bg-white px-3 py-1 text-xs font-semibold text-emerald-800
          dark:border-emerald-800 dark:bg-slate-900
          dark:text-emerald-300
        "
      >
        سبک ونکوور
      </span>

      <span className="text-xs text-slate-500 dark:text-slate-400">
        یادداشت علمی وب · انتشار: ۲۲ آبان ۱۴۰۵
      </span>
    </div>

<div
  dir="ltr"
  lang="en"
  className="
    select-text rounded-xl border border-slate-200
    bg-white p-4 text-left text-sm leading-8 text-slate-800
    [overflow-wrap:anywhere]
    sm:p-5
    dark:border-slate-700 dark:bg-slate-900
    dark:text-slate-200
  "
>
  Abedini E. The Pabon–Lasso model in hospital efficiency assessment:
  from bed utilization analysis to the limitations of managerial
  judgment [scientific note on the Internet]. Ehsan Abedini’s personal
  website; 2026 Nov 13
  {' [cited '}
  {(() => {
    const parts = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'Asia/Tehran',
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    return `${year} ${month} ${day}`;
  })()}
  {']. Available from: '}

  <a
    href="https://ehsan-abedini.github.io/"
    target="_blank"
    rel="noopener noreferrer"
    className="
      rounded-sm text-emerald-800 underline underline-offset-4
      hover:text-emerald-950
      focus-visible:outline-none focus-visible:ring-2
      focus-visible:ring-emerald-500
      dark:text-emerald-400 dark:hover:text-emerald-300
    "
  >
    https://ehsan-abedini.github.io/
  </a>
</div>


    <p className="text-xs leading-7 text-slate-600 dark:text-slate-400">
      این اثر به‌صورت یادداشت علمی در وب‌سایت شخصی نویسنده منتشر شده
      است. برای استناد به معرفی اولیه مدل، فرمول‌های شناخته‌شده یا
      یافته‌های پژوهش‌های پیشین، به منابع اصلی درج‌شده در متن
      مراجعه کنید.
    </p>
  </div>
</aside>


          <footer
            className="
              flex flex-col gap-4 border-t border-slate-200 pt-6
              sm:flex-row sm:items-center sm:justify-between
              dark:border-slate-700
            "
          >
            <p className="text-xs leading-7 text-slate-500 dark:text-slate-400">
              مثال عددی و خطوط مرجع این مقاله فرضی‌اند و صرفاً
              برای آموزش ارائه شده‌اند.
            </p>

            <button
              type="button"
              onClick={closeArticle}
              aria-controls={continuationId}
              className="
                inline-flex min-h-11 shrink-0
                items-center justify-center gap-2
                rounded-xl border border-emerald-600/25
                bg-emerald-50 px-4 py-2
                text-sm font-semibold text-emerald-800
                transition-colors
                hover:border-emerald-600/50 hover:bg-emerald-100
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-emerald-500
                focus-visible:ring-offset-2
                motion-reduce:transition-none
                dark:border-emerald-400/30
                dark:bg-emerald-950/30 dark:text-emerald-300
                dark:hover:bg-emerald-950/60
                dark:focus-visible:ring-offset-slate-900
              "
            >
              <ArrowUpIcon className="shrink-0" />
              بستن مقاله و بازگشت به پیش‌نمایش
            </button>
          </footer>
        </div>
      </details>
    </article>
  );
}

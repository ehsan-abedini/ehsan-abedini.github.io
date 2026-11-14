import React from "react";

export const PersianBio: React.FC = () => {
  return (
    <section
      dir="rtl"
      lang="fa"
      aria-labelledby="persian-bio-title"
      className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white via-slate-50/50 to-white p-8 sm:p-12 shadow-xl shadow-slate-950/5 transition-all duration-500 hover:shadow-2xl hover:border-slate-300 font-fa text-slate-700"
    >
      {/* المان‌های دکوراتیو پس‌زمینه */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl pointer-events-none"></div>

      {/* هدر: برچسب دسته‌بندی */}
      <div className="relative z-10 mb-6 flex items-center justify-between">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-blue-200/60 bg-blue-50/90 px-4 py-1.5 text-xs font-bold tracking-wider text-blue-900 shadow-xs backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
          پروفایل آکادمیک و پژوهشی
        </div>
      </div>

      <h2
        id="persian-bio-title"
        className="relative z-10 w-full font-fa font-bold tracking-normal leading-[1.5] text-slate-900"
        style={{
          textAlign: "justify",
          textAlignLast: "right",
          fontSize: "clamp(1.4rem, 2.2vw, 1.85rem)",
          wordBreak: "normal",
          overflowWrap: "normal",
        }}
      >
        پژوهش در مدیریت و سیاست‌گذاری سلامت، تحلیل پیشرفته داده و توسعه ابزارهای تصمیم‌یار هوشمند
      </h2>

      {/* خط جداکننده افقی تمام‌عرض */}
      <div className="relative z-10 my-7 h-px w-full bg-gradient-to-l from-slate-200 via-blue-200 to-transparent"></div>

      {/* محتوای متنی هماهنگ و هم‌عرض با تیتر */}
      <div className="relative z-10 space-y-6 text-justify text-base leading-relaxed text-slate-700 sm:text-lg">
        <p className="font-normal font-fa text-justify leading-8">
          <span className="font-bold text-slate-900 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
            دکتر احسان عابدینی
          </span>
          ، پژوهشگر مدیریت و سیاست‌گذاری سلامت با تمرکز بر روش‌های کمی پیشرفته، تحلیل داده‌ها و ارزیابی شواهد تصمیم‌گیری در نظام سلامت است. فعالیت‌های علمی و پژوهشی وی بر تولید شواهد عینی، کاربردی و قابل‌اتکا برای هدایت سیاست‌ها و مداخلات سلامت متمرکز است.
        </p>

        <div className="relative rounded-2xl border border-blue-100/80 bg-white/80 p-6 shadow-xs backdrop-blur-xs transition-all duration-300 hover:border-blue-300">
          <div className="absolute right-0 top-0 h-full w-1.5 rounded-r-2xl bg-gradient-to-b from-blue-600 to-indigo-600"></div>
          <p className="font-fa text-justify leading-8 text-slate-800">
            در امتداد برنامه‌های پژوهشی، مجموعه‌ای از ابزارهای تعاملی تحلیل، شبیه‌سازی و تصمیم‌یاری بالینی-مدیریتی طراحی و پیاده‌سازی شده است. هدف این ابزارها، ترجمه مستقیم روش‌های پیچیده کمی به بسترهایی ملموس، آزمون‌پذیر و در دسترس برای جامعه علمی و اجرایی است.
          </p>
        </div>

        <p className="font-fa text-justify leading-8 text-slate-600">
          محور بنیادین این رویکرد، پیوند زدن دقت نظری و روش‌شناختی با چالش‌های میدانی مدیران و تصمیم‌گیرندگان نظام سلامت است؛ مسیری پیوسته که از صورت‌بندی مسئله و تحلیل چندبعدی شواهد آغاز شده و به ارائه راهکارهای شفاف و مبتنی بر داده منتهی می‌گردد.
        </p>
      </div>
    </section>
  );
};

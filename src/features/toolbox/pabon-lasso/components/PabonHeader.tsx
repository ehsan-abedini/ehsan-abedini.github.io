import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PabonHeader() {
  return (
    <header
      dir="rtl"
      className="
        panel space-y-6
        border-t-4 border-t-rose-400
        bg-gradient-to-br from-rose-50/70 via-white to-emerald-50/40
        dark:from-rose-950/20 dark:via-slate-900 dark:to-emerald-950/20
      "
    >
      {/* لینک بازگشت؛ مستقل از بخش عنوان */}
      <div className="flex justify-start">
        <Link
          to="/"
          className="
            inline-flex min-h-11 items-center justify-center
            rounded-xl border border-emerald-600/25
            bg-white/70 px-4 py-2
            text-base font-semibold text-emerald-700
            transition-colors
            hover:border-emerald-600/50 hover:bg-emerald-50
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-emerald-500 focus-visible:ring-offset-2
            dark:border-emerald-400/30 dark:bg-slate-900/60
            dark:text-emerald-400
            dark:hover:border-emerald-400/50
            dark:hover:bg-emerald-400/10
            dark:focus-visible:ring-offset-slate-950
          "
        >
          صفحهٔ اصلی
        </Link>
      </div>

      {/* مجموعهٔ عنوان‌ها؛ وسط‌چین */}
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
            className="
              inline-block rounded-full
              border border-rose-200/70 bg-rose-50
              px-3 py-1
              text-xs font-bold tracking-widest text-rose-700
              dark:border-rose-800/50 dark:bg-rose-950/40
              dark:text-rose-300
            "
            lang="en"
            dir="ltr"
          >
            HOSPITAL PERFORMANCE LAB
          </p>

          <h1
            className="
              text-2xl font-bold leading-tight tracking-tight
              text-slate-900
              sm:text-3xl lg:text-4xl
              dark:text-slate-100
            "
            lang="en"
            dir="ltr"
          >
            Pabon Lasso &amp; Benchmarking Sandbox
          </h1>

          <p
            className="
              fa text-sm leading-7 text-slate-600
              sm:text-base
              dark:text-slate-300
            "
            lang="fa"
          >
            جعبه‌ابزار پابن لاسو و بنچمارکینگ بیمارستانی
          </p>
        </div>
      </div>

      {/* توضیح روش‌شناختی؛ راست‌چین و جدا از عنوان‌ها */}
      <div className="border-t border-slate-200/70 pt-5 dark:border-slate-700/70">
        <p
          className="
            fa rounded-2xl
            border border-slate-200/60 bg-slate-50/80
            px-4 py-3
            text-right text-sm leading-8 text-slate-600
            dark:border-slate-700/60 dark:bg-slate-800/50
            dark:text-slate-300
          "
          lang="fa"
        >
          موقعیت هر بخش بر اساس ضریب اشغال تخت (BOR) و گردش تخت (BTO) تعیین
          می‌شود. متوسط اقامت (ALOS) برای تفسیر و کنترل سازگاری داده‌ها نمایش
          داده خواهد شد، نه به‌عنوان محور سومِ تعیین ربع.
        </p>
      </div>
    </header>
  );
}

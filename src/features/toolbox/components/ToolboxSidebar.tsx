import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Sparkles, ChevronRight } from 'lucide-react';
import { GADGETS } from '../toolbox-data';
import type { Gadget } from '../toolbox-data';
import { useLanguage } from '../../../i18n/useLanguage';


type GadgetVisualMeta = {
  card: string;
  iconBox: string;
  title: string;
  accent: string;
};

const getGadgetVisualMeta = (id: string): GadgetVisualMeta => {
  switch (id) {
    case 'pabon-lasso':
      return {
        card: 'border-rose-200/80 bg-gradient-to-r from-rose-50/80 to-white hover:border-rose-300 hover:shadow-rose-200/60',
        iconBox: 'bg-rose-100 text-rose-700 ring-rose-200 group-hover:bg-rose-600 group-hover:text-white',
        title: 'group-hover:text-rose-800',
        accent: 'from-rose-400 to-rose-600',
      };

    case 'sample-sizer':
      return {
        card: 'border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 to-white hover:border-indigo-300 hover:shadow-indigo-200/60',
        iconBox: 'bg-indigo-100 text-indigo-700 ring-indigo-200 group-hover:bg-indigo-600 group-hover:text-white',
        title: 'group-hover:text-indigo-800',
        accent: 'from-indigo-400 to-violet-600',
      };

    case 'cea-visualizer':
      return {
        card: 'border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-white hover:border-emerald-300 hover:shadow-emerald-200/60',
        iconBox: 'bg-emerald-100 text-emerald-700 ring-emerald-200 group-hover:bg-emerald-600 group-hover:text-white',
        title: 'group-hover:text-emerald-800',
        accent: 'from-emerald-400 to-teal-600',
      };

    case 'smd-evaluator':
      return {
        card: 'border-amber-200/80 bg-gradient-to-r from-amber-50/80 to-white hover:border-amber-300 hover:shadow-amber-200/60',
        iconBox: 'bg-amber-100 text-amber-700 ring-amber-200 group-hover:bg-amber-500 group-hover:text-white',
        title: 'group-hover:text-amber-800',
        accent: 'from-amber-400 to-orange-500',
      };

    case 'reliability-engine':
      return {
        card: 'border-sky-200/80 bg-gradient-to-r from-sky-50/80 to-white hover:border-sky-300 hover:shadow-sky-200/60',
        iconBox: 'bg-sky-100 text-sky-700 ring-sky-200 group-hover:bg-sky-600 group-hover:text-white',
        title: 'group-hover:text-sky-800',
        accent: 'from-sky-400 to-cyan-600',
      };

    case 'meta-sandbox':
      return {
        card: 'border-violet-200/80 bg-gradient-to-r from-violet-50/80 to-white hover:border-violet-300 hover:shadow-violet-200/60',
        iconBox: 'bg-violet-100 text-violet-700 ring-violet-200 group-hover:bg-violet-600 group-hover:text-white',
        title: 'group-hover:text-violet-800',
        accent: 'from-violet-400 to-fuchsia-600',
      };

    default:
      return {
        card: 'border-slate-200/80 bg-gradient-to-r from-slate-50/80 to-white hover:border-slate-300 hover:shadow-slate-200/60',
        iconBox: 'bg-slate-100 text-slate-700 ring-slate-200 group-hover:bg-slate-600 group-hover:text-white',
        title: 'group-hover:text-slate-800',
        accent: 'from-slate-400 to-slate-600',
      };
  }
};

export const ToolboxSidebar: FC = () => {
  const { language, isPersian } = useLanguage();
  return (
    <div className="space-y-6">
      <section
        aria-label={isPersian ? 'ابزارهای پژوهشی' : 'Research tools'}
        className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/70 to-cyan-50/80 p-4 shadow-lg shadow-indigo-950/5 max-lg:!rounded-2xl max-lg:!bg-none max-lg:!p-3 max-lg:!shadow-none sm:p-5"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-fuchsia-300/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl" />

{/* Header Card with enhanced depth and clear visual hierarchy */}
<div
  dir="ltr"
  className="relative mb-5 hidden overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-violet-600 to-purple-700 p-4 text-white shadow-xl shadow-indigo-950/20 ring-1 ring-white/20 lg:block"
>
  {/* Subtle Ambient Glows */}
  <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl" />
  <div className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-indigo-950/40 blur-xl" />

  {/* Top Meta Bar: Status Tag & Live Indicator */}
  <div className="relative mb-3 flex items-center justify-between">
    <span className="text-[10px] font-bold tracking-widest text-indigo-200 uppercase">
      Academic Micro-Lab
    </span>
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-2.5 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-md">
      <span aria-hidden="true" className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      <span className="tracking-wider">LIVE</span>
    </span>
  </div>

  {/* Middle Core Section: Icon + Full Title */}
  <div className="relative flex items-center gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 shadow-inner backdrop-blur-md">
      <Cpu aria-hidden="true" className="h-5 w-5 text-white drop-shadow-sm" />
    </div>

    <div className="min-w-0 flex-1">
      <h3 className="text-sm font-black tracking-widest text-white drop-shadow-sm">
        RESEARCH TOOLS
      </h3>
      <p className="text-[11px] font-semibold text-indigo-100/90">
        Interactive Analytics Engines
      </p>
    </div>
  </div>

  {/* Bottom Sub-card (Bilingual & Concept-Focused) */}
  <div className="relative mt-3.5 rounded-xl border border-white/20 bg-black/20 p-2.5 backdrop-blur-sm">
    <div className="flex items-start gap-2">
      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-400/20 text-amber-300">
        <Sparkles aria-hidden="true" className="h-3 w-3" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold tracking-wide text-white">
          Quantitative Health & Statistical Suite
        </p>
        <p dir="rtl" className="mt-0.5 text-[10px] text-indigo-100/80 font-vazirmatn">
          مجموعه ابزارهای محاسباتی و تحلیل داده‌های سلامت
        </p>
      </div>
    </div>
  </div>
</div>


        <h3 className="relative mb-3 flex items-center gap-2 px-1 text-sm font-bold text-indigo-950 lg:hidden">
          <Cpu aria-hidden="true" size={18} />
          {isPersian ? 'ابزارهای پژوهشی' : 'Research tools'}
        </h3>
        {/* List of Gadgets */}
        <nav aria-label={isPersian ? 'فهرست ابزارهای پژوهشی' : 'Research tools list'} className="relative space-y-2 lg:space-y-2.5">
          {GADGETS.map((gadget: Gadget, index: number) => {
            const visual = getGadgetVisualMeta(gadget.id);
            const IconComponent = gadget.icon;

return (
  <Link
    key={gadget.id}
    to={`/${language}/research-tools/${gadget.id}`}
    target="_blank"
    rel="noopener noreferrer"
    dir={isPersian ? 'rtl' : 'ltr'}
    className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none max-lg:min-h-12 max-lg:gap-2 max-lg:!rounded-xl max-lg:!p-2 ${visual.card}`}
  >
    <span
      aria-hidden="true"
      className={`absolute inset-y-2.5 right-0 w-1 rounded-l-full bg-gradient-to-b ${visual.accent} opacity-0 transition-opacity group-hover:opacity-100`}
    />

    <span className="absolute left-2 top-2 hidden text-[9px] font-bold text-slate-300 transition-colors group-hover:text-indigo-300 lg:inline">
      {String(index + 1).padStart(2, '0')}
    </span>

    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition-all duration-300 group-hover:scale-105 max-lg:!size-8 max-lg:!rounded-lg ${visual.iconBox}`}
    >
      <IconComponent
        aria-hidden="true"
        className="h-5 w-5"
        strokeWidth={2.2}
      />
    </div>

    <div className="min-w-0 flex-1">
<p
  lang={language}
  dir={isPersian ? 'rtl' : 'ltr'}
  className={`break-words text-[13px] font-extrabold leading-snug text-slate-800 transition-colors ${
    isPersian ? 'font-fa text-right' : 'font-sans text-left'
  } ${visual.title}`}
>
  {isPersian ? gadget.titleFa : gadget.titleEn}
</p>

    </div>

    <ChevronRight
      aria-hidden="true"
      className="h-4 w-4 shrink-0 -scale-x-100 text-slate-300 transition-all group-hover:-translate-x-0.5 group-hover:text-indigo-600 max-lg:ltr:!scale-x-100"
    />
  </Link>
);

          })}
        </nav>
      </section>
    </div>
  );
};

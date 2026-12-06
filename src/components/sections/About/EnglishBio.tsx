import React from 'react';

export const EnglishBio: React.FC = () => {
  return (
    <section
      dir="ltr"
      lang="en"
      aria-labelledby="english-bio-title"
      className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white via-slate-50/50 to-white p-4 sm:p-6 lg:p-12 shadow-xl shadow-slate-950/5 transition-all duration-500 hover:shadow-2xl hover:border-slate-300 font-sans text-slate-700"
    >
      {/* المان‌های دکوراتیو پس‌زمینه */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none"></div>

      {/* هدر: برچسب دسته‌بندی */}
      <div className="relative z-10 mb-4 flex items-center justify-between lg:mb-6">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-teal-200/60 bg-teal-50/90 px-4 py-1.5 text-xs font-bold tracking-wider text-teal-900 shadow-xs backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-teal-600 animate-pulse"></span>
          Academic & Research Profile
        </div>
      </div>

      <h2
        id="english-bio-title"
        className="relative z-10 w-full font-bold tracking-tight leading-[1.35] text-slate-900 text-left lg:text-justify"
        style={{
          textAlignLast: "left",
          fontSize: "clamp(1.4rem, 2.2vw, 1.85rem)",
          wordBreak: "normal",
          overflowWrap: "normal",
        }}
      >
        Health Management & Policy, Advanced Analytics, and Smart Decision-Support Systems
      </h2>

      {/* خط جداکننده افقی تمام‌عرض */}
      <div className="relative z-10 my-7 h-px w-full bg-gradient-to-r from-slate-200 via-teal-200 to-transparent"></div>

      {/* محتوای متنی هماهنگ */}
      <div className="relative z-10 space-y-4 text-left text-base leading-relaxed text-slate-700 sm:text-lg lg:space-y-6 lg:text-justify">
        <p className="font-normal">
          <span className="font-bold text-slate-900 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
            Dr. Ehsan Abedini
          </span>
          , researcher in Health Services Management and Policy, specializing in advanced quantitative methods, data analytics, and evidence-based decision evaluation in healthcare systems. Academic and research pursuits focus on generating objective, actionable, and reliable evidence to guide health policies and interventions.
        </p>

        <div className="relative rounded-2xl border border-teal-100/80 bg-white/80 p-4 lg:p-6 shadow-xs backdrop-blur-xs transition-all duration-300 hover:border-teal-300">
          <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-2xl bg-gradient-to-b from-teal-600 to-emerald-600"></div>
          <p className="text-slate-800">
            Aligned with broader research initiatives, a suite of interactive analytical, simulation, and clinical-managerial decision-support tools has been designed and implemented. These instruments translate complex quantitative methodologies into tangible, testable, and accessible frameworks for the academic and executive communities.
          </p>
        </div>

        <p className="text-slate-600">
          The foundational axis of this approach is bridging theoretical-methodological rigor with the field challenges faced by healthcare leaders and decision-makers—a continuous trajectory spanning problem formulation and multidimensional evidence analysis to transparent, data-driven solutions.
        </p>
      </div>
    </section>
  );
};

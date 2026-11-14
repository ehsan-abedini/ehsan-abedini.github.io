import { BookOpen, Award, Users, Mail, Globe, ArrowUpRight } from 'lucide-react';
export function AcademicHomePage(props: { onOpenToolbox: () => void }) {
  const { onOpenToolbox } = props;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navigation / Hero Bar */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-100 tracking-tight">Dr. Ehsan Abedini</h1>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[11px] font-medium border border-cyan-500/20">
                Health Policy & Analytics
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              دکتر احسان عابدینی • دکتری تخصصی مدیریت خدمات بهداشتی و درمانی
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenToolbox}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-all shadow-lg shadow-cyan-500/10 flex items-center gap-2 group"
            >
              <span>Open Research Toolbox</span>
              <span className="text-[10px] opacity-80 border-l border-slate-950/20 pl-2" dir="rtl">
                جعبه‌ابزار پژوهشی
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-16">
        {/* Hero Introduction */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-medium">
              <Globe className="w-3.5 h-3.5" />
              <span>Mazandaran University of Medical Sciences • Sari, Iran</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight leading-tight">
              Evidence Synthesis, Health Economics & Quantitative Modeling
            </h2>
            <p className="text-sm font-medium text-slate-400" dir="rtl">
              ترکیب شواهد، اقتصاد سلامت و مدل‌سازی کمی در نظام سلامت
            </p>

            <p className="text-sm text-slate-300 leading-relaxed pt-2">
              Academic researcher, methodologist, and academic editor specializing in Structural Equation Modeling (SEM), Health Technology Assessment (HTA), Health Economics and Outcomes Research (HEOR), and hospital performance benchmarking.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed" dir="rtl">
              پژوهشگر آکادمیک، متدولوژیست و ادیتور آکادمیک با تمرکز بر مدل‌سازی معادلات ساختاری (SEM)، ارزیابی فناوری سلامت (HTA)، اقتصاد سلامت و نتایج (HEOR) و بنچمارکینگ عملکرد بیمارستانی.
            </p>
          </div>

          {/* Quick Profile Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-4">
            <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Research Identity & Profiles
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">ORCID</span>
                <a href="https://orcid.org" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1">
                  0000-0002-... <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Google Scholar</span>
                <a href="https://scholar.google.com" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1">
                  Profile <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-400">GitHub Entity</span>
                <a href="https://ehsan-abedini.github.io/" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1">
                  ehsan-abedini.github.io <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Research Agenda & Interests */}
        <section className="space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              Research Agenda & Interests
            </h3>
            <p className="text-xs text-slate-400 mt-1" dir="rtl">
              حوزه‌های تخصصی و دستور کار پژوهشی
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-cyan-400">Health Economics & HEOR</h4>
              <p className="text-xs font-medium text-slate-400" dir="rtl">اقتصاد سلامت و ارزیابی اقتصادی</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                Cost-utility analyses, decision tree modeling, Markov simulations, and incremental cost-effectiveness ratio (ICER) evaluations.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-cyan-400">Quantitative Modeling & SEM</h4>
              <p className="text-xs font-medium text-slate-400" dir="rtl">مدل‌سازی کمی و معادلات ساختاری</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                Advanced psychometrics, measurement invariance, structural equation modeling using R, RStudio, and Mplus.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-cyan-400">Evidence Synthesis</h4>
              <p className="text-xs font-medium text-slate-400" dir="rtl">ترکیب شواهد و متاآنالیز</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                Systematic reviews, network meta-analysis, heterogeneity diagnostics, and publication bias evaluation.
              </p>
            </div>
          </div>
        </section>

        {/* Selected Publications & Work */}
        <section className="space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" />
              Selected Publications
            </h3>
            <p className="text-xs text-slate-400 mt-1" dir="rtl">
              منتخب مقالات و پژوهش‌ها
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2 hover:border-slate-700 transition-colors">
              <div className="text-xs text-cyan-400 font-semibold">Methodological Research • 2025</div>
              <h4 className="text-sm font-bold text-slate-100">
                Advanced Structural Equation Modeling Applications in Health Services Research
              </h4>
              <p className="text-xs text-slate-300">
                Published in peer-reviewed international journals. Focused on governance, efficiency, and data-driven healthcare management.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2 hover:border-slate-700 transition-colors">
              <div className="text-xs text-cyan-400 font-semibold">Hospital Performance Benchmarking • 2024</div>
              <h4 className="text-sm font-bold text-slate-100">
                Pabon Lasso Graphical Modeling and Efficiency Evaluation across Teaching Hospitals
              </h4>
              <p className="text-xs text-slate-300">
                Evaluating bed occupancy, turnover rates, and length of stay dynamics using empirical computational engines.
              </p>
            </div>
          </div>
        </section>

        {/* Academic Service & Editorial Activities */}
        <section className="space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              Academic Service & Editorial Activities
            </h3>
            <p className="text-xs text-slate-400 mt-1" dir="rtl">
              خدمات آکادمیک و فعالیت‌های ادیتوریال
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-slate-100">Academic Editor</h4>
              <p className="text-xs text-slate-400" dir="rtl">ادیتور آکادمیک مجلات معتبر بین‌المللی</p>
              <ul className="text-xs text-slate-300 space-y-1.5 pt-2 list-disc list-inside">
                <li>PLOS ONE (Academic Editor)</li>
                <li>Medical Science (Editorial Board Member)</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-slate-100">Peer Reviewer</h4>
              <p className="text-xs text-slate-400" dir="rtl">داوری تخصصی مقالات بین‌المللی</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-2">
                Active reviewer for high-impact journals in health policy, management, quantitative modeling, and health economics.
              </p>
            </div>
          </div>
        </section>

        {/* Connect & Collaboration */}
        <section className="p-8 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-slate-900 to-slate-900 border border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-slate-100">Research Collaboration & Inquiries</h3>
            <p className="text-xs text-slate-400" dir="rtl">همکاری‌های پژوهشی و ارتباط با دکتر عابدینی</p>
          </div>
          <a
            href="mailto:ehsan.abedini@mazums.ac.ir"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-cyan-400 flex items-center gap-2 transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Get in Touch</span>
          </a>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 py-8 text-center text-xs text-slate-500 space-y-1">
        <p>© 2026 Dr. Ehsan Abedini. All rights reserved. • Affiliated with Mazandaran University of Medical Sciences</p>
        <p dir="rtl">کلیه حقوق محفوظ است • دانشگاه علوم پزشکی مازندران</p>
      </footer>

    </div>
  );
}

import React from 'react';
import { InterestCard } from './InterestCard';

const RESEARCH_INTERESTS = [
  {
    num: "01 / CORE",
    titleEn: "Health Data Governance",
    titleFa: "حکمرانی داده‌های سلامت"
  },
  {
    num: "02 / CORE",
    titleEn: "Health Management & Policy",
    titleFa: "مدیریت و سیاست‌گذاری سلامت"
  },
  {
    num: "03 / METHODS",
    titleEn: "SEM & Statistical Computing",
    titleFa: "مدل‌سازی معادلات ساختاری و محاسبات آماری"
  },
  {
    num: "04 / SYSTEMS",
    titleEn: "Digital Health & HIS",
    titleFa: "سلامت دیجیتال و سیستم‌های اطلاعات سلامت"
  },
  {
    num: "05 / SERVICES",
    titleEn: "Urban Primary Healthcare",
    titleFa: "مراقبت‌های اولیه و سلامت شهری"
  },
  {
    num: "06 / ECONOMICS",
    titleEn: "Hospital Cost-Benefit Analysis",
    titleFa: "تحلیل هزینه ـ فایده بیمارستانی"
  }
];

export const ResearchSection: React.FC = () => {
  return (
    <section id="research" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20 mb-3">
              Research agenda
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Research interests
            </h2>
          </div>
          <div dir="rtl">
            <p className="text-sm font-semibold text-slate-400">محورهای پژوهشی</p>
          </div>
        </div>

        {/* Interest Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESEARCH_INTERESTS.map((item, index) => (

            <InterestCard
              key={index}
              num={item.num}
              titleEn={item.titleEn}
              titleFa={item.titleFa}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

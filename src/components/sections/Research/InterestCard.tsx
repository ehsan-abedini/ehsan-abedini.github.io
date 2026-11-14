import React from 'react';

interface InterestCardProps {
  num: string;
  titleEn: string;
  titleFa: string;
}

export const InterestCard: React.FC<InterestCardProps> = ({ num, titleEn, titleFa }) => {
  return (
    <article className="group relative bg-slate-900/50 hover:bg-slate-900/80 backdrop-blur-md border border-slate-800/80 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {num}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-blue-400 transition-colors"></span>
        </div>
        <h3 className="text-lg font-bold text-slate-100 group-hover:text-blue-300 transition-colors mb-2">
          {titleEn}
        </h3>
      </div>
      <div className="mt-4 pt-4 border-t border-slate-800/60" dir="rtl">
        <p className="text-sm text-slate-400 leading-relaxed font-medium">
          {titleFa}
        </p>
      </div>
    </article>
  );
};

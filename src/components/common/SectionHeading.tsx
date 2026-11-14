import React from 'react';

interface SectionHeadingProps {
  title: string;
  icon?: React.ReactNode;
  badge?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ title, icon, badge }) => (
  <div className="flex items-center justify-between mb-8 border-b border-slate-700/50 pb-4">
    <div className="flex items-center gap-3">
      {icon && <span className="text-blue-500">{icon}</span>}
      <h2 className="text-2xl font-bold text-slate-100 uppercase tracking-wider">{title}</h2>
    </div>
    {badge && (
      <span className="bg-blue-500/10 text-blue-400 text-xs font-semibold px-2 py-1 rounded-full border border-blue-500/20">
        {badge}
      </span>
    )}
  </div>
);

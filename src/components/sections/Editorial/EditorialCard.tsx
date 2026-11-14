import React from 'react';
import { ExternalLink } from '../../common/ExternalLink';

interface EditorialCardProps {
  role: string;
  journal: string;
  summary: string;
  linkText: string;
  url: string;
}

export const EditorialCard: React.FC<EditorialCardProps> = ({ role, journal, summary, linkText, url }) => {
  return (
    <article className="group bg-slate-900/50 hover:bg-slate-900/80 backdrop-blur-md border border-slate-800/80 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20">
          {role}
        </span>
        <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-300 transition-colors">
          {journal}
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed font-medium">
          {summary}
        </p>
      </div>

      <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
        <ExternalLink
          href={url}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
        >
          {linkText} ↗
        </ExternalLink>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-blue-400 transition-colors"></span>
      </div>
    </article>
  );
};

import React from 'react';
import { ExternalLink } from '../../common/ExternalLink';

interface LinkItem {
  label: string;
  url: string;
}

interface PublicationCardProps {
  title: string;
  citation: string;
  links: LinkItem[];
  tag: string;
}

export const PublicationCard: React.FC<PublicationCardProps> = ({ title, citation, links, tag }) => {
  return (
    <article className="group bg-slate-900/50 hover:bg-slate-900/80 backdrop-blur-md border border-slate-800/80 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-between space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-slate-100 group-hover:text-blue-300 transition-colors leading-snug">
          {title}
        </h3>
        <p className="text-sm text-slate-400 font-serif italic">
          {citation}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/60">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          {links.map((link, index) => (
            <React.Fragment key={index}>
              {index > 0 && <span className="text-slate-600">·</span>}
              <ExternalLink
                href={link.url}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                {link.label} ↗
              </ExternalLink>
            </React.Fragment>
          ))}
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700/50">
          {tag}
        </span>
      </div>
    </article>
  );
};

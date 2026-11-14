import React from 'react';
import { ExternalLink } from '../../common/ExternalLink';

interface ProfileCardProps {
  label: string;
  description: string;
  url: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ label, description, url }) => {
  return (
    <ExternalLink
      href={url}
      className="group bg-slate-900/50 hover:bg-slate-900/80 backdrop-blur-md border border-slate-800/80 hover:border-blue-500/50 rounded-2xl p-5 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-3">
        <strong className="text-base font-bold text-slate-100 group-hover:text-blue-300 transition-colors">
          {label}
        </strong>
        <span className="text-slate-500 group-hover:text-blue-400 transition-colors text-sm font-mono">
          ↗
        </span>
      </div>
      <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
        {description}
      </span>
    </ExternalLink>
  );
};

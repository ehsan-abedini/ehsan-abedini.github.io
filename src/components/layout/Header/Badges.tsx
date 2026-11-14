import React from 'react';

export const Badges: React.FC = () => {
  return (
    <div className="flex flex-wrap gap-2 items-center my-1">
      <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
        Academic Editor
      </span>
      <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
        Researcher
      </span>
      <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
        Data Miner
      </span>
    </div>
  );
};

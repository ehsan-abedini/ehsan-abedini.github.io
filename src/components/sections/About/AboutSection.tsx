import React from 'react';
import { EnglishBio } from './EnglishBio';
import { PersianBio } from './PersianBio';
import { ExternalLink } from '../../common/ExternalLink';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-10">
        {/* English Bio & Header */}
        <EnglishBio />

        {/* Persian Bio Card */}
        <PersianBio />

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <ExternalLink
            href="https://scholar.google.com/citations?user=ncZmq8oAAAAJ"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all shadow-md flex items-center gap-2"
          >
            View publications ↗
          </ExternalLink>
          <ExternalLink
            href="https://orcid.org/0000-0003-3767-0780"
            className="px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition-all shadow-md flex items-center gap-2"
          >
            ORCID profile ↗
          </ExternalLink>
        </div>

      </div>
    </section>
  );
};

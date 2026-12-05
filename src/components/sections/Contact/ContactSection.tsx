import React from 'react';
import { ExternalLink } from '../../common/ExternalLink';

export const ContactSection: React.FC = () => {
  return (
    <section id="contact" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {/* Section Header */}
        <div className="border-b border-slate-800/80 pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20 mb-3">
            Connect
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Research collaboration
          </h2>
        </div>

        {/* Description & Affiliation Context */}
        <div className="space-y-4">
          <p className="text-slate-300 text-base leading-relaxed">
            For academic collaboration, research discussion, or professional inquiries, use the institutional contact details published by <strong className="text-blue-300 font-medium">Mazandaran University of Medical Sciences</strong> or connect through the academic profiles above.
          </p>
          <p className="text-xs font-mono text-slate-500">
            Health Sciences Research Center · Sari, Iran
          </p>
        </div>

        {/* Call to Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-800/60">
          <ExternalLink
            href="https://orcid.org/0000-0003-3767-0780"
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all duration-300 shadow-lg shadow-blue-600/20 flex items-center gap-2"
          >
            Connect via ORCID ↗
          </ExternalLink>
          <ExternalLink
            href="https://github.com/ehsan-abedini"
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm border border-slate-700/80 transition-all duration-300 shadow-md flex items-center gap-2"
          >
            Technical profile ↗
          </ExternalLink>
        </div>

      </div>
    </section>
  );
};

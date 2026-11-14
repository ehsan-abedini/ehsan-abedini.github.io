import React from 'react';
import { EditorialCard } from './EditorialCard';

const EDITORIAL_ITEMS = [
  {
    role: "Academic Editor",
    journal: "PLOS ONE",
    summary: "Handling peer-review workflows and editorial decisions for interdisciplinary research, quantitative health studies, and health system evaluations.",
    linkText: "PLOS ONE Profile",
    url: "https://journals.plos.org/plosone/"
  },
  {
    role: "Editor",
    journal: "Medical Science",
    summary: "Editorial governance and evaluation of scholarly submissions specializing in healthcare services, health policy, and healthcare management.",
    linkText: "Editorial Board Record",
    url: "https://discoveryjournals.org/medicalscience/Editorial_Board/index.htm"
  }
];

export const EditorialSection: React.FC = () => {
  return (
    <section id="academic-service" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {/* Section Header */}
        <div className="border-b border-slate-800/80 pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20 mb-3">
            Academic Service
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Editorial and professional activities
          </h2>
        </div>

        {/* Editorial Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EDITORIAL_ITEMS.map((item, index) => (
            <EditorialCard
              key={index}
              role={item.role}
              journal={item.journal}
              summary={item.summary}
              linkText={item.linkText}
              url={item.url}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

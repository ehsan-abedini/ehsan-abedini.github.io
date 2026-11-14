import React from 'react';
import { ProfileCard } from './ProfileCard';

const PROFILES_DATA = [
  {
    label: "Google Scholar",
    description: "Publications and citations ↗",
    url: "https://scholar.google.com/citations?user=ncZmq8oAAAAJ"
  },
  {
    label: "ORCID",
    description: "Persistent researcher ID ↗",
    url: "https://orcid.org/0000-0003-3767-0780"
  },
  {
    label: "Elmnet",
    description: "Research profile ↗",
    url: "https://elmnet.ir/eid/d-0053-9819"
  },
  {
    label: "Wikidata",
    description: "Structured public entity ↗",
    url: "https://www.wikidata.org/wiki/Q141622304"
  },
  {
    label: "ResearchGate",
    description: "Research network ↗",
    url: "https://www.researchgate.net/profile/Ehsan-Abedini"
  },
  {
    label: "GitHub",
    description: "Code and repositories ↗",
    url: "https://github.com/ehsan-abedini"
  }
];

export const ProfilesSection: React.FC = () => {
  return (
    <section id="profiles" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {/* Section Header */}
        <div className="border-b border-slate-800/80 pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20 mb-3">
            Research identity
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Profiles & repositories
          </h2>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROFILES_DATA.map((profile, index) => (
            <ProfileCard
              key={index}
              label={profile.label}
              description={profile.description}
              url={profile.url}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

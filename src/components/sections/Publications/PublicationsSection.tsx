import React from 'react';
import { PublicationCard } from './PublicationCard';
import { ExternalLink } from '../../common/ExternalLink';

const PUBLICATIONS_DATA = [
  {
    title: "Health system governance assessment tool (Iranian context)",
    citation: "International Journal of Health Governance. 2026;31(3):398–418",
    links: [
      { label: "DOI / Publisher record", url: "https://doi.org/10.1108/IJHG-07-2025-0104" }
    ],
    tag: "Policy Making & Health Governance"
  },
  {
    title: "Persian Reported and Intended Behaviour Scale (RIBS) reliability/validity",
    citation: "Frontiers in Psychiatry. 2025;16(3):227–234",
    links: [
      { label: "DOI record", url: "https://doi.org/10.3389/fpsyt.2025.1553002" }
    ],
    tag: "Psychometrics"
  },
  {
    title: "Hospital efficiency in Northern Iran pre/post Covid-19, Pabon Lasso Model",
    citation: "Africa Journal of Nursing and Midwifery. 2023;25(2):1-17",
    links: [
      { label: "ResearchGate record", url: "https://doi.org/10.21203/rs.3.rs-2502495/v1" }
    ],
    tag: "Hospital performance · Efficiency analysis"
  },
  {
    title: "Ethical Predictability of Patient Safety in Iranian Hospitals",
    citation: "International Journal of Risk & Safety in Medicine. 2021;32(1):51–60",
    links: [
      { label: "DOI record", url: "https://doi.org/10.3233/JRS-200022" },
      { label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/32597821/" }
    ],
    tag: "Patient safety · Healthcare ethics"
  },
  {
    title: "SWOT Analysis of Health Reform Plan (stakeholder perspective)",
    citation: "Journal of Mazandaran University of Medical Sciences. 2018;28(166):199–212",
    links: [
      { label: "ResearchGate record", url: "https://www.researchgate.net" }
    ],
    tag: "Health policy · Qualitative research"
  },
  {
    title: "Marketing mix elements → patients' hospital tendency, AHP",
    citation: "International Journal of Healthcare Management. 2017;10(1):34-41",
    links: [
      { label: "DOI record", url: "https://doi.org/10.1080/20479700.2016.1231435" }
    ],
    tag: "Hospital service quality"
  }
];

export const PublicationsSection: React.FC = () => {
  return (
    <section id="publications" className="py-16 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase border border-blue-500/20 mb-3">
              Selected work
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Selected publications
            </h2>
          </div>
          <ExternalLink
            href="https://scholar.google.com/citations?user=ncZmq8oAAAAJ"
            className="text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
          >
            Full list on Google Scholar ↗
          </ExternalLink>
        </div>

        {/* Subtitle description */}
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          A representative selection across healthcare service quality, evidence synthesis, environmental health, health policy, patient safety, and hospital performance.
        </p>

        {/* Publications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PUBLICATIONS_DATA.map((pub, index) => (
            <PublicationCard
              key={index}
              title={pub.title}
              citation={pub.citation}
              links={pub.links}
              tag={pub.tag}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

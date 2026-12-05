export interface PublicationLink {
  label: string;
  url: string;
}

export interface Publication {
  title: string;
  citation: string;
  links: PublicationLink[];
  tag: string;
}

export const PUBLICATIONS_DATA: Publication[] = [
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

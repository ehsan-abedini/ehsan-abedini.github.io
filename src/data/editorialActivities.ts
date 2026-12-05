export interface EditorialItem {
  role: string;
  journal: string;
  summary: string;
  linkText: string;
  url: string;
}

export const EDITORIAL_ITEMS: EditorialItem[] = [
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

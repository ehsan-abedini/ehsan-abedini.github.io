export interface ProfileItem {
  label: string;
  description: string;
  url: string;
}

export const PROFILES_DATA: ProfileItem[] = [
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

/**
 * Central type contracts for the portfolio.
 * Keep this file dependency-free (no React imports).
 */

/** External URL string (runtime validation is still recommended). */
export type UrlString = `http${'s' | ''}://${string}`;

/** A short label shown in UI (e.g., "DOI", "PubMed", "ResearchGate"). */
export type LabelString = string;

/** Domain classification tags (free-form but typed). */
export type TagString = string;

/** Narrower role labels for editorial records (extend as needed). */
export type EditorialRole = 'Academic Editor' | 'Editor' | 'Reviewer' | string;

/** Research interest category marker used in the UI. */
export type InterestKind = 'CORE' | 'METHODS' | 'SYSTEMS' | 'SERVICES' | 'ECONOMICS' | string;

export interface ResearchInterest {
  /** UI ordinal like "01 / CORE" */
  num: `${number} / ${string}` | string;
  titleEn: string;
  titleFa: string;
  /** Optional structured category if you want to sort/group later. */
  kind?: InterestKind;
}

export interface PublicationLink {
  label: LabelString;
  url: UrlString;
}

export interface Publication {
  /** Human-readable title; can be sentence case. */
  title: string;
  /** Journal/year/volume/pages string; kept as a single citation line for now. */
  citation: string;
  /** Outbound links: DOI, PubMed, preprint, ResearchGate, publisher record, etc. */
  links: PublicationLink[];
  /** UI tag for quick topical scanning. */
  tag: TagString;

  /**
   * Optional structured IDs.
   * Keep them optional because not all items have all identifiers.
   */
  doi?: string;
  pmid?: string;
  year?: number;
}

export interface EditorialItem {
  role: EditorialRole;
  journal: string;
  summary: string;
  linkText: string;
  url: UrlString;
}

export interface ProfileItem {
  label: string;
  description: string;
  url: UrlString;
}

/** Convenience collection types (optional) */
export type ResearchInterestList = ResearchInterest[];
export type PublicationList = Publication[];
export type EditorialItemList = EditorialItem[];
export type ProfileItemList = ProfileItem[];

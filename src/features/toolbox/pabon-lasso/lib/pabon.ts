/**
 * Pure, dependency-free computations for the Pabon Lasso model.
 * No React, no DOM — safe to unit-test and reuse.
 */
import type {
  ClassifiedWard,
  PabonSummary,
  QuadrantCode,
  QuadrantCutoffs,
  WardRecord,
} from '../types';

const round = (value: number, digits = 2): number => {
  const f = 10 ** digits;
  return Math.round((value + Number.EPSILON) * f) / f;
};

/** Parse English, Persian or Arabic digits; comma is a decimal separator, not a thousands separator. */
export const parseNumeric = (raw: string): number | null => {
  const normalized = raw
    .trim()
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[٫،,]/g, '.');

  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
};


const mean = (xs: number[]): number =>
  xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length;

/** Sample standard deviation (n−1 denominator); 0 when n < 2. */
const sd = (xs: number[]): number => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  const variance =
    xs.reduce((acc, x) => acc + (x - m) ** 2, 0) / (xs.length - 1);
  return Math.sqrt(variance);
};

/** Compute BOR / BTO / ALOS from raw ward activity volumes. */
export interface RawActivityInput {
  beds: number;
  patientDays: number;
  discharges: number;
  /** Length of the reporting period in days (e.g. 365). */
  periodDays: number;
}

export const deriveMetrics = (
  input: RawActivityInput
): { bor: number; bto: number; alos: number } | null => {
  const { beds, patientDays, discharges, periodDays } = input;

  if (
    ![beds, patientDays, discharges, periodDays].every(Number.isFinite) ||
    beds <= 0 ||
    patientDays < 0 ||
    !Number.isSafeInteger(discharges) ||
    discharges <= 0 ||
    !Number.isSafeInteger(periodDays) ||
    periodDays <= 0
  ) {
    return null;
  }

  const bor = (patientDays / beds / periodDays) * 100;
  const bto = discharges / beds;
  const alos = patientDays / discharges;

  if (![bor, bto, alos].every(Number.isFinite)) {
    return null;
  }

  // Keep computational precision; format only when rendering.
  return { bor, bto, alos };
};


/** Mean-based cutoffs that split the plot into the classical four quadrants. */
export const computeCutoffs = (wards: WardRecord[]): QuadrantCutoffs => ({
  borMean: round(mean(wards.map((w) => w.bor))),
  btoMean: round(mean(wards.map((w) => w.bto))),
});

/**
 * Classify a ward by the classical rule:
 *  - high/low occupancy relative to the mean BOR
 *  - high/low turnover relative to the mean BTO
 * Boundary values are treated as "high" (≥).
 */
export const classifyQuadrant = (
  ward: Pick<WardRecord, 'bor' | 'bto'>,
  cutoffs: QuadrantCutoffs
): QuadrantCode => {
  const highBor = ward.bor >= cutoffs.borMean;
  const highBto = ward.bto >= cutoffs.btoMean;
  if (highBor && highBto) return 'Q4';
  if (highBor) return 'Q2';
  if (highBto) return 'Q3';
  return 'Q1';
};

export const classifyAll = (
  wards: WardRecord[],
  cutoffs: QuadrantCutoffs
): ClassifiedWard[] =>
  wards.map((w) => ({ ...w, quadrant: classifyQuadrant(w, cutoffs) }));

/** Aggregate descriptive statistics for the KPI strip and summary table. */
export const summarize = (wards: WardRecord[]): PabonSummary => {
  const bor = wards.map((w) => w.bor);
  const bto = wards.map((w) => w.bto);
  const alos = wards.map((w) => w.alos);
  const cutoffs = computeCutoffs(wards);
  const counts: Record<QuadrantCode, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
  for (const w of wards) counts[classifyQuadrant(w, cutoffs)] += 1;

  return {
    count: wards.length,
    borMean: round(mean(bor)),
    borSd: round(sd(bor)),
    borMin: bor.length ? round(Math.min(...bor)) : 0,
    borMax: bor.length ? round(Math.max(...bor)) : 0,
    btoMean: round(mean(bto)),
    btoSd: round(sd(bto)),
    btoMin: bto.length ? round(Math.min(...bto)) : 0,
    btoMax: bto.length ? round(Math.max(...bto)) : 0,
    alosMean: round(mean(alos)),
    alosMin: alos.length ? round(Math.min(...alos)) : 0,
    alosMax: alos.length ? round(Math.max(...alos)) : 0,
    quadrantCounts: counts,
  };
};

/**
 * Flag internal inconsistency: ALOS should approximately equal
 * (BOR × period) / BTO. Large deviations hint at data-entry errors.
 */
export const checkInternalConsistency = (
  ward: WardRecord,
  periodDays = 365,
  tolerance = 0.25
): { expectedAlos: number; deviation: number; suspicious: boolean } => {
  if (ward.bto <= 0) {
    return { expectedAlos: 0, deviation: 0, suspicious: false };
  }
  const expectedAlos = ((ward.bor / 100) * periodDays) / ward.bto;
  const deviation =
    expectedAlos === 0 ? 0 : Math.abs(ward.alos - expectedAlos) / expectedAlos;
  return {
    expectedAlos: round(expectedAlos),
    deviation: round(deviation * 100, 1),
    suspicious: deviation > tolerance,
  };
};

/** A small, pedagogically clean demo dataset (Iranian hospital wards). */
export const SAMPLE_WARDS: WardRecord[] = [
  { id: 's1', label: 'ICU', bor: 88.4, bto: 42.1, alos: 7.7 },
  { id: 's2', label: 'Internal Medicine', bor: 79.2, bto: 38.6, alos: 7.5 },
  { id: 's3', label: 'Surgery', bor: 71.5, bto: 61.3, alos: 4.3 },
  { id: 's4', label: 'Pediatrics', bor: 54.8, bto: 52.0, alos: 3.8 },
  { id: 's5', label: 'Obstetrics', bor: 63.1, bto: 58.4, alos: 3.9 },
  { id: 's6', label: 'CCU', bor: 91.7, bto: 33.9, alos: 9.9 },
  { id: 's7', label: 'Orthopedics', bor: 48.3, bto: 44.7, alos: 3.9 },
  { id: 's8', label: 'Neurology', bor: 68.9, bto: 29.8, alos: 8.4 },
];

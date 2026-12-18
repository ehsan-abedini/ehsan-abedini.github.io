import type { WardRecord } from '../types';

export type DataOrigin = 'sample' | 'sample-derived' | 'user' | 'unknown';

export function isDataOrigin(value: unknown): value is DataOrigin {
  return value === 'sample' || value === 'sample-derived' || value === 'user' || value === 'unknown';
}

// Retain a conservative warning after any modification to a sample dataset.
// Clearing all rows starts a new user-entered dataset; old sessions stay unknown.
export function nextDataOrigin(current: DataOrigin, rowCount: number, explicit?: DataOrigin): DataOrigin {
  if (rowCount === 0) return 'user';
  if (explicit !== undefined) return explicit;
  return current === 'sample' ? 'sample-derived' : current;
}

export function matchesSample(wards: WardRecord[], sample: WardRecord[], periodDays: number): boolean {
  return periodDays === 365 && wards.length === sample.length && wards.every((ward, index) => {
    const expected = sample[index];
    return ward.label === expected.label && ward.bor === expected.bor &&
      ward.bto === expected.bto && ward.alos === expected.alos && ward.rawActivity === undefined;
  });
}

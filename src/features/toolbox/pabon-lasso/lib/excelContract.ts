import { deriveMetrics, parseNumeric } from './pabon';
import type { WardRecord } from '../types';
import { isAnalysisLevel } from './analysisLevel';
import type { AnalysisLevel } from './analysisLevel';
import { isDataOrigin } from './dataOrigin';
import type { DataOrigin } from './dataOrigin';

export const activityFields = ['label', 'beds', 'patientDays', 'discharges'] as const;
export type ActivityField = typeof activityFields[number];
export type ColumnMap = Record<ActivityField, number>;
type Issue = { row: number; field: ActivityField; code: 'invalid' | 'capacity' };
const maxRows = 5000;
const validPeriod = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const nonNegative = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

export function previewActivity(rows: readonly (readonly unknown[])[], columns: ColumnMap, headerRow: number, periodDays: number) {
  const indices = activityFields.map(field => columns[field]);
  if (!validPeriod(periodDays) || !Number.isSafeInteger(headerRow) || headerRow < 1 || headerRow >= rows.length || rows.length - headerRow > maxRows || new Set(indices).size !== 4 || indices.some(i => !Number.isSafeInteger(i) || i < 0 || i >= rows[headerRow - 1].length)) {
    return { status: 'invalid-setup' as const };
  }
  const errors: Issue[] = [], warnings: Issue[] = [];
  const wards: WardRecord[] = [];
  for (let i = headerRow; i < rows.length; i++) {
    const row = rows[i];
    const blank = (v: unknown) => v == null || (typeof v === 'string' && !v.trim());
    if (indices.every(j => blank(row[j]))) continue;
    const issue = (field: ActivityField) => errors.push({ row: i + 1, field, code: 'invalid' });
    const numeric = (field: Exclude<ActivityField, 'label'>, check: (n: number) => boolean) => {
      const value = row[columns[field]];
      // Text may use Persian/Arabic digits, but grouping and ambiguous commas are rejected.
      const n = typeof value === 'number' ? value : typeof value === 'string' && !/[,،٬]/.test(value) ? parseNumeric(value) : null;
      if (n === null || !Number.isFinite(n) || !check(n)) { issue(field); return null; }
      return n;
    };
    const label = row[columns.label];
    if (!text(label)) issue('label');
    const beds = numeric('beds', n => n > 0);
    const patientDays = numeric('patientDays', n => n >= 0);
    const discharges = numeric('discharges', n => Number.isSafeInteger(n) && n > 0);
    if (!text(label) || beds === null || patientDays === null || discharges === null) continue;
    const rawActivity = { beds, patientDays, discharges };
    const metrics = deriveMetrics({ ...rawActivity, periodDays });
    if (!metrics) { issue('beds'); continue; }
    if (metrics.bor > 100) warnings.push({ row: i + 1, field: 'patientDays', code: 'capacity' });
    wards.push({ id: `excel-row-${i + 1}`, label: label.trim(), ...metrics, rawActivity });
  }
  return { status: 'preview' as const, wards, errors, warnings, canApply: errors.length === 0 && wards.length > 0 };
}

export interface AnalysisFileV1 {
  format: 'pabon-lasso-analysis';
  formatVersion: 1;
  calculationVersion: 1;
  periodDays: number;
  analysisLevel: AnalysisLevel;
  dataOrigin: DataOrigin;
  wards: ({ id: string; label: string } & ({ kind: 'raw'; beds: number; patientDays: number; discharges: number } | { kind: 'direct'; bor: number; bto: number; alos: number }))[];
}

export function decodeAnalysisFile(value: unknown) {
  if (!object(value) || value.format !== 'pabon-lasso-analysis') return { status: 'invalid' as const };
  if (value.formatVersion !== 1 || value.calculationVersion !== 1) return { status: 'unsupported-version' as const };
  const { periodDays, dataOrigin, analysisLevel } = value;
  if (!validPeriod(periodDays) || !isDataOrigin(dataOrigin) || !isAnalysisLevel(analysisLevel) || !Array.isArray(value.wards) || value.wards.length > maxRows) return { status: 'invalid' as const };
  const wards: WardRecord[] = [];
  const ids = new Set<string>();
  for (const row of value.wards as unknown[]) {
    if (!object(row) || !text(row.id) || !text(row.label) || ids.has(row.id)) return { status: 'invalid' as const, row: wards.length + 1 };
    const { id, label } = row;
    ids.add(id);
    if (row.kind === 'raw' && nonNegative(row.beds) && nonNegative(row.patientDays) && nonNegative(row.discharges)) {
      const rawActivity = { beds: row.beds, patientDays: row.patientDays, discharges: row.discharges };
      const metrics = deriveMetrics({ ...rawActivity, periodDays });
      if (metrics) { wards.push({ id, label, ...metrics, rawActivity }); continue; }
    }
    if (row.kind === 'direct' && nonNegative(row.bor) && nonNegative(row.bto) && nonNegative(row.alos)) {
      wards.push({ id, label, bor: row.bor, bto: row.bto, alos: row.alos });
      continue;
    }
    return { status: 'invalid' as const, row: wards.length + 1 };
  }
  return { status: 'ok' as const, session: { version: 1 as const, periodDays, dataOrigin, analysisLevel, wards } };
}

export function encodeAnalysisFile(session: { periodDays: number; analysisLevel: AnalysisLevel; dataOrigin: DataOrigin; wards: readonly WardRecord[] }): AnalysisFileV1 {
  const file: AnalysisFileV1 = {
    format: 'pabon-lasso-analysis', formatVersion: 1, calculationVersion: 1,
    periodDays: session.periodDays, analysisLevel: session.analysisLevel, dataOrigin: session.dataOrigin,
    wards: session.wards.map(({ id, label, rawActivity, bor, bto, alos }) => rawActivity
      ? { id, label, kind: 'raw', beds: rawActivity.beds, patientDays: rawActivity.patientDays, discharges: rawActivity.discharges }
      : { id, label, kind: 'direct', bor, bto, alos }),
  };
  if (decodeAnalysisFile(file).status !== 'ok') throw new Error('Invalid analysis');
  return file;
}

import { activityFields, previewActivity, type ColumnMap } from './excelContract';
import { parseNumeric } from './pabon';
import { parseResearchYear, partitionResearchRows, type ResearchCalendar, type ResearchLevel, type ResearchRow } from './researchCohorts';
import type { WardRecord } from '../types';

export type ResearchGroups = Extract<ReturnType<typeof previewResearch>, { status: 'preview' }>['groups'];

export type ResearchColumns = Record<'year' | 'window' | 'days' | 'wardType', number>;

export function previewResearch(rows: unknown[][], activity: ColumnMap, metadata: ResearchColumns, header: number, level: ResearchLevel, calendar: ResearchCalendar) {
  const indices = [...activityFields.map(field => activity[field]), metadata.year, metadata.window, metadata.days, ...(level === 'ward' ? [metadata.wardType] : [])];
  const headings = rows[header - 1];
  if (!headings || header < 1 || rows.length - header > 5000 || new Set(indices).size !== indices.length || indices.some(col => !Number.isInteger(col) || col < 0 || col >= headings.length)) return { status: 'setup' as const };
  const records: (ResearchRow & { ward: WardRecord })[] = [];
  const errors: { row: number; code: string; firstRow?: number }[] = [];
  const warnings: number[] = [];
  const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
  for (let index = header; index < rows.length; index++) {
    const row = rows[index];
    if (indices.every(col => row[col] == null || (typeof row[col] === 'string' && !text(row[col])))) continue;
    const sourceRow = index + 1;
    const year = parseResearchYear(row[metadata.year]);
    const rawDays = row[metadata.days];
    const days = typeof rawDays === 'number' ? rawDays : typeof rawDays === 'string' && !/[,،٬]/.test(rawDays) ? parseNumeric(rawDays) : null;
    const window = text(row[metadata.window]);
    const wardType = level === 'ward' ? text(row[metadata.wardType]) : undefined;
    if (year === null || days === null || !Number.isSafeInteger(days) || days < 1 || !window || (level === 'ward' && !wardType)) {
      errors.push({ row: sourceRow, code: 'invalid-metadata' });
      continue;
    }
    const result = previewActivity([headings, row], activity, 1, days);
    if (result.status !== 'preview' || !result.canApply) {
      errors.push({ row: sourceRow, code: 'invalid-activity' });
      continue;
    }
    if (result.warnings.length) warnings.push(sourceRow);
    const ward = { ...result.wards[0], id: `excel-row-${sourceRow}` };
    records.push({ sourceRow, hospital: ward.label, period: { calendar, year, window, days }, wardType, ward });
  }
  const partition = partitionResearchRows(level, records);
  if (!partition.ok) errors.push(...partition.issues);
  return { status: 'preview' as const, errors, warnings, groups: errors.length === 0 && partition.ok ? partition.groups : [] };
}

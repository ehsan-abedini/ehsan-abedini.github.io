export type ResearchLevel = 'hospital' | 'ward';
export type ResearchCalendar = 'gregorian' | 'solar-hijri';
export interface ResearchPeriod {
  calendar: ResearchCalendar;
  year: number;
  /** Explicit reporting window identifier, e.g. annual or Q1. */
  window: string;
  days: number;
}
export interface ResearchRow {
  sourceRow: number;
  hospital: string;
  wardType?: string;
  period: ResearchPeriod;
}

type IssueCode = 'invalid-metadata' | 'duplicate-unit' | 'inconsistent-period-days';

export function parseResearchYear(value: unknown): number | null {
  const input = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim() : '';
  const normalized = input.replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660));
  return /^[1-9][0-9]{3}$/.test(normalized) ? Number(normalized) : null;
}

/** Scenario: one record per hospital, or one ward of a given type per hospital, per reporting window. */
export function partitionResearchRows<T extends ResearchRow>(level: ResearchLevel, rows: readonly T[]) {
  const issues: { row: number; code: IssueCode; firstRow?: number }[] = [];
  const groups = new Map<string, { period: ResearchPeriod; wardType?: string; rows: T[] }>();
  const windows = new Map<string, { days: number; row: number }>();
  const units = new Map<string, number>();
  const keyText = (text: string) => text.normalize('NFC').trim().replace(/\s+/gu, ' ');
  for (const row of rows) {
    const period = row.period;
    const hospital = keyText(row.hospital);
    const wardType = level === 'ward' ? keyText(row.wardType ?? '') : '';
    const window = keyText(period.window);
    if ((period.calendar !== 'gregorian' && period.calendar !== 'solar-hijri') ||
        parseResearchYear(period.year) !== period.year || !window || !hospital ||
        (level === 'ward' && !wardType) || !Number.isSafeInteger(period.days) || period.days < 1) {
      issues.push({ row: row.sourceRow, code: 'invalid-metadata' });
      continue;
    }
    const windowKey = JSON.stringify([period.calendar, period.year, window]);
    const previousWindow = windows.get(windowKey);
    if (previousWindow && previousWindow.days !== period.days) {
      issues.push({ row: row.sourceRow, code: 'inconsistent-period-days', firstRow: previousWindow.row });
      continue;
    }
    if (!previousWindow) windows.set(windowKey, { days: period.days, row: row.sourceRow });
    const groupKey = JSON.stringify([windowKey, wardType]);
    const unitKey = JSON.stringify([groupKey, hospital]);
    const firstRow = units.get(unitKey);
    if (firstRow !== undefined) {
      issues.push({ row: row.sourceRow, code: 'duplicate-unit', firstRow });
      continue;
    }
    units.set(unitKey, row.sourceRow);
    const group = groups.get(groupKey);
    if (group) group.rows.push(row);
    else groups.set(groupKey, { period: { ...period, window }, wardType: wardType || undefined, rows: [row] });
  }
  if (issues.length || !groups.size) return { ok: false as const, issues, empty: rows.length === 0 };
  return { ok: true as const, groups: [...groups.values()] };
}

import { classifyAll, computeCutoffs } from './pabon';
import type { ResearchGroups } from './researchExcel';
import type { WardRecord } from '../types';

export const quadrants = ['Q1', 'Q2', 'Q3', 'Q4'] as const;
export type ReportInput = {
  wards: WardRecord[]; days: number; sample: boolean; wardLevel: boolean;
  source?: { file: string; sheet: string; research?: { groups: ResearchGroups; active: number; warnings: number[] } } | null;
};
export function stats(values: number[]) {
  const n = values.length;
  const mean = n ? values.reduce((a, b) => a + b, 0) / n : null;
  const sd = n > 1 && mean !== null ? Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n - 1)) : null;
  return { n, mean, sd };
}
const key = (s: string) => s.normalize('NFC').trim().replace(/\s+/gu, ' ');
export function reportSeries(input: ReportInput, all: boolean) {
  const research = input.source?.research;
  const selected = research ? (all ? research.groups : research.groups.slice(research.active, research.active + 1)) : [];
  const groups = (selected.length ? selected.map(g => ({ period: g.period, wardType: g.wardType, days: g.period.days, wards: g.rows.map(r => r.ward), warningRows: g.rows.filter(r => research?.warnings.includes(r.sourceRow)).map(r => r.sourceRow) })) : [{ period: undefined, wardType: undefined, days: input.days, wards: input.wards, warningRows: [] as number[] }]);
  const series = new Map<string, ReturnType<typeof analyzeGroup<(typeof groups)[number]>>[]>();
  for (const g of groups) {
    const p = g.period;
    const id = JSON.stringify(p ? [p.calendar, p.window, g.wardType ?? ''] : []);
    const group = analyzeGroup(g);
    const list = series.get(id);
    if (list) list.push(group);
    else series.set(id, [group]);
  }
  return [...series.values()].map(groups => groups.sort((a, b) => (a.period?.year ?? 0) - (b.period?.year ?? 0)));
}
function analyzeGroup<G extends { wards: WardRecord[] }>(group: G) {
  const cutoffs = group.wards.length > 1 ? computeCutoffs(group.wards) : null;
  const classified = cutoffs ? classifyAll(group.wards, cutoffs) : [];
  const byUnit = new Map(group.wards.map((w, i) => [key(w.label), { ward: w, quadrant: classified[i]?.quadrant } ]));
  const counts = quadrants.map(q => classified.filter(w => w.quadrant === q).length);
  return { ...group, cutoffs, byUnit, counts };
}

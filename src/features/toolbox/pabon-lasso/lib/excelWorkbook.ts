import type { Workbook, Worksheet } from 'exceljs';
import { decodeAnalysisFile, type AnalysisFileV1 } from './excelContract';

const sheets = { meta: 'Pabon Analysis', rows: 'Units' };
const headers = ['id', 'label', 'kind', 'beds', 'patientDays', 'discharges', 'bor', 'bto', 'alos'];
export const rawHeaders = ['Unit', 'Beds', 'Patient days', 'Discharges'];
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
async function workbook() { const { default: ExcelJS } = await import('exceljs'); return new ExcelJS.Workbook(); }
export async function readWorkbook(file: File) {
  if (!/\.xlsx$/i.test(file.name) || file.size > 2 * 1024 * 1024) throw Error('Invalid workbook');
  const book = await workbook();
  await book.xlsx.load(await file.arrayBuffer());
  return book;
}
export function readSheet(sheet: Worksheet): unknown[][] {
  if (sheet.rowCount > 5001 || sheet.columnCount > 100) throw Error('Worksheet too large');
  return Array.from({ length: sheet.rowCount }, (_, r) => Array.from({ length: sheet.columnCount }, (_, c) => sheet.getCell(r + 1, c + 1).value));
}
export function restoreWorkbook(book: Workbook) {
  const meta = book.getWorksheet(sheets.meta), units = book.getWorksheet(sheets.rows);
  if (!meta || !units || units.rowCount > 5001 || headers.some((h, i) => units.getCell(1, i + 1).value !== h)) return { status: 'invalid' as const };
  const settings = ['format', 'formatVersion', 'calculationVersion', 'periodDays', 'analysisLevel', 'dataOrigin'];
  if (settings.some((key, i) => meta.getCell(i + 1, 1).value !== key)) return { status: 'invalid' as const };
  return decodeAnalysisFile({ ...Object.fromEntries(settings.map((key, i) => [key, meta.getCell(i + 1, 2).value])), wards: Array.from({ length: units.rowCount - 1 }, (_, r) => Object.fromEntries(headers.map((key, c) => [key, units.getCell(r + 2, c + 1).value]))) });
}
export async function writeWorkbook(file: AnalysisFileV1) {
  const book = await workbook();
  const { wards, ...settings } = file;
  book.addWorksheet(sheets.meta).addRows(Object.entries(settings));
  const units = book.addWorksheet(sheets.rows);
  units.addRow(headers);
  for (const row of wards) {
    units.addRow(row.kind === 'raw' ? [row.id, row.label, row.kind, row.beds, row.patientDays, row.discharges] : [row.id, row.label, row.kind, null, null, null, row.bor, row.bto, row.alos]);
  }
  return book.xlsx.writeBuffer();
}
export async function writeTemplate(labels: string[] = rawHeaders) {
  const book = await workbook();
  book.addWorksheet('Activity').addRow(labels);
  return book.xlsx.writeBuffer();
}
export function downloadWorkbook(bytes: ArrayBuffer, name: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { readSheet, restoreWorkbook, writeTemplate, writeWorkbook } from '../src/features/toolbox/pabon-lasso/lib/excelWorkbook';
import { encodeAnalysisFile, previewActivity } from '../src/features/toolbox/pabon-lasso/lib/excelContract';
async function main() {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(await writeTemplate());
  const sheet = book.worksheets[0];
  sheet.addRow(['نورولوژی آزمایشی', 20, 4380, 400]);
  const opened = new ExcelJS.Workbook();
  await opened.xlsx.load(await book.xlsx.writeBuffer());
  const p = previewActivity(readSheet(opened.worksheets[0]), { label: 0, beds: 1, patientDays: 2, discharges: 3 }, 1, 365);
  if (p.status !== 'preview' || !p.canApply) throw Error('Import failed');
  assert.equal(p.wards[0].bor, 60);
  const session = { version: 1 as const, periodDays: 365, analysisLevel: 'hospital' as const, dataOrigin: 'user' as const, wards: [...p.wards, { id: 'direct', label: 'ICU', bor: 80, bto: 20, alos: 14.6 }] };
  const restored = new ExcelJS.Workbook();
  await restored.xlsx.load(await writeWorkbook(encodeAnalysisFile(session)));
  assert.deepEqual(restoreWorkbook(restored), { status: 'ok', session });
  restored.getWorksheet('Pabon Analysis')!.getCell('B3').value = 2;
  assert.equal(restoreWorkbook(restored).status, 'unsupported-version');
  console.log('Real XLSX import and round-trip passed');
}
void main();

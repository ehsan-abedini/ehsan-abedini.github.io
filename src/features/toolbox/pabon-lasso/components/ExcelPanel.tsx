import FieldHelp from './FieldHelp';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { previewResearch, type ResearchColumns, type ResearchGroups } from '../lib/researchExcel';
import type { ResearchCalendar } from '../lib/researchCohorts';
import { Download, FileSpreadsheet, FolderOpen, Upload } from 'lucide-react';
import type { Workbook } from 'exceljs';
import { activityFields, encodeAnalysisFile, previewActivity, type ColumnMap, type decodeAnalysisFile } from '../lib/excelContract';
import { downloadWorkbook, readSheet, readWorkbook, restoreWorkbook, writeTemplate, writeWorkbook } from '../lib/excelWorkbook';

type Session = Extract<ReturnType<typeof decodeAnalysisFile>, { status: 'ok' }>['session'];
const defaults = { label: 0, beds: 1, patientDays: 2, discharges: 3 };
const researchDefaults: ResearchColumns = { year: -1, window: -1, days: -1, wardType: -1 };

const practiceSheets = {
  gregorian: ['Hospitals', 'Wards', 'Duplicate', 'Invalid_Input', 'Capacity_Check'],
  'solar-hijri': ['Solar_Hijri', 'Wards_SH', 'Seasonal_SH'],
} as const;
const practiceMetadata = { year: 4, window: 5, days: 6, wardType: -1 };
const isPracticeWard = (name?: string) => name === 'Wards' || name === 'Wards_SH';

export type RawSource = { file: string; sheet: string; group: string; educational?: boolean; research?: { groups: ResearchGroups; active: number; warnings: number[] } };
type RawSelection = { wards: Session['wards']; days?: number; source: RawSource };
export default function ExcelPanel({ fa, session, locked, apply, startRaw, updateRaw, onCohortsReadyChange }: { fa: boolean; session: Session; locked: boolean; apply: (session: Session) => boolean; startRaw: () => void; updateRaw: (selection: RawSelection | null) => void; onCohortsReadyChange?: (ready: boolean) => void }) {
  const t = (persian: string, english: string) => fa ? persian : english;
  const labels = [t('نام واحد', 'Unit'), t('میانگین تعداد تخت فعال', 'Average active beds'), t('تخت‌روز اشغالی', 'Occupied bed-days'), t('ترخیص', 'Discharges')];
  const rawInput = useRef<HTMLInputElement>(null);
  const analysisInput = useRef<HTMLInputElement>(null);
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const closeDialog = useRef<HTMLDialogElement>(null);
  const pendingFile = useRef<File | null>(null);
  const published = useRef<RawSelection | null>(null);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [book, setBook] = useState<Workbook>();
  const [sheetId, setSheetId] = useState(0);
  const [rows, setRows] = useState<unknown[][]>([]);
  const [header, setHeader] = useState(1);
  const [columns, setColumns] = useState<ColumnMap>(defaults);
  const [restored, setRestored] = useState<Session>();
  const workflowName = useId();
  const calendarId = `${workflowName}-calendar`;
  const practiceWorkbook = 'pabon-lasso-practice.xlsx';
  const practice = book?.getWorksheet('_Pabon_Practice')?.getCell('A1').value === 'pabon-practice-calendars-v1';
  const practiceWardSheet = practice && isPracticeWard(book?.getWorksheet(sheetId)?.name);
  const [research, setResearch] = useState(false);
  const [calendar, setCalendar] = useState<ResearchCalendar | ''>('');
  const [metadata, setMetadata] = useState(researchDefaults);
  const [groupIndex, setGroupIndex] = useState(-1);
  const grouped = useMemo(() => book && research && calendar ? previewResearch(rows, columns, metadata, header, session.analysisLevel, calendar) : undefined, [book, research, rows, columns, metadata, header, session.analysisLevel, calendar]);
  const visibleSheets = book?.worksheets.filter(sheet => !practice || (calendar && practiceSheets[calendar].some(name => name === sheet.name))) ?? [];
  const groups = grouped?.status === 'preview' ? grouped.groups : [];
  const cohortsReady = !busy && groups.length > 0;
  useEffect(() => {
    onCohortsReadyChange?.(cohortsReady);
    return () => onCohortsReadyChange?.(false);
  }, [cohortsReady, onCohortsReadyChange]);
  const selected = groups.length === 1 ? groups[0] : groups[groupIndex];
  const preview = useMemo(() => book && !research ? previewActivity(rows, columns, header, session.periodDays) : undefined, [book, research, rows, columns, header, session.periodDays]);
  const candidate = restored;
  const selection = useMemo<RawSelection | null>(() => {
    if (!book) return null;
    const source = { file: fileName, sheet: book.getWorksheet(sheetId)?.name ?? '', group: '', educational: practice };
    if (selected && grouped?.status === 'preview') return { wards: selected.rows.map(({ ward }) => ward), days: selected.period.days,
      source: { ...source, group: [selected.period.year, selected.period.window, selected.wardType].filter(Boolean).join(' · '),
        research: { groups: grouped.groups, active: grouped.groups.indexOf(selected), warnings: grouped.warnings } } };
    return preview?.status === 'preview' && preview.canApply ? { wards: preview.wards, source } : null;
  }, [book, fileName, sheetId, selected, preview, grouped, practice]);
  useEffect(() => {
    if (!book || selection === published.current) return;
    published.current = selection;
    updateRaw(selection);
  }, [book, selection, updateRaw]);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await fn(); } catch { setError('workbook'); }
    finally { setBusy(false); }
  };
  const loadSheet = (sheet: Workbook['worksheets'][number], guided: boolean) => {
    setSheetId(sheet.id); setHeader(1); setColumns(defaults); setGroupIndex(-1); setError('');
    setMetadata(guided ? { ...practiceMetadata, wardType: isPracticeWard(sheet.name) ? 7 : -1 } : researchDefaults);
    setRows([]);
    try { setRows(readSheet(sheet)); }
    catch { setError('sheet'); }
  };
  const chooseCalendar = (next: ResearchCalendar) => {
    if (practice) {
      const names = practiceSheets[next];
      const primary = names[session.analysisLevel === 'ward' ? 1 : 0];
      const sheet = book?.getWorksheet(primary);
      if (!sheet) return;
      loadSheet(sheet, true);
    } else if (calendar) return;
    setCalendar(next); setGroupIndex(-1);
  };
  const openFile = async (file: File, raw: boolean, savePrevious = false) => {
    setPreviewOpen(true);
    if (savePrevious) downloadWorkbook(await writeWorkbook(encodeAnalysisFile(session)), 'pabon-analysis.xlsx');
    const opened = await readWorkbook(file);
    if (!raw) {
      setFileName(file.name); setBook(undefined); setRestored(undefined); setRows([]);
      const parsed = restoreWorkbook(opened);
      if (parsed.status === 'ok') setRestored(parsed.session);
      else setError(parsed.status);
      return;
    }
    const guided = opened.getWorksheet('_Pabon_Practice')?.getCell('A1').value === 'pabon-practice-calendars-v1';
    const initial = fa ? 'solar-hijri' : 'gregorian';
    if (guided && !Object.values(practiceSheets).flat().every(name => opened.getWorksheet(name))) throw Error('Invalid practice workbook');
    const first = guided ? opened.getWorksheet(practiceSheets[initial][session.analysisLevel === 'ward' ? 1 : 0]) : opened.worksheets[0];
    if (!first) throw Error('No sheet');
    const firstRows = readSheet(first);
    published.current = null;
    startRaw();
    setFileName(file.name); setRestored(undefined);
    setResearch(guided); setCalendar(guided ? initial : '');
    setBook(opened); setSheetId(first.id); setHeader(1); setColumns(defaults); setGroupIndex(-1);
    setMetadata(guided ? { ...practiceMetadata, wardType: isPracticeWard(first.name) ? 7 : -1 } : researchDefaults);
    setRows(firstRows);
  };
  const select = (file: File, raw: boolean) => {
    if (raw && session.wards.length > 0) {
      pendingFile.current = file;
      closeDialog.current?.showModal();
    } else void run(() => openFile(file, raw));
  };
  const finishPrevious = (save: boolean) => {
    const file = pendingFile.current;
    closeDialog.current?.close();
    if (file) void run(() => openFile(file, true, save));
  };
  const fieldClass = 'w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-600 dark:bg-slate-900';
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50';
  const secondary = `${button} border-[var(--color-line)] hover:bg-[var(--color-parchment)]`;
  const primary = `${button} border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800`;
  const surface = 'min-w-0 rounded-2xl border border-[var(--color-line)] bg-white p-4 dark:bg-slate-900 sm:p-5';
  const muted = 'text-sm leading-6 text-[var(--color-muted)]';
  const clear = () => { setBook(undefined); setRestored(undefined); setRows([]); setError(''); setFileName(''); };
  return <div dir={fa ? 'rtl' : 'ltr'}>
    <fieldset disabled={busy} aria-busy={busy} className="min-w-0 space-y-4">
      <legend className="sr-only">{t('کار با فایل Excel', 'Excel workflows')}</legend>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={surface}>
          <h3 className="flex items-center gap-2 font-bold"><FileSpreadsheet size={20} className="text-emerald-600" aria-hidden="true" />{t('ورود داده از Excel', 'Import data from Excel')}</h3>
          <p className={`my-2 ${muted}`}>{t('نتایج با داده‌های معتبر فایل و گروه انتخابی به‌روز می‌شوند.', 'Results update from valid workbook data and the selected cohort.')}</p>
          <button type="button" className={`${primary} mt-2`} onClick={() => rawInput.current?.click()}><Upload size={16} aria-hidden="true" />{t('انتخاب فایل داده', 'Choose data file')}</button>
          <div className="mt-4 border-t border-[var(--color-line)] pt-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-semibold">{t('فایل آماده ندارید؟', 'Don’t have a data file?')}</span>
              <button type="button" className={secondary} aria-describedby="excel-template-help" onClick={() => void run(async () => downloadWorkbook(await writeTemplate(labels), 'pabon-activity-template.xlsx'))}><Download size={16} aria-hidden="true" />{t('دانلود فایل خام Excel', 'Download blank Excel file')}</button>
            </div>
            <p id="excel-template-help" className={`mt-2 ${muted}`}>{t('فایل فقط سرستون‌ها را دارد. دادهٔ هر بخش یا بیمارستان را در یک ردیف وارد کنید و فایل تکمیل‌شده را از همین‌جا انتخاب کنید.', 'The file contains only column headings. Enter each ward or hospital on its own row, then select the completed file here.')}</p>
          </div>
        </div>
        <div className={surface}>
          <h3 className="flex items-center gap-2 font-bold"><FolderOpen size={20} className="text-emerald-600" aria-hidden="true" />{t('ذخیره و ادامهٔ تحلیل', 'Save and resume analysis')}</h3>
          <p className={`my-2 ${muted}`}>{t('داده‌ها و تنظیمات کارتان را در یک فایل ذخیره کنید تا بعداً تحلیل را در همین ابزار ادامه دهید.', 'Save your data and settings to a file so you can resume your analysis in this tool later.')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={() => void run(async () => downloadWorkbook(await writeWorkbook(encodeAnalysisFile(session)), 'pabon-analysis.xlsx'))}><Download size={16} aria-hidden="true" />{t('ذخیرهٔ تحلیل فعلی', 'Save current analysis')}</button>
            <button type="button" className={secondary} onClick={() => analysisInput.current?.click()}><FolderOpen size={16} aria-hidden="true" />{t('بازکردن تحلیل ذخیره‌شده', 'Open saved analysis')}</button>
          </div>
        </div>
      </div>
      <details className={surface}>
        <summary className="cursor-pointer font-semibold">{t('تمرین Excel: فایل خودآموز و پاسخ‌نامه', 'Excel practice: guided workbook and answer key')}</summary>
        <div className={`mt-2 space-y-2 ${muted}`}>
          <p><a className="underline" download href={`${import.meta.env.BASE_URL}${practiceWorkbook}`}>{t('دانلود فایل تمرینی (دادهٔ ساختگی)', 'Download the practice workbook (synthetic data)')}</a></p>
          <p>{t('ابتدا Guide_FA یا Guide_EN را در اکسل بخوانید. برگه‌های Guide و Answer دادهٔ ورودی نیستند.', 'Start with Guide_FA or Guide_EN in Excel. Guide and Answer sheets are not input data.')}</p>
          <p>{t('فایل تمرینی را باز کنید و تقویم دلخواه را انتخاب کنید. پیش‌نمایش گروه‌ها و تطبیق ستون‌ها به‌صورت خودکار آماده می‌شوند.', 'Open the practice workbook and choose a calendar. Group preview and column mapping are prepared automatically.')}</p>
          <ol className="list-inside list-decimal space-y-1">
            <li><bdi>Hospitals</bdi> — {t('سطح بیمارستان: ۸ بیمارستان ثابت در هر سال از ۲۰۲۳ تا ۲۰۲۵.', 'Hospital level: the same eight hospitals each year, 2023–2025.')}</li>
            <li><bdi>Wards / Wards_SH</bdi> — {t('سطح بخش: شیت میلادی و شیت شمسی؛ در هر سال ICU و Medical هر کدام چهار بخش دارند.', 'Ward level: Gregorian and Solar Hijri sheets; ICU and Medical each have four wards per year.')}</li>
            <li><bdi>Solar_Hijri</bdi> — {t('سطح بیمارستان و تقویم هجری شمسی: ۸ بیمارستان ثابت در هر سال از ۱۴۰۲ تا ۱۴۰۴.', 'Hospital level, Solar Hijri: the same eight hospitals each year, 1402–1404.')}</li>
            <li><bdi>Seasonal_SH</bdi> — {t('هجری شمسی: بهار و تابستان ۱۴۰۴، هر کدام ۹۳ روز.', 'Solar Hijri: spring and summer 1404, 93 days each.')}</li>
            <li><bdi>Duplicate</bdi> — {t('تکرار واحد در همان گروه؛ سطر ۳ با ارجاع به سطر ۲.', 'Duplicate unit within a group: row 3 refers to row 2.')}</li>
            <li><bdi>Invalid_Input</bdi> — {t('تمرین تشخیص تخت فعال صفر و تخت‌روز اشغالی منفی.', 'Identify zero active beds and negative occupied bed-days.')}</li>
            <li><bdi>Capacity_Check</bdi> — {t('بررسی BOR بالاتر از ۱۰۰٪.', 'Investigate BOR above 100%.')}</li>
          </ol>
        </div>
      </details>
      <dialog ref={closeDialog} onClose={() => { pendingFile.current = null; }} aria-labelledby={`${workflowName}-close-title`} aria-describedby={`${workflowName}-close-description`} className="m-auto w-[min(92vw,38rem)] rounded-2xl border border-[var(--color-line)] bg-white p-5 text-start text-slate-900 shadow-xl backdrop:bg-slate-950/50 sm:p-6 dark:bg-slate-900 dark:text-slate-100">
        <h3 id={`${workflowName}-close-title`} className="text-base font-bold">{t('تحلیل فعلی بسته شود؟', 'Close the current analysis?')}</h3>
        <p id={`${workflowName}-close-description`} className={`mt-2 ${muted}`}>{t('پیش از باز کردن فایل اکسل جدید، تحلیل فعلی را ذخیره کنید. اگر بدون ذخیره ادامه دهید، تغییرات ذخیره‌نشده از دست می‌روند.', 'Save your current analysis before opening a new Excel file. If you continue without saving, unsaved changes will be lost.')}</p>
        <form method="dialog" className="mt-5 grid gap-2 border-t border-[var(--color-line)] pt-4 sm:flex sm:items-center">
          <button type="submit" autoFocus className={secondary}>{t('انصراف', 'Cancel')}</button>
          <button type="button" className={`${button} border-rose-200 text-rose-700 hover:bg-rose-50 sm:ms-auto dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/50`} onClick={() => finishPrevious(false)}>{t('بستن بدون ذخیره', 'Close without saving')}</button>
          <button type="button" className={primary} onClick={() => finishPrevious(true)}>{t('ذخیره در رایانه', 'Save to computer')}</button>
        </form>
      </dialog>
      {[true, false].map(raw => <input key={String(raw)} ref={raw ? rawInput : analysisInput} hidden type="file" accept=".xlsx" onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) select(file, raw); }} />)}
      <p className={muted}>{t('فقط فایل .xlsx و آمار تجمیعی؛ اطلاعات بیماران را وارد نکنید. فایل در مرورگر خوانده می‌شود.', 'Use .xlsx files with aggregate data only. Do not include patient information. Files are read locally in your browser.')}</p>
      {busy && <p role="status" className={muted}>{t('در حال پردازش فایل…', 'Processing workbook…')}</p>}
      {fileName && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--color-parchment)] px-4 py-2 text-sm"><div className="min-w-0"><span className={muted}>{t('فایل انتخاب‌شده:', 'Selected file:')}</span>{' '}<bdi className="break-all" dir="auto">{fileName}</bdi></div><button type="button" className={secondary} disabled={busy} aria-expanded={previewOpen} onClick={() => setPreviewOpen(open => !open)}>{previewOpen ? t('بستن پیش‌نمایش', 'Close preview') : t('باز کردن پیش‌نمایش', 'Reopen preview')}</button></div>}
      {fileName && !previewOpen && <p className={muted}>{t('پیش‌نمایش پنهان است؛ فایل و تنظیمات آن تا زمانی که در همین صفحه هستید و فایل دیگری انتخاب نکرده‌اید، باقی می‌مانند.', 'The preview is hidden. The file and its settings remain available while you stay on this page and do not select another file.')}</p>}
      {previewOpen && book && <div className={`${surface} space-y-4`}>
        <h3 className="font-bold">{t('تطبیق ستون‌های فایل', 'Map workbook columns')}</h3>
        <p className={muted}>{t('پس از تغییر شیت، تطبیق ستون‌ها را بررسی کنید.', 'Recheck your mappings after switching sheets.')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
        <label>{t('شیت', 'Sheet')}{' '}<select className={fieldClass} value={sheetId} onChange={event => {
          const sheet = visibleSheets.find(item => item.id === Number(event.target.value));
          if (sheet) loadSheet(sheet, practice);
        }}>{visibleSheets.map(sheet => <option key={sheet.id} value={sheet.id}>{sheet.name}</option>)}</select></label>{' '}
        <div><div className="relative flex items-center gap-2">
          <label htmlFor={`${workflowName}-header`}>{t('شمارهٔ سطر عنوان', 'Header row')}</label>
          <FieldHelp label={t('راهنمای شمارهٔ سطر عنوان', 'Help with header row')}>{t('شمارهٔ سطری را وارد کنید که نام ستون‌ها در آن است، نه اولین سطر داده. اگر نام ستون‌ها در سطر ۳ است، عدد ۳ را وارد کنید.', 'Enter the row containing column names, not the first data row. If the column names are on row 3, enter 3.')}</FieldHelp>
        </div><input id={`${workflowName}-header`} className={fieldClass} type="number" min={1} max={rows.length} value={header || ''} onChange={event => { setHeader(Number(event.target.value)); setGroupIndex(-1); }} /></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{activityFields.map((field, i) => <div key={field}><div className="relative flex min-h-8 items-center gap-2"><label htmlFor={`${workflowName}-activity-${field}`}>{labels[i]}</label>
          {i === 0 && research && session.analysisLevel === 'ward' && <FieldHelp label={t('راهنمای نام واحد در سطح بخش', 'Help with unit name at ward level')}>{t('ستون نام یا شناسهٔ بیمارستان را انتخاب کنید. نوع بخش، مثل ICU، در فیلد جداگانهٔ «نوع بخش» انتخاب می‌شود.', 'Choose the hospital name or ID column. Map the ward type, such as ICU, separately in Ward type.')}</FieldHelp>}
        </div><select id={`${workflowName}-activity-${field}`} className={fieldClass} value={columns[field]} onChange={event => { setColumns({ ...columns, [field]: Number(event.target.value) }); setGroupIndex(-1); }}>
          <option value={-1}>{t('انتخاب ستون', 'Choose column')}</option>
          {(rows[header - 1] ?? []).map((value, col) => <option key={col} value={col}>{col + 1}: {typeof value === 'string' || typeof value === 'number' ? value : ''}</option>)}
        </select></div>)}</div>
        {!practice && <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-semibold">{t('هدف شما از انتخاب این فایل چیست؟', 'What do you want to do with this file?')}</legend>
          {[false, true].map(groupedMode => <label key={String(groupedMode)} className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--color-line)] p-3">
            <input className="mt-1" type="radio" name={workflowName} checked={research === groupedMode} aria-describedby={`${workflowName}-${groupedMode}`} onChange={() => { setResearch(groupedMode); setGroupIndex(-1); }} />
            <span><span className="block font-semibold">{groupedMode ? t('تحلیل گروه‌های جداگانه', 'Analyze separate cohorts') : t('ورود داده‌های یک دوره', 'Import data for one period')}</span>
            <span id={`${workflowName}-${groupedMode}`} className={`block ${muted}`}>{groupedMode ? t('برای چند سال، دوره یا نوع بخش؛ نتایج با گروه انتخابی به‌روز می‌شوند.', 'For multiple years, reporting windows, or ward types. Results update with the selected cohort.') : t(`همهٔ ردیف‌ها باید مربوط به یک دوره باشند. مبنای محاسبه: ${session.periodDays} روز از تنظیمات تحلیل جاری.`, `All rows must cover the same period. Calculations use ${session.periodDays} days from the current analysis settings.`)}</span></span>
          </label>)}
        </fieldset>}
        {!research && <p className={muted}>{t('اگر تعداد تخت فعال در طول دوره تغییر کرده است، از میانگین همان دوره استفاده کنید.', 'If the number of active beds changed, use the average for that period.')}</p>}
        {research && <>
          <p className={muted}>{session.analysisLevel === 'ward' ? t('در سطح بخش هستید: شیتی را انتخاب کنید که ستون نوع بخش داشته باشد (مثلاً ICU یا داخلی). اگر داده‌ها به تفکیک بیمارستان هستند، سطح تحلیل را روی «بیمارستان» بگذارید.', 'Ward level: choose a worksheet with a ward type column (e.g., ICU or Medical). If your rows are hospital totals, use hospital level instead.') : t('در سطح بیمارستان هستید. اگر ردیف‌ها به تفکیک نوع بخش هستند، سطح تحلیل را روی «بخش» بگذارید و ستون نوع بخش را مشخص کنید.', 'Hospital level: if rows are broken down by ward type, switch to ward level and map the ward type column.')}</p>
          <p className={muted}>{session.analysisLevel === 'ward' ? t('برای هر بیمارستان، نوع بخش و دوره فقط یک ردیف مجاز است.', 'Only one row per hospital, ward type and reporting period is allowed.') : t('برای هر بیمارستان در هر دوره فقط یک ردیف مجاز است.', 'Only one row per hospital per reporting period is allowed.')}{' '}{t('از میانگین تخت فعال همان دوره استفاده کنید.', 'Use average active beds over the corresponding period.')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="relative flex min-h-8 items-center gap-2">
                <label htmlFor={calendarId}>{t('تقویم شیت', 'Worksheet calendar')}</label>
                <FieldHelp label={t('راهنمای تقویم شیت', 'Help with worksheet calendar')}>
                  {practice
                    ? t('با تغییر تقویم، فقط شیت‌های تمرینی همان تقویم نمایش داده می‌شوند.', 'Changing the calendar shows only the practice sheets for that calendar.')
                    : t('تقویم داده‌های این فایل را مشخص کنید. برای اصلاح انتخاب، فایل را دوباره باز کنید.', 'Declare the calendar of this file’s data. To correct your selection, reopen the file.')}
                </FieldHelp>
              </div>
              <select id={calendarId} className={fieldClass} value={calendar} disabled={!practice && !!calendar} onChange={event => {
                const next = event.target.value;
                if (next === 'gregorian' || next === 'solar-hijri') chooseCalendar(next);
              }}>
                {!calendar && <option value="">{t('انتخاب تقویم', 'Choose calendar')}</option>}
                {(practice || !calendar || calendar === 'solar-hijri') && <option value="solar-hijri">{t('هجری شمسی', 'Solar Hijri')}</option>}
                {(practice || !calendar || calendar === 'gregorian') && <option value="gregorian">{t('میلادی', 'Gregorian')}</option>}
              </select>
            </div>
            {(['year', 'window', 'days', 'wardType'] as const).filter(field => field !== 'wardType' || session.analysisLevel === 'ward').map(field => {
              const id = `${workflowName}-${field}`;
              const label = { year: t('سال چهاررقمی', 'Four-digit year'), window: t('ستونِ بازهٔ گزارش', 'Reporting period column'), days: t('تعداد روزهای دوره', 'Days in reporting period'), wardType: t('نوع بخش', 'Ward type') }[field];
              return <div key={field}>
                <div className="relative flex min-h-8 items-center gap-2">
                  <label htmlFor={id}>{label}</label>
                  {field === 'wardType' && <FieldHelp label={t('راهنمای نوع بخش', 'Help with ward type')}>{t('ستون نوع بخش را انتخاب کنید. بخش‌هایی مانند ICU و Medical در گروه‌های جدا پیش‌نمایش می‌شوند. در «نام واحد»، ستون شناسه یا نام بخش را انتخاب کنید.', 'Choose the ward type column. Types such as ICU and Medical are previewed in separate groups. Map Unit to the ward identifier or name column.')}{practiceWardSheet && <p className="mt-1 font-semibold"><bdi dir="ltr">8: Ward type</bdi></p>}</FieldHelp>}
                  {(field === 'window' || field === 'days') && <FieldHelp label={`${t('راهنما:', 'Help:')} ${label}`}>
                    {field === 'window' ? t('ستونی را انتخاب کنید که بازهٔ گزارش هر ردیف را مشخص می‌کند؛ مثلاً «سالانه» یا «سه‌ماههٔ اول».', 'Choose the column that identifies the reporting period for each row, such as Annual or Q1.') : t('ستونی را انتخاب کنید که طول همان بازه را به روز نشان می‌دهد؛ مثلاً سال کامل هجری شمسی ۱۴۰۵، ۳۶۵ روز دارد. این مقدار از تنظیمات تحلیل جاری گرفته نمی‌شود.', 'Choose the column containing the length of that period in days. For example, the full Gregorian year 2024 has 366 days. This value is not taken from current analysis settings.')}
                    {practice && <p className="mt-1 font-semibold">{t('در فایل تمرینی:', 'Practice workbook:')} <bdi dir="ltr">{field === 'window' ? '6: Window' : '7: Days'}</bdi></p>}
                  </FieldHelp>}
                </div>
                <select id={id} className={fieldClass} value={metadata[field]} onChange={event => { setMetadata({ ...metadata, [field]: Number(event.target.value) }); setGroupIndex(-1); }}>
                  <option value={-1}>{t('انتخاب ستون', 'Choose column')}</option>
                  {(rows[header - 1] ?? []).map((value, col) => <option key={col} value={col}>{col + 1}: {typeof value === 'string' || typeof value === 'number' ? value : ''}</option>)}
                </select>
                {field === 'wardType' && practice && <p className={muted}>{practiceWardSheet
                  ? t('ستون ۸ (Ward type) را انتخاب کنید.', 'Select column 8 (Ward type).')
                  : t('برای تمرین در سطح بخش، شیت بخش‌های تقویم فعلی را انتخاب کنید.', 'For ward-level practice, choose the ward sheet for the current calendar.')}</p>}
              </div>;
            })}
          </div>
          {grouped?.status === 'setup' && <p>{t('سطر عنوان و ستون‌های متمایز را انتخاب کنید. حداکثر ۵۰۰۰ ردیف داده مجاز است.', 'Select a valid header row and distinct columns. At most 5,000 data rows are supported.')}</p>}
          {grouped?.status === 'preview' && <>
            {!grouped.errors.length && groups.length === 0 && <p>{t('هیچ رکوردی یافت نشد.', 'No records found.')}</p>}
            <ul className="list-inside list-disc text-sm">{grouped.errors.slice(0, 20).map((issue, index) => <li key={index}>{t('سطر', 'Row')} {issue.row}: {issue.code === 'duplicate-unit' ? t('واحد تکراری در گروه', 'Duplicate unit in cohort') : issue.code === 'inconsistent-period-days' ? t('تعداد روزهای ناسازگار برای همین دوره', 'Inconsistent day count for the same reporting window') : issue.code === 'invalid-activity' ? t('مقادیر فعالیت نامعتبر', 'Invalid activity values') : t('مشخصات دوره یا نوع بخش نامعتبر', 'Invalid period metadata or ward type')}{issue.firstRow !== undefined && ` (${t('سطر مرجع', 'reference row')} ${issue.firstRow})`}</li>)}</ul>
            {grouped.errors.some(issue => issue.code === 'duplicate-unit') && <p className={muted}>{t('سطر اعلام‌شده و سطر مرجع را در Excel بررسی کنید: شناسهٔ بیمارستان، سال و دوره و در سطح بخش، نوع بخش را تطبیق دهید. اگر ورود تکراری است، آن را در فایل اصلاح کنید و فایل را دوباره انتخاب کنید. ابزار ردیف‌ها را ادغام نمی‌کند.', 'Check the flagged row and its reference row in Excel: compare hospital ID, year and reporting window, and ward type at ward level. If it is a duplicate entry, correct it in the workbook and reopen the file. The tool does not merge rows.')}</p>}
            {grouped.errors.length > 20 && <p>{t('فقط ۲۰ خطای نخست نمایش داده شده است.', 'Only the first 20 errors are shown.')}</p>}
            {grouped.warnings.length > 0 && <p>{t('اشغال بالاتر از ۱۰۰٪ در سطرهای:', 'Occupancy above 100% in rows:')} {grouped.warnings.slice(0, 20).join(', ')}{grouped.warnings.length > 20 && ' …'}</p>}
          </>}
          {groups.length > 0 &&
            <div>
              <div className="relative flex items-center gap-2"><label htmlFor={`${workflowName}-cohort`}>{t('گروه مقایسه', 'Comparison cohort')}</label><FieldHelp label={t('راهنمای گروه مقایسه', 'Help with comparison cohort')}>{t('یک گروه را برای دیدن شاخص‌های همان گروه انتخاب کنید. گروه‌ها بر اساس تقویم، سال و بازهٔ گزارش جدا می‌شوند؛ در سطح بخش، نوع بخش هم جداگانه در نظر گرفته می‌شود. «واحد» در هر گزینه تعداد ردیف‌های همان گروه است.', 'Choose a cohort to see its indicators. Cohorts are separated by calendar, year, and reporting period; at ward level they are also separated by ward type. The unit count in each option is the number of rows in that cohort.')}</FieldHelp></div>
              <select id={`${workflowName}-cohort`} className={fieldClass} value={selected ? groups.indexOf(selected) : -1} onChange={event => setGroupIndex(Number(event.target.value))}><option value={-1} disabled>{t('انتخاب گروه', 'Choose cohort')}</option>{groups.map((group, index) => <option key={index} value={index}>{group.period.year} · {group.period.window}{group.wardType && ` · ${group.wardType}`} · {group.period.days} {t('روز', 'days')} · {group.rows.length} {t('واحد', 'units')}</option>)}</select>
            </div>}
          {selected && <>
            <p className={muted}>{t('نتایج و خروجی‌ها بر اساس همهٔ ردیف‌های همین گروه‌اند.', 'Results and exports use all rows in this cohort.')}</p>
            {selected.rows.length === 1 && <p>{t('این گروه تک‌واحدی است و برای مقایسه با میانگین داخلی مناسب نیست.', 'This single-unit cohort is not suitable for internal-mean comparison.')}</p>}
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <caption>{t('شاخص‌های گروه (حداکثر ۱۰ ردیف نخست)', 'Cohort indicators (first 10 rows at most)')}</caption>
              <thead><tr>{[t('سطر', 'Row'), session.analysisLevel === 'ward' ? t('بخش', 'Ward') : t('بیمارستان', 'Hospital'), 'BOR', 'BTO', 'ALOS*'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
              <tbody>{selected.rows.slice(0, 10).map(({ sourceRow, ward }) => <tr key={sourceRow} className="border-t text-center"><td>{sourceRow}</td><th scope="row"><bdi>{ward.label}</bdi></th><td dir="ltr">{ward.bor.toFixed(2)}%</td><td dir="ltr">{ward.bto.toFixed(2)}</td><td dir="ltr">{ward.alos.toFixed(2)}</td></tr>)}</tbody>
            </table></div>
            <p className={muted}>{t('* برآورد مدت اقامت: تخت‌روز اشغالی تقسیم بر تعداد ترخیص.', '* Estimated length of stay: occupied bed-days divided by discharges.')}</p>
          </>}
        </>}
        {preview?.status === 'invalid-setup' && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">{t('دوره، سطر عنوان و چهار ستون متمایز را بررسی کنید.', 'Check the period, header row, and four distinct columns.')}</p>}
        {preview?.status === 'preview' && <>
          {preview.wards.length === 0 && <p>{t('هیچ رکورد معتبری یافت نشد.', 'No valid rows found.')}</p>}
          <ul className="list-inside list-disc space-y-1 text-sm">{[...preview.errors, ...preview.warnings].slice(0, 20).map((issue, i) => <li key={i}>{t('سطر', 'Row')} {issue.row} — {labels[activityFields.indexOf(issue.field)]}: {issue.code === 'capacity' ? t('اشغال بالاتر از ۱۰۰٪', 'Occupancy above 100%') : t('مقدار نامعتبر', 'Invalid value')}</li>)}</ul>
          {preview.errors.length + preview.warnings.length > 20 && <p>{t('فقط ۲۰ مورد نخست نمایش داده شده است.', 'Only the first 20 issues are shown.')}</p>}
        </>}
      </div>}
      {previewOpen && error && <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900 dark:bg-rose-950 dark:text-rose-100">{error === 'sheet' ? t('شیت بیش از حد بزرگ است.', 'Worksheet is too large.') : error === 'unsupported-version' ? t('نسخهٔ فایل پشتیبانی نمی‌شود.', 'Unsupported workbook version.') : error === 'workbook' ? t('پردازش فایل ممکن نشد. قالب، اندازه و محتوای فایل را بررسی کنید.', 'Could not process the workbook. Check its format, size and contents.') : t('این فایل تحلیل معتبر نیست.', 'This is not a valid analysis workbook.')}</p>}
      {previewOpen && candidate && <div className={`${surface} space-y-3`}>
        <h3 id="excel-preview-title" className="font-bold">{t(restored ? 'پیش‌نمایش تحلیل ذخیره‌شده' : 'پیش‌نمایش داده‌های Excel', restored ? 'Saved analysis preview' : 'Excel data preview')}</h3>
        <p className={muted}>{t('تحلیل جاری هنوز تغییر نکرده است. جایگزینی فقط پس از تأیید شما انجام می‌شود.', 'The current analysis has not changed. Replacement requires your confirmation.')}</p>
        <p className={muted}>{candidate.wards.length} {t('واحد', 'units')} · {candidate.periodDays} {t('روز', 'days')} · {candidate.analysisLevel === 'ward' ? t('سطح بخش', 'Ward level') : t('سطح بیمارستان', 'Hospital level')}</p>
        <div className="overflow-x-auto rounded-xl border border-[var(--color-line)]">
          <table aria-labelledby="excel-preview-title" className="w-full text-start text-sm">
            <thead className="bg-[var(--color-parchment)]"><tr><th scope="col" className="px-3 py-2 text-start">{labels[0]}</th>{['BOR', 'BTO', restored ? 'ALOS' : 'ALOS*'].map(metric => <th key={metric} scope="col" className="px-3 py-2 text-center" dir="ltr">{metric}</th>)}</tr></thead>
            <tbody>{candidate.wards.slice(0, 10).map(row => <tr key={row.id} className="border-t border-[var(--color-line)]"><th scope="row" className="px-3 py-2 text-start font-medium"><bdi>{row.label}</bdi></th>{[`${row.bor.toFixed(2)}%`, row.bto.toFixed(2), row.alos.toFixed(2)].map((value, index) => <td key={index} dir="ltr" className="px-3 py-2 text-center tabular-nums">{value}</td>)}</tr>)}</tbody>
          </table>
        </div>
        {candidate.wards.length > 10 && <p className={muted}>{t('جدول فقط ۱۰ واحد نخست را نشان می‌دهد؛ همهٔ ردیف‌های معتبر اعمال می‌شوند.', 'Only the first 10 units are shown; all validated rows will be applied.')}</p>}
        {!restored && <p className={muted}>{t('* مدت اقامت برآوردی: تخت‌روز اشغالی تقسیم بر تعداد ترخیص.', '* Estimated length of stay: occupied bed-days divided by discharges.')}</p>}
        <div className="relative flex flex-wrap items-center gap-2">
  <button
    type="button"
    className={primary}
    disabled={locked}
    onClick={() => confirmDialog.current?.showModal()}
  >
    {t('بررسی و جایگزینی…', 'Review and replace…')}
  </button>
  <FieldHelp label={t('راهنمای جایگزینی تحلیل', 'Help with replacing the analysis')}>
    {t(
      'با انتخاب این گزینه، تحلیل فعلی پاک شده و داده‌های اکسل جدید مستقر می‌شوند. لطفاً در صورت نیاز، ابتدا تحلیل فعلی‌تان را ذخیره کنید.',
      'Selecting this option will clear the current analysis and load the new Excel data. If needed, please save your current analysis first.',
    )}
  </FieldHelp>
</div>

        {locked && <p className={muted}>{t('تا پایان ذخیره یا رفع تعارض، اعمال فایل ممکن نیست.', 'Wait for saving to finish or resolve the workspace conflict before applying.')}</p>}
        <dialog ref={confirmDialog} aria-labelledby="excel-confirm-title" className="m-auto w-[min(92vw,32rem)] rounded-2xl border border-[var(--color-line)] bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:bg-slate-900 dark:text-slate-100">
          <h3 id="excel-confirm-title" className="text-lg font-bold">{t('تحلیل فعلی جایگزین شود؟', 'Replace the current analysis?')}</h3>
          <p className="my-3 text-sm leading-7">{t(`این فایل جایگزین کل تحلیل و ${session.wards.length} ردیف فعلی می‌شود؛ به آن‌ها اضافه نمی‌شود. ورودی‌های ثبت‌نشدهٔ فرم دستی نیز پاک می‌شوند.`, `This workbook replaces the entire analysis and its ${session.wards.length} current rows; it does not append to them. Unsaved manual form entries will also be cleared.`)}</p>
          <form method="dialog" className="flex flex-wrap gap-2"><button autoFocus className={secondary}>{t('انصراف', 'Cancel')}</button><button type="button" disabled={locked} className={`${button} border-rose-700 bg-rose-700 text-white hover:bg-rose-800`} onClick={() => { if (apply(candidate)) { confirmDialog.current?.close(); clear(); } }}>{t('جایگزینی تحلیل', 'Replace analysis')}</button></form>
        </dialog>
      </div>}
    </fieldset>
  </div>;
}

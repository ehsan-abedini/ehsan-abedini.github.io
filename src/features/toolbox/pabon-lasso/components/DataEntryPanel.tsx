import FieldHelp from './FieldHelp';
import { useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { AlertTriangle, Database, FileSpreadsheet, Pencil, Plus, Trash2 } from 'lucide-react';
import type { WardRecord } from '../types';
import { checkInternalConsistency, deriveMetrics, parseNumeric, SAMPLE_WARDS } from '../lib/pabon';
import { fmt, fmtPct, uid } from '../lib/format';
import { usePabonLanguage } from '../lib/usePabonLanguage';
import type { BilingualMessage } from '../lib/usePabonLanguage';
import { matchesSample } from '../lib/dataOrigin';
import type { DataOrigin } from '../lib/dataOrigin';

interface DataEntryPanelProps {
  wards: WardRecord[];
  showSample?: boolean;
  excel?: (onApplied: () => void) => ReactNode;
  initialEntrySource?: 'manual' | 'excel';
  onEntrySourceChange?: (source: 'manual' | 'excel') => void;
  onEntryMethodSelect?: (method: 'manual' | 'excel') => void;
  onChange: (wards: WardRecord[], origin?: DataOrigin, reason?: 'period') => void;
  dataOrigin: DataOrigin;
  periodDays: number;
  onPeriodDaysChange: (days: number) => void;
}
type Draft = { label: string; bor: string; bto: string; alos: string };
type RawDraft = { beds: string; patientDays: string; discharges: string };
type EntryMode = 'direct' | 'raw';
const EMPTY_DRAFT: Draft = { label: '', bor: '', bto: '', alos: '' };
const EMPTY_RAW_DRAFT: RawDraft = { beds: '', patientDays: '', discharges: '' };
const inputClass = 'w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100 dark:bg-slate-900 dark:text-slate-100';

function parseDraft(draft: Draft): Omit<WardRecord, 'id'> | null {
  const label = draft.label.trim();
  const bor = parseNumeric(draft.bor);
  const bto = parseNumeric(draft.bto);
  const alos = parseNumeric(draft.alos);
  if (!label || label.length > 80 || bor === null || bto === null || alos === null || bor < 0 || bto < 0 || alos < 0) return null;
  return { label, bor, bto, alos };
}

function getWarnings(ward: WardRecord, periodDays: number): BilingualMessage[] {
  const warnings: BilingualMessage[] = [];
  if (ward.bor > 100) warnings.push(['BOR بیش از ۱۰۰٪ است؛ تعریف تخت فعال و روزهای بستری را بررسی کنید.', 'BOR exceeds 100%; check the definitions of active beds and occupied bed-days.']);
  if (ward.bto === 0) {
    warnings.push(['با BTO صفر، ALOS بر مبنای ترخیص‌های این دوره قابل برآورد نیست.', 'With zero BTO, ALOS cannot be estimated from discharges in this reporting period.']);
    return warnings;
  }
  if (ward.bor === 0) {
    warnings.push(['BTO مثبت در کنار BOR صفر است؛ مبنای شمارش داده‌ها را بررسی کنید.', 'BTO is positive while BOR is zero; check the counting conventions and source data.']);
    return warnings;
  }
  const check = checkInternalConsistency(ward, periodDays);
  if (check.suspicious) warnings.push([
    `ALOS واردشده با BOR و BTO سازگار نیست؛ مقدار محاسباتی حدود ${fmt(check.expectedAlos)} روز است (اختلاف ${fmt(check.deviation)}٪).`,
    `The entered ALOS is inconsistent with BOR and BTO; the implied value is approximately ${fmt(check.expectedAlos)} days (${fmt(check.deviation)}% deviation).`,
  ]);
  return warnings;
}

export default function DataEntryPanel({ wards, onChange, dataOrigin, periodDays, onPeriodDaysChange, excel, showSample = true, onEntryMethodSelect, initialEntrySource = 'manual', onEntrySourceChange }: DataEntryPanelProps) {
  const { language, isPersian, analysisLevel, dir, text: t, message } = usePabonLanguage();
  const instanceId = useId();
  const exampleName = analysisLevel === 'hospital' ? t('بیمارستان الف', 'Hospital A') : 'ICU';
  const [entryMode, setEntryMode] = useState<EntryMode>('raw');
  const [rawDraft, setRawDraft] = useState<RawDraft>(EMPTY_RAW_DRAFT);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState('');
  // Store both versions so existing feedback also changes with the language.
  const [error, setError] = useState<BilingualMessage | null>(null);
  const [notice, setNotice] = useState<BilingualMessage | null>(null);
  const [source, setSourceState] = useState<'manual' | 'excel'>(excel ? initialEntrySource : 'manual');
  const setSource = (next: 'manual' | 'excel') => {
    setSourceState(next);
    onEntrySourceChange?.(next);
  };
  const sampleDialog = useRef<HTMLDialogElement>(null);
  const setField = (field: keyof Draft, value: string) => {
    setDraft(current => ({ ...current, [field]: value }));
    setError(null);
  };
  const resetForm = () => {
    setDraft(EMPTY_DRAFT); setRawDraft(EMPTY_RAW_DRAFT); setEditingId(null); setError(null);
  };
  const changeEntryMode = (nextMode: EntryMode) => {
    if (nextMode === entryMode) return;
    const hasDraft = editingId !== null || Object.values(draft).some(value => value.trim() !== '') || Object.values(rawDraft).some(value => value.trim() !== '');
    if (hasDraft && !window.confirm(t('با تغییر حالت، اطلاعات ذخیره‌نشدهٔ فرم پاک می‌شود. ادامه می‌دهید؟', 'Changing the entry mode will discard unsaved form entries. Continue?'))) return;
    resetForm(); setEntryMode(nextMode); setNotice(null);
  };
  const rawMetrics = (() => {
    const beds = parseNumeric(rawDraft.beds);
    const patientDays = parseNumeric(rawDraft.patientDays);
    const discharges = parseNumeric(rawDraft.discharges);
    if (beds === null || patientDays === null || discharges === null) return null;
    return deriveMetrics({ beds, patientDays, discharges, periodDays });
  })();
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    let record: Omit<WardRecord, 'id'> | null = null;
    if (entryMode === 'direct') {
      record = parseDraft(draft);
      if (!record) {
        setError(['نام {unit} را با حداکثر ۸۰ نویسه وارد کنید و برای BOR، BTO و ALOS عدد نامنفی معتبر بنویسید.', 'Enter a unit name of up to 80 characters and valid non-negative values for BOR, BTO and ALOS.']);
        setNotice(null); return;
      }
    } else {
      const label = draft.label.trim();
      const beds = parseNumeric(rawDraft.beds);
      const patientDays = parseNumeric(rawDraft.patientDays);
      const discharges = parseNumeric(rawDraft.discharges);
      if (!label || label.length > 80 || beds === null || patientDays === null || discharges === null) {
        setError(['نام {unit} را با حداکثر ۸۰ نویسه و همهٔ داده‌های خام را به‌صورت معتبر وارد کنید.', 'Enter a unit name of up to 80 characters and valid values for all raw activity fields.']);
        setNotice(null); return;
      }
      const metrics = rawMetrics;
      if (!metrics) {
        setError(['میانگین تخت فعال باید مثبت، روزهای بستری نامنفی و تعداد خروج‌ها عدد صحیح مثبت باشد. دوره نیز باید تعداد روز صحیح و مثبت باشد.', 'Average active beds must be positive, occupied bed-days non-negative, and discharges a positive integer. The reporting period must also be a positive integer number of days.']);
        setNotice(null); return;
      }
      record = { label, ...metrics, rawActivity: { beds, patientDays, discharges } };
    }
    if (editingId !== null) {
      onChange(wards.map(ward => ward.id === editingId ? { ...record, id: ward.id } : ward));
      setNotice(['اطلاعات {unit} ویرایش شد.', 'The unit was updated.']);
    } else {
      onChange([...wards, { ...record, id: uid() }]);
      setNotice(['{unit} به داده‌ها افزوده شد.', 'The unit was added.']);
    }
    resetForm();
  };
  const editWard = (ward: WardRecord) => {
    setSource('manual');
    setEditingId(ward.id); setEntryMode(ward.rawActivity ? 'raw' : 'direct');
    setDraft({ label: ward.label, bor: String(ward.bor), bto: String(ward.bto), alos: String(ward.alos) });
    setRawDraft(ward.rawActivity ? { beds: String(ward.rawActivity.beds), patientDays: String(ward.rawActivity.patientDays), discharges: String(ward.rawActivity.discharges) } : EMPTY_RAW_DRAFT);
    setError(null); setNotice(['اطلاعات را در فرم بالا ویرایش و ذخیره کنید.', 'Edit the values in the form above, then save your changes.']);
  };
  const removeWard = (id: string) => {
    onChange(wards.filter(ward => ward.id !== id));
    if (editingId === id) resetForm();
    setNotice(['{unit} حذف شد.', 'The unit was removed.']);
  };
  const applySample = () => {
    // Sample labels are intentionally stable across languages, like user data.
    onChange(SAMPLE_WARDS.map(ward => ({ ...ward, id: uid() })), 'sample');
    onPeriodDaysChange(365); resetForm(); setEntryMode('direct'); setBulkText('');
    setNotice([`${SAMPLE_WARDS.length} واحد آموزشیِ ساختگی برای دورهٔ ۳۶۵روزه بارگذاری شد؛ جدول و نتایج به‌روز شدند.`, `${SAMPLE_WARDS.length} synthetic educational units were loaded for a 365-day period; the table and results were updated.`]);
  };
  const loadSample = () => {
    const hasDraft = editingId !== null || bulkText.trim() !== '' || Object.values(draft).some(value => value.trim() !== '') || Object.values(rawDraft).some(value => value.trim() !== '');
    if (dataOrigin === 'sample' && matchesSample(wards, SAMPLE_WARDS, periodDays) && !hasDraft) {
      setError(null);
      setNotice(['داده‌های آموزشی از قبل بارگذاری شده‌اند؛ تغییری لازم نیست.', 'The educational sample is already loaded; no changes are needed.']);
      return;
    }
    if (wards.length > 0 || hasDraft) {
      sampleDialog.current?.showModal();
      return;
    }
    applySample();
  };
  const clearAll = () => {
    if (!wards.length || !window.confirm(t('همهٔ {units} حذف شوند؟', 'Remove all units?'))) return;
    onChange([]); resetForm(); setNotice(['داده‌ها پاک شد.', 'All units were removed.']);
  };
  const importBulk = () => {
    const lines = bulkText.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (lines.length === 0) {
      setError(['حداقل یک ردیف در کادر متن وارد کنید. متن خاکستری فقط نمونه است.', 'Enter at least one row in the text box. The gray text is only an example.']); setNotice(null); return;
    }
    if (lines.length > 200) {
      setError(['در هر نوبت حداکثر ۲۰۰ ردیف وارد کنید.', 'Enter at most 200 rows at a time.']); setNotice(null); return;
    }
    const additions: WardRecord[] = [];
    for (const [index, line] of lines.entries()) {
      const parts = line.split(/[;\t]/).map(part => part.trim());
      if (parts.length !== 4) {
        setError([`ردیف ${index + 1}: دقیقاً چهار ستون لازم است.`, `Row ${index + 1}: exactly four columns are required.`]); setNotice(null); return;
      }
      const record = parseDraft({ label: parts[0], bor: parts[1], bto: parts[2], alos: parts[3] });
      if (!record) {
        setError([`ردیف ${index + 1}: نام یا یکی از اعداد نامعتبر است.`, `Row ${index + 1}: the unit name or a numeric value is invalid.`]); setNotice(null); return;
      }
      additions.push({ ...record, id: uid() });
    }
    onChange([...wards, ...additions]); setBulkText(''); setError(null);
    setNotice([`${additions.length} {units} به داده‌ها افزوده شد.`, `${additions.length} units were added.`]);
  };
  const handlePeriodChange = (days: number) => {
    if (!Number.isSafeInteger(days) || days <= 0 || days === periodDays) return;
    const recalculated: WardRecord[] = [];
    for (const ward of wards) {
      if (!ward.rawActivity) { recalculated.push(ward); continue; }
      const metrics = deriveMetrics({ ...ward.rawActivity, periodDays: days });
      if (!metrics) {
        setError([`محاسبهٔ مجدد {unit} «${ward.label}» ممکن نیست؛ داده‌های خام را بررسی کنید.`, `Cannot recalculate unit “${ward.label}”; check its raw activity data.`]); return;
      }
      recalculated.push({ ...ward, ...metrics });
    }
    onPeriodDaysChange(days); onChange(recalculated, undefined, 'period'); setError(null);
  };
  const warnings = wards.flatMap(ward => getWarnings(ward, periodDays).map((value, index) => ({ id: `${ward.id}-${index}`, label: ward.label, value })));

  return (
    <section className={`panel space-y-6 ${isPersian ? 'fa' : ''}`} aria-labelledby={`${instanceId}-pabon-data-heading`} lang={language} dir={dir}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h2 id={`${instanceId}-pabon-data-heading`} className="text-xl font-bold">{t('ورود و بررسی داده‌ها', 'Data entry and validation')}</h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">{t('اطلاعات را دستی وارد کنید یا از فایل اکسل بخوانید.', 'Enter data manually or import it from an Excel file.')}</p></div>
        {wards.length > 0 && <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-700">{wards.length} {t('{units}', wards.length === 1 ? '{unit}' : '{units}')}</span>}
      </div>
      {excel && <div role="group" aria-label={t('مسیر ورود داده‌ها', 'Data entry source')} className="grid gap-2 rounded-2xl border border-[var(--color-line)] bg-[var(--color-parchment)] p-2 sm:grid-cols-2">
        {(['manual', 'excel'] as const).map(value => {
          const Icon = value === 'manual' ? Pencil : FileSpreadsheet;
          return <button key={value} type="button" aria-pressed={source === value} onClick={() => { setSource(value); onEntryMethodSelect?.(value); }} className={`flex items-center gap-3 rounded-xl border p-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${source === value ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'border-transparent hover:border-[var(--color-line)]'}`}>
            <Icon size={20} className="shrink-0" aria-hidden="true" /><span><strong className="block text-sm">{value === 'manual' ? t('ورود دستی', 'Manual entry') : t('ورود از Excel', 'Import from Excel')}</strong><span className="block text-xs leading-6">{value === 'manual' ? t('افزودن ردیف به تحلیل فعلی، بدون فایل', 'Add rows to the current analysis without a file') : t('انتخاب فایل و بررسی ردیف‌ها', 'Choose a file and review its rows')}</span></span>
          </button>;
        })}
      </div>}
      <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-parchment)] p-4">
        <div className="relative flex items-center gap-2"><label htmlFor={`${instanceId}-pabon-period`} className="block text-sm font-semibold">{t('تعداد روزهای دوره', 'Reporting period (days)')}</label><FieldHelp label={t('راهنمای طول دوره', 'Help with reporting period')}>{t('تعداد روزهای واقعی بازهٔ گزارش را وارد کنید؛ مثلاً سال کامل هجری شمسی ۱۴۰۵، ۳۶۵ روز دارد.', 'Enter the actual number of days in the reporting period. For example, the full Gregorian year 2024 has 366 days.')}</FieldHelp></div>
        <input id={`${instanceId}-pabon-period`} type="number" min={1} step={1} value={periodDays} onChange={event => handlePeriodChange(Number(event.target.value))} className={`${inputClass} mt-2 max-w-40 text-left`} dir="ltr" />
        <p className="mt-2 text-xs leading-6 text-[var(--color-muted)]">{t('همهٔ {units} باید مربوط به یک دوره باشند. تغییر طول دوره، شاخص‌های رکوردهای دارای دادهٔ خام را مجدداً محاسبه می‌کند؛ شاخص‌های مستقیم تغییر نمی‌کنند و باید برای دورهٔ جدید بررسی یا جایگزین شوند.', 'All units must refer to the same reporting period. Changing its length recalculates indicators for records with raw activity data. Directly entered indicators remain unchanged and must be checked or replaced for the new period.')}</p>
      </div>
      {excel && <div hidden={source !== 'excel'}>{excel(() => { resetForm(); setBulkText(''); setNotice(null); })}</div>}
      <div hidden={source === 'excel'}>
      <div className="space-y-5">
        <div role="group" aria-label={t('روش ورود دادهٔ {unit}', 'Unit data entry method')} className="flex flex-wrap gap-2">
          {(['raw', 'direct'] as const).map(mode => <button key={mode} type="button" aria-pressed={entryMode === mode} onClick={() => changeEntryMode(mode)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${entryMode === mode ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'}`}>
            {mode === 'direct' ? t('ورود شاخص‌های آماده', 'Enter existing indicators') : t('محاسبهٔ شاخص‌ها از آمار اولیه', 'Calculate indicators from activity data')}
            {entryMode === mode && <span className="sr-only">{t(' — انتخاب‌شده', ' — selected')}</span>}
          </button>)}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="font-semibold">{editingId ? t('ویرایش {unit}', 'Edit {unit}') : t('افزودن {unit}', 'Add {unit}')}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-sm"><span className="mb-1 block font-semibold">{t('نام {unit}', '{unit} name')}</span><input value={draft.label} onChange={event => setField('label', event.target.value)} maxLength={80} className={inputClass} dir="auto" placeholder={analysisLevel === 'hospital' ? t('مثلاً بیمارستان الف', 'e.g. Hospital A') : t('مثلاً ICU', 'e.g. ICU')} /></label>
            {entryMode === 'direct' ? ([
              ['bor', 'BOR (%)', t('ضریب اشغال تخت', 'Bed occupancy rate')],
              ['bto', 'BTO', t('تعداد خروج به‌ازای تخت در دوره', 'Discharges per bed during the period')],
              ['alos', 'ALOS', t('متوسط اقامت، برحسب روز', 'Average length of stay (days)')],
            ] as const).map(([field, title, description]) => <label key={field} className="block text-sm"><span className="mb-1 block font-semibold" dir="ltr">{title}</span><input value={draft[field]} onChange={event => setField(field, event.target.value)} inputMode="decimal" dir="ltr" className={inputClass} placeholder="0.0" aria-label={`${title} - ${description}`} /><span className="mt-1 block text-xs text-[var(--color-muted)]">{description}</span></label>) : ([
              ['beds', t('میانگین تخت فعال', 'Average active beds'), t('میانگین تخت‌های فعال در دوره؛ می‌تواند اعشاری باشد', 'Average active beds during the period; decimals are allowed')],
              ['patientDays', t('تخت‌روز اشغالی', 'Occupied bed-days'), t('مجموع روزهای اشغال تخت در همان دوره', 'Total occupied bed-days during the same period')],
              ['discharges', t('تعداد ترخیص و فوت', 'Discharges and deaths'), t('ترخیص با احتساب فوت؛ عدد صحیح مثبت', 'Discharges including deaths; a positive integer')],
            ] as const).map(([field, title, description]) => <div key={field} className="text-sm"><div className="relative mb-1 flex min-h-8 items-center gap-2"><label htmlFor={`${instanceId}-raw-${field}`} className="font-semibold">{title}</label>
                {field === 'beds' && <FieldHelp label={t('راهنمای میانگین تخت فعال', 'Help with average active beds')}>{t('اگر ظرفیت تغییر کرده، تعداد تخت هر بازه را در روزهای آن ضرب کنید، حاصل‌ها را جمع کنید و بر کل روزهای دوره تقسیم کنید؛ مثلاً ۱۰ تخت برای ۱۰ روز و ۲۰ تخت برای ۲۰ روز، یعنی میانگین ۱۶٫۶۷ تخت.', 'If capacity changed, multiply the bed count in each interval by its days, add the products, and divide by total period days. For example, 10 beds for 10 days and 20 beds for 20 days gives 16.67 beds.')}</FieldHelp>}
                {field === 'patientDays' && <FieldHelp label={t('راهنمای تخت‌روز اشغالی', 'Help with occupied bed-days')}>{t('مجموع تعداد تخت‌های اشغال‌شده در هر روزِ دوره را وارد کنید، نه تعداد بیماران یا ترخیص‌ها. مثلاً ۴ تخت اشغالی در یک روز و ۵ در روز بعد، در مجموع ۹ تخت‌روز است. اگر منبع داده عنوان دیگری دارد، پیش از ورود عدد بررسی کنید که تعریف آن همین مجموع روزهای اشغال تخت در دوره باشد.', 'Enter the sum of occupied beds across the days in the period, not the patient or discharge count. For example, 4 occupied beds one day and 5 the next gives 9 occupied bed-days. If your source uses a different label, verify that it measures this same total before entering the value.')}</FieldHelp>}
              </div><input id={`${instanceId}-raw-${field}`} value={rawDraft[field]} onChange={event => { const value = event.target.value; setRawDraft(current => ({ ...current, [field]: value })); setError(null); }} inputMode={field === 'discharges' ? 'numeric' : 'decimal'} dir="ltr" className={inputClass} placeholder="0" aria-describedby={`${instanceId}-raw-note-${field}`} /><span id={`${instanceId}-raw-note-${field}`} className="mt-1 block text-xs text-[var(--color-muted)]">{description}</span></div>)}
          </div>
          <div className="flex flex-wrap gap-2"><button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-brand-dark)]"><Plus size={16} aria-hidden="true" />{editingId ? t('ذخیرهٔ تغییرات', 'Save changes') : t('افزودن {unit}', 'Add {unit}')}</button>{editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-[var(--color-line)] px-4 py-2 text-sm">{t('انصراف', 'Cancel')}</button>}</div>
        </form>
        <div role="status" className="rounded-xl border border-[var(--color-line)] p-4" hidden={entryMode !== 'raw'}>
          <p className="text-sm font-semibold">{t('پیش‌نمایش محاسبه', 'Calculation preview')}</p>
          {rawMetrics ? <>
            <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div><dt><bdi>BOR</bdi></dt><dd><bdi>{fmtPct(rawMetrics.bor)}</bdi></dd></div>
              <div><dt><bdi>BTO</bdi></dt><dd><bdi>{fmt(rawMetrics.bto)}</bdi></dd></div>
              <div><dt><bdi>ALOS*</bdi></dt><dd><bdi>{fmt(rawMetrics.alos)}</bdi></dd></div>
            </dl>
            <p className="mt-2 text-xs text-[var(--color-muted)]">{t('ALOS* نسبت تخت‌روز اشغالی به تعداد خروج است؛ نه لزوماً میانگین مدت اقامت بیماران خارج‌شده.', 'ALOS* is occupied bed-days divided by discharges, not necessarily the mean stay of discharged patients.')}</p>
            {rawMetrics.bor > 100 && <p className="mt-2 text-sm font-semibold">{t('اشغال بالاتر از ۱۰۰٪ است؛ ظرفیت و دورهٔ گزارش را بررسی کنید.', 'Occupancy exceeds 100%. Check capacity and the reporting period.')}</p>}
          </> : <p className="mt-2 text-sm text-[var(--color-muted)]">{t('برای محاسبه، آمار معتبر همان دوره را وارد کنید. در نسخهٔ فعلی، ثبت آمار فعالیت به تعداد خروج مثبت نیاز دارد.', 'Enter valid activity data for the reporting period. This version requires a positive discharge count to save activity records.')}</p>}
        </div>
        <details className="border-t border-[var(--color-line)] pt-5">
          <summary className="cursor-pointer font-semibold">{t('ورود چند ردیف از متن', 'Paste multiple rows')}</summary>
          <p className="mt-1 text-xs text-[var(--color-muted)]">{t('هر خط بدون سرستون: نام {unit}؛ BOR؛ BTO؛ ALOS. ستون‌ها را با «;» یا Tab جدا کنید. نمونه:', 'One row per unit, without a header: unit name; BOR; BTO; ALOS. Separate columns with a semicolon (;) or a tab. Example:')} <bdi dir="ltr">{exampleName}; 88.4; 42.1; 7.7</bdi></p>
          <textarea aria-label={t('متن ورود گروهی شاخص‌ها', 'Bulk indicator data')} value={bulkText} onChange={event => setBulkText(event.target.value)} rows={3} maxLength={20000} dir="ltr" className={`${inputClass} mt-3`} placeholder={`${exampleName}; 88.4; 42.1; 7.7\n${analysisLevel === 'hospital' ? t('بیمارستان ب', 'Hospital B') : 'Surgery'}; 71.5; 61.3; 4.3`} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={importBulk} className="rounded-lg border border-[var(--color-line)] px-4 py-2 text-sm font-semibold">{t('افزودن ردیف‌های متن', 'Import rows')}</button>
          </div>
        </details>
      </div>
      </div>
      <dialog ref={sampleDialog} aria-labelledby={`${instanceId}-sample-dialog-title`} aria-describedby={`${instanceId}-sample-dialog-description`} className="m-auto w-[min(92vw,32rem)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" dir={dir} lang={language}>
        <h3 id={`${instanceId}-sample-dialog-title`} className="text-lg font-bold">{t('جایگزینی با داده‌های آموزشی؟', 'Replace with educational data?')}</h3>
        <p id={`${instanceId}-sample-dialog-description`} className="mt-3 text-sm leading-7">{t('تمام ردیف‌های فعلی جایگزین و ورودی‌های ذخیره‌نشدهٔ فرم پاک می‌شوند. طول دوره به ۳۶۵ روز و سطح تحلیل به بخش بیمارستانی تغییر می‌کند. این عملیات در ابزار قابل واگردانی نیست.', 'All current rows will be replaced and unsaved form entries discarded. The period will change to 365 days and the analysis level to Hospital ward. This operation cannot be undone in the tool.')}</p>
        <form method="dialog" className="mt-5 flex flex-wrap gap-3">
          <button autoFocus type="submit" className="rounded-lg border border-slate-300 px-4 py-2">{t('انصراف', 'Cancel')}</button>
          <button type="button" onClick={() => { sampleDialog.current?.close(); applySample(); }} className="rounded-lg bg-rose-700 px-4 py-2 font-semibold text-white">{t('جایگزینی با داده‌های آموزشی', 'Replace with educational data')}</button>
        </form>
      </dialog>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{message(error)}</p>}
      {notice && <p role="status" className="text-sm text-[var(--color-brand-dark)]">{message(notice)}</p>}
      {wards.length === 0 && <>
          {showSample && source === 'manual' && <button type="button" onClick={loadSample} className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm"><Database size={15} aria-hidden="true" />{t('بارگذاری نمونهٔ آموزشی', 'Load sample data')}</button>}
      </>}
      {wards.length > 0 && (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900" aria-labelledby={`${instanceId}-dataset-origin-heading`}>
        <h3 id={`${instanceId}-dataset-origin-heading`} className="font-bold">{t('داده‌های تحلیل فعلی', 'Current analysis data')}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {showSample && source === 'manual' && <button type="button" onClick={loadSample} className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm"><Database size={15} aria-hidden="true" />{t('بارگذاری نمونهٔ آموزشی', 'Load sample data')}</button>}
          {wards.length > 0 && <button type="button" onClick={clearAll} className="rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm text-red-700">{t('حذف همهٔ ردیف‌ها', 'Delete all rows')}</button>}
        </div>
        <p className="mt-2 text-sm leading-7">{dataOrigin === 'sample'
            ? t('نام بخش‌ها صرفاً برای نمایش کاربرد ابزار استفاده شده‌اند. مقادیر این جدول ساختگی‌اند و به هیچ بیمارستان یا بخش واقعی تعلق ندارند. نتایج حاصل صرفاً برای آموزش و آشنایی با ابزار هستند و نباید مبنای ارزیابی عملکرد یا تصمیم‌گیری واقعی قرار گیرند.', 'Unit names only illustrate how the tool works. These values are synthetic and do not represent any actual hospital or ward. Results are for learning only and must not be used for real-world performance assessment or decision-making.')
            : dataOrigin === 'sample-derived'
              ? t('این جدول از نمونهٔ آموزشی شروع شده و بعد تغییر کرده است. ممکن است هنوز ردیف‌های ساختگی داشته باشد؛ برای گزارش واقعی از آن استفاده نکنید.', 'This table started as a sample and was later edited. It may still contain fictional rows; do not use it for real reporting.')
              : dataOrigin === 'unknown'
                ? t('این داده‌ها از جلسهٔ قبلی بازیابی شده‌اند، اما منشأ آن‌ها ثبت نشده است؛ واقعی یا آموزشی بودن آن‌ها تأیید نمی‌شود.', 'These data were restored from a previous session without recorded provenance; their real or educational status is not verified.')
                : t('این جدول داده‌های تحلیل فعلی را نشان می‌دهد. از روی آن نمی‌توان منشأ اولیه یا روش ورود داده‌ها را تعیین کرد؛ صحت و مناسب‌بودن داده‌ها برای مقایسه نیز توسط ابزار تأیید نشده است.', 'This table shows the current analysis data. It does not establish the original source or entry method. The tool has not verified the accuracy or suitability of the data for comparison.')}</p>
      </div>
      )}
      {wards.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[620px] border-collapse text-start text-sm"><thead><tr className="border-b border-[var(--color-line)]"><th scope="col" className="py-2 pe-3 text-start">{t('{unit}', '{unit}')}</th>{['BOR', 'BTO', 'ALOS'].map(name => <th key={name} scope="col" className="px-3 py-2 text-start" dir="ltr">{name}</th>)}<th scope="col" className="py-2 text-center">{t('عملیات', 'Actions')}</th></tr></thead><tbody>{wards.map(ward => <tr key={ward.id} className="border-b border-[var(--color-line-subtle)]"><th scope="row" className="py-3 pe-3 text-start font-medium"><bdi>{ward.label}</bdi></th><td className="px-3 py-3" dir="ltr">{fmtPct(ward.bor)}</td><td className="px-3 py-3" dir="ltr">{fmt(ward.bto)}</td><td className="px-3 py-3" dir="ltr">{fmt(ward.alos)}{ward.rawActivity && '*'}</td><td className="whitespace-nowrap py-3 text-center"><button type="button" onClick={() => editWard(ward)} className="me-3 font-semibold text-[var(--color-brand)]" aria-label={t(`ویرایش ${ward.label}`, `Edit ${ward.label}`)}>{t('ویرایش', 'Edit')}</button><button type="button" onClick={() => removeWard(ward.id)} className="inline-flex items-center gap-1 text-red-700" aria-label={t(`حذف ${ward.label}`, `Remove ${ward.label}`)}><Trash2 size={14} aria-hidden="true" />{t('حذف', 'Remove')}</button></td></tr>)}</tbody></table></div>}
      {wards.some(ward => ward.rawActivity) && <p className="text-xs text-[var(--color-muted)]">{t('ستاره: این مقدار از تقسیم تخت‌روز اشغالی بر تعداد خروج به‌دست آمده است.', 'Asterisk: this value is occupied bed-days divided by discharges.')}</p>}
      {warnings.length > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><h3 className="flex items-center gap-2 font-semibold text-amber-900"><AlertTriangle size={17} aria-hidden="true" />{t('هشدار کیفیت داده — نیازمند بررسی، نه حذف خودکار', 'Data quality warnings — review required, not automatic exclusion')}</h3><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-950">{warnings.map(warning => <li key={warning.id}><strong><bdi>{warning.label}</bdi>:</strong> {message(warning.value)}</li>)}</ul></div>}
    </section>
  );
}

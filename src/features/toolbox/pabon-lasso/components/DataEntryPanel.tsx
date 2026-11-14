import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertTriangle, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { WardRecord } from '../types';
import {
  checkInternalConsistency,
  deriveMetrics,
  parseNumeric,
  SAMPLE_WARDS,
} from '../lib/pabon';
import { fmt, fmtPct, uid } from '../lib/format';

interface DataEntryPanelProps {
  wards: WardRecord[];
  onChange: (wards: WardRecord[]) => void;
  periodDays: number;
  onPeriodDaysChange: (days: number) => void;
}

type Draft = {
  label: string;
  bor: string;
  bto: string;
  alos: string;
};

const EMPTY_DRAFT: Draft = {
  label: '',
  bor: '',
  bto: '',
  alos: '',
};


const inputClass =
  'w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100';

function parseDraft(draft: Draft): Omit<WardRecord, 'id'> | null {
  const label = draft.label.trim();
  const bor = parseNumeric(draft.bor);
  const bto = parseNumeric(draft.bto);
  const alos = parseNumeric(draft.alos);

  if (
    !label ||
    label.length > 80 ||
    bor === null ||
    bto === null ||
    alos === null ||
    bor < 0 ||
    bto < 0 ||
    alos < 0
  ) {
    return null;
  }

  return { label, bor, bto, alos };
}


function getWarnings(ward: WardRecord, periodDays: number): string[] {
  const warnings: string[] = [];

  if (ward.bor > 100) {
    warnings.push(
      'BOR بیش از ۱۰۰٪ است؛ تعریف تخت فعال و روزهای بستری را بررسی کنید.'
    );
  }

  if (ward.bto === 0) {
    warnings.push(
      'با BTO صفر، ALOS بر مبنای ترخیص‌های این دوره قابل برآورد نیست.'
    );
    return warnings;
  }

  if (ward.bor === 0) {
    warnings.push(
      'BTO مثبت در کنار BOR صفر است؛ مبنای شمارش داده‌ها را بررسی کنید.'
    );
    return warnings;
  }

  const check = checkInternalConsistency(ward, periodDays);

  if (check.suspicious) {
    warnings.push(
      `ALOS واردشده با BOR و BTO سازگار نیست؛ مقدار محاسباتی حدود ${fmt(
        check.expectedAlos
      )} روز است (اختلاف ${fmt(check.deviation)}٪).`
    );
  }

  return warnings;
}

type EntryMode = 'direct' | 'raw';

type RawDraft = {
  beds: string;
  patientDays: string;
  discharges: string;
};

const EMPTY_RAW_DRAFT: RawDraft = {
  beds: '',
  patientDays: '',
  discharges: '',
};


export default function DataEntryPanel({
  wards,
  onChange,
  periodDays,
  onPeriodDaysChange,
}: DataEntryPanelProps) {
  const [entryMode, setEntryMode] = useState<EntryMode>('direct');

  const [rawDraft, setRawDraft] =
    useState<RawDraft>(EMPTY_RAW_DRAFT);

  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // توابع فعلی کامپوننت از اینجا به بعد باقی بمانند.


  const setField = (field: keyof Draft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const resetForm = () => {
    setDraft(EMPTY_DRAFT);
    setRawDraft(EMPTY_RAW_DRAFT);
    setEditingId(null);
    setError('');
  };

    const changeEntryMode = (nextMode: EntryMode) => {
    if (nextMode === entryMode) return;

    const hasDraft =
      editingId !== null ||
      Object.values(draft).some((value) => value.trim() !== '') ||
      Object.values(rawDraft).some((value) => value.trim() !== '');

    if (
      hasDraft &&
      !window.confirm(
        'با تغییر حالت، اطلاعات ذخیره‌نشدهٔ فرم پاک می‌شود. ادامه می‌دهید؟'
      )
    ) {
      return;
    }

    resetForm();
    setEntryMode(nextMode);
    setNotice('');
  };


  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let record: Omit<WardRecord, 'id'> | null = null;

    if (entryMode === 'direct') {
      record = parseDraft(draft);

      if (!record) {
        setError(
          'نام بخش را وارد کنید و برای BOR، BTO و ALOS عدد نامنفی معتبر بنویسید.'
        );
        setNotice('');
        return;
      }
    } else {
      const label = draft.label.trim();
      const beds = parseNumeric(rawDraft.beds);
      const patientDays = parseNumeric(rawDraft.patientDays);
      const discharges = parseNumeric(rawDraft.discharges);

      if (
        !label ||
        label.length > 80 ||
        beds === null ||
        patientDays === null ||
        discharges === null
      ) {
        setError('نام بخش و همهٔ داده‌های خام را به‌صورت معتبر وارد کنید.');
        setNotice('');
        return;
      }

      const metrics = deriveMetrics({
        beds,
        patientDays,
        discharges,
        periodDays,
      });

      if (!metrics) {
        setError(
          'میانگین تخت فعال باید مثبت، روزهای بستری نامنفی و تعداد خروج‌ها عدد صحیح مثبت باشد. دوره نیز باید تعداد روز صحیح و مثبت باشد.'
        );
        setNotice('');
        return;
      }

      record = {
        label,
        ...metrics,
        rawActivity: { beds, patientDays, discharges },
      };
    }

    if (editingId !== null) {
      onChange(
        wards.map((ward) =>
          ward.id === editingId ? { ...record, id: ward.id } : ward
        )
      );
      setNotice('اطلاعات بخش ویرایش شد.');
    } else {
      onChange([...wards, { ...record, id: uid() }]);
      setNotice('بخش به داده‌ها افزوده شد.');
    }

    resetForm();
  };


  const editWard = (ward: WardRecord) => {
    setEditingId(ward.id);
    setEntryMode(ward.rawActivity ? 'raw' : 'direct');

    setDraft({
      label: ward.label,
      bor: String(ward.bor),
      bto: String(ward.bto),
      alos: String(ward.alos),
    });

    setRawDraft(
      ward.rawActivity
        ? {
            beds: String(ward.rawActivity.beds),
            patientDays: String(ward.rawActivity.patientDays),
            discharges: String(ward.rawActivity.discharges),
          }
        : EMPTY_RAW_DRAFT
    );

    setError('');
    setNotice('اطلاعات را در فرم بالا ویرایش و ذخیره کنید.');
  };


  const removeWard = (id: string) => {
    onChange(wards.filter((ward) => ward.id !== id));
    if (editingId === id) resetForm();
    setNotice('بخش حذف شد.');
  };

  const loadSample = () => {
    if (
      wards.length > 0 &&
      !window.confirm('داده‌های فعلی با داده‌های آموزشی جایگزین شوند؟')
    ) {
      return;
    }

    onChange(SAMPLE_WARDS.map((ward) => ({ ...ward, id: uid() })));
    onPeriodDaysChange(365);
    resetForm();
    setEntryMode('direct');
    setNotice('داده‌های آموزشیِ ساختگی با دورهٔ ۳۶۵روزه بارگذاری شد.');
  };

  const clearAll = () => {
    if (!wards.length || !window.confirm('همهٔ بخش‌ها حذف شوند؟')) return;
    onChange([]);
    resetForm();
    setNotice('داده‌ها پاک شد.');
  };

  const importBulk = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0 || lines.length > 200) {
      setError('برای ورود گروهی، بین ۱ تا ۲۰۰ ردیف وارد کنید.');
      setNotice('');
      return;
    }

    const additions: WardRecord[] = [];

    for (const [index, line] of lines.entries()) {
      // Each line: label; BOR; BTO; ALOS (tabs also accepted).
      const parts = line.split(/[;\t]/).map((part) => part.trim());

      if (parts.length !== 4) {
        setError(`ردیف ${index + 1}: دقیقاً چهار ستون لازم است.`);
        setNotice('');
        return;
      }

      const record = parseDraft({
        label: parts[0],
        bor: parts[1],
        bto: parts[2],
        alos: parts[3],
      });

      if (!record) {
        setError(`ردیف ${index + 1}: نام یا یکی از اعداد نامعتبر است.`);
        setNotice('');
        return;
      }

      additions.push({ ...record, id: uid() });
    }

    // All-or-nothing: no partial import if any row was invalid.
    onChange([...wards, ...additions]);
    setBulkText('');
    setError('');
    setNotice(`${additions.length} بخش به داده‌ها افزوده شد.`);
  };

    const handlePeriodChange = (days: number) => {
    if (!Number.isSafeInteger(days) || days <= 0) return;

    const recalculated: WardRecord[] = [];

    for (const ward of wards) {
      if (!ward.rawActivity) {
        recalculated.push(ward);
        continue;
      }

      const metrics = deriveMetrics({
        ...ward.rawActivity,
        periodDays: days,
      });

      if (!metrics) {
        setError(
          `محاسبهٔ مجدد بخش «${ward.label}» ممکن نیست؛ داده‌های خام را بررسی کنید.`
        );
        return;
      }

      recalculated.push({ ...ward, ...metrics });
    }

    onPeriodDaysChange(days);
    onChange(recalculated);
    setError('');
  };


  const warnings = wards.flatMap((ward) =>
    getWarnings(ward, periodDays).map((text) => ({
      id: `${ward.id}-${text}`,
      label: ward.label,
      text,
    }))
  );

  return (
    <section
      className="panel space-y-6"
      aria-labelledby="pabon-data-heading"
      lang="fa"
      dir="rtl"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="pabon-data-heading" className="text-xl font-bold">
            ورود و بررسی داده‌ها
          </h2>
<p className="mt-1 text-sm text-[var(--color-muted)]">
  ورود مستقیم شاخص‌ها یا محاسبه از داده‌های خام هر بخش
</p>

        </div>

        <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-700">
          {wards.length} بخش
        </span>
      </div>

      <div
  role="group"
  aria-label="روش ورود دادهٔ بخش"
  className="flex flex-wrap gap-2"
>
  {(
    [
      ['direct', 'ورود مستقیم شاخص‌ها'],
      ['raw', 'محاسبه از داده‌های خام'],
    ] as const
  ).map(([mode, label]) => (
    <button
      key={mode}
      type="button"
      aria-pressed={entryMode === mode}
      onClick={() => changeEntryMode(mode)}
      className={`
        rounded-xl border px-4 py-2.5
        text-sm font-semibold transition-colors
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-emerald-500 focus-visible:ring-offset-2
        dark:focus-visible:ring-offset-slate-950
        ${
          entryMode === mode
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : `border-slate-300 bg-slate-50 text-slate-700
               hover:bg-slate-100
               dark:border-slate-600 dark:bg-slate-800
               dark:text-slate-200 dark:hover:bg-slate-700`
        }
      `}
    >
      {label}
      {entryMode === mode && (
        <span className="sr-only"> — انتخاب‌شده</span>
      )}
    </button>
  ))}
</div>


      <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-parchment)] p-4">
        <label htmlFor="pabon-period" className="block text-sm font-semibold">
          طول دورهٔ گزارش‌دهی، برحسب روز
        </label>
        <input
          id="pabon-period"
          type="number"
          min={1}
          step={1}
          value={periodDays}
          onChange={(event) => {
            handlePeriodChange(Number(event.target.value));
        }}

          className={`${inputClass} mt-2 max-w-40 text-left`}
          dir="ltr"
        />
        <p className="mt-2 text-xs leading-6 text-[var(--color-muted)]">
  همهٔ بخش‌ها باید مربوط به یک دوره باشند. تغییر طول دوره، شاخص‌های
  رکوردهای دارای دادهٔ خام را مجدداً محاسبه می‌کند؛ شاخص‌های مستقیم
  تغییر نمی‌کنند و باید برای دورهٔ جدید بررسی یا جایگزین شوند.
        </p>

      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="font-semibold">
          {editingId ? 'ویرایش بخش' : 'افزودن بخش'}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="mb-1 block font-semibold">نام بخش</span>
            <input
              value={draft.label}
              onChange={(event) => setField('label', event.target.value)}
              maxLength={80}
              className={inputClass}
              placeholder="مثلاً ICU"
            />
          </label>

{entryMode === 'direct'
  ? (
      [
        ['bor', 'BOR (%)', 'ضریب اشغال تخت'],
        ['bto', 'BTO', 'تعداد خروج به‌ازای تخت در دوره'],
        ['alos', 'ALOS', 'متوسط اقامت، برحسب روز'],
      ] as const
    ).map(([field, title, description]) => (
      <label key={field} className="block text-sm">
        <span className="mb-1 block font-semibold" dir="ltr">
          {title}
        </span>

        <input
          value={draft[field]}
          onChange={(event) => setField(field, event.target.value)}
          inputMode="decimal"
          dir="ltr"
          className={inputClass}
          placeholder="0.0"
          aria-label={`${title} - ${description}`}
        />

        <span className="mt-1 block text-xs text-[var(--color-muted)]">
          {description}
        </span>
      </label>
    ))
  : (
      [
        ['beds', 'میانگین تخت فعال', 'میانگین تخت‌های فعال در دوره؛ می‌تواند اعشاری باشد'],
        ['patientDays', 'روزهای بستری', 'مجموع روزهای اشغال تخت در همان دوره'],
        ['discharges', 'تعداد خروج‌ها', 'ترخیص با احتساب فوت؛ عدد صحیح مثبت'],
      ] as const
    ).map(([field, title, description]) => (
      <label key={field} className="block text-sm">
        <span className="mb-1 block font-semibold">{title}</span>

        <input
          value={rawDraft[field]}
          onChange={(event) => {
            const value = event.target.value;
            setRawDraft((current) => ({ ...current, [field]: value }));
            setError('');
          }}
          inputMode={field === 'discharges' ? 'numeric' : 'decimal'}
          dir="ltr"
          className={inputClass}
          placeholder="0"
          aria-label={`${title} - ${description}`}
        />

        <span className="mt-1 block text-xs text-[var(--color-muted)]">
          {description}
        </span>
      </label>
    ))}

        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-brand-dark)]"
          >
            <Plus size={16} aria-hidden="true" />
            {editingId ? 'ذخیرهٔ تغییرات' : 'افزودن بخش'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-[var(--color-line)] px-4 py-2 text-sm"
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="border-t border-[var(--color-line)] pt-5">
        <h3 className="font-semibold">
  ورود گروهی شاخص‌های آماده — ورود مستقیم
</h3>

        <p className="mt-1 text-xs text-[var(--color-muted)]">
          هر خط بدون سرستون: نام بخش؛ BOR؛ BTO؛ ALOS. ستون‌ها را با «;» یا Tab
          جدا کنید. نمونه: <span dir="ltr">ICU; 88.4; 42.1; 7.7</span>
        </p>

        <textarea
          value={bulkText}
          onChange={(event) => setBulkText(event.target.value)}
          rows={3}
          maxLength={20000}
          dir="ltr"
          className={`${inputClass} mt-3`}
          placeholder={'ICU; 88.4; 42.1; 7.7\nSurgery; 71.5; 61.3; 4.3'}
        />

        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={importBulk}
            className="rounded-lg border border-[var(--color-line)] bg-white px-4 py-2 text-sm font-semibold hover:bg-rose-50"
          >
            افزودن ردیف‌های متن
          </button>
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw size={15} aria-hidden="true" />
            بارگذاری نمونهٔ آموزشی
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={wards.length === 0}
            className="rounded-lg border border-[var(--color-line)] px-4 py-2 text-sm text-[var(--color-muted)] disabled:opacity-40"
          >
            پاک‌کردن همه
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-[var(--color-brand-dark)]">
          {notice}
        </p>
      )}

      {wards.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-right">
                <th scope="col" className="py-2 pl-3">بخش</th>
                <th scope="col" className="px-3 py-2" dir="ltr">BOR</th>
                <th scope="col" className="px-3 py-2" dir="ltr">BTO</th>
                <th scope="col" className="px-3 py-2" dir="ltr">ALOS</th>
                <th scope="col" className="py-2">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {wards.map((ward) => (
                <tr
                  key={ward.id}
                  className="border-b border-[var(--color-line-subtle)]"
                >
                  <th scope="row" className="py-3 pl-3 text-right font-medium">
                    {ward.label}
                  </th>
                  <td className="px-3 py-3" dir="ltr">{fmtPct(ward.bor)}</td>
                  <td className="px-3 py-3" dir="ltr">{fmt(ward.bto)}</td>
                  <td className="px-3 py-3" dir="ltr">{fmt(ward.alos)}</td>
                  <td className="whitespace-nowrap py-3">
                    <button
                      type="button"
                      onClick={() => editWard(ward)}
                      className="ml-3 font-semibold text-[var(--color-brand)]"
                      aria-label={`ویرایش ${ward.label}`}
                    >
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => removeWard(ward.id)}
                      className="inline-flex items-center gap-1 text-red-700"
                      aria-label={`حذف ${ward.label}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-amber-900">
            <AlertTriangle size={17} aria-hidden="true" />
            هشدار کیفیت داده — نیازمند بررسی، نه حذف خودکار
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-950">
            {warnings.map((warning) => (
              <li key={warning.id}>
                <strong>{warning.label}:</strong> {warning.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

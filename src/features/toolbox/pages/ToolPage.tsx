import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';

import { useLanguage } from '../../../i18n/useLanguage';
import { SiteHeader } from '../../../components/layout/Header/SiteHeader';
import { SiteFooter } from '../../../components/layout/Footer/SiteFooter';

import { findTool } from '../tool-registry';

import {
  DataEntryPanel,
  KpiSummary,
  BenchmarkPlot,
  QuadrantLegend,
  RecommendationsPanel,
  classifyAll,
  summarize,
  computeCutoffs,
} from '../pabon-lasso';

import type { WardRecord } from '../pabon-lasso';

import PabonPractice from '../pabon-lasso/components/PabonPractice';
import PabonGuide from '../pabon-lasso/components/PabonGuide';
import { isDataOrigin, nextDataOrigin } from '../pabon-lasso/lib/dataOrigin';
import type { DataOrigin } from '../pabon-lasso/lib/dataOrigin';
import { AnalysisLevelContext, isAnalysisLevel } from '../pabon-lasso/lib/analysisLevel';
import type { AnalysisLevel } from '../pabon-lasso/lib/analysisLevel';
import ExcelPanel, { type RawSource } from '../pabon-lasso/components/ExcelPanel';
import AnalysisLevelPanel from '../pabon-lasso/components/AnalysisLevelPanel';
import { createWorkspaceStore, migrateLegacyWorkspace, WorkspaceConflict } from '../workspace/researchWorkspaceStore';

type EntrySource = 'manual' | 'excel';
type ToolPath = 'practice' | 'analysis' | null;
type ExcelProvenance = Pick<RawSource, 'file' | 'sheet' | 'group'>;
const PABON_PATH_KEY = 'pabon-lasso:ui:path';
const PABON_ENTRY_KEY = 'pabon-lasso:ui:entry';

function readUiPreference(key: string): string | null {
  try { return window.sessionStorage.getItem(key); }
  catch { return null; }
}

function writeUiPreference(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // The UI remains usable when session storage is unavailable.
  }
}

const pabonWorkspace = createWorkspaceStore('pabon-lasso', 'active');

// Keep the current key so existing session data remains accessible.
const PABON_SESSION_KEY = 'GAPGPTMASKTOKENx66q5q3g02mX0X';

interface PabonSession {
  version: 1;
  periodDays: number;
  wards: WardRecord[];
  dataOrigin?: DataOrigin;
  analysisLevel?: AnalysisLevel;
  scopeConfirmed?: boolean;
  excelProvenance?: ExcelProvenance;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isNonNegativeFinite(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function isWardRecord(value: unknown): value is WardRecord {
  if (!isObject(value)) return false;

  if (
    typeof value.id !== 'string' ||
    typeof value.label !== 'string' ||
    !isNonNegativeFinite(value.bor) ||
    !isNonNegativeFinite(value.bto) ||
    !isNonNegativeFinite(value.alos)
  ) {
    return false;
  }

  const raw = value.rawActivity;

  if (raw === undefined) return true;

  return (
    isObject(raw) &&
    isNonNegativeFinite(raw.beds) &&
    isNonNegativeFinite(raw.patientDays) &&
    isNonNegativeFinite(raw.discharges)
  );
}

function isExcelProvenance(value: unknown): value is ExcelProvenance {
  return isObject(value) && typeof value.file === 'string' &&
    typeof value.sheet === 'string' && typeof value.group === 'string';
}

function isPabonSession(value: unknown): value is PabonSession {
  if (!isObject(value)) return false;

  return (
    value.version === 1 &&
    typeof value.periodDays === 'number' &&
    Number.isFinite(value.periodDays) &&
    value.periodDays > 0 &&
    Array.isArray(value.wards) &&
    value.wards.every(isWardRecord) &&
    (value.dataOrigin === undefined || isDataOrigin(value.dataOrigin)) &&
    (value.analysisLevel === undefined || isAnalysisLevel(value.analysisLevel)) &&
    (value.scopeConfirmed === undefined || typeof value.scopeConfirmed === 'boolean') &&
    (value.excelProvenance === undefined || isExcelProvenance(value.excelProvenance))
  );
}

function loadPabonSession(): PabonSession {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.sessionStorage.getItem(PABON_SESSION_KEY);

      if (stored !== null) {
        const parsed: unknown = JSON.parse(stored);

        if (isPabonSession(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Invalid JSON or unavailable storage must not break the workspace.
    }
  }

  return {
    version: 1,
    periodDays: 365,
    wards: [],
    dataOrigin: 'user',
    analysisLevel: 'ward',
  };
}

function PabonLassoWorkspace({ progressHost }: { progressHost: HTMLDivElement | null }) {
  const { language, isPersian } = useLanguage();
  const [loaded, setLoaded] = useState<{ session: PabonSession; revision: string | null }>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void migrateLegacyWorkspace(pabonWorkspace, 'pabon-lasso', 'active', isPabonSession).then((entry) => {
      if (!active) return;
      if (!entry) {
        setLoaded({ session: loadPabonSession(), revision: null });
      } else {
        if (!isPabonSession(entry.snapshot)) throw new Error('Invalid workspace snapshot');
        setLoaded({ session: entry.snapshot, revision: entry.revision });
      }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  if (!loaded) return (
    <div lang={language} dir={isPersian ? 'rtl' : 'ltr'} className="p-6">
      <p role="status">{failed
        ? (isPersian ? 'خواندن فضای کاری ممکن نشد. داده‌ای جایگزین نشده است.' : 'Could not read the workspace. No data was replaced.')
        : (isPersian ? 'در حال خواندن فضای کاری…' : 'Loading workspace…')}</p>
      {failed && <button type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>
        {isPersian ? 'تلاش دوباره' : 'Retry'}
      </button>}
    </div>
  );

  return <PabonWorkspaceEditor initialSession={loaded.session} initialRevision={loaded.revision} progressHost={progressHost} />;
}

function PabonWorkspaceEditor({ initialSession, initialRevision, progressHost }: {
  initialSession: PabonSession;
  initialRevision: string | null;
  progressHost: HTMLDivElement | null;
}) {
  const { language, isPersian } = useLanguage();
  const [revision, setRevision] = useState(initialRevision);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'busy' | 'conflict' | 'error'>('idle');
  const [baseline, setBaseline] = useState<PabonSession>(() => ({
    ...initialSession,
    dataOrigin: initialSession.dataOrigin ?? 'unknown',
  }));
  const [legacySession, setLegacySession] = useState(initialSession.analysisLevel === undefined);
  const writing = useRef(false);
  const draftId = useRef<string | null>(null);
  const draftQueue = useRef(Promise.resolve());
  const [draftSaved, setDraftSaved] = useState<PabonSession>();
  const [draftFailed, setDraftFailed] = useState(false);
  const [draftAttempt, setDraftAttempt] = useState(0);
  const [periodDays, setPeriodDays] = useState<number>(
    initialSession.periodDays,
  );

  const [wards, setWards] = useState<WardRecord[]>(
    initialSession.wards,
  );

  const [analysisLevel, setAnalysisLevel] = useState<AnalysisLevel>(initialSession.analysisLevel ?? 'ward');
  const [dataOrigin, setDataOrigin] = useState<DataOrigin>(initialSession.dataOrigin ?? 'unknown');

  const [rawSource, setRawSource] = useState<RawSource | null>(null);
  const [excelProvenance, setExcelProvenance] = useState(
    initialSession.wards.length > 0 ? initialSession.excelProvenance : undefined,
  );
  const updateRawSource = (source: RawSource | null) => {
    setRawSource(source);
    setExcelProvenance(source ? { file: source.file, sheet: source.sheet, group: source.group } : undefined);
  };
  const [rawProject, setRawProject] = useState(false);
  const [scopeConfirmed, setScopeConfirmed] = useState(
    initialSession.scopeConfirmed === true && initialSession.analysisLevel !== undefined,
  );
  const confirmScope = () => {
    setScopeConfirmed(true);
    setLegacySession(false);
  };
  const changeLevel = (level: AnalysisLevel) => {
    if (level === analysisLevel) return;
    setAnalysisLevel(level);
    confirmScope();
  };
  const changePeriod = (days: number) => {
    if (days !== periodDays) setScopeConfirmed(false);
    setPeriodDays(days);
  };
  const changeWards = (nextWards: WardRecord[], explicitOrigin?: DataOrigin) => {
    if (explicitOrigin === 'sample' || (wards.length > 0 && nextWards.length === 0)) {
      setScopeConfirmed(false);
    }
    updateRawSource(null);
    setRawProject(false);
    setWards(nextWards);
    if (explicitOrigin === 'sample') {
      setAnalysisLevel('ward');
      setLegacySession(false);
    }
    setDataOrigin(current => nextDataOrigin(current, nextWards.length, explicitOrigin));
  };

  const recordedLevel = legacySession ? undefined : analysisLevel;
  useEffect(() => {
    if (saveStatus === 'conflict') return;
    const session: PabonSession = {
      version: 1,
      periodDays,
      wards,
      dataOrigin,
      analysisLevel: recordedLevel,
      scopeConfirmed,
      excelProvenance,
    };

    try {
      if (!isPabonSession(session)) {
        return;
      }

      window.sessionStorage.setItem(
        PABON_SESSION_KEY,
        JSON.stringify(session),
      );

    } catch {
      // Editing and calculations remain available if saving fails.
    }
  }, [periodDays, wards, dataOrigin, recordedLevel, scopeConfirmed, excelProvenance, saveStatus]);

  const snapshot = useMemo<PabonSession>(() => ({
    version: 1, wards, periodDays, dataOrigin, analysisLevel: recordedLevel, scopeConfirmed, excelProvenance,
  }), [wards, periodDays, dataOrigin, recordedLevel, scopeConfirmed, excelProvenance]);
  const dirty = baseline.wards !== wards || baseline.periodDays !== periodDays ||
    baseline.dataOrigin !== dataOrigin || baseline.analysisLevel !== recordedLevel ||
    (baseline.scopeConfirmed === true) !== scopeConfirmed || baseline.excelProvenance !== excelProvenance;

  const persist = useCallback(async () => {
    if (writing.current || saveStatus === 'conflict') return;
    if (!isPabonSession(snapshot)) {
      setSaveStatus('error');
      return;
    }
    writing.current = true;
    setSaveStatus('busy');
    try {
      const next = await pabonWorkspace.write(revision, snapshot);
      setRevision(next);
      setBaseline(snapshot);
      setSaveStatus('idle');
    } catch (error) {
      setSaveStatus(error instanceof WorkspaceConflict ? 'conflict' : 'error');
    } finally {
      writing.current = false;
    }
  }, [revision, saveStatus, snapshot]);

  useEffect(() => {
    if (!dirty || saveStatus !== 'idle') return;
    const timer = window.setTimeout(() => void persist(), 350);
    return () => window.clearTimeout(timer);
  }, [dirty, saveStatus, persist]);

  useEffect(() => {
    if (saveStatus !== 'conflict') return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Clear the previous failure before queueing a fresh draft save.
    setDraftFailed(false);
    draftQueue.current = draftQueue.current.then(async () => {
      if (!active) return;
      try {
        if (!isPabonSession(snapshot)) throw new Error('Invalid draft');
        const id = draftId.current ??= crypto.randomUUID();
        await pabonWorkspace.saveDraft(id, revision, snapshot);
        if (active) setDraftSaved(snapshot);
      } catch {
        if (active) setDraftFailed(true);
      }
    });
    return () => { active = false; };
  }, [revision, saveStatus, snapshot, draftAttempt]);

  useEffect(() => {
    if ((!dirty && saveStatus !== 'busy') || (saveStatus === 'conflict' && draftSaved === snapshot)) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, saveStatus, draftSaved, snapshot]);

  const cutoffs = computeCutoffs(wards);
  const classifiedWards = classifyAll(wards, cutoffs);
  const summary = summarize(wards);
  const text = (fa: string, en: string) => isPersian ? fa : en;
  const number = new Intl.NumberFormat(isPersian ? 'fa-IR' : 'en');
  const hasCurrentRows = wards.length > 0;
  const hasData = wards.length > 0 && (!rawProject || rawSource !== null);
  const canCompare = hasData && wards.length > 1;
  const comparisonReady = scopeConfirmed && canCompare;
  const waiting = text('در انتظار داده', 'Waiting for data');
  const singleUnit = text('گروه تک‌واحدی؛ مقایسهٔ بین واحدها ممکن نیست', 'Single-unit group; no between-unit comparison');
  const steps = [
    {
      title: text('تعریف دامنهٔ تحلیل', 'Define the analysis scope'),
      description: text('سطح مقایسه و دورهٔ گزارش را مشخص کنید.', 'Set the comparison level and reporting period.'),
      status: `${analysisLevel === 'hospital' ? text('سطح بیمارستان', 'Hospital level') : text('سطح بخش', 'Ward level')} · ${number.format(periodDays)} ${text('روز', 'days')}`,
    },
    {
      title: text('ورود و بررسی داده‌ها', 'Enter and review data'),
      description: text('داده‌ها را دستی یا از اکسل وارد کنید و در صورت نیاز گروه مقایسه را انتخاب کنید.', 'Enter data manually or from Excel and select a comparison group if needed.'),
      status: hasCurrentRows
        ? text('داده‌های تحلیل فعلی موجودند', 'Current analysis data available')
        : rawProject ? text('در انتظار دادهٔ معتبر یا انتخاب گروه', 'Waiting for valid data or group selection') : waiting,
    },
    {
      title: text('آماده‌سازی شاخص‌ها', 'Prepare indicators'),
      description: text('شاخص‌ها از دادهٔ خام محاسبه می‌شوند یا از مقادیر آماده خوانده می‌شوند.', 'Indicators are calculated from raw data or taken from supplied values.'),
      status: hasData ? text('شاخص‌ها آماده‌اند', 'Indicators ready') : text('در انتظار داده', 'Waiting for data'),
    },
    {
      title: text('تعیین مرزها و جای‌گذاری', 'Set cutoffs and position units'),
      description: text('جایگاه هر واحد نسبت به میانگین اشغال و گردش تختِ گروه مشخص می‌شود.', 'Units are positioned relative to the group means for bed occupancy and turnover.'),
      status: canCompare
        ? scopeConfirmed ? text('جایگاه واحدها مشخص است', 'Units positioned') : text('محاسبه شده؛ دامنه هنوز تأیید نشده است', 'Calculated; scope not yet confirmed')
        : hasData ? singleUnit : text('در انتظار داده', 'Waiting for data'),
    },
    {
      title: comparisonReady
        ? text('نتایج برای تفسیر آماده‌اند', 'Results ready for interpretation')
        : text('تفسیر نتیجه', 'Interpret results'),
      description: text('نمودار و ربع‌ها را با توجه به نوع خدمت و شرایط هر واحد تفسیر کنید.', 'Interpret the plot and quadrants in the context of each unit and its services.'),
      status: comparisonReady
        ? text('نمودار و نکات تفسیری ابزار در دسترس‌اند', 'The plot and the tool’s interpretation notes are available')
        : canCompare ? text('در انتظار تأیید دامنه', 'Waiting for scope confirmation')
          : hasData ? singleUnit : text('در انتظار نتیجهٔ مقایسه', 'Waiting for comparison results'),
    },
  ];

  // Stage 2 tracks rows in the current data table, not the selected tab or user review.
  const completed = [scopeConfirmed, scopeConfirmed && hasCurrentRows, scopeConfirmed && hasData, comparisonReady, comparisonReady];
  const currentStep = completed.indexOf(false);
  const progressColor = 'border-blue-700 dark:border-blue-500';
  const readyColor = 'border-emerald-600 dark:border-emerald-400';

  return (
    <AnalysisLevelContext.Provider value={analysisLevel}>
    {progressHost && createPortal(
      <section aria-labelledby="pabon-progress-title" className="panel space-y-4">
        <h2 id="pabon-progress-title" className="text-lg font-bold">
          {text('مسیر تحلیل پابن–لاسو', 'Pabón–Lasso analysis workflow')}
        </h2>
        <ol className="grid gap-4 lg:grid-cols-5">
          {steps.map(({ title, description, status }, index) => (
            <li key={index} aria-current={currentStep === index ? 'step' : undefined} className="relative min-w-0 ps-11 lg:ps-0">
              {index < steps.length - 1 && (
                <span aria-hidden="true" className={`absolute start-4 top-8 h-[calc(100%-1rem)] border-s-2 lg:start-8 lg:top-4 lg:h-0 lg:w-[calc(100%-1rem)] lg:border-s-0 lg:border-t-2 ${completed[index] && completed[index + 1] ? progressColor : completed[index] && currentStep === index + 1 ? readyColor : 'border-[var(--color-line)]'}`} />
              )}
              <span aria-hidden="true" className={`absolute start-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold lg:relative ${completed[index]
                ? `${progressColor} bg-blue-700 text-white dark:bg-blue-500 dark:text-slate-950`
                : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} ${currentStep === index ? 'z-10 ring-2 ring-blue-300 dark:ring-blue-400' : ''}`}>
                {number.format(index + 1)}
              </span>
              <h3 className="text-sm font-bold lg:mt-2">{title}</h3>
              <p className="mt-1 text-xs leading-6 text-[var(--color-muted)]">{description}</p>
              <p className="mt-1 break-words text-xs font-semibold">
                {currentStep === index && <span className="text-blue-800 dark:text-blue-300">{text('مرحلهٔ جاری:', 'Current step:')}{' '}</span>}
                <bdi className={completed[index] ? 'text-blue-800 dark:text-blue-300' : undefined}>{status}</bdi>
              </p>
            </li>
          ))}
        </ol>
      </section>,
      progressHost,
    )}
    <div
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={`bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-8 ${
        isPersian ? 'font-fa' : 'font-sans'
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <fieldset className="m-0 min-w-0 space-y-8 border-0 p-0">
        <AnalysisLevelPanel
          value={analysisLevel}
          onChange={changeLevel}
          rowCount={wards.length}
          dataOrigin={dataOrigin}
          legacySession={legacySession}
          onConfirmCurrent={scopeConfirmed ? undefined : confirmScope}
        />

        {(saveStatus === 'conflict' || saveStatus === 'error') && (
          <div role="alert" className="rounded-lg border border-amber-200 px-3 py-2 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:text-amber-200">
            {saveStatus === 'conflict'
              ? (isPersian ? 'نسخهٔ مرورگر در تب دیگری تغییر کرده است. ویرایش‌های این صفحه ثبت نشده‌اند و هنوز همین‌جا هستند.' : 'Another tab changed the browser copy. Your unsaved edits are still on this page.')
              : (isPersian ? 'ثبت ویرایش‌ها ممکن نشد. داده‌ها هنوز روی همین صفحه در دسترس‌اند.' : 'Could not save the edits. Your data is still available on this page.')}
            {saveStatus === 'conflict' && (draftSaved === snapshot
              ? <p>{isPersian ? 'یک نسخهٔ پشتیبان جداگانه ذخیره شد. تحلیل ذخیره‌شده تغییر نکرد.' : 'A separate backup was saved. The saved analysis did not change.'}</p>
              : draftFailed ? <p>{isPersian ? 'ثبت پیش‌نویس ممکن نشد. فعلاً این تب را نبندید.' : 'Could not save the draft. Keep this tab open.'}{' '}
                <button type="button" className="underline" onClick={() => setDraftAttempt(n => n + 1)}>{isPersian ? 'تلاش دوباره' : 'Retry'}</button></p>
              : <p>{isPersian ? 'در حال ثبت پیش‌نویس…' : 'Saving a separate draft…'}</p>)}
            {saveStatus === 'error' && dirty && (
              <button type="button" className="ms-2 underline underline-offset-4" onClick={() => void persist()}>
                {isPersian ? 'تلاش دوباره' : 'Retry'}
              </button>
            )}
          </div>
        )}

        <DataEntryPanel
          wards={wards}
          showSample={false}
          onChange={changeWards}
          dataOrigin={dataOrigin}
          periodDays={periodDays}
          onPeriodDaysChange={changePeriod}
          initialEntrySource={readUiPreference(PABON_ENTRY_KEY) === 'excel' ? 'excel' : 'manual'}
          onEntrySourceChange={(source: EntrySource) => writeUiPreference(PABON_ENTRY_KEY, source)}
          excel={onApplied => <ExcelPanel
            fa={isPersian}
            session={{ version: 1, wards, periodDays, analysisLevel, dataOrigin }}
            locked={dirty || saveStatus !== 'idle'}
            startRaw={() => {
              setLegacySession(false);
              setRawProject(true);
              updateRawSource(null);
              setWards([]);
              setDataOrigin('user');
              onApplied();
            }}
            updateRaw={next => {
              setRawProject(true);
              updateRawSource(next?.source ?? null);
              setWards(next?.wards ?? []);
              if (next?.days !== undefined) changePeriod(next.days);
              setDataOrigin('user');
              onApplied();
            }}
            apply={next => {
              if (writing.current || dirty || saveStatus !== 'idle') return false;
              setScopeConfirmed(false);
              setLegacySession(false);
              setRawProject(false);
              updateRawSource(null);
              setWards(next.wards);
              setPeriodDays(next.periodDays);
              setAnalysisLevel(next.analysisLevel);
              setDataOrigin(next.dataOrigin);
              onApplied();
              return true;
            }} />}
        />

        {(!rawProject || wards.length > 0) && <section id="pabon-results" tabIndex={-1} className="scroll-mt-6 space-y-8" aria-labelledby="pabon-results-heading">
        <h2 id="pabon-results-heading" className="text-2xl font-bold">{isPersian ? 'نتایج تحلیل' : 'Analysis results'}</h2>
        {wards.length > 0 && excelProvenance && <p className="text-sm">{isPersian ? 'منبع داده:' : 'Data source:'}{' '}
          <bdi>{[excelProvenance.file, excelProvenance.sheet, excelProvenance.group].filter(Boolean).join(' · ')}</bdi>
          {' · '}{periodDays} {isPersian ? 'روز' : 'days'}
        </p>}
        <KpiSummary
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />

        <BenchmarkPlot
          wordReport={{ wards, days: periodDays, sample: dataOrigin === 'sample' || rawSource?.educational === true, wardLevel: analysisLevel === 'ward', source: rawSource }}
          dataOrigin={dataOrigin}
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />

        <QuadrantLegend
          counts={summary.quadrantCounts}
          total={wards.length}
        />

        <RecommendationsPanel
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />
        </section>}
        </fieldset>
      </div>
    </div>
    </AnalysisLevelContext.Provider>
  );
}

function ToolPageContent() {
  const { toolId } = useParams<{ toolId: string }>();
  const { isPersian } = useLanguage();

  const language = isPersian ? 'fa' : 'en';
  const tool = findTool(toolId);
  const [path, setPath] = useState<ToolPath>(() => {
    const saved = readUiPreference(PABON_PATH_KEY);
    return saved === 'analysis' || saved === 'practice' ? saved : null;
  });
  const [visited, setVisited] = useState(() => ({ practice: path === 'practice', analysis: path === 'analysis' }));
  const t = (fa: string, en: string) => isPersian ? fa : en;
  const pathHeading = useRef<HTMLHeadingElement>(null);
  const [progressHost, setProgressHost] = useState<HTMLDivElement | null>(null);
  const focusPath = useRef(false);
  useEffect(() => {
    if (!focusPath.current) return;
    focusPath.current = false;
    pathHeading.current?.focus();
  }, [path]);
  const choosePath = (next: typeof path) => {
    if (next) setVisited(current => ({ ...current, [next]: true }));
    focusPath.current = true;
    writeUiPreference(PABON_PATH_KEY, next);
    setPath(next);
  };

  const copy = isPersian
    ? {
        notFound: 'ابزار مورد نظر یافت نشد.',
        backToHome: 'بازگشت به خانه',
        planned: 'برنامه‌ریزی‌شده',
        developing: 'در حال توسعه',
        implemented: 'پیاده‌سازی‌شده',
        purpose: 'هدف ابزار',
        theory: 'مبنای روش‌شناختیِ طراحی',
        deliverable: 'خروجی مورد انتظار',
        plannedNotice:
          'این صفحه معرفیِ طرح ابزار است. قابلیت‌های زیر اهداف طراحی هستند و هنوز به‌عنوان امکانات عملیاتی ارائه نشده‌اند.',
        developmentNotice:
          'این ابزار در حال توسعه است. قابلیت‌های زیر اهداف طراحی هستند و نسخهٔ عملیاتی آن هنوز در این صفحه ارائه نشده است.',
        unavailable:
          'رابط عملیاتی این ابزار هنوز در این صفحه ارائه نشده است.',
      }
    : {
        notFound: 'The requested tool was not found.',
        backToHome: 'Back to home',
        planned: 'Planned',
        developing: 'In development',
        implemented: 'Implemented',
        purpose: 'Purpose',
        theory: 'Proposed methodological basis',
        deliverable: 'Expected output',
        plannedNotice:
          'This page describes a planned tool. The capabilities below are design goals, not currently available operational features.',
        developmentNotice:
          'This tool is in development. The capabilities below are design goals; an operational version is not yet provided on this page.',
        unavailable:
          'The operational interface for this tool is not yet provided on this page.',
      };

  const homeLink = (
    <Link
      to={`/${language}/`}
      className="inline-flex items-center rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600"
    >
      {copy.backToHome}
    </Link>
  );

  if (!tool) {
    return (
      <main
        lang={language}
        dir={isPersian ? 'rtl' : 'ltr'}
        className={`space-y-6 bg-slate-50 p-6 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-12 ${
          isPersian ? 'font-fa' : 'font-sans'
        }`}
      >
        <h1 className="text-2xl font-bold">{copy.notFound}</h1>
        {homeLink}
      </main>
    );
  }

  const title = isPersian ? tool.titleFa : tool.titleEn;
  const category = isPersian ? tool.categoryFa : tool.categoryEn;

  const sections = [
    {
      heading: copy.purpose,
      text: isPersian ? tool.purposeFa : tool.purposeEn,
    },
    {
      heading: copy.theory,
      text: isPersian ? tool.theoryFa : tool.theoryEn,
    },
    {
      heading: copy.deliverable,
      text: isPersian ? tool.deliverableFa : tool.deliverableEn,
    },
  ];

  const stage = tool.lifecycle.stage;

  const statusLabel =
    stage === 'implemented'
      ? copy.implemented
      : stage === 'in-development'
        ? copy.developing
        : copy.planned;

  const hasWorkspace =
    tool.id === 'pabon-lasso' && stage === 'implemented';

  const introductionNotice =
    stage === 'planned'
      ? copy.plannedNotice
      : stage === 'in-development'
        ? copy.developmentNotice
        : null;

  return (
    <main
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={`bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        isPersian ? 'font-fa' : 'font-sans'
      }`}
    >
      <div className="px-4 py-8 sm:px-8">
        <div className="relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-sky-50 shadow-sm dark:border-slate-800 dark:from-emerald-950 dark:via-slate-900 dark:to-slate-950">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.045] dark:opacity-[0.07]"
            style={{
              backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="space-y-6 p-5 sm:p-8 lg:p-10">
        <nav aria-label={isPersian ? 'بازگشت' : 'Return navigation'}>
          {homeLink}
        </nav>

        <header className={`space-y-3 ${hasWorkspace ? 'text-center' : ''}`}>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {category}
          </p>

          <h1 className="text-2xl font-bold sm:text-3xl">
            {title}
          </h1>

          {!hasWorkspace && <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${stage === 'implemented' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
            {statusLabel}
          </span>}
        </header>

        {introductionNotice && (
          <p
            className={`rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-7 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100 ${
              isPersian ? 'text-justify' : 'text-left'
            }`}
          >
            {introductionNotice}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {sections.map((section, index) => (
            <section
              key={section.heading}
              className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900/95 sm:p-6"
            >
              <span aria-hidden="true" className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  {index === 0 ? <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></> : index === 1 ? <><path d="M5 3v18h16M9 16l4-5 4 2 4-7" /></> : <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>}
                </svg>
              </span>
              <h2 className="text-base font-bold">
                {section.heading}
              </h2>

              <p
                className={`mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300 ${
                  isPersian ? 'text-justify' : 'text-left'
                }`}
              >
                {section.text}
              </p>
            </section>
          ))}
        </div>

        {hasWorkspace && <div className="text-center">
          <button
            type="button"
            className="text-sm font-semibold underline underline-offset-4"
            onClick={() => {
              const heading = pathHeading.current;
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: 'start' });
            }}
          >
            {t('رفتن به انتخاب مسیر', 'Skip to path selection')}
          </button>
        </div>}

        {stage === 'implemented' && !hasWorkspace && (
          <p
            className={`text-sm leading-7 ${
              isPersian ? 'text-justify' : 'text-left'
            }`}
          >
            {copy.unavailable}
          </p>
        )}
          </div>
        </div>
      </div>

      {hasWorkspace && <div className="mx-auto max-w-7xl space-y-8 px-4 pb-8 sm:px-8">
        <PabonGuide />
        {path === 'analysis' && <div ref={setProgressHost} className="empty:hidden" />}
        <section className="space-y-4" aria-labelledby="pabon-path">
          <h2 id="pabon-path" ref={pathHeading} tabIndex={-1} className="scroll-mt-6 text-2xl font-bold">
            {path === 'practice' ? t('یادگیری و تمرین', 'Learn and practice') : path === 'analysis'
              ? t('تحلیل داده‌های من', 'Analyze my data') : t('با ابزار چه کاری می‌خواهید انجام دهید؟', 'What would you like to do?')}
          </h2>
          {path === null ? <div className="grid gap-4 md:grid-cols-2">
            <div className="panel flex flex-col items-start gap-3">
              <h3 className="text-lg font-bold">{t('یادگیری و تمرین', 'Learn and practice')}</h3>
              <p className="flex-1">{t('با داده‌های فرضی، محاسبهٔ شاخص‌ها و تغییر جای نقاط روی نمودار را تجربه کنید.', 'Use synthetic data to explore how indicators are calculated and how points move on the chart.')}</p>
              <button type="button" className="rounded-lg border px-4 py-2 font-semibold" onClick={() => choosePath('practice')}>{t('شروع یادگیری و تمرین', 'Start learning and practicing')}</button>
            </div>
            <div className="panel flex flex-col items-start gap-3">
              <h3 className="text-lg font-bold">{t('تحلیل داده‌های من', 'Analyze my data')}</h3>
              <p className="flex-1">{t('داده‌های خود را وارد و بررسی کنید و جدول و نمودار بگیرید.', 'Enter and validate your data, then view and export results.')}</p>
              <button type="button" className="rounded-lg border px-4 py-2 font-semibold" onClick={() => choosePath('analysis')}>{t('ورود به تحلیل داده‌های من', 'Open my analysis')}</button>
            </div>
          </div> : <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => choosePath(null)}>{t('تغییر مسیر', 'Change path')}</button>}
        </section>
        {visited.practice && <div hidden={path !== 'practice'}><PabonPractice /></div>}
        {visited.analysis && <div hidden={path !== 'analysis'}><PabonLassoWorkspace progressHost={progressHost} /></div>}
      </div>}
    </main>
  );
}

export default function ToolPage() {
  const { language, isPersian } = useLanguage();

  return (
    <div
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        isPersian ? 'font-fa' : 'font-sans'
      }`}
    >
      <SiteHeader compact />
      <ToolPageContent />
      <SiteFooter />
    </div>
  );
}

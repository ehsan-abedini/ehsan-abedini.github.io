import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { useLanguage } from '../../../i18n/useLanguage';
import { SiteHeader } from '../../../components/layout/Header/SiteHeader';
import { SiteFooter } from '../../../components/layout/Footer/SiteFooter';

import { findTool } from '../tool-registry';

import {
  PabonHeader,
  DataEntryPanel,
  KpiSummary,
  BenchmarkPlot,
  QuadrantLegend,
  RecommendationsPanel,
  SAMPLE_WARDS,
  classifyAll,
  summarize,
  computeCutoffs,
} from '../pabon-lasso';

import type { WardRecord } from '../pabon-lasso';

import PabonGuide from '../pabon-lasso/components/PabonGuide';
import { isDataOrigin, nextDataOrigin } from '../pabon-lasso/lib/dataOrigin';
import type { DataOrigin } from '../pabon-lasso/lib/dataOrigin';
import { AnalysisLevelContext, isAnalysisLevel } from '../pabon-lasso/lib/analysisLevel';
import type { AnalysisLevel } from '../pabon-lasso/lib/analysisLevel';
import AnalysisLevelPanel from '../pabon-lasso/components/AnalysisLevelPanel';

// Keep the current key so existing session data remains accessible.
const PABON_SESSION_KEY = 'GAPGPTMASKTOKENx66q5q3g02mX0X';

interface PabonSession {
  version: 1;
  periodDays: number;
  wards: WardRecord[];
  dataOrigin?: DataOrigin;
  analysisLevel?: AnalysisLevel;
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
    (value.analysisLevel === undefined || isAnalysisLevel(value.analysisLevel))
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
    wards: SAMPLE_WARDS,
    dataOrigin: 'sample',
    analysisLevel: 'ward',
  };
}

function PabonLassoWorkspace() {
  const { language, isPersian } = useLanguage();

  const [initialSession] = useState<PabonSession>(loadPabonSession);

  const [periodDays, setPeriodDays] = useState<number>(
    initialSession.periodDays,
  );

  const [wards, setWards] = useState<WardRecord[]>(
    initialSession.wards,
  );

  const [analysisLevel, setAnalysisLevel] = useState<AnalysisLevel>(initialSession.analysisLevel ?? 'ward');
  const [dataOrigin, setDataOrigin] = useState<DataOrigin>(initialSession.dataOrigin ?? 'unknown');
  const [sessionSaveFailed, setSessionSaveFailed] = useState(false);

  const changeWards = (nextWards: WardRecord[], explicitOrigin?: DataOrigin) => {
    setWards(nextWards);
    if (explicitOrigin === 'sample') setAnalysisLevel('ward');
    setDataOrigin(current => nextDataOrigin(current, nextWards.length, explicitOrigin));
  };

  useEffect(() => {
    const session: PabonSession = {
      version: 1,
      periodDays,
      wards,
      dataOrigin,
      analysisLevel,
    };

    try {
      if (!isPabonSession(session)) {
        setSessionSaveFailed(true);
        return;
      }

      window.sessionStorage.setItem(
        PABON_SESSION_KEY,
        JSON.stringify(session),
      );

      setSessionSaveFailed(false);
    } catch {
      // Editing and calculations remain available if saving fails.
      setSessionSaveFailed(true);
    }
  }, [periodDays, wards, dataOrigin, analysisLevel]);

  const cutoffs = computeCutoffs(wards);
  const classifiedWards = classifyAll(wards, cutoffs);
  const summary = summarize(wards);

  return (
    <AnalysisLevelContext.Provider value={analysisLevel}>
    <div
      lang={language}
      dir={isPersian ? 'rtl' : 'ltr'}
      className={`bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-8 ${
        isPersian ? 'font-fa' : 'font-sans'
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <PabonHeader />

        {sessionSaveFailed && (
          <p
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-7 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
          >
            {isPersian
              ? 'تغییرات فعلی در حافظهٔ جلسه ذخیره نشده‌اند. ابزار همچنان قابل استفاده است، اما ممکن است پس از رفرش این تغییرات از دست بروند.'
              : 'The current changes have not been saved to session storage. The tool remains usable, but these changes may be lost after a refresh.'}
          </p>
        )}

        <AnalysisLevelPanel
          value={analysisLevel}
          onChange={setAnalysisLevel}
          rowCount={wards.length}
          dataOrigin={dataOrigin}
          legacySession={initialSession.analysisLevel === undefined}
        />

        <PabonGuide />

        <DataEntryPanel
          wards={wards}
          onChange={changeWards}
          dataOrigin={dataOrigin}
          periodDays={periodDays}
          onPeriodDaysChange={setPeriodDays}
        />

        <KpiSummary
          wards={classifiedWards}
          cutoffs={cutoffs}
          periodDays={periodDays}
        />

        <BenchmarkPlot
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
        validationNotice:
          'پیاده‌سازی این ابزار موجود است؛ تأیید اعتبارسنجی علمی و محاسباتی آن در این فرایند هنوز ثبت نشده است.',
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
        validationNotice:
          'An implementation is available; scientific and computational validation has not yet been confirmed in this review process.',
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

        <header className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {category}
          </p>

          <h1 className="text-2xl font-bold sm:text-3xl">
            {title}
          </h1>

          <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${stage === 'implemented' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
            {statusLabel}
          </span>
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

        {hasWorkspace && tool.lifecycle.validation === 'pending' && (
          <p
            className={`rounded-xl border border-slate-200 bg-slate-50/95 px-4 py-3 text-sm leading-7 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 ${
              isPersian ? 'text-justify' : 'text-left'
            }`}
          >
            {copy.validationNotice}
          </p>
        )}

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

      {hasWorkspace && <PabonLassoWorkspace />}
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

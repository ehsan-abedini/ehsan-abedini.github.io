import { lazy, Suspense } from 'react';
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import App from '../App';
import ToolPage from '../features/toolbox/pages/ToolPage';

import { LanguageProvider } from '../i18n/LanguageProvider';
import { useLanguage } from '../i18n/useLanguage';
import { LANGUAGES } from '../i18n/types';
import type { Language } from '../i18n/types';

// No operational route or computation bundle in a public build until release review.
const SizerPreview = import.meta.env.DEV
  ? lazy(() => import('../features/toolbox/sample-sizer/SampleSizerWorkspace'))
  : null;

function LanguageLayout({ language }: { language: Language }) {
  return (
    <LanguageProvider language={language}>
      <Outlet />
    </LanguageProvider>
  );
}

function LegacyToolRedirect() {
  const { pathname, search, hash } = useLocation();

  return (
    <Navigate
      to={`/en${pathname}${search}${hash}`}
      replace
    />
  );
}

function RootRedirect() {
  const { search, hash } = useLocation();

  return <Navigate to={`/en/${search}${hash}`} replace />;
}

function LocalizedNotFound() {
  const { language, isPersian, t } = useLanguage();

  return (
    <main
      className={`mx-auto max-w-3xl px-6 py-16 ${
        isPersian ? 'font-fa' : ''
      }`}
    >
      <h1 className="text-2xl font-semibold">
        {t.common.pageNotFound}
      </h1>

      <Link
        to={`/${language}/`}
        className="mt-6 inline-block text-emerald-800 underline"
      >
        {t.common.backToHome}
      </Link>
    </main>
  );
}

function UnknownRoute() {
  return (
    <main lang="en" dir="ltr" className="px-6 py-16 text-left">
      <h1 className="text-2xl font-semibold">Page not found</h1>

      <Link
        to="/en/"
        className="mt-6 inline-block text-emerald-800 underline"
      >
        Back to home
      </Link>
    </main>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route
        path="/research-tools/:toolId"
        element={<LegacyToolRedirect />}
      />

      {LANGUAGES.map((language) => (
        <Route
          key={language}
          path={`/${language}`}
          element={<LanguageLayout language={language} />}
        >
          <Route index element={<App />} />

          {SizerPreview && (
            <Route path="research-tools/sample-sizer" element={
              <Suspense fallback={<p role="status">{language === 'fa' ? 'در حال بارگذاری…' : 'Loading…'}</p>}>
                <SizerPreview />
              </Suspense>
            } />
          )}
          <Route
            path="research-tools/:toolId"
            element={<ToolPage />}
          />

          <Route path="*" element={<LocalizedNotFound />} />
        </Route>
      ))}

      <Route path="*" element={<UnknownRoute />} />
    </Routes>
  );
}

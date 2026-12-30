import { LoaderCircle } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';

// تقسيم الصفحات لحزم منفصلة: الصفحة الرئيسية تفتح أسرع، وكل صفحة تتحمّل أول ما تفتحها
const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Library = lazy(() => import('./pages/Library').then((m) => ({ default: m.Library })));
const PromptDetail = lazy(() =>
  import('./pages/PromptDetail').then((m) => ({ default: m.PromptDetail })),
);
const Playbooks = lazy(() => import('./pages/Playbooks').then((m) => ({ default: m.Playbooks })));
const PlaybookDetail = lazy(() =>
  import('./pages/PlaybookDetail').then((m) => ({ default: m.PlaybookDetail })),
);
const Favorites = lazy(() => import('./pages/Favorites').then((m) => ({ default: m.Favorites })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-muted"
    >
      <LoaderCircle size={26} className="animate-spin text-primary" />
      <span className="text-xs">جاري التحميل...</span>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <Home />
                </Suspense>
              }
            />
            <Route
              path="library"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Library />
                </Suspense>
              }
            />
            <Route
              path="prompt/:promptId"
              element={
                <Suspense fallback={<PageLoader />}>
                  <PromptDetail />
                </Suspense>
              }
            />
            <Route
              path="playbooks"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Playbooks />
                </Suspense>
              }
            />
            <Route
              path="playbook/:playbookId"
              element={
                <Suspense fallback={<PageLoader />}>
                  <PlaybookDetail />
                </Suspense>
              }
            />
            <Route
              path="favorites"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Favorites />
                </Suspense>
              }
            />
            <Route
              path="settings"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Settings />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <Suspense fallback={<PageLoader />}>
                  <NotFound />
                </Suspense>
              }
            />
          </Route>
        </Routes>
        </HashRouter>
      </AppProvider>
    </ThemeProvider>
  );
}

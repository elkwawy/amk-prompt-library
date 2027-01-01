import { AnimatePresence, motion } from 'framer-motion';
import { TriangleAlert, X } from 'lucide-react';
import { useEffect, type MouseEvent } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CommandPalette } from './CommandPalette';
import { Sidebar } from './Sidebar';
import { SpecialtyStrip } from './SpecialtyStrip';
import { Topbar } from './Topbar';

export function Layout() {
  const {
    paletteOpen,
    setPaletteOpen,
    navOpen,
    setNavOpen,
    storageError,
    dismissStorageError,
  } = useApp();
  const location = useLocation();

  const handleSkipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    // منع تغيير الـ hash (HashRouter) والقفز مباشرة لمنطقة المحتوى
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  };

  // غلق القائمة الجانبية والـ palette مع أي تنقل
  useEffect(() => {
    setNavOpen(false);
    setPaletteOpen(false);
  }, [location.pathname, location.search, setNavOpen, setPaletteOpen]);

  // الرجوع لأعلى الصفحة عند تغيير المسار
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // اختصار Ctrl/Cmd + K لفتح البحث السريع
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paletteOpen, setPaletteOpen]);

  // قفل تمرير الصفحة وقت فتح قائمة الموبايل
  useEffect(() => {
    if (!navOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [navOpen]);

  return (
    <div className="flex min-h-screen">
      <a href="#main-content" className="skip-link" onClick={handleSkipToContent}>
        تخطَّ إلى المحتوى الرئيسي
      </a>

      {/* السايدبار الثابت على الشاشات الكبيرة */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-e border-border/60 bg-card/30 backdrop-blur-xl lg:block">
        <Sidebar />
      </aside>

      {/* درج الموبايل */}
      <AnimatePresence>
        {navOpen && (
          <>
            <motion.div
              key="nav-overlay"
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavOpen(false)}
            />
            <motion.aside
              key="nav-drawer"
              className="fixed inset-y-0 start-0 z-50 w-[19rem] max-w-[86vw] border-e border-border bg-background/95 shadow-2xl backdrop-blur-2xl lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <Sidebar onNavigate={() => setNavOpen(false)} onClose={() => setNavOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <div className="border-b border-border/60 bg-background/40 lg:hidden">
          <SpecialtyStrip />
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 focus:outline-none sm:px-6 lg:px-8 lg:pt-8"
        >
          <Outlet />
        </main>

        <footer className="border-t border-border/60 px-4 py-6 text-center text-[11px] leading-6 text-muted sm:px-6 lg:px-8">
          <p>
            <span dir="ltr" className="font-semibold text-foreground/80">
              AMK Prompt Library
            </span>{' '}
            — مكتبة برومبتات عملية للمطورين والمسوّقين · اتعملت بعناية لأحمد الكواوي
          </p>
        </footer>
      </div>

      {storageError && (
        <div
          role="alert"
          className="fixed inset-x-0 bottom-4 z-[60] mx-auto flex w-[min(92vw,30rem)] items-start gap-2.5 rounded-2xl border border-amber-400/45 bg-card p-3.5 text-xs leading-6 shadow-2xl"
        >
          <TriangleAlert size={16} className="mt-1 shrink-0 text-amber-500" />
          <p className="flex-1">
            تعذّر حفظ بياناتك محليًا (التخزين ممتلئ أو محظور في المتصفح). الموقع شغّال، لكن المفضلة
            والمستورد وتقدم المسارات مش هيتحفظوا بعد إغلاق الصفحة.
          </p>
          <button
            type="button"
            onClick={dismissStorageError}
            className="icon-btn h-7 w-7 shrink-0"
            aria-label="إغلاق التنبيه"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <CommandPalette />
    </div>
  );
}

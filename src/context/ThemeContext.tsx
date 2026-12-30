import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { STORAGE_KEYS } from '../lib/storage';
import type { Theme } from '../types';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_COLOR: Record<Theme, string> = {
  dark: '#05070f',
  light: '#f5f6fc',
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

function readInitialTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** تطبيق الثيم على الـ DOM مباشرة (متزامن قبل الرسم) */
function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLOR[theme]);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * مزوّد الثيم:
 * - التبديل بيستخدم View Transitions API عشان يعمل كشف دائري من مكان الزرار
 *   (snapshot للقديم والجديد + تحريك clip-path على الـ GPU) بدون أي وميض أو
 *   إعادة رسم تقيلة للصفحة.
 * - لو المتصفح مش داعم أو المستخدم مفعّل تقليل الحركة: فيه fallback بـ crossfade
 *   قصير، أو تبديل فوري.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const transitioning = useRef(false);
  const releaseTimer = useRef<number | null>(null);

  // نطبّق الثيم قبل الرسم الأول لأي تغيير في الحالة
  useLayoutEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      /* التخزين محظور — نتجاهل */
    }
  }, [theme]);

  useEffect(
    () => () => {
      if (releaseTimer.current) window.clearTimeout(releaseTimer.current);
      const root = document.documentElement;
      root.classList.remove('theme-fade');
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
      root.style.removeProperty('--theme-r');
    },
    [],
  );

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    if (transitioning.current) return;

    const root = document.documentElement;
    const next: Theme = root.classList.contains('dark') ? 'light' : 'dark';
    const reduced = prefersReducedMotion();

    // تقليل الحركة: تبديل فوري بدون أنيميشن
    if (reduced) {
      flushSync(() => setTheme(next));
      return;
    }

    const startViewTransition = (document as ViewTransitionDocument).startViewTransition;

    const release = () => {
      if (releaseTimer.current) {
        window.clearTimeout(releaseTimer.current);
        releaseTimer.current = null;
      }
      transitioning.current = false;
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
      root.style.removeProperty('--theme-r');
    };

    if (typeof startViewTransition === 'function') {
      const x = origin?.x ?? window.innerWidth - 48;
      const y = origin?.y ?? 40;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      root.style.setProperty('--theme-x', `${x}px`);
      root.style.setProperty('--theme-y', `${y}px`);
      root.style.setProperty('--theme-r', `${radius}px`);
      transitioning.current = true;

      try {
        const transition = startViewTransition.call(document, () => {
          flushSync(() => setTheme(next));
        });
        transition.finished.then(release, release);
        // شبكة أمان لو الـ transition اتعلّق لأي سبب
        releaseTimer.current = window.setTimeout(release, 1500);
      } catch {
        release();
        flushSync(() => setTheme(next));
      }
      return;
    }

    // Fallback: crossfade قصير لكل الألوان
    transitioning.current = true;
    root.classList.add('theme-fade');
    flushSync(() => setTheme(next));
    releaseTimer.current = window.setTimeout(() => {
      root.classList.remove('theme-fade');
      release();
    }, 360);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

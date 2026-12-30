import { Menu, Moon, Search, Settings, Sun } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

export function Topbar() {
  const { setNavOpen, setPaletteOpen } = useApp();
  const { theme, toggleTheme } = useTheme();
  const themeButtonRef = useRef<HTMLButtonElement>(null);

  const handleToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = themeButtonRef.current?.getBoundingClientRect();
    // لو التفعيل بالكيبورد إحداثيات الضغطة بتكون 0، فبنستخدم مركز الزرار
    const fromPointer = event.detail > 0;
    const x = fromPointer ? event.clientX : rect ? rect.left + rect.width / 2 : undefined;
    const y = fromPointer ? event.clientY : rect ? rect.top + rect.height / 2 : undefined;
    toggleTheme(x !== undefined && y !== undefined ? { x, y } : undefined);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          className="icon-btn lg:hidden"
          aria-label="فتح القائمة"
        >
          <Menu size={19} />
        </button>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="group flex h-10 max-w-xl flex-1 items-center gap-2.5 rounded-xl border border-border bg-card/60 px-3.5 text-sm text-muted transition-colors hover:border-primary/45 hover:bg-card2 hover:text-foreground"
          aria-label="بحث سريع"
        >
          <Search size={16} className="shrink-0 transition-colors group-hover:text-primary" />
          <span className="truncate">
            <span className="hidden sm:inline">ابحث عن برومبت، مسار، تخصص...</span>
            <span className="sm:hidden">ابحث...</span>
          </span>
          <span className="ms-auto hidden items-center gap-1 sm:inline-flex">
            <kbd className="kbd">Ctrl</kbd>
            <kbd className="kbd">K</kbd>
          </span>
        </button>

        <div className="ms-auto flex items-center gap-1.5">
          <button
            ref={themeButtonRef}
            type="button"
            onClick={handleToggleTheme}
            className="icon-btn relative overflow-hidden active:scale-90"
            aria-label={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            <span key={theme} className="theme-icon-in inline-flex">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </span>
          </button>
          <Link to="/settings" className="icon-btn" aria-label="الإعدادات" title="الإعدادات">
            <Settings size={17} />
          </Link>
        </div>
      </div>
    </header>
  );
}

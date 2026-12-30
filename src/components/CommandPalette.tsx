import { AnimatePresence, motion } from 'framer-motion';
import {
  CornerDownLeft,
  Heart,
  Home,
  Library,
  Route as RouteIcon,
  Search,
  Settings,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { SPECIALTIES, getSpecialty } from '../data/specialties';
import { getPlaybookIcon } from '../lib/playbookIcons';
import { cn, matchesTokens, tokenize } from '../lib/utils';
import { SpecialtyIcon } from './SpecialtyIcon';

interface PaletteItem {
  key: string;
  title: string;
  subtitle?: string;
  to: string;
  icon: ReactNode;
}

interface PaletteGroup {
  label: string;
  items: PaletteItem[];
}

const FEATURED_IDS = [
  'full-campaign-plan',
  'marketing-strategy',
  'system-design-blueprint',
  'component-architect',
  'database-schema-design',
  'system-prompt-writer',
];

const PAGES = [
  {
    to: '/',
    title: 'الرئيسية',
    subtitle: 'نظرة عامة على المكتبة',
    icon: <Home size={16} />,
    keywords: 'home الرئيسية',
  },
  {
    to: '/library',
    title: 'المكتبة',
    subtitle: 'تصفح كل البرومبتات',
    icon: <Library size={16} />,
    keywords: 'library المكتبة برومبتات',
  },
  {
    to: '/playbooks',
    title: 'المسارات',
    subtitle: 'برومبتات متسلسلة لهدف كامل',
    icon: <RouteIcon size={16} />,
    keywords: 'playbooks مسارات',
  },
  {
    to: '/favorites',
    title: 'المفضلة',
    subtitle: 'البرومبتات اللي حفظتها',
    icon: <Heart size={16} />,
    keywords: 'favorites المفضلة',
  },
  {
    to: '/settings',
    title: 'الإعدادات',
    subtitle: 'التصدير والاستيراد والبيانات المحلية',
    icon: <Settings size={16} />,
    keywords: 'settings الإعدادات',
  },
];

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, prompts, promptMap, playbooks } = useApp();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const navigate = useNavigate();

  const groups: PaletteGroup[] = useMemo(() => {
    const tokens = tokenize(query);
    const hasQuery = tokens.length > 0;
    const result: PaletteGroup[] = [];

    // البرومبتات
    let promptItems: PaletteItem[];
    if (hasQuery) {
      promptItems = prompts
        .filter((p) => {
          const specialty = getSpecialty(p.specialty);
          return matchesTokens(
            [p.title, p.description, p.tags.join(' '), specialty.label, specialty.en, p.specialty].join(' '),
            tokens,
          );
        })
        .slice(0, 8)
        .map((p) => ({
          key: `prompt-${p.id}`,
          title: p.title,
          subtitle: getSpecialty(p.specialty).label,
          to: `/prompt/${p.id}`,
          icon: <SpecialtyIcon id={p.specialty} size="sm" />,
        }));
    } else {
      const featured = FEATURED_IDS.map((id) => promptMap.get(id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      );
      const picks = featured.length ? featured : prompts.slice(0, 6);
      promptItems = picks.map((p) => ({
        key: `prompt-${p.id}`,
        title: p.title,
        subtitle: getSpecialty(p.specialty).label,
        to: `/prompt/${p.id}`,
        icon: <SpecialtyIcon id={p.specialty} size="sm" />,
      }));
    }
    if (promptItems.length) {
      result.push({ label: hasQuery ? 'البرومبتات' : 'برومبتات مقترحة', items: promptItems });
    }

    // المسارات
    const playbookItems = playbooks
      .filter((book) => matchesTokens([book.title, book.tagline, book.description].join(' '), tokens))
      .slice(0, hasQuery ? 5 : 5)
      .map((book) => {
        const Icon = getPlaybookIcon(book.icon);
        return {
          key: `playbook-${book.id}`,
          title: book.title,
          subtitle: book.tagline || `${book.steps.length} خطوات`,
          to: `/playbook/${book.id}`,
          icon: (
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border"
              style={{
                color: book.color,
                backgroundColor: `color-mix(in srgb, ${book.color} 14%, transparent)`,
                borderColor: `color-mix(in srgb, ${book.color} 30%, transparent)`,
              }}
            >
              <Icon size={15} />
            </span>
          ),
        };
      });
    if (playbookItems.length) {
      result.push({ label: 'المسارات', items: playbookItems });
    }

    // التخصصات (وقت البحث فقط)
    if (hasQuery) {
      const specialtyItems = SPECIALTIES.filter((s) =>
        matchesTokens([s.label, s.en, s.desc, s.id].join(' '), tokens),
      )
        .slice(0, 6)
        .map((s) => ({
          key: `specialty-${s.id}`,
          title: s.label,
          subtitle: `${s.desc} · ${s.en}`,
          to: `/library?specialty=${s.id}`,
          icon: <SpecialtyIcon id={s.id} size="sm" />,
        }));
      if (specialtyItems.length) {
        result.push({ label: 'التخصصات', items: specialtyItems });
      }
    }

    // الصفحات
    const pageItems = PAGES.filter((page) => matchesTokens([page.title, page.keywords].join(' '), tokens)).map(
      (page) => ({
        key: `page-${page.to}`,
        title: page.title,
        subtitle: page.subtitle,
        to: page.to,
        icon: (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border bg-card2 text-muted">
            {page.icon}
          </span>
        ),
      }),
    );
    if (pageItems.length) {
      result.push({ label: 'صفحات', items: pageItems });
    }

    return result;
  }, [query, prompts, playbooks, promptMap]);

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  // مؤشرات مرقّمة لكل العناصر مع الحفاظ على تجميعها
  let cursor = 0;
  const indexedGroups = groups.map((group) => ({
    label: group.label,
    items: group.items.map((item) => ({ item, index: cursor++ })),
  }));

  const close = () => setPaletteOpen(false);

  const select = (item: PaletteItem) => {
    navigate(item.to);
    setPaletteOpen(false);
    setQuery('');
  };

  // عند الفتح: تصفير الحالة + تركيز الحقل + قفل تمرير الصفحة
  useEffect(() => {
    if (!paletteOpen) return;
    setQuery('');
    setActive(0);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
    };
  }, [paletteOpen]);

  // لو النتائج اتغيرت والعنصر النشط بره النطاق
  useEffect(() => {
    if (active > flat.length - 1) setActive(0);
  }, [flat.length, active]);

  // تمرير العنصر النشط للظهور
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active, query]);

  // Esc للإغلاق من أي مكان
  useEffect(() => {
    if (!paletteOpen) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paletteOpen, setPaletteOpen]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (flat.length) setActive((prev) => (prev + 1) % flat.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (flat.length) setActive((prev) => (prev - 1 + flat.length) % flat.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = flat[active];
      if (item) select(item);
    }
  };

  return (
    <AnimatePresence>
      {paletteOpen && (
        <motion.div
          key="palette"
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-3 pt-[8vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="البحث السريع"
            onKeyDown={handleKeyDown}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-background/95 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border/70 px-4">
              <Search size={18} className="shrink-0 text-primary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                placeholder="ابحث عن برومبت، مسار، تخصص..."
                className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted/60"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="kbd hidden shrink-0 sm:inline">Esc</kbd>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {flat.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-card2 text-muted">
                    <Search size={20} />
                  </span>
                  <p className="text-sm font-semibold">مفيش نتائج لـ «{query}»</p>
                  <p className="text-xs text-muted">جرّب كلمة تانية أو ابحث باسم التخصص.</p>
                </div>
              ) : (
                indexedGroups.map((group) => (
                  <div key={group.label}>
                    <div className="px-3 pb-1 pt-3 text-[11px] font-bold text-muted">
                      {group.label}
                    </div>
                    {group.items.map(({ item, index }) => {
                      const isActive = index === active;
                      return (
                        <button
                          key={item.key}
                          ref={isActive ? activeRef : undefined}
                          type="button"
                          tabIndex={-1}
                          onMouseEnter={() => setActive(index)}
                          onClick={() => select(item)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start transition-colors',
                            isActive
                              ? 'bg-primary/15 text-foreground'
                              : 'text-muted hover:bg-card2',
                          )}
                        >
                          {item.icon}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{item.title}</span>
                            {item.subtitle && (
                              <span className="block truncate text-[11px] text-muted">
                                {item.subtitle}
                              </span>
                            )}
                          </span>
                          {isActive && (
                            <CornerDownLeft size={14} className="shrink-0 text-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-border/70 px-4 py-2.5 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="kbd">↑</kbd>
                <kbd className="kbd">↓</kbd>
                للتنقل
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="kbd">Enter</kbd>
                للفتح
              </span>
              <span className="ms-auto hidden items-center gap-1.5 sm:inline-flex">
                <kbd className="kbd">Ctrl</kbd> + <kbd className="kbd">K</kbd> فتح / غلق
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

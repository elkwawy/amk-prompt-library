import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn, normalizeText } from '../lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  /** عنصر صغير يظهر قبل النص (نقطة ملونة، شارة، رمز...) */
  prefix?: ReactNode;
  /** كلمات إضافية للبحث */
  keywords?: string;
}

interface SelectMenuProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /** نص الاختيار الافتراضي (قيمة value = '') */
  allLabel: string;
  ariaLabel: string;
  icon: ReactNode;
  /** لو عدد الاختيارات أكبر من الرقم ده يظهر مربع بحث جوه القائمة */
  searchableFrom?: number;
  searchPlaceholder?: string;
  className?: string;
}

/**
 * قائمة منسدلة مخصصة للموبايل والديسكتوب — بديل للـ <select> اللي شكله
 * بيفضل أبيض/رمادي في الوضع الليلي. بتدعم الكيبورد (أسهم، Enter، Esc، Tab)
 * والضغط بره للغلق، وفيها بحث لما القائمة تطول.
 */
export function SelectMenu({
  value,
  options,
  onChange,
  allLabel,
  ariaLabel,
  icon,
  searchableFrom = 12,
  searchPlaceholder = 'ابحث...',
  className,
}: SelectMenuProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const listboxId = useId();

  const allOptions = useMemo<SelectOption[]>(
    () => [
      {
        value: '',
        label: allLabel,
        prefix: <span className="h-1.5 w-1.5 rounded-full bg-muted/50" />,
      },
      ...options,
    ],
    [allLabel, options],
  );

  const searchable = options.length > searchableFrom;
  const selected = allOptions.find((option) => option.value === value) ?? allOptions[0];

  const visibleOptions = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return allOptions;
    return allOptions.filter((option) =>
      normalizeText(`${option.label} ${option.value} ${option.keywords ?? ''}`).includes(q),
    );
  }, [allOptions, query]);

  const selectedIndex = Math.max(
    0,
    allOptions.findIndex((option) => option.value === value),
  );

  const resetState = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, []);

  const closeMenu = useCallback(
    (refocus = false) => {
      resetState();
      if (refocus) triggerRef.current?.focus({ preventScroll: true });
    },
    [resetState],
  );

  const openMenu = useCallback(() => {
    setQuery('');
    setOpen(true);
    setHighlighted(selectedIndex);
  }, [selectedIndex]);

  const commit = useCallback(
    (next: string) => {
      onChange(next);
      resetState();
      triggerRef.current?.focus({ preventScroll: true });
    },
    [onChange, resetState],
  );

  // غلق القائمة عند الضغط خارجها
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        resetState();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, resetState]);

  // تركيز مربع البحث أول ما القائمة تفتح
  useEffect(() => {
    if (open && searchable) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [open, searchable]);

  // إبقاء الاختيار المظلل ظاهر داخل القائمة
  useEffect(() => {
    if (!open) return;
    optionRefs.current[highlighted]?.scrollIntoView({ block: 'nearest' });
  }, [open, highlighted, query]);

  // لو النتائج قلت بعد البحث، رجّع التظليل لأول اختيار
  useEffect(() => {
    setHighlighted((prev) => Math.min(prev, Math.max(0, visibleOptions.length - 1)));
  }, [visibleOptions.length]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isInput = event.target instanceof HTMLInputElement;

    if (event.key === 'Escape') {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }

    if (event.key === 'Tab') {
      if (open) resetState();
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!open) {
        if (isInput) return;
        event.preventDefault();
        openMenu();
        return;
      }
      event.preventDefault();
      if (visibleOptions.length === 0) return;
      setHighlighted((prev) => {
        if (event.key === 'ArrowDown') return (prev + 1) % visibleOptions.length;
        return (prev - 1 + visibleOptions.length) % visibleOptions.length;
      });
      return;
    }

    if (!open) return;

    if (event.key === 'Enter' || (event.key === ' ' && !isInput)) {
      event.preventDefault();
      const option = visibleOptions[highlighted];
      if (option) commit(option.value);
    }
  };

  const activeOptionId =
    open && visibleOptions[highlighted] ? `${listboxId}-opt-${highlighted}` : undefined;

  return (
    <div ref={rootRef} onKeyDown={handleKeyDown} className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-controls={open && visibleOptions.length > 0 ? listboxId : undefined}
        aria-activedescendant={open && !searchable ? activeOptionId : undefined}
        onClick={() => {
          if (open) closeMenu(true);
          else openMenu();
        }}
        className={cn(
          'group flex h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          open
            ? 'border-primary/55 bg-card2/80 text-foreground ring-2 ring-primary/15'
            : value
              ? 'border-primary/40 bg-primary/10 text-foreground hover:border-primary/60'
              : 'border-border bg-card/60 text-muted hover:border-primary/40 hover:bg-card2/50 hover:text-foreground',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'shrink-0 transition-colors',
              value || open ? 'text-primary' : 'text-muted group-hover:text-foreground',
            )}
          >
            {icon}
          </span>
          <span dir="auto" className={cn('truncate', value && 'font-medium')}>
            {selected.label}
          </span>
        </span>
        <span
          className={cn(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors',
            open
              ? 'bg-primary/15 text-primary'
              : 'bg-card2/80 text-muted group-hover:text-foreground',
          )}
        >
          <ChevronDown
            size={14}
            className={cn('transition-transform duration-200', open && 'rotate-180')}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="select-menu-panel absolute start-0 top-[calc(100%+0.5rem)] z-50 w-max min-w-full max-w-[min(22rem,calc(100vw-2rem))] origin-top overflow-hidden rounded-2xl border border-border/80 bg-card"
          >
            {searchable && (
              <div className="border-b border-border/60 p-2">
                <div className="relative">
                  <Search
                    size={13}
                    className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setHighlighted(0);
                    }}
                    placeholder={searchPlaceholder}
                    role="combobox"
                    aria-expanded
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={activeOptionId}
                    aria-label={searchPlaceholder}
                    className="h-9 w-full rounded-lg border border-border/70 bg-background/60 ps-8 pe-3 text-xs text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>
            )}

            <div className="max-h-[min(19rem,55vh)] overflow-y-auto overscroll-contain p-1.5">
              {visibleOptions.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs leading-6 text-muted">
                  مفيش نتائج مطابقة{query.trim() ? ` لـ «${query.trim()}»` : ''}
                </p>
              ) : (
                <div role="listbox" id={listboxId} aria-label={ariaLabel}>
                  {visibleOptions.map((option, index) => {
                    const isSelected = option.value === value;
                    const isHighlighted = index === highlighted;
                    return (
                      <div
                        key={option.value || '__all__'}
                        ref={(node) => {
                          optionRefs.current[index] = node;
                        }}
                        id={`${listboxId}-opt-${index}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlighted(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => commit(option.value)}
                        className={cn(
                          'flex cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors',
                          isSelected
                            ? isHighlighted
                              ? 'bg-primary/20 font-semibold text-primary'
                              : 'bg-primary/10 font-semibold text-primary'
                            : isHighlighted
                              ? 'bg-card2 text-foreground'
                              : 'text-foreground/80',
                        )}
                      >
                        <span className="flex h-4 w-5 shrink-0 items-center justify-center">
                          {option.prefix}
                        </span>
                        <span dir="auto" className="flex-1 truncate">
                          {option.label}
                        </span>
                        {isSelected && (
                          <Check size={15} strokeWidth={2.6} className="shrink-0 text-primary" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { Gauge, Globe, LayoutGrid, RotateCcw, Search, SearchX, Tag, X } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PromptCard } from '../components/PromptCard';
import { SelectMenu, type SelectOption } from '../components/SelectMenu';
import { SpecialtyIcon } from '../components/SpecialtyIcon';
import { useApp } from '../context/AppContext';
import { SPECIALTIES, getSpecialty } from '../data/specialties';
import { usePageMeta } from '../lib/meta';
import { cn, matchesTokens, tokenize } from '../lib/utils';

const LEVELS = ['مبتدئ', 'متوسط', 'متقدم'];

const LEVEL_DOT: Record<string, string> = {
  'مبتدئ': '#34d399',
  'متوسط': '#fbbf24',
  'متقدم': '#fb7185',
};

const LEVEL_OPTIONS: SelectOption[] = LEVELS.map((item) => ({
  value: item,
  label: item,
  prefix: (
    <span
      className="h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: LEVEL_DOT[item] }}
    />
  ),
}));

const LANG_BADGE =
  'rounded-[5px] border border-border/70 bg-card2 px-1 py-px font-mono text-[9px] font-bold leading-[1.2] text-muted';

const LANG_OPTIONS: SelectOption[] = [
  { value: 'ar', label: 'عربي', prefix: <span className={LANG_BADGE}>AR</span> },
  { value: 'en', label: 'English', prefix: <span className={LANG_BADGE}>EN</span> },
];

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:border-primary/60"
      title="إزالة الفلتر"
    >
      {label}
      <X size={12} />
    </button>
  );
}

export function Library() {
  const { prompts } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const specialtyId = searchParams.get('specialty') ?? '';
  const tag = searchParams.get('tag') ?? '';
  const level = searchParams.get('level') ?? '';
  const lang = searchParams.get('lang') ?? '';

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => setSearchParams(new URLSearchParams(), { replace: true });

  const specialty = specialtyId ? getSpecialty(specialtyId) : null;
  usePageMeta(
    specialty ? `${specialty.label} — المكتبة` : 'المكتبة',
    specialty ? specialty.desc : 'ابحث في مكتبة البرومبتات أو فلتر بالتخصص والوسم والمستوى.',
  );

  // فلتر اللغة يظهر فقط لو فيه لغات مختلفة فعلاً (كل البرومبتات المدمجة عربية)
  const showLangFilter = useMemo(() => new Set(prompts.map((p) => p.lang)).size > 1, [prompts]);

  const countBySpecialty = useMemo(() => {
    const map = new Map<string, number>();
    for (const prompt of prompts) {
      map.set(prompt.specialty, (map.get(prompt.specialty) ?? 0) + 1);
    }
    return map;
  }, [prompts]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    for (const prompt of prompts) {
      if (specialtyId && prompt.specialty !== specialtyId) continue;
      for (const t of prompt.tags) set.add(t);
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'ar'));
  }, [prompts, specialtyId]);

  const tagOptions = useMemo<SelectOption[]>(
    () => availableTags.map((item) => ({ value: item, label: `#${item}` })),
    [availableTags],
  );

  const tokens = useMemo(() => tokenize(q), [q]);

  const filtered = useMemo(() => {
    return prompts.filter((prompt) => {
      if (specialtyId && prompt.specialty !== specialtyId) return false;
      if (tag && !prompt.tags.includes(tag)) return false;
      if (level && prompt.level !== level) return false;
      if (lang && prompt.lang !== lang) return false;
      if (tokens.length > 0) {
        const s = getSpecialty(prompt.specialty);
        const haystack = [
          prompt.title,
          prompt.description,
          prompt.tags.join(' '),
          prompt.body,
          prompt.general ?? '',
          s.label,
          s.en,
          prompt.specialty,
        ].join(' ');
        return matchesTokens(haystack, tokens);
      }
      return true;
    });
  }, [prompts, specialtyId, tag, level, lang, tokens]);

  const hasFilters = Boolean(q || specialtyId || tag || level || lang);

  return (
    <div>
      {/* الهيدر */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3.5">
          {specialty && <SpecialtyIcon id={specialty.id} size="lg" />}
          <div>
            <p className="mb-1 text-xs font-bold text-primary">المكتبة</p>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {specialty ? specialty.label : 'كل البرومبتات'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
              {specialty
                ? specialty.desc
                : 'ابحث أو فلتر بالتخصص والمستوى والوسم — كل برومبت جاهز تنسخه على طول أو تخصصه بمتغيراته وتحمّله كملف Markdown.'}
            </p>
          </div>
        </div>
        <span className="chip px-3 py-1.5 text-xs">
          عرض {filtered.length} من {prompts.length}
        </span>
      </div>

      {/* شريط التخصصات */}
      <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => updateParam('specialty', null)}
          className={cn(
            'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
            specialtyId === ''
              ? 'border-primary/50 bg-primary/15 text-primary'
              : 'border-border bg-card/60 text-muted hover:border-primary/40 hover:text-foreground',
          )}
        >
          <LayoutGrid size={13} />
          الكل
          <span className="text-[10px] opacity-70">{prompts.length}</span>
        </button>
        {SPECIALTIES.map((item) => {
          const active = specialtyId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => updateParam('specialty', active ? null : item.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                !active &&
                  'border-border bg-card/60 text-muted hover:border-primary/40 hover:text-foreground',
              )}
              style={
                active
                  ? {
                      color: item.color,
                      backgroundColor: `color-mix(in srgb, ${item.color} 15%, transparent)`,
                      borderColor: `color-mix(in srgb, ${item.color} 45%, transparent)`,
                    }
                  : undefined
              }
            >
              <item.icon size={13} />
              {item.label}
              <span className="text-[10px] opacity-70">{countBySpecialty.get(item.id) ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* الفلاتر */}
      <div className="card relative z-20 p-3.5 sm:p-4">
        <div
          className={cn(
            'grid gap-2.5 sm:grid-cols-2',
            showLangFilter
              ? 'xl:grid-cols-[1.7fr_1fr_1fr_1fr_auto]'
              : 'xl:grid-cols-[1.7fr_1fr_1fr_auto]',
          )}
        >
          <div className="relative sm:col-span-2 xl:col-span-1">
            <Search
              size={16}
              className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={q}
              onChange={(event) => updateParam('q', event.target.value || null)}
              placeholder="ابحث بالاسم، الوصف، الوسم، أو حتى جوه البرومبت..."
              className="input ps-10"
              aria-label="ابحث في المكتبة"
            />
          </div>

          <SelectMenu
            value={level}
            options={LEVEL_OPTIONS}
            onChange={(next) => updateParam('level', next || null)}
            allLabel="كل المستويات"
            ariaLabel="فلتر المستوى"
            icon={<Gauge size={15} />}
          />

          {showLangFilter && (
            <SelectMenu
              value={lang}
              options={LANG_OPTIONS}
              onChange={(next) => updateParam('lang', next || null)}
              allLabel="كل اللغات"
              ariaLabel="فلتر اللغة"
              icon={<Globe size={15} />}
            />
          )}

          <SelectMenu
            value={tag}
            options={tagOptions}
            onChange={(next) => updateParam('tag', next || null)}
            allLabel="كل الوسوم"
            ariaLabel="فلتر الوسم"
            icon={<Tag size={15} />}
            searchableFrom={10}
            searchPlaceholder="ابحث في الوسوم..."
          />

          {hasFilters && (
            <button type="button" onClick={clearAll} className="btn btn-ghost whitespace-nowrap">
              <RotateCcw size={14} />
              مسح الفلاتر
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
            <span className="text-[11px] text-muted">الفلاتر النشطة:</span>
            {q && <FilterChip label={`بحث: ${q}`} onRemove={() => updateParam('q', null)} />}
            {specialty && (
              <FilterChip label={specialty.label} onRemove={() => updateParam('specialty', null)} />
            )}
            {tag && <FilterChip label={`#${tag}`} onRemove={() => updateParam('tag', null)} />}
            {level && <FilterChip label={level} onRemove={() => updateParam('level', null)} />}
            {lang && (
              <FilterChip
                label={lang === 'en' ? 'English' : 'عربي'}
                onRemove={() => updateParam('lang', null)}
              />
            )}
          </div>
        )}
      </div>

      {/* النتائج */}
      {filtered.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prompt, index) => (
            <PromptCard key={prompt.id} prompt={prompt} index={index} />
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState
            icon={SearchX}
            title="مفيش برومبتات مطابقة"
            description="جرّب تغير كلمة البحث أو شيل بعض الفلاتر — أكيد فيه حاجة قريبة من اللي بتدور عليه."
            action={
              <button type="button" onClick={clearAll} className="btn btn-primary">
                <RotateCcw size={15} />
                مسح كل الفلاتر
              </button>
            }
          />
          <p className="mt-4 text-center text-xs text-muted">
            أو{' '}
            <Link to="/playbooks" className="font-semibold text-primary hover:underline">
              شوف المسارات العملية
            </Link>{' '}
            عشان تبدأ من هدف كامل.
          </p>
        </div>
      )}
    </div>
  );
}

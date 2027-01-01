import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Braces,
  Command,
  Library as LibraryIcon,
  Route as RouteIcon,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlaybookCard } from '../components/PlaybookCard';
import { PromptCard } from '../components/PromptCard';
import { SpecialtyIcon } from '../components/SpecialtyIcon';
import { useApp } from '../context/AppContext';
import { GROUPS, SPECIALTIES } from '../data/specialties';
import { usePageMeta } from '../lib/meta';

const FEATURED_IDS = [
  'full-campaign-plan',
  'marketing-strategy',
  'system-design-blueprint',
  'component-architect',
  'database-schema-design',
  'system-prompt-writer',
];

const QUICK_SEARCHES = ['كامبين إعلاني', 'React', 'قاعدة بيانات', 'SEO', 'System Prompt'];

const HOW_IT_WORKS = [
  {
    icon: Search,
    title: 'اختار البرومبت المناسب',
    text: 'فلتر بالتخصص أو ابحث، أو ابدأ بمسار جاهز ياخدك خطوة بخطوة من أول الفكرة للتنفيذ.',
  },
  {
    icon: Braces,
    title: 'اختار نطاق البرومبت',
    text: 'نطاق عام: انسخه جاهز من غير أي بيانات. نطاق خاص: عبّي المتغيرات {{ }} والمعاينة بتتحدث لحظياً.',
  },
  {
    icon: Wand2,
    title: 'انسخ البرومبت أو حمّله',
    text: 'انسخ البرومبت جاهز للاستخدام أو حمّله ملف Markdown، وحطه في الموديل اللي بتستخدمه.',
  },
];

function SectionHeader({
  eyebrow,
  title,
  desc,
  linkTo,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  linkTo?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-xs font-bold text-primary">{eyebrow}</p>
        <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
        {desc && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{desc}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          {linkLabel}
          <ArrowLeft size={14} />
        </Link>
      )}
    </div>
  );
}

export function Home() {
  usePageMeta();
  const { prompts, promptMap, playbooks, setPaletteOpen, recent } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const countBySpecialty = useMemo(() => {
    const map = new Map<string, number>();
    for (const prompt of prompts) {
      map.set(prompt.specialty, (map.get(prompt.specialty) ?? 0) + 1);
    }
    return map;
  }, [prompts]);

  const featured = useMemo(
    () =>
      FEATURED_IDS.map((id) => promptMap.get(id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      ),
    [promptMap],
  );

  const recentPrompts = useMemo(
    () =>
      recent
        .map((id) => promptMap.get(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [recent, promptMap],
  );

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/library?q=${encodeURIComponent(q)}` : '/library');
  };

  return (
    <div className="flex flex-col gap-14 pb-4">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/50 p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[11px] font-semibold text-primary"
            >
              <Sparkles size={12} />
              مكتبة عامة للمطورين والمسوّقين
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-4 text-[1.9rem] font-black leading-[1.35] sm:text-5xl sm:leading-[1.3]"
            >
              برومبت جاهز <span className="text-gradient">لكل خطوة</span> في شغلك.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-[15px]"
            >
              من أول فكرة مشروع، لتصميم قاعدة البيانات والـ API، لحد إطلاق كامبين تسويقي
              كامل. {prompts.length} برومبت عملي جاهز — انسخه على طول في النطاق العام أو عبّي
              متغيراته في النطاق الخاص — وحطه في الموديل اللي بتستخدمه بدل ما تبدأ من الصفر كل
              مرة.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              onSubmit={handleSearch}
              className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="بتدور على إيه؟ اكتب مثلاً: كامبين، React، SEO..."
                  className="input h-12 ps-10 text-sm"
                  aria-label="ابحث في المكتبة"
                />
              </div>
              <button type="submit" className="btn btn-primary h-12 px-6">
                ابحث في المكتبة
              </button>
            </motion.form>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-muted">جرّب:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/library?q=${encodeURIComponent(term)}`)}
                  className="chip cursor-pointer transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/library" className="btn btn-primary">
                <LibraryIcon size={16} />
                تصفح المكتبة
              </Link>
              <Link to="/playbooks" className="btn btn-ghost">
                <RouteIcon size={16} />
                شوف المسارات
              </Link>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden items-center gap-2 text-xs text-muted transition-colors hover:text-foreground sm:inline-flex"
              >
                <Command size={13} />
                أو اضغط
                <span className="inline-flex gap-1">
                  <kbd className="kbd">Ctrl</kbd>
                  <kbd className="kbd">K</kbd>
                </span>
              </button>
            </div>
          </div>

          {/* شكل توضيحي متحرك */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative hidden lg:block"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative mx-auto w-full max-w-sm"
            >
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-tr from-primary/30 via-primary2/20 to-accent/25 blur-3xl" />

              <div
                dir="rtl"
                className="relative rotate-2 rounded-3xl border border-border bg-card p-5 text-right shadow-2xl"
              >
                <div className="mb-4 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ms-2 font-mono text-[10px] text-muted">خطة-حملة.md</span>
                  <span className="ms-auto rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-300">
                    جاهز
                  </span>
                </div>

                <div className="space-y-2.5 text-[11.5px] leading-6 text-muted">
                  <p>
                    <span className="font-mono text-primary"># الدور</span>
                    <br />
                    مسوّق نمو وكوبي رايتر
                  </p>
                  <p>
                    <span className="font-mono text-primary"># المهمة</span>
                    <br />
                    ابنِ حملة إعلانية كاملة لـ{' '}
                    <span className="rounded-md bg-primary/20 px-1.5 py-0.5 font-semibold text-primary">
                      {'{{المنتج}}'}
                    </span>{' '}
                    تستهدف{' '}
                    <span className="rounded-md bg-primary/20 px-1.5 py-0.5 font-semibold text-primary">
                      {'{{الجمهور}}'}
                    </span>{' '}
                    بميزانية{' '}
                    <span className="rounded-md bg-primary/20 px-1.5 py-0.5 font-semibold text-primary">
                      {'{{الميزانية}}'}
                    </span>
                    .
                  </p>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-11/12 rounded-full bg-foreground/10" />
                    <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
                    <div className="h-1.5 w-2/3 rounded-full bg-foreground/10" />
                  </div>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-5 -right-3 flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xl"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-400/15 text-emerald-600 dark:text-emerald-300">
                  <Wand2 size={14} />
                </span>
                <div className="text-start">
                  <div className="text-[11px] font-bold">{prompts.length} برومبت جاهز</div>
                  <div className="text-[10px] text-muted">يتعبى ويتنسخ ويستخدم</div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="absolute -top-4 -left-3 flex items-center gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xl"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/15 text-primary">
                  <Sparkles size={14} />
                </span>
                <div className="text-[11px] font-bold">{playbooks.length} مسارات عملية</div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* إحصائيات */}
        <div className="relative mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { value: String(prompts.length), label: 'برومبت جاهز' },
            { value: String(SPECIALTIES.length), label: 'تخصص مختلف' },
            { value: String(playbooks.length), label: 'مسار عملي' },
            { value: 'AR · EN', label: 'عربي وإنجليزي' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + index * 0.06 }}
              className="rounded-2xl border border-border/70 bg-background/50 px-4 py-3.5"
            >
              <div className="text-xl font-extrabold sm:text-2xl">{stat.value}</div>
              <div className="mt-0.5 text-[11px] text-muted">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── التخصصات ─────────────────────────────────────── */}
      <section>
        <SectionHeader
          eyebrow="ابدأ من تخصصك"
          title="مكتبة مقسّمة على كل اللي بتشتغله"
          desc="اختار تخصصك وهتلاقي البرومبتات اللي محتاجها على طول — من الفرونت إند للباك إند، ومن الاستراتيجية للإعلانات والمحتوى."
        />
        <div className="mt-6 flex flex-col gap-8">
          {GROUPS.map((group) => {
            const items = SPECIALTIES.filter((s) => s.group === group.id);
            return (
              <div key={group.id}>
                <div className="mb-3 flex items-center gap-2.5">
                  <h3 className="text-sm font-bold">{group.label}</h3>
                  <span className="text-[11px] text-muted">{group.desc}</span>
                  <span className="h-px flex-1 bg-border/60" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((specialty, index) => (
                    <motion.div
                      key={specialty.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.25) }}
                    >
                      <Link
                        to={`/library?specialty=${specialty.id}`}
                        className="prompt-card group flex items-center gap-3.5 rounded-2xl border border-border bg-card/85 p-4"
                        style={{ '--sc': specialty.color } as CSSProperties}
                      >
                        <SpecialtyIcon id={specialty.id} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="truncate text-sm font-bold">{specialty.label}</h4>
                            <span className="font-mono text-[9px] uppercase tracking-wider text-muted/70">
                              {specialty.en}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11.5px] text-muted">{specialty.desc}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-card2 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted">
                          {countBySpecialty.get(specialty.id) ?? 0}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── المسارات ─────────────────────────────────────── */}
      <section>
        <SectionHeader
          eyebrow="مش مجرد برومبت"
          title="مسارات عملية تاخدك من أول خطوة لآخرها"
          desc="كل مسار سلسلة برومبتات متسلسلة لهدف كامل: مشروع ويب من الصفر، كامبين تسويقي كامل، إطلاق منتج، SEO، ومراجعة كود."
          linkTo="/playbooks"
          linkLabel="كل المسارات"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {playbooks.map((playbook, index) => (
            <PlaybookCard key={playbook.id} playbook={playbook} index={index} />
          ))}
        </div>
      </section>

      {/* ── آخر استخدام ──────────────────────────────────── */}
      {recentPrompts.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="رجّع من حيث ما وقفت"
            title="آخر برومبتات استخدمتها"
            linkTo="/library"
            linkLabel="المكتبة"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recentPrompts.map((prompt, index) => (
              <PromptCard key={prompt.id} prompt={prompt} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* ── مختارة لك ────────────────────────────────────── */}
      {featured.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="مختارة بعناية"
            title="برومبتات ابدأ بيها دلوقتي"
            desc="لو مش عارف تبدأ منين، دي مجموعة برومبتات بتفرق فعلاً في شغلك اليومي — سواء مشروع جديد أو كامبين تسويقي."
            linkTo="/library"
            linkLabel="المكتبة كاملة"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((prompt, index) => (
              <PromptCard key={prompt.id} prompt={prompt} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* ── إزاي بتشتغل ──────────────────────────────────── */}
      <section>
        <SectionHeader eyebrow="بسيطة وسريعة" title="إزاي تستخدم المكتبة؟" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="card relative overflow-hidden p-5"
            >
              <span className="absolute -left-1 -top-3 font-mono text-6xl font-black text-foreground/5">
                0{index + 1}
              </span>
              <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                <step.icon size={19} />
              </span>
              <h3 className="relative mt-4 text-[15px] font-bold">{step.title}</h3>
              <p className="relative mt-1.5 text-[13px] leading-6 text-muted">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

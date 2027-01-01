import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  Info,
  ListChecks,
  PartyPopper,
  RotateCcw,
  Route as RouteIcon,
} from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PromptRunner } from '../components/PromptRunner';
import { useApp } from '../context/AppContext';
import { getSpecialty } from '../data/specialties';
import { usePageMeta } from '../lib/meta';
import { getPlaybookIcon } from '../lib/playbookIcons';
import { cn } from '../lib/utils';
import { extractVariables } from '../lib/variables';

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PlaybookDetail() {
  const { playbookId } = useParams();
  const { playbooks, promptMap, progress, isStepDone, toggleStep, resetPlaybook } = useApp();
  const playbook = playbooks.find((book) => book.id === playbookId);
  usePageMeta(playbook ? playbook.title : 'المسار غير موجود', playbook?.description);
  const [openPromptId, setOpenPromptId] = useState<string | null>(null);

  // نفتح أول خطوة لسه مخلصتش لما المسار يتغير
  useEffect(() => {
    if (!playbook) return;
    const doneList = progress[playbook.id] ?? [];
    const firstUndone = playbook.steps.find((step) => !doneList.includes(step.prompt));
    setOpenPromptId(
      firstUndone ? firstUndone.prompt : playbook.steps[playbook.steps.length - 1]?.prompt ?? null,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playbook?.id]);

  if (!playbook) {
    return (
      <EmptyState
        icon={RouteIcon}
        title="المسار مش موجود"
        description="يمكن الرابط قديم أو المسار اتشال من المكتبة."
        action={
          <Link to="/playbooks" className="btn btn-primary">
            كل المسارات
          </Link>
        }
      />
    );
  }

  const Icon = getPlaybookIcon(playbook.icon);
  const total = playbook.steps.length;
  const doneCount = playbook.steps.filter((step) => isStepDone(playbook.id, step.prompt)).length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;
  const finished = total > 0 && doneCount === total;

  return (
    <div>
      <Link
        to="/playbooks"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowRight size={14} />
        كل المسارات
      </Link>

      {/* هيدر المسار */}
      <div className="card relative mt-4 overflow-hidden p-5 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: playbook.color }}
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
          <span
            className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl border"
            style={{
              color: playbook.color,
              backgroundColor: `color-mix(in srgb, ${playbook.color} 15%, transparent)`,
              borderColor: `color-mix(in srgb, ${playbook.color} 35%, transparent)`,
            }}
          >
            <Icon size={30} />
          </span>

          <div className="min-w-0 flex-1">
            {playbook.tagline && (
              <p className="text-xs font-bold" style={{ color: playbook.color }}>
                {playbook.tagline}
              </p>
            )}
            <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-4xl">
              {playbook.title}
            </h1>
            <p className="mt-2.5 max-w-3xl text-sm leading-7 text-muted">{playbook.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip px-3 py-1.5 text-xs">
                <ListChecks size={13} />
                {total} خطوات
              </span>
              {playbook.duration && (
                <span className="chip px-3 py-1.5 text-xs">
                  <Clock size={13} />
                  {playbook.duration}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2.5">
            <div className="relative h-[92px] w-[92px]">
              <svg width="92" height="92" viewBox="0 0 92 92" className="-rotate-90">
                <circle cx="46" cy="46" r={RADIUS} fill="none" stroke="var(--card-2)" strokeWidth="8" />
                <circle
                  cx="46"
                  cy="46"
                  r={RADIUS}
                  fill="none"
                  stroke={playbook.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <span className="text-lg font-extrabold tabular-nums">{percent}%</span>
              </div>
            </div>
            <span className="text-xs text-muted">
              خلّصت {doneCount} من {total} خطوات
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={() => resetPlaybook(playbook.id)}
                className="btn btn-ghost btn-sm"
              >
                <RotateCcw size={13} />
                إعادة تعيين
              </button>
            )}
          </div>
        </div>

        {playbook.body && (
          <p className="relative mt-6 whitespace-pre-line border-t border-border/60 pt-4 text-[13px] leading-7 text-muted">
            {playbook.body}
          </p>
        )}
      </div>

      {/* الخطوات */}
      <div className="mt-6 flex flex-col gap-3">
        {playbook.steps.map((step, index) => {
          const prompt = promptMap.get(step.prompt);
          if (!prompt) return null;
          const done = isStepDone(playbook.id, step.prompt);
          const open = openPromptId === step.prompt;
          const specialty = getSpecialty(prompt.specialty);
          const varCount = extractVariables(prompt.body).length;

          return (
            <div
              key={step.prompt}
              className={cn(
                'card overflow-hidden transition-colors',
                done && 'border-emerald-400/35',
              )}
            >
              <div className="flex items-center gap-3 p-4">
                <button
                  type="button"
                  onClick={() => toggleStep(playbook.id, step.prompt)}
                  aria-pressed={done}
                  aria-label={done ? 'تحديد كخطوة غير مكتملة' : 'تحديد كخطوة مكتملة'}
                  title={done ? 'خطوة مكتملة' : 'علّم إنها خلصت'}
                  className={cn(
                    'grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-2 transition-all',
                    done
                      ? 'border-emerald-400 bg-emerald-400 text-white'
                      : 'border-border text-transparent hover:border-primary hover:text-primary/40',
                  )}
                >
                  <Check size={15} strokeWidth={3} />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenPromptId(open ? null : step.prompt)}
                  aria-expanded={open}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-start"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-bold"
                    style={{
                      color: playbook.color,
                      backgroundColor: `color-mix(in srgb, ${playbook.color} 14%, transparent)`,
                    }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate text-sm font-bold sm:text-[15px]',
                        done && 'text-muted line-through decoration-muted/50',
                      )}
                    >
                      {step.title ?? prompt.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted">
                      <span className="font-semibold" style={{ color: specialty.color }}>
                        {specialty.label}
                      </span>
                      <span>·</span>
                      <span className="truncate">{prompt.title}</span>
                      {(prompt.general || varCount > 0) && (
                        <>
                          <span>·</span>
                          <span>{prompt.general ? 'نطاق عام وخاص' : `${varCount} متغيرات`}</span>
                        </>
                      )}
                    </span>
                  </span>
                  <ChevronDown
                    size={17}
                    className={cn(
                      'shrink-0 text-muted transition-transform duration-300',
                      open && 'rotate-180',
                    )}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    key="step-content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-border/60 p-4 sm:p-5">
                      {step.note && (
                        <div
                          className="mb-4 flex items-start gap-2 rounded-xl border border-border/60 bg-card2/50 p-3 text-xs leading-6 text-muted"
                          style={{ '--sc': playbook.color } as CSSProperties}
                        >
                          <Info size={14} className="mt-1 shrink-0" style={{ color: playbook.color }} />
                          <span>{step.note}</span>
                        </div>
                      )}
                      {prompt.description && (
                        <p className="mb-4 text-[13px] leading-6 text-muted">{prompt.description}</p>
                      )}

                      <PromptRunner prompt={prompt} compact key={prompt.id} />

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link to={`/prompt/${prompt.id}`} className="btn btn-ghost btn-sm">
                          <ExternalLink size={13} />
                          افتح صفحة البرومبت كاملة
                        </Link>
                        {!done && (
                          <button
                            type="button"
                            onClick={() => toggleStep(playbook.id, step.prompt)}
                            className="btn btn-ghost btn-sm border-emerald-400/40 text-emerald-600 hover:border-emerald-400/70 dark:text-emerald-400"
                          >
                            <Check size={13} />
                            علّم إنها خلصت
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* رسالة الإتمام */}
      {finished && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-col items-center gap-3 rounded-3xl border border-emerald-400/30 bg-emerald-400/10 px-6 py-8 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400/20 text-emerald-600 dark:text-emerald-300">
            <PartyPopper size={24} />
          </span>
          <h3 className="text-lg font-extrabold">مبروك! خلّصت المسار كله 🎉</h3>
          <p className="max-w-md text-[13px] leading-6 text-muted">
            بقى عندك نتيجة كاملة جاهزة للتنفيذ. لو حابب تكرره بمشروع تاني، اعمل إعادة تعيين
            وابدأ من جديد.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => resetPlaybook(playbook.id)}
              className="btn btn-ghost btn-sm"
            >
              <RotateCcw size={13} />
              إعادة تعيين المسار
            </button>
            <Link to="/playbooks" className="btn btn-primary btn-sm">
              مسارات تانية
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}

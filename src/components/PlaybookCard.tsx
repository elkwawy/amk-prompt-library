import { motion } from 'framer-motion';
import { ArrowLeft, Clock, ListChecks } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getPlaybookIcon } from '../lib/playbookIcons';
import type { Playbook } from '../types';

export function PlaybookCard({ playbook, index = 0 }: { playbook: Playbook; index?: number }) {
  const { progress } = useApp();
  const done = (progress[playbook.id] ?? []).filter((id) =>
    playbook.steps.some((step) => step.prompt === id),
  ).length;
  const total = playbook.steps.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const Icon = getPlaybookIcon(playbook.icon);
  const finished = total > 0 && done === total;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.06, 0.3), ease: 'easeOut' }}
      className="prompt-card group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card/90 p-5 sm:p-6"
      style={{ '--sc': playbook.color } as CSSProperties}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
        style={{ background: playbook.color }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <span
          className="grid h-12 w-12 place-items-center rounded-2xl border"
          style={{
            color: playbook.color,
            backgroundColor: `color-mix(in srgb, ${playbook.color} 15%, transparent)`,
            borderColor: `color-mix(in srgb, ${playbook.color} 35%, transparent)`,
          }}
        >
          <Icon size={23} />
        </span>
        {finished && (
          <span className="chip border-emerald-400/50 text-emerald-600 dark:text-emerald-400">
            خلّصت المسار ✓
          </span>
        )}
      </div>

      <h3 className="relative mt-4 text-lg font-bold leading-snug">
        <Link
          to={`/playbook/${playbook.id}`}
          className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:text-primary"
        >
          {playbook.title}
        </Link>
      </h3>
      {playbook.tagline && (
        <p className="relative mt-1 text-[13px] font-semibold" style={{ color: playbook.color }}>
          {playbook.tagline}
        </p>
      )}
      <p className="relative mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{playbook.description}</p>

      <div className="relative mt-4 flex flex-wrap items-center gap-3 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <ListChecks size={13} />
          {total} خطوات
        </span>
        {playbook.duration && (
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13} />
            {playbook.duration}
          </span>
        )}
      </div>

      <div className="relative mt-auto pt-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="text-muted">
            {percent > 0 ? `خلّصت ${done} من ${total}` : 'لسه مبدأتش'}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-foreground/90">
            ابدأ المسار
            <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-card2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percent}%`,
              background: `linear-gradient(90deg, ${playbook.color}, color-mix(in srgb, ${playbook.color} 45%, var(--accent)))`,
            }}
          />
        </div>
      </div>
    </motion.article>
  );
}

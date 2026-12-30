import { motion } from 'framer-motion';
import { Braces } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getSpecialty } from '../data/specialties';
import { extractVariables } from '../lib/variables';
import type { Prompt } from '../types';
import { CopyButton } from './CopyButton';
import { FavoriteButton } from './FavoriteButton';
import { SpecialtyIcon } from './SpecialtyIcon';

const LEVEL_DOT: Record<string, string> = {
  'مبتدئ': '#34d399',
  'متوسط': '#fbbf24',
  'متقدم': '#fb7185',
};

export function PromptCard({ prompt, index = 0 }: { prompt: Prompt; index?: number }) {
  const { addRecent } = useApp();
  const specialty = getSpecialty(prompt.specialty);
  const varCount = extractVariables(prompt.body).length;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.035, 0.28), ease: 'easeOut' }}
      className="prompt-card group flex h-full flex-col rounded-2xl border border-border bg-card/90 p-5"
      style={{ '--sc': specialty.color } as CSSProperties}
    >
      <div className="mb-4 flex items-center gap-2.5">
        <SpecialtyIcon id={prompt.specialty} size="sm" />
        <span className="text-xs font-semibold" style={{ color: specialty.color }}>
          {specialty.label}
        </span>
        {prompt.source === 'imported' && (
          <span className="chip border-primary/40 text-primary">مستورد</span>
        )}
        <div className="relative z-10 ms-auto flex items-center gap-1.5">
          <FavoriteButton id={prompt.id} className="h-8 w-8 rounded-lg" />
          <CopyButton
            iconOnly
            text={prompt.general?.trim() || prompt.body}
            title={prompt.general ? 'نسخ البرومبت الجاهز (نطاق عام)' : 'نسخ البرومبت كما هو'}
            onCopied={() => addRecent(prompt.id)}
            className="h-8 w-8 rounded-lg"
          />
        </div>
      </div>

      <h3 className="text-[17px] font-bold leading-snug">
        <Link
          to={`/prompt/${prompt.id}`}
          className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:text-primary"
        >
          {prompt.title}
        </Link>
      </h3>

      {prompt.description && (
        <p className="mt-2 line-clamp-2 min-h-10 text-[13.5px] leading-6 text-muted">
          {prompt.description}
        </p>
      )}

      <div className="mb-4 mt-4 flex flex-wrap gap-1.5">
        {prompt.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="chip" dir="auto">
            #{tag}
          </span>
        ))}
        {prompt.tags.length > 3 && <span className="chip">+{prompt.tags.length - 3}</span>}
      </div>

      <div className="mt-auto flex items-center gap-3 border-t border-border/60 pt-3.5 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: LEVEL_DOT[prompt.level] ?? '#fbbf24' }}
          />
          {prompt.level}
        </span>
        {varCount > 0 && (
          <span
            className="inline-flex items-center gap-1"
            title="عدد متغيرات النطاق الخاص — النطاق العام جاهز للنسخ من غيرها"
          >
            <Braces size={12} />
            {varCount} متغيرات
          </span>
        )}
        {prompt.lang === 'en' && (
          <span className="ms-auto font-mono text-[10px] tracking-wide text-muted/80">EN</span>
        )}
      </div>
    </motion.article>
  );
}

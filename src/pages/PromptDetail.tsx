import { motion } from 'framer-motion';
import { ArrowRight, Braces, FileQuestion, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { FavoriteButton } from '../components/FavoriteButton';
import { PromptCard } from '../components/PromptCard';
import { PromptRunner } from '../components/PromptRunner';
import { SpecialtyBadge } from '../components/SpecialtyIcon';
import { useApp } from '../context/AppContext';
import { getSpecialty } from '../data/specialties';
import { usePageMeta } from '../lib/meta';
import { extractVariables } from '../lib/variables';

export function PromptDetail() {
  const { promptId } = useParams();
  const { promptMap, prompts } = useApp();
  const prompt = promptId ? promptMap.get(promptId) : undefined;
  usePageMeta(prompt ? prompt.title : 'البرومبت غير موجود', prompt?.description);

  const related = useMemo(() => {
    if (!prompt) return [];
    return prompts
      .filter((p) => p.specialty === prompt.specialty && p.id !== prompt.id)
      .slice(0, 3);
  }, [prompts, prompt]);

  if (!prompt) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="البرومبت مش موجود"
        description="يمكن الرابط قديم أو البرومبت اتشال من المكتبة."
        action={
          <Link to="/library" className="btn btn-primary">
            ارجع للمكتبة
          </Link>
        }
      />
    );
  }

  const specialty = getSpecialty(prompt.specialty);
  const variables = extractVariables(prompt.body);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowRight size={14} />
            المكتبة
          </Link>
          <FavoriteButton id={prompt.id} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SpecialtyBadge id={prompt.specialty} />
          <span className="chip">{prompt.level}</span>
          {prompt.lang === 'en' && <span className="chip font-mono">English</span>}
          {prompt.general ? (
            <span className="chip">
              <Sparkles size={11} />
              نطاق عام وخاص
            </span>
          ) : (
            variables.length > 0 && (
              <span className="chip">
                <Braces size={11} />
                {variables.length} متغيرات
              </span>
            )
          )}
          {prompt.source === 'imported' && (
            <span className="chip border-primary/40 text-primary">مستورد</span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">{prompt.title}</h1>
        {prompt.description && (
          <p className="mt-2.5 max-w-3xl text-sm leading-7 text-muted sm:text-[15px]">
            {prompt.description}
          </p>
        )}

        {prompt.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {prompt.tags.map((tag) => (
              <Link
                key={tag}
                to={`/library?tag=${encodeURIComponent(tag)}`}
                className="chip transition-colors hover:border-primary/40 hover:text-foreground"
                dir="auto"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      <div className="mt-6 max-w-4xl">
        <PromptRunner prompt={prompt} key={prompt.id} />
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-bold" style={{ color: specialty.color }}>
                {specialty.label}
              </p>
              <h2 className="text-lg font-extrabold sm:text-xl">برومبتات تانية في نفس التخصص</h2>
            </div>
            <Link
              to={`/library?specialty=${specialty.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              شوف الكل
              <ArrowRight size={14} className="rotate-180" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((item, index) => (
              <PromptCard key={item.id} prompt={item} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import { Heart } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PromptCard } from '../components/PromptCard';
import { useApp } from '../context/AppContext';
import { usePageMeta } from '../lib/meta';
import type { Prompt } from '../types';

export function Favorites() {
  usePageMeta('المفضلة', 'البرومبتات المحفوظة في متصفحك للرجوع إليها بسرعة.');
  const { prompts, favorites } = useApp();

  const favoritePrompts = useMemo(
    () =>
      favorites
        .map((id) => prompts.find((prompt) => prompt.id === id))
        .filter((prompt): prompt is Prompt => Boolean(prompt)),
    [favorites, prompts],
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-primary">
            <Heart size={13} fill="currentColor" />
            محفوظاتك
          </p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">المفضلة</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            البرومبتات اللي حفظتها بضغطة قلب — بتتخزن في المتصفح ده وبتبقى على بعد ضغطة منك.
          </p>
        </div>
        {favoritePrompts.length > 0 && (
          <span className="chip px-3 py-1.5 text-xs">{favoritePrompts.length} برومبت</span>
        )}
      </div>

      {favoritePrompts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {favoritePrompts.map((prompt, index) => (
            <PromptCard key={prompt.id} prompt={prompt} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="مفيش برومبتات في المفضلة لسه"
          description="دوس على أيقونة القلب في أي برومبت عشان تحفظه هنا وترجعله بسرعة وقت الشغل."
          action={
            <Link to="/library" className="btn btn-primary">
              اكتشف المكتبة
            </Link>
          }
        />
      )}
    </div>
  );
}

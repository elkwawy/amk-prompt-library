import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export function FavoriteButton({ id, className }: { id: string; className?: string }) {
  const { isFavorite, toggleFavorite } = useApp();
  const active = isFavorite(id);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={active}
      aria-label={active ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
      title={active ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
      className={cn(
        'icon-btn',
        active && 'border-rose-400/50 text-rose-500 dark:text-rose-400',
        className,
      )}
    >
      <motion.span
        key={String(active)}
        initial={{ scale: 0.55 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 14 }}
        className="grid place-items-center"
      >
        <Heart size={16} fill={active ? 'currentColor' : 'none'} />
      </motion.span>
    </button>
  );
}

import { Link } from 'react-router-dom';
import { getSpecialty } from '../data/specialties';
import { cn } from '../lib/utils';

type Size = 'sm' | 'md' | 'lg';

const BOX: Record<Size, string> = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-13 w-13 rounded-2xl',
};

const ICON_SIZE: Record<Size, number> = { sm: 16, md: 19, lg: 25 };

export function SpecialtyIcon({
  id,
  size = 'md',
  className,
}: {
  id: string;
  size?: Size;
  className?: string;
}) {
  const specialty = getSpecialty(id);
  const Icon = specialty.icon;
  return (
    <span
      className={cn('grid shrink-0 place-items-center border', BOX[size], className)}
      style={{
        color: specialty.color,
        backgroundColor: `color-mix(in srgb, ${specialty.color} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${specialty.color} 32%, transparent)`,
      }}
    >
      <Icon size={ICON_SIZE[size]} strokeWidth={2} />
    </span>
  );
}

export function SpecialtyBadge({
  id,
  link = true,
  className,
}: {
  id: string;
  link?: boolean;
  className?: string;
}) {
  const specialty = getSpecialty(id);
  const content = (
    <>
      <specialty.icon size={12} />
      <span>{specialty.label}</span>
    </>
  );
  const classes = cn(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
    link && 'transition-transform hover:-translate-y-0.5',
    className,
  );
  const style = {
    color: specialty.color,
    backgroundColor: `color-mix(in srgb, ${specialty.color} 12%, transparent)`,
    borderColor: `color-mix(in srgb, ${specialty.color} 30%, transparent)`,
  };

  if (!link) {
    return (
      <span className={classes} style={style}>
        {content}
      </span>
    );
  }

  return (
    <Link to={`/library?specialty=${specialty.id}`} className={classes} style={style}>
      {content}
    </Link>
  );
}

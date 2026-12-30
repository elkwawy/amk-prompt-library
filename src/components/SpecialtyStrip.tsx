import { LayoutGrid } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { SPECIALTIES } from '../data/specialties';
import { cn } from '../lib/utils';

/** شريط أفقي سريع للتخصصات — بيظهر على الموبايل في كل الصفحات */
export function SpecialtyStrip() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const onLibrary = location.pathname === '/library';
  const activeId = onLibrary ? params.get('specialty') ?? '' : null;

  const baseClass =
    'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors';

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
      <Link
        to="/library"
        className={cn(
          baseClass,
          activeId === ''
            ? 'border-primary/50 bg-primary/15 text-primary'
            : 'border-border bg-card/60 text-muted hover:border-primary/40 hover:text-foreground',
        )}
      >
        <LayoutGrid size={13} />
        الكل
      </Link>
      {SPECIALTIES.map((specialty) => {
        const active = activeId === specialty.id;
        return (
          <Link
            key={specialty.id}
            to={`/library?specialty=${specialty.id}`}
            className={baseClass}
            style={
              active
                ? {
                    color: specialty.color,
                    backgroundColor: `color-mix(in srgb, ${specialty.color} 16%, transparent)`,
                    borderColor: `color-mix(in srgb, ${specialty.color} 45%, transparent)`,
                  }
                : undefined
            }
          >
            <specialty.icon size={13} />
            {specialty.label}
          </Link>
        );
      })}
    </div>
  );
}

import {
  BookOpen,
  Heart,
  Home,
  Library,
  Route as RouteIcon,
  Settings,
  X,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { GROUPS, SPECIALTIES } from '../data/specialties';
import { cn } from '../lib/utils';
import { Brand } from './Brand';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية', icon: Home, end: true },
  { to: '/library', label: 'المكتبة', icon: Library, end: false },
  { to: '/playbooks', label: 'المسارات', icon: RouteIcon, end: false },
  { to: '/favorites', label: 'المفضلة', icon: Heart, end: false },
  { to: '/settings', label: 'الإعدادات', icon: Settings, end: false },
];

export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { prompts, favorites, playbooks } = useApp();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const activeSpecialty =
    location.pathname === '/library' ? params.get('specialty') ?? '' : null;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const prompt of prompts) {
      map.set(prompt.specialty, (map.get(prompt.specialty) ?? 0) + 1);
    }
    return map;
  }, [prompts]);

  const badgeFor = (to: string): number | null => {
    if (to === '/favorites' && favorites.length > 0) return favorites.length;
    if (to === '/playbooks' && playbooks.length > 0) return playbooks.length;
    return null;
  };

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-5">
      <div className="flex items-center justify-between gap-2">
        <Brand onClick={onNavigate} />
        {onClose && (
          <button type="button" onClick={onClose} className="icon-btn" aria-label="إغلاق القائمة">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1" aria-label="التنقل الرئيسي">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'border-primary/35 bg-primary/15 text-foreground'
                  : 'border-transparent text-muted hover:border-border hover:bg-card2 hover:text-foreground',
              )
            }
          >
            <item.icon size={17} />
            <span>{item.label}</span>
            {badgeFor(item.to) !== null && (
              <span className="ms-auto rounded-full bg-card2 px-2 py-0.5 text-[11px] tabular-nums text-muted">
                {badgeFor(item.to)}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="h-px bg-border/70" />

      <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-muted">التخصصات</h2>
          <span className="text-[10px] text-muted/70">فلتر سريع</span>
        </div>

        {GROUPS.map((group) => {
          const groupSpecialties = SPECIALTIES.filter((s) => s.group === group.id);
          return (
            <div key={group.id} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 px-1.5 pb-0.5">
                <span className="text-[11px] font-semibold text-muted/90">{group.label}</span>
                <span className="h-px flex-1 bg-border/60" />
              </div>
              {groupSpecialties.map((specialty) => {
                const active = activeSpecialty === specialty.id;
                const count = counts.get(specialty.id) ?? 0;
                return (
                  <Link
                    key={specialty.id}
                    to={`/library?specialty=${specialty.id}`}
                    onClick={onNavigate}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-xl border px-2 py-1.5 text-[13px] transition-colors',
                      active
                        ? 'border-transparent font-semibold text-foreground'
                        : 'border-transparent text-muted hover:bg-card2 hover:text-foreground',
                    )}
                    style={
                      active
                        ? {
                            backgroundColor: `color-mix(in srgb, ${specialty.color} 14%, transparent)`,
                            borderColor: `color-mix(in srgb, ${specialty.color} 38%, transparent)`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-lg"
                      style={{
                        color: specialty.color,
                        backgroundColor: `color-mix(in srgb, ${specialty.color} 14%, transparent)`,
                      }}
                    >
                      <specialty.icon size={13} />
                    </span>
                    <span className="truncate">{specialty.label}</span>
                    <span className="ms-auto text-[11px] tabular-nums text-muted/80">{count}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/70 bg-card2/60 p-3.5">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-bold">
          <BookOpen size={14} className="text-primary" />
          إزاي تضيف برومبت؟
        </div>
        <p className="text-[11px] leading-5 text-muted">
          ضيف ملف <code className="font-mono text-[10px] text-foreground">.md</code> جوه{' '}
          <code className="font-mono text-[10px] text-foreground" dir="ltr">
            data/prompts
          </code>{' '}
          وارفعه — الموقع هيقراه تلقائياً.
        </p>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span
      dir="ltr"
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-2xl text-white shadow-lg',
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundImage: 'linear-gradient(135deg, var(--primary), var(--primary-2) 55%, var(--accent))',
        boxShadow: '0 12px 28px -12px color-mix(in srgb, var(--primary) 80%, transparent)',
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 18%, rgba(255,255,255,.45), transparent 45%)',
        }}
      />
      <span className="relative font-mono font-bold tracking-tight" style={{ fontSize: size * 0.3 }}>
        AMK
      </span>
    </span>
  );
}

export function Brand({ onClick, subtitle = true }: { onClick?: () => void; subtitle?: boolean }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
    >
      <BrandMark size={42} className="transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-3deg]" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span dir="ltr" className="truncate text-[15px] font-bold tracking-tight text-start">
          AMK <span className="text-gradient">Prompt Library</span>
        </span>
        {subtitle && (
          <span className="truncate text-[11px] font-medium text-muted">مكتبة البرومبتات العملية</span>
        )}
      </span>
    </Link>
  );
}

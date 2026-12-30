import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-border bg-card2 text-muted">
        <Icon size={28} />
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      {description && <p className="max-w-md text-sm leading-7 text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

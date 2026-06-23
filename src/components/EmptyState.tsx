import type { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  action,
}: {
  icon: LucideIcon;
  title: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="glass rounded-3xl p-10 text-center space-y-3">
      <Icon className="mx-auto text-primary/30" size={32} />
      <p className="text-sm text-on-surface-variant">{title}</p>
      {action && (
        <button onClick={action.onClick} className="text-sm text-primary font-semibold underline">
          {action.label}
        </button>
      )}
    </div>
  );
}

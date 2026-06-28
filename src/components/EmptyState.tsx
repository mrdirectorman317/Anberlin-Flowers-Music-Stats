import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-panel fade-up rounded-2xl p-10 flex flex-col items-center text-center gap-3">
      {icon && <div className="text-(--color-muted)">{icon}</div>}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="text-sm text-(--color-muted) max-w-sm">{description}</p>}
      {action}
    </div>
  );
}

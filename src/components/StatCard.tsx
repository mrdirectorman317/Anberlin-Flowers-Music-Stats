import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  icon,
  subtext,
  loading,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  subtext?: string;
  loading?: boolean;
}) {
  if (loading) {
    return <div className="glass-panel skeleton h-28 rounded-2xl" />;
  }
  return (
    <div className="glass-panel fade-up rounded-2xl p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between text-(--color-muted)">
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      {subtext && <div className="text-xs text-(--color-muted)">{subtext}</div>}
    </div>
  );
}

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Sparkline } from "./Sparkline";

export function TrendCard({
  label,
  value,
  deltaPct,
  sparklineData,
  color = "var(--color-accent)",
}: {
  label: string;
  value: string;
  deltaPct?: number;
  sparklineData?: number[];
  color?: string;
}) {
  const isUp = (deltaPct ?? 0) >= 0;
  return (
    <div className="glass-panel fade-up rounded-2xl p-4 flex flex-col gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">{label}</span>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-semibold tabular-nums">{value}</div>
          {deltaPct !== undefined && (
            <div
              className="flex items-center gap-1 text-xs font-medium"
              style={{ color: isUp ? "var(--color-success)" : "var(--color-danger)" }}
            >
              {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {Math.abs(deltaPct).toFixed(1)}%
            </div>
          )}
        </div>
        {sparklineData && sparklineData.length > 1 && (
          <div className="w-20 h-10">
            <Sparkline data={sparklineData} color={color} />
          </div>
        )}
      </div>
    </div>
  );
}

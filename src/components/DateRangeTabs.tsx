import { DATE_RANGE_OPTIONS } from "../lib/dateRange";
import type { DateRangeKey } from "../types";

export function DateRangeTabs({ value, onChange }: { value: DateRangeKey; onChange: (key: DateRangeKey) => void }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-(--color-panel-2) border border-(--color-border) p-1">
      {DATE_RANGE_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className="px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors"
          style={
            value === opt.key
              ? { background: "var(--color-accent)", color: "white" }
              : { color: "var(--color-muted)" }
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

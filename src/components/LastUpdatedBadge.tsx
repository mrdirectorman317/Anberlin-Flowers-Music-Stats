import { formatDistanceToNowStrict } from "date-fns";
import { Clock } from "lucide-react";
import type { DataSource } from "../types";

export function LastUpdatedBadge({ lastFetchedAt, source }: { lastFetchedAt?: string; source?: DataSource }) {
  if (!lastFetchedAt) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-(--color-muted)">
        <Clock size={12} /> Waiting for next snapshot
      </span>
    );
  }
  const distance = formatDistanceToNowStrict(new Date(lastFetchedAt), { addSuffix: true });
  const sourceNote = source === "mock" ? " (demo data)" : source === "manual" ? " (manual)" : "";
  return (
    <span className="inline-flex items-center gap-1 text-xs text-(--color-muted)">
      <Clock size={12} /> Last checked {distance}
      {sourceNote}
    </span>
  );
}

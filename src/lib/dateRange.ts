import { startOfDay, subDays, subHours } from "date-fns";
import type { DateRange, DateRangeKey } from "../types";

export const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "all", label: "All-time" },
];

export function resolveDateRange(key: DateRangeKey, custom?: { start: string; end: string } | null): DateRange {
  const end = new Date();
  switch (key) {
    case "today":
      return { key, start: startOfDay(end), end };
    case "24h":
      return { key, start: subHours(end, 24), end };
    case "7d":
      return { key, start: subDays(end, 7), end };
    case "30d":
      return { key, start: subDays(end, 30), end };
    case "90d":
      return { key, start: subDays(end, 90), end };
    case "custom":
      if (custom) return { key, start: new Date(custom.start), end: new Date(custom.end) };
      return { key, start: subDays(end, 30), end };
    case "all":
    default:
      return { key: "all", start: new Date(0), end };
  }
}

export function withinRange(iso: string, range: DateRange): boolean {
  const t = +new Date(iso);
  return t >= +range.start && t <= +range.end;
}

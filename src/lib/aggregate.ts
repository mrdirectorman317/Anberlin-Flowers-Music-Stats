import { format } from "date-fns";
import type { MetricSnapshot, Platform, TrackedLink } from "../types";
import { engagement, latestSnapshot } from "./metrics";

export interface DailyPoint {
  date: string;
  views: number;
  engagement: number;
  [key: string]: string | number;
}

/** Sums each link's per-day "latest snapshot that day" across all links to build a stacked daily timeline. */
export function buildDailySeries(snapshots: MetricSnapshot[]): DailyPoint[] {
  const byLinkByDay = new Map<string, Map<string, MetricSnapshot>>();
  for (const s of snapshots) {
    const day = format(new Date(s.capturedAt), "yyyy-MM-dd");
    if (!byLinkByDay.has(s.trackedLinkId)) byLinkByDay.set(s.trackedLinkId, new Map());
    const linkMap = byLinkByDay.get(s.trackedLinkId)!;
    const existing = linkMap.get(day);
    if (!existing || +new Date(s.capturedAt) > +new Date(existing.capturedAt)) {
      linkMap.set(day, s);
    }
  }

  const allDays = new Set<string>();
  for (const linkMap of byLinkByDay.values()) {
    for (const day of linkMap.keys()) allDays.add(day);
  }
  const sortedDays = [...allDays].sort();

  // carry-forward last known snapshot per link so totals don't dip when a link wasn't refreshed that day
  const carry = new Map<string, MetricSnapshot>();
  return sortedDays.map((day) => {
    let views = 0;
    let eng = 0;
    for (const [linkId, linkMap] of byLinkByDay) {
      const snap = linkMap.get(day) ?? carry.get(linkId);
      if (linkMap.get(day)) carry.set(linkId, linkMap.get(day)!);
      if (snap) {
        views += snap.views ?? 0;
        eng += engagement(snap);
      }
    }
    return { date: day, views, engagement: eng };
  });
}

export function buildDailyDeltas(series: DailyPoint[]): { date: string; delta: number }[] {
  return series.map((point, i) => ({
    date: point.date,
    delta: i === 0 ? 0 : point.views - series[i - 1].views,
  }));
}

export function buildPlatformTotals(links: TrackedLink[], snapshots: MetricSnapshot[]): { platform: Platform; views: number }[] {
  const totals = new Map<Platform, number>();
  for (const link of links) {
    const linkSnaps = snapshots.filter((s) => s.trackedLinkId === link.id);
    const latest = latestSnapshot(linkSnaps);
    totals.set(link.platform, (totals.get(link.platform) ?? 0) + (latest?.views ?? 0));
  }
  return [...totals.entries()].map(([platform, views]) => ({ platform, views })).sort((a, b) => b.views - a.views);
}

export function topLinksByGrowth(
  links: TrackedLink[],
  snapshotsByLink: Map<string, MetricSnapshot[]>,
  limit = 10
): { link: TrackedLink; growth: number }[] {
  return links
    .map((link) => {
      const snaps = (snapshotsByLink.get(link.id) ?? []).sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
      if (snaps.length < 2) return { link, growth: 0 };
      const growth = (snaps[snaps.length - 1].views ?? 0) - (snaps[0].views ?? 0);
      return { link, growth };
    })
    .sort((a, b) => b.growth - a.growth)
    .slice(0, limit);
}

import type { MetricSnapshot, Platform, TrackedLink } from "../types";
import { acceleration, engagementRate, latestSnapshot, velocity } from "./metrics";

export interface Insight {
  id: string;
  kind: "spike" | "velocity" | "engagement" | "platform" | "deceleration" | "comparison";
  severity: "positive" | "neutral" | "warning";
  text: string;
  linkIds: string[];
}

interface LinkWithSnapshots {
  link: TrackedLink;
  snapshots: MetricSnapshot[];
}

/**
 * Deterministic, rules-based insight generator. Every line is derived
 * directly from stored snapshots via lib/metrics.ts — nothing is invented.
 */
export function generateInsights(data: LinkWithSnapshots[]): Insight[] {
  const insights: Insight[] = [];
  if (data.length === 0) return insights;

  const withVelocity = data
    .filter((d) => d.snapshots.length >= 2)
    .map((d) => ({ ...d, v: velocity(d.snapshots, 7) }))
    .sort((a, b) => b.v - a.v);

  if (withVelocity.length >= 2 && withVelocity[0].v > 0) {
    const fastest = withVelocity[0];
    const second = withVelocity[1];
    if (fastest.v > second.v * 1.2 && second.v >= 0) {
      insights.push({
        id: `velocity-leader-${fastest.link.id}`,
        kind: "velocity",
        severity: "positive",
        text: `"${titleOf(fastest.link)}" is gaining ~${formatNum(fastest.v)} views/day — faster than "${titleOf(second.link)}" at ~${formatNum(second.v)} views/day.`,
        linkIds: [fastest.link.id, second.link.id],
      });
    }
  }

  for (const d of data) {
    const spike = detectSpike(d.snapshots);
    if (spike) {
      insights.push({
        id: `spike-${d.link.id}`,
        kind: "spike",
        severity: "positive",
        text: `"${titleOf(d.link)}" spiked ${spike.hoursAfterPost ? `${spike.hoursAfterPost}h after posting` : `on ${formatDate(spike.date)}`} with +${formatNum(spike.delta)} views in a day.`,
        linkIds: [d.link.id],
      });
    }
  }

  for (const d of data) {
    if (d.snapshots.length < 3) continue;
    const accel = acceleration(d.snapshots, 7);
    const vel = velocity(d.snapshots, 7);
    if (accel < 0 && vel > 0 && Math.abs(accel) > vel * 0.3) {
      insights.push({
        id: `decel-${d.link.id}`,
        kind: "deceleration",
        severity: "warning",
        text: `"${titleOf(d.link)}" is slowing down — growth dropped from a faster pace last week. Could be worth a repost or cross-promotion.`,
        linkIds: [d.link.id],
      });
    }
  }

  const highEngagementLowReach: LinkWithSnapshots[] = [];
  const highReachLowEngagement: LinkWithSnapshots[] = [];
  const rates = data
    .map((d) => {
      const latest = latestSnapshot(d.snapshots);
      const rate = latest ? engagementRate(latest) : undefined;
      return { d, latest, rate };
    })
    .filter((x) => x.latest && x.rate !== undefined) as { d: LinkWithSnapshots; latest: MetricSnapshot; rate: number }[];

  if (rates.length >= 3) {
    const avgRate = rates.reduce((a, r) => a + r.rate, 0) / rates.length;
    const avgViews = rates.reduce((a, r) => a + (r.latest.views ?? 0), 0) / rates.length;
    for (const r of rates) {
      if (r.rate > avgRate * 1.5 && (r.latest.views ?? 0) < avgViews * 0.7) {
        highEngagementLowReach.push(r.d);
      }
      if (r.rate < avgRate * 0.5 && (r.latest.views ?? 0) > avgViews * 1.3) {
        highReachLowEngagement.push(r.d);
      }
    }
  }

  for (const d of highEngagementLowReach.slice(0, 2)) {
    insights.push({
      id: `high-eng-low-reach-${d.link.id}`,
      kind: "engagement",
      severity: "positive",
      text: `"${titleOf(d.link)}" has above-average engagement but hasn't reached as many viewers yet — a strong candidate to boost or repost.`,
      linkIds: [d.link.id],
    });
  }
  for (const d of highReachLowEngagement.slice(0, 2)) {
    insights.push({
      id: `high-reach-low-eng-${d.link.id}`,
      kind: "engagement",
      severity: "neutral",
      text: `"${titleOf(d.link)}" reached a lot of viewers but engagement is below average for this catalog — the hook may not match the audience.`,
      linkIds: [d.link.id],
    });
  }

  const byPlatform = new Map<Platform, number>();
  for (const d of data) {
    const latest = latestSnapshot(d.snapshots);
    byPlatform.set(d.link.platform, (byPlatform.get(d.link.platform) ?? 0) + (latest?.views ?? 0));
  }
  const totalViews = [...byPlatform.values()].reduce((a, b) => a + b, 0);
  if (totalViews > 0 && byPlatform.size >= 2) {
    const sorted = [...byPlatform.entries()].sort((a, b) => b[1] - a[1]);
    const [bestPlatform, bestViews] = sorted[0];
    const share = bestViews / totalViews;
    if (share > 0.5) {
      insights.push({
        id: `platform-lead-${bestPlatform}`,
        kind: "platform",
        severity: "neutral",
        text: `${platformLabel(bestPlatform)} is driving ${Math.round(share * 100)}% of total views — your highest-leverage platform right now.`,
        linkIds: [],
      });
    }
  }

  return insights;
}

function detectSpike(snapshots: MetricSnapshot[]): { delta: number; date: string; hoursAfterPost?: number } | null {
  if (snapshots.length < 3) return null;
  const ordered = [...snapshots].sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
  const deltas = ordered.slice(1).map((s, i) => ({
    delta: (s.views ?? 0) - (ordered[i].views ?? 0),
    capturedAt: s.capturedAt,
  }));
  if (deltas.length === 0) return null;
  const avgDelta = deltas.reduce((a, d) => a + d.delta, 0) / deltas.length;
  const max = deltas.reduce((a, d) => (d.delta > a.delta ? d : a), deltas[0]);
  if (max.delta > Math.max(avgDelta * 3, 500)) {
    return { delta: max.delta, date: max.capturedAt };
  }
  return null;
}

function titleOf(link: TrackedLink): string {
  return link.title ?? link.username ?? link.normalizedUrl;
}

function platformLabel(platform: Platform): string {
  const labels: Record<Platform, string> = {
    tiktok: "TikTok",
    instagram: "Instagram",
    youtube: "YouTube",
    spotify: "Spotify",
    apple_music: "Apple Music",
    website: "Website",
    manual: "Manual tracking",
    unknown: "Unknown platform",
  };
  return labels[platform];
}

function formatNum(n: number): string {
  return Math.round(n).toLocaleString();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

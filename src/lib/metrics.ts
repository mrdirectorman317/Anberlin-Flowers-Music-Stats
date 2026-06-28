import type { MetricSnapshot, Platform } from "../types";

/** Single source of truth for every derived metric used across charts/insights/reports. */

export function engagement(s: Pick<MetricSnapshot, "likes" | "comments" | "shares" | "saves">): number {
  return (s.likes ?? 0) + (s.comments ?? 0) + (s.shares ?? 0) + (s.saves ?? 0);
}

export function engagementRate(s: Pick<MetricSnapshot, "likes" | "comments" | "shares" | "saves" | "views">): number | undefined {
  if (!s.views || s.views <= 0) return undefined;
  return engagement(s) / s.views;
}

export function dailyViewDelta(today: MetricSnapshot | undefined, yesterday: MetricSnapshot | undefined): number {
  return (today?.views ?? 0) - (yesterday?.views ?? 0);
}

/** Average daily growth in views across the most recent N days of ordered snapshots. */
export function velocity(snapshots: MetricSnapshot[], days = 7): number {
  if (snapshots.length < 2) return 0;
  const ordered = [...snapshots].sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
  const last = ordered[ordered.length - 1];
  const cutoff = +new Date(last.capturedAt) - days * 86400000;
  const windowStart = ordered.find((s) => +new Date(s.capturedAt) >= cutoff) ?? ordered[0];
  const elapsedDays = Math.max(1, (+new Date(last.capturedAt) - +new Date(windowStart.capturedAt)) / 86400000);
  return ((last.views ?? 0) - (windowStart.views ?? 0)) / elapsedDays;
}

export function acceleration(snapshots: MetricSnapshot[], windowDays = 7): number {
  const ordered = [...snapshots].sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
  if (ordered.length < 3) return 0;
  const last = ordered[ordered.length - 1];
  const lastTime = +new Date(last.capturedAt);
  const recentWindow = ordered.filter((s) => +new Date(s.capturedAt) >= lastTime - windowDays * 86400000);
  const previousWindow = ordered.filter(
    (s) => +new Date(s.capturedAt) >= lastTime - 2 * windowDays * 86400000 && +new Date(s.capturedAt) < lastTime - windowDays * 86400000
  );
  const recentVelocity = velocity(recentWindow.length >= 2 ? recentWindow : ordered, windowDays);
  const previousVelocity = previousWindow.length >= 2 ? velocity(previousWindow, windowDays) : recentVelocity;
  return recentVelocity - previousVelocity;
}

export function platformShare(platformViews: number, totalViews: number): number {
  if (totalViews <= 0) return 0;
  return platformViews / totalViews;
}

export interface MomentumInputs {
  viewVelocity: number;
  maxViewVelocity: number;
  engagementRateValue: number;
  commentVelocity: number;
  maxCommentVelocity: number;
  accelerationValue: number;
  maxAcceleration: number;
}

/** Weighted 0-100 blend of view growth, engagement rate, comment activity, and acceleration. Each input normalized against the largest value observed across the comparison set so a single chart-topper doesn't blow out the scale. */
export function momentumScore(i: MomentumInputs): number {
  const normViews = i.maxViewVelocity > 0 ? clamp01(i.viewVelocity / i.maxViewVelocity) : 0;
  const normEngagement = clamp01(i.engagementRateValue / 0.15);
  const normComments = i.maxCommentVelocity > 0 ? clamp01(i.commentVelocity / i.maxCommentVelocity) : 0;
  const normAccel = i.maxAcceleration > 0 ? clamp01((i.accelerationValue + i.maxAcceleration) / (2 * i.maxAcceleration)) : 0.5;

  const score = normViews * 40 + normEngagement * 25 + normComments * 15 + normAccel * 20;
  return Math.round(clamp01(score / 100) * 100);
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

export function latestSnapshot(snapshots: MetricSnapshot[]): MetricSnapshot | undefined {
  if (snapshots.length === 0) return undefined;
  return [...snapshots].sort((a, b) => +new Date(b.capturedAt) - +new Date(a.capturedAt))[0];
}

export function sumByPlatform(snapshotsByLink: Map<string, MetricSnapshot[]>, linkPlatform: Map<string, Platform>): Map<Platform, number> {
  const totals = new Map<Platform, number>();
  for (const [linkId, snaps] of snapshotsByLink) {
    const platform = linkPlatform.get(linkId);
    if (!platform) continue;
    const latest = latestSnapshot(snaps);
    totals.set(platform, (totals.get(platform) ?? 0) + (latest?.views ?? 0));
  }
  return totals;
}

export function totalsFromLatest(snapshots: MetricSnapshot[]): {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  followers: number;
  subscribers: number;
  engagement: number;
  engagementRate?: number;
} {
  const views = sumField(snapshots, "views");
  const likes = sumField(snapshots, "likes");
  const comments = sumField(snapshots, "comments");
  const shares = sumField(snapshots, "shares");
  const saves = sumField(snapshots, "saves");
  const followers = sumField(snapshots, "followers");
  const subscribers = sumField(snapshots, "subscribers");
  const totalEngagement = likes + comments + shares + saves;
  return {
    views,
    likes,
    comments,
    shares,
    saves,
    followers,
    subscribers,
    engagement: totalEngagement,
    engagementRate: views > 0 ? totalEngagement / views : undefined,
  };
}

function sumField(snapshots: MetricSnapshot[], field: keyof MetricSnapshot): number {
  return snapshots.reduce((acc, s) => acc + ((s[field] as number | undefined) ?? 0), 0);
}

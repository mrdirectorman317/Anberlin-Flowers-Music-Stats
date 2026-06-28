import type { MetricSnapshot, Report, ReportType, TrackedLink } from "../types";
import { latestSnapshot, totalsFromLatest, velocity } from "./metrics";
import { buildPlatformTotals, topLinksByGrowth } from "./aggregate";
import { generateInsights } from "./insights";
import { withinRange } from "./dateRange";

export function generateReport(
  artistId: string,
  links: TrackedLink[],
  snapshotsByLink: Map<string, MetricSnapshot[]>,
  periodStart: Date,
  periodEnd: Date,
  reportType: ReportType
): Report {
  const range = { key: "custom" as const, start: periodStart, end: periodEnd };
  const allSnapshots = links.flatMap((l) => snapshotsByLink.get(l.id) ?? []);
  const rangedSnapshots = allSnapshots.filter((s) => withinRange(s.capturedAt, range));

  const latestPerLink = links.map((l) => latestSnapshot(snapshotsByLink.get(l.id) ?? [])).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const totals = totalsFromLatest(latestPerLink);

  const platformTotals = buildPlatformTotals(links, allSnapshots);
  const bestPlatform = platformTotals[0];
  const topGrowth = topLinksByGrowth(links, snapshotsByLink, 5);
  const bestPost = [...latestPerLink].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
  const bestPostLink = links.find((l) => l.id === bestPost?.trackedLinkId);

  const insights = generateInsights(links.map((l) => ({ link: l, snapshots: snapshotsByLink.get(l.id) ?? [] })));
  const highlights = insights.filter((i) => i.severity === "positive").map((i) => i.text);
  const risks = insights.filter((i) => i.severity === "warning").map((i) => i.text);

  const decliningLinks = links.filter((l) => velocity(snapshotsByLink.get(l.id) ?? [], 7) < 0);

  const recommendations: string[] = [];
  if (topGrowth[0]?.growth > 0) {
    recommendations.push(`Double down on content like "${topGrowth[0].link.title ?? topGrowth[0].link.username}" — it's growing fastest this period.`);
  }
  if (bestPlatform) {
    recommendations.push(`${bestPlatform.platform} is currently the highest-leverage platform — consider prioritizing posting cadence there.`);
  }
  if (decliningLinks.length > 0) {
    recommendations.push(`${decliningLinks.length} link(s) are losing momentum — consider a repost, cross-promotion, or paid boost.`);
  }

  const summary = `Tracked ${links.length} link(s) with ${formatNum(totals.views)} total views and ${formatNum(
    totals.engagement
  )} total engagement${bestPlatform ? `, led by ${bestPlatform.platform}` : ""}.`;

  return {
    id: crypto.randomUUID(),
    artistId,
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
    reportType,
    generatedAt: new Date().toISOString(),
    summary,
    highlights: highlights.length > 0 ? highlights : ["No standout spikes detected this period."],
    risks: risks.length > 0 ? risks : ["No links are notably decelerating this period."],
    recommendations: recommendations.length > 0 ? recommendations : ["Keep tracking — not enough history yet for tailored recommendations."],
    topLinks: topGrowth.map((t) => t.link.id),
    rawMetrics: { totals, platformTotals, bestPostLinkId: bestPostLink?.id, snapshotCount: rangedSnapshots.length },
  };
}

export function reportToMarkdown(report: Report, links: TrackedLink[]): string {
  const linkTitle = (id: string) => links.find((l) => l.id === id)?.title ?? links.find((l) => l.id === id)?.username ?? id;
  return [
    `# ${report.reportType.toUpperCase()} report`,
    `${new Date(report.periodStart).toLocaleDateString()} – ${new Date(report.periodEnd).toLocaleDateString()}`,
    "",
    "## Summary",
    report.summary,
    "",
    "## Highlights",
    ...report.highlights.map((h) => `- ${h}`),
    "",
    "## Risks",
    ...report.risks.map((r) => `- ${r}`),
    "",
    "## Recommendations",
    ...report.recommendations.map((r) => `- ${r}`),
    "",
    "## Top links this period",
    ...report.topLinks.map((id) => `- ${linkTitle(id)}`),
  ].join("\n");
}

function formatNum(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

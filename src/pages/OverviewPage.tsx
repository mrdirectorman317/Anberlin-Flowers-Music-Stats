import { useMemo } from "react";
import { Eye, Heart, Sparkles, TrendingUp, Users } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { TrendCard } from "../components/TrendCard";
import { EmptyState } from "../components/EmptyState";
import { MetricChart } from "../components/charts/MetricChart";
import { PlatformBadge } from "../components/PlatformBadge";
import { useActiveArtistId, useArtistLinks, useLinkSnapshots } from "../lib/useArtistData";
import { buildDailyDeltas, buildDailySeries, buildPlatformTotals, topLinksByGrowth } from "../lib/aggregate";
import { latestSnapshot, totalsFromLatest, velocity } from "../lib/metrics";
import { generateInsights } from "../lib/insights";
import { PLATFORM_COLORS } from "../lib/platform";
import { useAppStore } from "../store/useAppStore";
import { resolveDateRange, withinRange } from "../lib/dateRange";

function formatCompact(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function OverviewPage() {
  const artistId = useActiveArtistId();
  const links = useArtistLinks(artistId);
  const allSnapshots = useLinkSnapshots(links.map((l) => l.id));
  const dateRangeKey = useAppStore((s) => s.dateRangeKey);
  const range = resolveDateRange(dateRangeKey);

  const snapshotsByLink = useMemo(() => {
    const map = new Map<string, typeof allSnapshots>();
    for (const l of links) map.set(l.id, allSnapshots.filter((s) => s.trackedLinkId === l.id));
    return map;
  }, [links, allSnapshots]);

  const latestPerLink = links
    .map((l) => latestSnapshot(snapshotsByLink.get(l.id) ?? []))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const totals = totalsFromLatest(latestPerLink);

  const rangedSnapshots = allSnapshots.filter((s) => withinRange(s.capturedAt, range));
  const dailySeries = buildDailySeries(rangedSnapshots.length > 1 ? rangedSnapshots : allSnapshots);
  const deltas = buildDailyDeltas(dailySeries);
  const platformTotals = buildPlatformTotals(links, allSnapshots);
  const topGrowth = topLinksByGrowth(links, snapshotsByLink, 5);

  const totalViewVelocity = links.reduce((acc, l) => acc + velocity(snapshotsByLink.get(l.id) ?? [], 7), 0);
  const totalViewVelocity24h = links.reduce((acc, l) => acc + velocity(snapshotsByLink.get(l.id) ?? [], 1), 0);
  const totalViewVelocity30d = links.reduce((acc, l) => acc + velocity(snapshotsByLink.get(l.id) ?? [], 30), 0);

  const insights = useMemo(
    () => generateInsights(links.map((l) => ({ link: l, snapshots: snapshotsByLink.get(l.id) ?? [] }))),
    [links, snapshotsByLink]
  );

  const bestPlatform = platformTotals[0];
  const bestPost = [...latestPerLink].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
  const bestPostLink = links.find((l) => l.id === bestPost?.trackedLinkId);

  if (!artistId) {
    return <EmptyState title="No artist yet" description="Add an artist in Settings to get started." />;
  }

  if (links.length === 0) {
    return (
      <EmptyState
        title="No links tracked yet"
        description="Paste a TikTok, Instagram, or YouTube URL using the Add link button to start tracking growth."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total views" value={formatCompact(totals.views)} icon={<Eye size={16} />} />
        <StatCard label="Engagement" value={formatCompact(totals.engagement)} icon={<Heart size={16} />} />
        <StatCard
          label="Engagement rate"
          value={totals.engagementRate !== undefined ? `${(totals.engagementRate * 100).toFixed(1)}%` : "—"}
          icon={<Sparkles size={16} />}
        />
        <StatCard label="Followers/Subs" value={formatCompact(totals.followers + totals.subscribers)} icon={<Users size={16} />} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <TrendCard label="Velocity (24h)" value={`${formatCompact(totalViewVelocity24h)} views/day`} color="var(--color-accent-2)" />
        <TrendCard label="Velocity (7d avg)" value={`${formatCompact(totalViewVelocity)} views/day`} color="var(--color-accent)" />
        <TrendCard label="Velocity (30d avg)" value={`${formatCompact(totalViewVelocity30d)} views/day`} color="var(--color-success)" />
      </div>

      <div className="glass-panel rounded-2xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Views over time</h2>
        </div>
        {dailySeries.length > 1 ? (
          <MetricChart
            data={dailySeries}
            series={[{ key: "views", color: "var(--color-accent)", label: "Views" }]}
          />
        ) : (
          <p className="text-sm text-(--color-muted)">Not enough snapshots yet to chart a trend.</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-4 md:p-5">
          <h2 className="font-semibold mb-3">Engagement over time</h2>
          {dailySeries.length > 1 ? (
            <MetricChart
              data={dailySeries}
              series={[{ key: "engagement", color: "var(--color-accent-2)", label: "Engagement" }]}
              height={220}
            />
          ) : (
            <p className="text-sm text-(--color-muted)">Not enough snapshots yet.</p>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-4 md:p-5">
          <h2 className="font-semibold mb-3">Daily view deltas</h2>
          {deltas.length > 1 ? (
            <MetricChart
              data={deltas.map((d) => ({ date: d.date, delta: d.delta }))}
              series={[{ key: "delta", color: "var(--color-warning)", label: "Daily delta" }]}
              height={220}
            />
          ) : (
            <p className="text-sm text-(--color-muted)">Not enough snapshots yet.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-4 md:p-5">
          <h2 className="font-semibold mb-3">Platform comparison</h2>
          <div className="flex flex-col gap-2">
            {platformTotals.map((p) => {
              const max = platformTotals[0]?.views || 1;
              return (
                <div key={p.platform} className="flex items-center gap-3">
                  <div className="w-28 shrink-0">
                    <PlatformBadge platform={p.platform} size="sm" />
                  </div>
                  <div className="flex-1 h-2.5 rounded-full bg-(--color-panel-2) overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(p.views / max) * 100}%`, background: PLATFORM_COLORS[p.platform] }}
                    />
                  </div>
                  <span className="text-xs tabular-nums w-14 text-right text-(--color-muted)">{formatCompact(p.views)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 md:p-5">
          <h2 className="font-semibold mb-3">Top 5 by growth</h2>
          <div className="flex flex-col gap-2">
            {topGrowth.map(({ link, growth }) => (
              <div key={link.id} className="flex items-center justify-between gap-2">
                <span className="text-sm truncate">{link.title ?? link.username ?? link.normalizedUrl}</span>
                <span className="text-sm font-medium tabular-nums shrink-0" style={{ color: "var(--color-success)" }}>
                  +{formatCompact(growth)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 md:p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={18} className="text-(--color-accent)" />
          <h2 className="font-semibold">Smart insights</h2>
        </div>
        {bestPlatform && bestPostLink && (
          <p className="text-sm mb-2">
            Best platform: <strong>{bestPlatform.platform}</strong> · Best post:{" "}
            <strong>{bestPostLink.title ?? bestPostLink.username}</strong>
          </p>
        )}
        {insights.length === 0 ? (
          <p className="text-sm text-(--color-muted)">Add more snapshots over time to unlock growth insights.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {insights.map((i) => (
              <li key={i.id} className="text-sm flex items-start gap-2">
                <span
                  className="mt-1.5 size-1.5 rounded-full shrink-0"
                  style={{
                    background:
                      i.severity === "positive" ? "var(--color-success)" : i.severity === "warning" ? "var(--color-warning)" : "var(--color-muted)",
                  }}
                />
                {i.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

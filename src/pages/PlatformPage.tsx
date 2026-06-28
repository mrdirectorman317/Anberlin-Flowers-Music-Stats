import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { LinkCard } from "../components/LinkCard";
import { StatCard } from "../components/StatCard";
import { EmptyState } from "../components/EmptyState";
import { AuthStatusBadge } from "../components/AuthStatusBadge";
import { useActiveArtistId, useArtistLinks, useLinkSnapshots } from "../lib/useArtistData";
import { latestSnapshot, totalsFromLatest, velocity } from "../lib/metrics";
import { getAdapter } from "../adapters";
import { PLATFORM_LABELS } from "../lib/platform";
import type { Platform } from "../types";

function formatCompact(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function PlatformPage() {
  const { platform } = useParams<{ platform: Platform }>();
  const artistId = useActiveArtistId();
  const allLinks = useArtistLinks(artistId);
  const links = useMemo(() => allLinks.filter((l) => l.platform === platform && l.status !== "deleted"), [allLinks, platform]);
  const snapshots = useLinkSnapshots(links.map((l) => l.id));

  const snapshotsByLink = useMemo(() => {
    const map = new Map<string, typeof snapshots>();
    for (const l of links) map.set(l.id, snapshots.filter((s) => s.trackedLinkId === l.id));
    return map;
  }, [links, snapshots]);

  const latestPerLink = links.map((l) => latestSnapshot(snapshotsByLink.get(l.id) ?? [])).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const totals = totalsFromLatest(latestPerLink);
  const totalVelocity = links.reduce((acc, l) => acc + velocity(snapshotsByLink.get(l.id) ?? [], 7), 0);
  const bestLink = [...links].sort((a, b) => (latestSnapshot(snapshotsByLink.get(b.id) ?? [])?.views ?? 0) - (latestSnapshot(snapshotsByLink.get(a.id) ?? [])?.views ?? 0))[0];
  const needsAttention = links.filter((l) => l.status === "needs_auth" || l.status === "error");
  const adapter = platform ? getAdapter(platform) : undefined;

  if (!platform) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-semibold">{PLATFORM_LABELS[platform]}</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total views" value={formatCompact(totals.views)} />
        <StatCard label="Engagement" value={formatCompact(totals.engagement)} />
        <StatCard label="Velocity (7d)" value={`${formatCompact(totalVelocity)}/day`} />
        <StatCard label="Tracked links" value={String(links.length)} />
      </div>

      {bestLink && (
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-(--color-muted) uppercase tracking-wide">Best content</span>
          <p className="text-sm font-medium mt-1">{bestLink.title ?? bestLink.username ?? bestLink.normalizedUrl}</p>
        </div>
      )}

      {needsAttention.length > 0 && (
        <div className="glass-panel rounded-2xl p-4">
          <h2 className="font-semibold mb-2 text-sm">Needs attention</h2>
          <div className="flex flex-col gap-2">
            {needsAttention.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-2">
                <span className="text-sm truncate">{l.title ?? l.username ?? l.normalizedUrl}</span>
                <AuthStatusBadge status={l.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {adapter && (
        <div className="glass-panel rounded-2xl p-4">
          <h2 className="font-semibold mb-2 text-sm">Platform limitations</h2>
          <ul className="text-sm text-(--color-muted) flex flex-col gap-1 list-disc pl-5">
            {adapter.getLimitations().map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}

      {links.length === 0 ? (
        <EmptyState title={`No ${PLATFORM_LABELS[platform]} links yet`} description="Add one from the top bar to start tracking." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {links.map((l) => (
            <LinkCard key={l.id} link={l} />
          ))}
        </div>
      )}
    </div>
  );
}

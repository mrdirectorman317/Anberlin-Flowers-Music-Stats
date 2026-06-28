import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useActiveArtistId, useArtistLinks, useLinkSnapshots } from "../lib/useArtistData";
import { latestSnapshot } from "../lib/metrics";
import { PLATFORM_COLORS, PLATFORM_ICONS, PLATFORM_LABELS } from "../lib/platform";
import type { Platform } from "../types";

const PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube"];

function formatCompact(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function PlatformsHubPage() {
  const artistId = useActiveArtistId();
  const links = useArtistLinks(artistId);
  const snapshots = useLinkSnapshots(links.map((l) => l.id));

  const totalsByPlatform = useMemo(() => {
    return PLATFORMS.map((platform) => {
      const platformLinks = links.filter((l) => l.platform === platform);
      const views = platformLinks.reduce((acc, l) => {
        const latest = latestSnapshot(snapshots.filter((s) => s.trackedLinkId === l.id));
        return acc + (latest?.views ?? 0);
      }, 0);
      return { platform, count: platformLinks.length, views };
    });
  }, [links, snapshots]);

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-xl font-semibold">Platforms</h1>
      {totalsByPlatform.map(({ platform, count, views }) => {
        const Icon = PLATFORM_ICONS[platform];
        const color = PLATFORM_COLORS[platform];
        return (
          <Link
            key={platform}
            to={`/platform/${platform}`}
            className="glass-panel rounded-2xl p-4 flex items-center gap-3 hover:border-(--color-accent)"
          >
            <div className="size-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}1a`, color }}>
              <Icon size={20} />
            </div>
            <div className="flex-1">
              <div className="font-medium">{PLATFORM_LABELS[platform]}</div>
              <div className="text-xs text-(--color-muted)">{count} tracked links</div>
            </div>
            <div className="text-sm font-semibold tabular-nums">{formatCompact(views)}</div>
          </Link>
        );
      })}
    </div>
  );
}

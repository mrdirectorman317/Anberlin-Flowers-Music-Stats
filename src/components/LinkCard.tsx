import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";
import { Eye, Heart, MessageCircle } from "lucide-react";
import { PlatformBadge } from "./PlatformBadge";
import { AuthStatusBadge } from "./AuthStatusBadge";
import { LastUpdatedBadge } from "./LastUpdatedBadge";
import { Sparkline } from "./Sparkline";
import { db } from "../lib/storage";
import { latestSnapshot } from "../lib/metrics";
import { PLATFORM_COLORS, PLATFORM_ICONS } from "../lib/platform";
import type { TrackedLink } from "../types";

function formatCompact(n?: number): string {
  if (n === undefined) return "—";
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function LinkCard({ link }: { link: TrackedLink }) {
  const snapshots = useLiveQuery(() => db.metricSnapshots.where({ trackedLinkId: link.id }).toArray(), [link.id]) ?? [];
  const ordered = [...snapshots].sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
  const latest = latestSnapshot(snapshots);
  const sparklineData = ordered.slice(-14).map((s) => s.views ?? 0);
  const Icon = PLATFORM_ICONS[link.platform];
  const color = PLATFORM_COLORS[link.platform];

  return (
    <Link
      to={`/links/${link.id}`}
      className="glass-panel fade-up rounded-2xl p-4 flex flex-col gap-3 hover:border-(--color-accent) transition-colors block"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="size-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${color}1a`, color }}
          >
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{link.title ?? link.username ?? "Untitled link"}</div>
            <div className="text-xs text-(--color-muted) capitalize">{link.contentType}</div>
          </div>
        </div>
        <PlatformBadge platform={link.platform} size="sm" />
      </div>

      <div className="flex items-center gap-4 text-sm text-(--color-muted)">
        <span className="inline-flex items-center gap-1">
          <Eye size={14} /> {formatCompact(latest?.views)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Heart size={14} /> {formatCompact(latest?.likes)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle size={14} /> {formatCompact(latest?.comments)}
        </span>
      </div>

      {sparklineData.length > 1 && (
        <div className="h-10 -mx-1">
          <Sparkline data={sparklineData} color={color} />
        </div>
      )}

      <div className="flex items-center justify-between">
        <AuthStatusBadge status={link.status} />
        <LastUpdatedBadge lastFetchedAt={link.lastFetchedAt} source={latest?.source} />
      </div>
    </Link>
  );
}

import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";
import { PlatformBadge } from "./PlatformBadge";
import { AuthStatusBadge } from "./AuthStatusBadge";
import { db } from "../lib/storage";
import { latestSnapshot } from "../lib/metrics";
import type { TrackedLink } from "../types";

function formatCompact(n?: number): string {
  if (n === undefined) return "—";
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

function LinkRow({ link }: { link: TrackedLink }) {
  const snapshots = useLiveQuery(() => db.metricSnapshots.where({ trackedLinkId: link.id }).toArray(), [link.id]) ?? [];
  const latest = latestSnapshot(snapshots);
  return (
    <tr className="border-b border-(--color-border) last:border-0 hover:bg-white/3">
      <td className="py-3 px-3">
        <Link to={`/links/${link.id}`} className="font-medium text-sm hover:text-(--color-accent)">
          {link.title ?? link.username ?? "Untitled link"}
        </Link>
        <div className="text-xs text-(--color-muted) capitalize">{link.contentType}</div>
      </td>
      <td className="py-3 px-3">
        <PlatformBadge platform={link.platform} size="sm" />
      </td>
      <td className="py-3 px-3 text-sm tabular-nums">{formatCompact(latest?.views)}</td>
      <td className="py-3 px-3 text-sm tabular-nums">{formatCompact(latest?.likes)}</td>
      <td className="py-3 px-3 text-sm tabular-nums">{formatCompact(latest?.comments)}</td>
      <td className="py-3 px-3">
        <AuthStatusBadge status={link.status} />
      </td>
    </tr>
  );
}

export function LinkTable({ links }: { links: TrackedLink[] }) {
  return (
    <div className="glass-panel rounded-2xl overflow-x-auto">
      <table className="w-full text-left min-w-[640px]">
        <thead>
          <tr className="text-xs text-(--color-muted) uppercase tracking-wide border-b border-(--color-border)">
            <th className="py-3 px-3 font-medium">Link</th>
            <th className="py-3 px-3 font-medium">Platform</th>
            <th className="py-3 px-3 font-medium">Views</th>
            <th className="py-3 px-3 font-medium">Likes</th>
            <th className="py-3 px-3 font-medium">Comments</th>
            <th className="py-3 px-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {links.map((l) => (
            <LinkRow key={l.id} link={l} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

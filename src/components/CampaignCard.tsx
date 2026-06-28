import { Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../lib/storage";
import { latestSnapshot, totalsFromLatest } from "../lib/metrics";
import type { Campaign } from "../types";

function formatCompact(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const links = useLiveQuery(() => db.trackedLinks.where({ campaignId: campaign.id }).toArray(), [campaign.id]) ?? [];
  const allSnapshots = useLiveQuery(
    () => db.metricSnapshots.where("trackedLinkId").anyOf(links.map((l) => l.id)).toArray(),
    [links.map((l) => l.id).join(",")]
  ) ?? [];

  const latestPerLink = links
    .map((l) => latestSnapshot(allSnapshots.filter((s) => s.trackedLinkId === l.id)))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const totals = totalsFromLatest(latestPerLink);

  return (
    <Link
      to={`/campaigns/${campaign.id}`}
      className="glass-panel fade-up rounded-2xl p-5 flex flex-col gap-3 hover:border-(--color-accent) transition-colors block"
    >
      <div className="flex items-center gap-2">
        <span className="size-2.5 rounded-full" style={{ background: campaign.color ?? "var(--color-accent)" }} />
        <h3 className="font-semibold">{campaign.name}</h3>
      </div>
      {campaign.description && <p className="text-sm text-(--color-muted)">{campaign.description}</p>}
      <div className="flex gap-6 mt-1">
        <div>
          <div className="text-lg font-semibold tabular-nums">{formatCompact(totals.views)}</div>
          <div className="text-xs text-(--color-muted)">Views</div>
        </div>
        <div>
          <div className="text-lg font-semibold tabular-nums">{formatCompact(totals.engagement)}</div>
          <div className="text-xs text-(--color-muted)">Engagement</div>
        </div>
        <div>
          <div className="text-lg font-semibold tabular-nums">{links.length}</div>
          <div className="text-xs text-(--color-muted)">Linked posts</div>
        </div>
      </div>
    </Link>
  );
}

import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { db } from "../lib/storage";
import { LinkCard } from "../components/LinkCard";
import { StatCard } from "../components/StatCard";
import { EmptyState } from "../components/EmptyState";
import { latestSnapshot, totalsFromLatest } from "../lib/metrics";
import { useLinkSnapshots } from "../lib/useArtistData";

function formatCompact(n: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaign = useLiveQuery(() => (id ? db.campaigns.get(id) : undefined), [id]);
  const links = useLiveQuery(() => (id ? db.trackedLinks.where({ campaignId: id }).toArray() : []), [id]) ?? [];
  const snapshots = useLinkSnapshots(links.map((l) => l.id));

  const latestPerLink = useMemo(
    () => links.map((l) => latestSnapshot(snapshots.filter((s) => s.trackedLinkId === l.id))).filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [links, snapshots]
  );
  const totals = totalsFromLatest(latestPerLink);

  if (!campaign) return <p className="text-sm text-(--color-muted)">Campaign not found.</p>;

  return (
    <div className="flex flex-col gap-5">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-(--color-muted) hover:text-(--color-text)">
        <ArrowLeft size={16} /> Back
      </button>

      <div>
        <h1 className="text-xl font-semibold">{campaign.name}</h1>
        {campaign.description && <p className="text-sm text-(--color-muted) mt-1">{campaign.description}</p>}
        {(campaign.startDate || campaign.endDate) && (
          <p className="text-xs text-(--color-muted) mt-1">
            {campaign.startDate && format(new Date(campaign.startDate), "MMM d, yyyy")}
            {campaign.endDate && ` – ${format(new Date(campaign.endDate), "MMM d, yyyy")}`}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total reach" value={formatCompact(totals.views)} />
        <StatCard label="Engagement" value={formatCompact(totals.engagement)} />
        <StatCard
          label="Engagement rate"
          value={totals.engagementRate !== undefined ? `${(totals.engagementRate * 100).toFixed(1)}%` : "—"}
        />
        <StatCard label="Linked posts" value={String(links.length)} />
      </div>

      {links.length === 0 ? (
        <EmptyState title="No links in this campaign yet" description="Assign links to this campaign from the Add link form or a link's detail page." />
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

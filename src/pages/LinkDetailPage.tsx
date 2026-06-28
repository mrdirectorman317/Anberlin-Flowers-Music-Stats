import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { format } from "date-fns";
import { ArrowLeft, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { db } from "../lib/storage";
import { refreshLinkMetrics } from "../lib/links";
import { engagementRate, latestSnapshot, velocity } from "../lib/metrics";
import { PlatformBadge } from "../components/PlatformBadge";
import { AuthStatusBadge } from "../components/AuthStatusBadge";
import { LastUpdatedBadge } from "../components/LastUpdatedBadge";
import { MetricChart } from "../components/charts/MetricChart";
import { ErrorNotice } from "../components/ErrorNotice";
import { ManualMetricEntryForm } from "../components/forms/ManualMetricEntryForm";
import { getAdapter } from "../adapters";
import { PLATFORM_COLORS } from "../lib/platform";

function formatCompact(n?: number): string {
  if (n === undefined) return "—";
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function LinkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);

  const link = useLiveQuery(() => (id ? db.trackedLinks.get(id) : undefined), [id]);
  const snapshots = useLiveQuery(() => (id ? db.metricSnapshots.where({ trackedLinkId: id }).toArray() : []), [id]) ?? [];
  const campaign = useLiveQuery(() => (link?.campaignId ? db.campaigns.get(link.campaignId) : undefined), [link?.campaignId]);

  if (!link) {
    return <p className="text-sm text-(--color-muted)">Link not found.</p>;
  }

  const ordered = [...snapshots].sort((a, b) => +new Date(a.capturedAt) - +new Date(b.capturedAt));
  const latest = latestSnapshot(snapshots);
  const rate = latest ? engagementRate(latest) : undefined;
  const vel = velocity(snapshots, 7);
  const limitations = getAdapter(link.platform).getLimitations();

  const dailyGrowth = ordered.slice(-14).map((s, i, arr) => ({
    date: s.capturedAt,
    views: s.views ?? 0,
    delta: i === 0 ? 0 : (s.views ?? 0) - (arr[i - 1].views ?? 0),
  }));

  async function handleRefresh() {
    if (!link) return;
    setRefreshing(true);
    try {
      await refreshLinkMetrics(link.id);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleArchive() {
    if (!link) return;
    await db.trackedLinks.update(link.id, { status: "archived" });
    navigate("/links");
  }

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-(--color-muted) hover:text-(--color-text)">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4">
        <div
          className="h-32 rounded-xl flex items-center justify-center text-4xl font-semibold"
          style={{ background: `${PLATFORM_COLORS[link.platform]}1a`, color: PLATFORM_COLORS[link.platform] }}
        >
          {(link.title ?? link.username ?? "?").slice(0, 1).toUpperCase()}
        </div>

        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-semibold">{link.title ?? link.username ?? "Untitled link"}</h1>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <PlatformBadge platform={link.platform} />
              <AuthStatusBadge status={link.status} />
              <LastUpdatedBadge lastFetchedAt={link.lastFetchedAt} source={latest?.source} />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium hover:border-(--color-accent) disabled:opacity-50"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Refresh
            </button>
            <button
              onClick={handleArchive}
              className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium hover:border-(--color-danger)"
            >
              <Trash2 size={14} /> Archive
            </button>
          </div>
        </div>

        <a
          href={link.originalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-(--color-accent-2) break-all"
        >
          <ExternalLink size={14} className="shrink-0" /> {link.originalUrl}
        </a>

        {link.status === "needs_auth" && (
          <ErrorNotice
            title="Needs authorization"
            detail={`${link.platform} requires an authorized API connection to fetch real stats for this link. Use manual entry below until that's set up.`}
          />
        )}
        {link.status === "error" && <ErrorNotice title="Last fetch failed" detail="The API call errored. Try refreshing again, or enter stats manually." />}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Views" value={formatCompact(latest?.views)} />
          <Stat label="Likes" value={formatCompact(latest?.likes)} />
          <Stat label="Comments" value={formatCompact(latest?.comments)} />
          <Stat label="Shares" value={formatCompact(latest?.shares)} />
          <Stat label="Engagement rate" value={rate !== undefined ? `${(rate * 100).toFixed(1)}%` : "—"} />
          <Stat label="Velocity (7d)" value={`${formatCompact(vel)}/day`} />
          <Stat label="First tracked" value={link.addedAt ? format(new Date(link.addedAt), "MMM d, yyyy") : "—"} />
          <Stat label="Last checked" value={link.lastFetchedAt ? format(new Date(link.lastFetchedAt), "MMM d, HH:mm") : "—"} />
        </div>
      </div>

      {campaign && (
        <Link to={`/campaigns/${campaign.id}`} className="text-sm text-(--color-accent-2)">
          Part of campaign: {campaign.name}
        </Link>
      )}

      {link.tags.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {link.tags.map((t) => (
            <span key={t} className="text-xs rounded-full bg-(--color-panel-2) border border-(--color-border) px-2.5 py-1">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 md:p-5">
        <h2 className="font-semibold mb-3">Historical performance</h2>
        {ordered.length > 1 ? (
          <MetricChart data={ordered.map((s) => ({ date: s.capturedAt, views: s.views ?? 0 }))} series={[{ key: "views", color: PLATFORM_COLORS[link.platform], label: "Views" }]} />
        ) : (
          <p className="text-sm text-(--color-muted)">Not enough snapshots yet to chart a trend.</p>
        )}
      </div>

      {dailyGrowth.length > 0 && (
        <div className="glass-panel rounded-2xl overflow-x-auto">
          <table className="w-full text-left min-w-[420px]">
            <thead>
              <tr className="text-xs text-(--color-muted) uppercase tracking-wide border-b border-(--color-border)">
                <th className="py-3 px-3 font-medium">Date</th>
                <th className="py-3 px-3 font-medium">Views</th>
                <th className="py-3 px-3 font-medium">Daily growth</th>
              </tr>
            </thead>
            <tbody>
              {dailyGrowth.slice().reverse().map((d) => (
                <tr key={d.date} className="border-b border-(--color-border) last:border-0">
                  <td className="py-2.5 px-3 text-sm">{format(new Date(d.date), "MMM d, yyyy")}</td>
                  <td className="py-2.5 px-3 text-sm tabular-nums">{formatCompact(d.views)}</td>
                  <td className="py-2.5 px-3 text-sm tabular-nums" style={{ color: d.delta >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
                    {d.delta >= 0 ? "+" : ""}
                    {formatCompact(d.delta)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ManualMetricEntryForm link={link} />

      <div className="glass-panel rounded-2xl p-4 md:p-5">
        <h2 className="font-semibold mb-2">Platform limitations</h2>
        <ul className="text-sm text-(--color-muted) flex flex-col gap-1 list-disc pl-5">
          {limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>

      {latest?.rawJson != null && (
        <details className="glass-panel rounded-2xl p-4 md:p-5">
          <summary className="font-semibold cursor-pointer">Raw data viewer</summary>
          <pre className="text-xs mt-3 overflow-x-auto text-(--color-muted)">{JSON.stringify(latest.rawJson, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-(--color-muted) uppercase tracking-wide mb-0.5">{label}</div>
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

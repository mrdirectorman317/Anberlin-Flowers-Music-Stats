import { useState } from "react";
import { Copy, FileDown, Plus } from "lucide-react";
import { subDays } from "date-fns";
import { ReportCard } from "../components/ReportCard";
import { EmptyState } from "../components/EmptyState";
import { Modal } from "../components/Modal";
import { useActiveArtistId, useArtistLinks, useArtistReports, useLinkSnapshots } from "../lib/useArtistData";
import { generateReport, reportToMarkdown } from "../lib/reports";
import { db } from "../lib/storage";
import type { Report, ReportType } from "../types";

const REPORT_PERIODS: { type: ReportType; label: string; days: number }[] = [
  { type: "daily", label: "Daily (last 24h)", days: 1 },
  { type: "weekly", label: "Weekly (last 7d)", days: 7 },
  { type: "monthly", label: "Monthly (last 30d)", days: 30 },
];

export function ReportsPage() {
  const artistId = useActiveArtistId();
  const links = useArtistLinks(artistId);
  const snapshots = useLinkSnapshots(links.map((l) => l.id));
  const reports = useArtistReports(artistId);
  const [openReport, setOpenReport] = useState<Report | null>(null);
  const [generating, setGenerating] = useState(false);

  const snapshotsByLink = new Map<string, typeof snapshots>();
  for (const l of links) snapshotsByLink.set(l.id, snapshots.filter((s) => s.trackedLinkId === l.id));

  async function handleGenerate(type: ReportType, days: number) {
    if (!artistId) return;
    setGenerating(true);
    try {
      const periodEnd = new Date();
      const periodStart = subDays(periodEnd, days);
      const report = generateReport(artistId, links, snapshotsByLink, periodStart, periodEnd, type);
      await db.reports.put(report);
    } finally {
      setGenerating(false);
    }
  }

  function handleCopy(report: Report) {
    navigator.clipboard.writeText(reportToMarkdown(report, links));
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-semibold">Reports</h1>
        <div className="flex gap-2 flex-wrap">
          {REPORT_PERIODS.map((p) => (
            <button
              key={p.type}
              onClick={() => handleGenerate(p.type, p.days)}
              disabled={generating || links.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium hover:border-(--color-accent) disabled:opacity-50"
            >
              <Plus size={14} /> {p.label}
            </button>
          ))}
        </div>
      </div>

      {reports.length === 0 ? (
        <EmptyState title="No reports yet" description="Generate a daily, weekly, or monthly report from numbers already tracked." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} onOpen={() => setOpenReport(r)} />
          ))}
        </div>
      )}

      <Modal open={!!openReport} onClose={() => setOpenReport(null)} title={`${openReport?.reportType ?? ""} report`}>
        {openReport && (
          <div className="flex flex-col gap-4 print:text-black">
            <p className="text-sm">{openReport.summary}</p>
            <Section title="Highlights" items={openReport.highlights} />
            <Section title="Risks" items={openReport.risks} />
            <Section title="Recommendations" items={openReport.recommendations} />
            <div className="flex gap-2">
              <button
                onClick={() => handleCopy(openReport)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium hover:border-(--color-accent)"
              >
                <Copy size={14} /> Copy summary
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium hover:border-(--color-accent)"
              >
                <FileDown size={14} /> Export as PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold mb-1.5">{title}</h3>
      <ul className="text-sm text-(--color-muted) flex flex-col gap-1 list-disc pl-5">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

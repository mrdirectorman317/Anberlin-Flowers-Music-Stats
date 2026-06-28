import { format } from "date-fns";
import { FileText } from "lucide-react";
import type { Report } from "../types";

export function ReportCard({ report, onOpen }: { report: Report; onOpen?: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="glass-panel fade-up rounded-2xl p-5 flex flex-col gap-2 text-left hover:border-(--color-accent) transition-colors w-full"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-(--color-muted)">
          <FileText size={16} />
          <span className="text-xs uppercase tracking-wide font-medium">{report.reportType}</span>
        </div>
        <span className="text-xs text-(--color-muted)">{format(new Date(report.generatedAt), "MMM d, yyyy")}</span>
      </div>
      <div className="text-sm">{report.summary}</div>
      <div className="text-xs text-(--color-muted)">
        {format(new Date(report.periodStart), "MMM d")} – {format(new Date(report.periodEnd), "MMM d")}
      </div>
    </button>
  );
}

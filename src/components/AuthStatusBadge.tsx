import { AlertCircle, CheckCircle2, Pencil, ShieldAlert, WifiOff } from "lucide-react";
import type { LinkStatus } from "../types";

const STATUS_CONFIG: Record<LinkStatus, { label: string; color: string; Icon: typeof CheckCircle2 }> = {
  active: { label: "Active", color: "var(--color-success)", Icon: CheckCircle2 },
  archived: { label: "Archived", color: "var(--color-manual)", Icon: WifiOff },
  deleted: { label: "Deleted", color: "var(--color-danger)", Icon: AlertCircle },
  error: { label: "API unavailable", color: "var(--color-danger)", Icon: AlertCircle },
  needs_auth: { label: "Needs authorization", color: "var(--color-warning)", Icon: ShieldAlert },
  manual_only: { label: "Manual tracking only", color: "var(--color-manual)", Icon: Pencil },
};

export function AuthStatusBadge({ status }: { status: LinkStatus }) {
  const { label, color, Icon } = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ color, background: `${color}1a` }}
    >
      <Icon size={12} />
      {label}
    </span>
  );
}

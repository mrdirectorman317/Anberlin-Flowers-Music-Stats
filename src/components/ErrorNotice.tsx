import { AlertTriangle } from "lucide-react";

export function ErrorNotice({ title, detail }: { title: string; detail?: string }) {
  return (
    <div
      className="rounded-xl p-3 flex items-start gap-2 text-sm"
      style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.35)" }}
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0" style={{ color: "var(--color-danger)" }} />
      <div>
        <div className="font-medium" style={{ color: "var(--color-danger)" }}>
          {title}
        </div>
        {detail && <div className="text-(--color-muted) mt-0.5">{detail}</div>}
      </div>
    </div>
  );
}

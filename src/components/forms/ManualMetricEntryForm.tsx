import { useState } from "react";
import { addManualSnapshot } from "../../lib/links";
import type { TrackedLink } from "../../types";

const FIELDS: { key: "views" | "likes" | "comments" | "shares" | "saves" | "followers" | "subscribers"; label: string }[] = [
  { key: "views", label: "Views" },
  { key: "likes", label: "Likes" },
  { key: "comments", label: "Comments" },
  { key: "shares", label: "Shares" },
  { key: "saves", label: "Saves" },
  { key: "followers", label: "Followers" },
];

export function ManualMetricEntryForm({ link, onSaved }: { link: TrackedLink; onSaved?: () => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const parsed: Record<string, number> = {};
      for (const f of FIELDS) {
        const raw = values[f.key];
        if (raw !== undefined && raw !== "") parsed[f.key] = Number(raw);
      }
      await addManualSnapshot(link, parsed);
      setValues({});
      onSaved?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
      <h3 className="text-sm font-semibold">Manual stat entry</h3>
      <p className="text-xs text-(--color-muted)">
        Use this when the API can't fetch stats for this link. Enter numbers from the platform's own dashboard.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="text-xs text-(--color-muted) mb-1 block">{f.label}</label>
            <input
              type="number"
              inputMode="numeric"
              value={values[f.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              className="w-full rounded-lg bg-(--color-panel-2) border border-(--color-border) px-2.5 py-2 text-sm outline-none focus:border-(--color-accent)"
            />
          </div>
        ))}
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="self-start rounded-xl bg-(--color-accent) text-white text-sm font-medium px-4 py-2 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save snapshot"}
      </button>
    </div>
  );
}

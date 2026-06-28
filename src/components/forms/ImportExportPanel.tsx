import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { exportAll, importAll, type ExportBundle } from "../../lib/storage";

export function ImportExportPanel() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleExport() {
    const bundle = await exportAll();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artistpulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Backup downloaded.");
  }

  async function handleImportFile(file: File) {
    try {
      const text = await file.text();
      const bundle = JSON.parse(text) as ExportBundle;
      await importAll(bundle, "merge");
      setStatus(`Imported ${bundle.trackedLinks?.length ?? 0} links and ${bundle.metricSnapshots?.length ?? 0} snapshots.`);
    } catch {
      setStatus("Import failed — file isn't a valid ArtistPulse export.");
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
      <h3 className="text-sm font-semibold">Backup &amp; restore</h3>
      <p className="text-xs text-(--color-muted)">
        Everything lives in this browser's IndexedDB. Export regularly so you never lose history.
      </p>
      <div className="flex gap-3">
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-4 py-2 text-sm font-medium hover:border-(--color-accent)"
        >
          <Download size={14} /> Backup now
        </button>
        <button
          onClick={() => fileInput.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl bg-(--color-panel-2) border border-(--color-border) px-4 py-2 text-sm font-medium hover:border-(--color-accent)"
        >
          <Upload size={14} /> Import JSON
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImportFile(file);
            e.target.value = "";
          }}
        />
      </div>
      {status && <p className="text-xs text-(--color-success)">{status}</p>}
    </div>
  );
}

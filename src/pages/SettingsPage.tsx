import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { AlertTriangle } from "lucide-react";
import { db, wipeAll } from "../lib/storage";
import { ImportExportPanel } from "../components/forms/ImportExportPanel";
import { getAdapter } from "../adapters";
import { PLATFORM_LABELS } from "../lib/platform";
import { useActiveArtistId } from "../lib/useArtistData";
import type { Platform } from "../types";

const REAL_ADAPTER_PLATFORMS: Platform[] = ["youtube", "tiktok", "instagram"];

export function SettingsPage() {
  const artistId = useActiveArtistId();
  const artist = useLiveQuery(() => (artistId ? db.artists.get(artistId) : undefined), [artistId]);
  const [displayName, setDisplayName] = useState("");
  const [notes, setNotes] = useState("");
  const [authStatus, setAuthStatus] = useState<Record<string, boolean>>({});
  const [debugMode, setDebugMode] = useState(() => localStorage.getItem("artistpulse_debug") === "1");
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const counts = useLiveQuery(async () => ({
    artists: await db.artists.count(),
    links: await db.trackedLinks.count(),
    snapshots: await db.metricSnapshots.count(),
    campaigns: await db.campaigns.count(),
    reports: await db.reports.count(),
  }));

  useEffect(() => {
    if (artist) {
      setDisplayName(artist.displayName);
      setNotes(artist.notes ?? "");
    }
  }, [artist?.id]);

  useEffect(() => {
    Promise.all(REAL_ADAPTER_PLATFORMS.map(async (p) => [p, await getAdapter(p).validateAuth()] as const)).then((entries) => {
      setAuthStatus(Object.fromEntries(entries));
    });
  }, []);

  useEffect(() => {
    localStorage.setItem("artistpulse_debug", debugMode ? "1" : "0");
  }, [debugMode]);

  async function handleSaveProfile() {
    if (!artist) return;
    await db.artists.update(artist.id, { displayName, notes, updatedAt: new Date().toISOString() });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  }

  async function handleWipe() {
    await wipeAll();
    setConfirmWipe(false);
    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <h1 className="text-xl font-semibold">Settings</h1>

      <section className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
        <h2 className="font-semibold text-sm">Artist profile</h2>
        <div>
          <label className="text-xs text-(--color-muted) mb-1 block">Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm outline-none focus:border-(--color-accent)"
          />
        </div>
        <div>
          <label className="text-xs text-(--color-muted) mb-1 block">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm outline-none focus:border-(--color-accent)"
          />
        </div>
        <button onClick={handleSaveProfile} className="self-start rounded-xl bg-(--color-accent) text-white text-sm font-medium px-4 py-2">
          Save profile
        </button>
        {savedMsg && <span className="text-xs text-(--color-success)">Saved.</span>}
      </section>

      <section className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
        <h2 className="font-semibold text-sm">Platform connections</h2>
        <p className="text-xs text-(--color-muted)">
          Real API access requires a server-side proxy holding the platform's API key — keys never ship to this site. Until a proxy is
          configured (Phase 3: GitHub Actions or a serverless function), links on these platforms use manual stat entry.
        </p>
        {REAL_ADAPTER_PLATFORMS.map((p) => (
          <div key={p} className="flex items-center justify-between text-sm">
            <span>{PLATFORM_LABELS[p]}</span>
            <span style={{ color: authStatus[p] ? "var(--color-success)" : "var(--color-warning)" }}>
              {authStatus[p] ? "Connected" : "Not connected"}
            </span>
          </div>
        ))}
      </section>

      <section className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
        <h2 className="font-semibold text-sm">Fetch mode</h2>
        <p className="text-xs text-(--color-muted)">
          This deployment runs in manual mode: data is stored locally in this browser's IndexedDB and updates only when you tap Refresh or
          enter stats by hand. Scheduled automatic fetching needs a backend (see deployment notes below).
        </p>
      </section>

      <ImportExportPanel />

      <section className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">Debug mode</h2>
          <input type="checkbox" checked={debugMode} onChange={(e) => setDebugMode(e.target.checked)} className="size-4" />
        </div>
        {debugMode && counts && (
          <div className="text-xs text-(--color-muted) grid grid-cols-2 gap-1 mt-1">
            <span>Artists: {counts.artists}</span>
            <span>Links: {counts.links}</span>
            <span>Snapshots: {counts.snapshots}</span>
            <span>Campaigns: {counts.campaigns}</span>
            <span>Reports: {counts.reports}</span>
          </div>
        )}
      </section>

      <section className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
        <h2 className="font-semibold text-sm">GitHub Pages deployment</h2>
        <p className="text-xs text-(--color-muted)">
          This app is a static build deployed via <code>.github/workflows/deploy.yml</code>. Routing uses a hash router so it works
          directly from a GitHub Pages project URL with no server config. See the README for setup steps and how to wire up real API
          keys as GitHub Secrets later.
        </p>
      </section>

      <section className="rounded-2xl p-4 flex flex-col gap-3" style={{ border: "1px solid rgba(248,113,113,0.35)", background: "rgba(248,113,113,0.06)" }}>
        <h2 className="font-semibold text-sm flex items-center gap-1.5" style={{ color: "var(--color-danger)" }}>
          <AlertTriangle size={16} /> Danger zone
        </h2>
        <p className="text-xs text-(--color-muted)">Permanently delete all artists, links, snapshots, campaigns, and reports from this browser.</p>
        {confirmWipe ? (
          <div className="flex gap-2">
            <button onClick={handleWipe} className="rounded-xl bg-(--color-danger) text-white text-sm font-medium px-4 py-2">
              Confirm delete everything
            </button>
            <button onClick={() => setConfirmWipe(false)} className="rounded-xl bg-(--color-panel-2) border border-(--color-border) text-sm font-medium px-4 py-2">
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmWipe(true)}
            className="self-start rounded-xl border text-sm font-medium px-4 py-2"
            style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)" }}
          >
            Delete all data
          </button>
        )}
      </section>
    </div>
  );
}

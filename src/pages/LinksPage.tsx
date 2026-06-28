import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { LinkCard } from "../components/LinkCard";
import { LinkTable } from "../components/LinkTable";
import { EmptyState } from "../components/EmptyState";
import { useActiveArtistId, useArtistLinks } from "../lib/useArtistData";
import { useAppStore } from "../store/useAppStore";
import type { Platform } from "../types";
import { PLATFORM_LABELS } from "../lib/platform";

export function LinksPage() {
  const artistId = useActiveArtistId();
  const links = useArtistLinks(artistId);
  const search = useAppStore((s) => s.search);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");

  const filtered = useMemo(() => {
    return links.filter((l) => {
      if (platformFilter !== "all" && l.platform !== platformFilter) return false;
      if (l.status === "deleted") return false;
      if (!search.trim()) return true;
      const haystack = `${l.title ?? ""} ${l.username ?? ""} ${l.tags.join(" ")}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
  }, [links, search, platformFilter]);

  const platformsPresent = [...new Set(links.map((l) => l.platform))];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setPlatformFilter("all")}
            className="px-3 py-1.5 rounded-full text-xs font-medium"
            style={platformFilter === "all" ? { background: "var(--color-accent)", color: "white" } : { background: "var(--color-panel-2)", color: "var(--color-muted)" }}
          >
            All
          </button>
          {platformsPresent.map((p) => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={platformFilter === p ? { background: "var(--color-accent)", color: "white" } : { background: "var(--color-panel-2)", color: "var(--color-muted)" }}
            >
              {PLATFORM_LABELS[p]}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center gap-1 rounded-xl bg-(--color-panel-2) border border-(--color-border) p-1">
          <button
            onClick={() => setView("grid")}
            className="p-1.5 rounded-lg"
            style={view === "grid" ? { background: "var(--color-accent)", color: "white" } : { color: "var(--color-muted)" }}
            aria-label="Grid view"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setView("table")}
            className="p-1.5 rounded-lg"
            style={view === "table" ? { background: "var(--color-accent)", color: "white" } : { color: "var(--color-muted)" }}
            aria-label="Table view"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No links match" description="Try a different search or filter, or add a new link." />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l) => (
            <LinkCard key={l.id} link={l} />
          ))}
        </div>
      ) : (
        <LinkTable links={filtered} />
      )}
    </div>
  );
}

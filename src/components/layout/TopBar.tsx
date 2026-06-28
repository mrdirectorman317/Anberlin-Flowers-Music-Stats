import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Search } from "lucide-react";
import { db } from "../../lib/storage";
import { useAppStore } from "../../store/useAppStore";
import { DateRangeTabs } from "../DateRangeTabs";

export function TopBar({ onAddLink }: { onAddLink: () => void }) {
  const artists = useLiveQuery(() => db.artists.toArray()) ?? [];
  const { selectedArtistId, setSelectedArtistId, dateRangeKey, setDateRangeKey, search, setSearch } = useAppStore();

  const activeArtistId = selectedArtistId ?? artists[0]?.id ?? "";

  return (
    <div className="sticky top-0 z-30 glass-panel bg-(--color-panel)/80 border-b border-(--color-border) px-4 md:px-6 py-3 flex flex-wrap items-center gap-3">
      {artists.length > 0 && (
        <select
          value={activeArtistId}
          onChange={(e) => setSelectedArtistId(e.target.value)}
          className="rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2 text-sm font-medium outline-none"
        >
          {artists.map((a) => (
            <option key={a.id} value={a.id}>
              {a.displayName}
            </option>
          ))}
        </select>
      )}

      <DateRangeTabs value={dateRangeKey} onChange={setDateRangeKey} />

      <div className="relative flex-1 min-w-[140px] max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-muted)" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search links…"
          className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) pl-8 pr-3 py-2 text-sm outline-none focus:border-(--color-accent)"
        />
      </div>

      <button
        onClick={onAddLink}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-(--color-accent) text-white text-sm font-medium px-4 py-2 ml-auto"
      >
        <Plus size={16} /> Add link
      </button>
    </div>
  );
}

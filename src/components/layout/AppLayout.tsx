import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Plus } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { TopBar } from "./TopBar";
import { AddLinkModal } from "../forms/AddLinkModal";
import { db } from "../../lib/storage";
import { useAppStore } from "../../store/useAppStore";

export function AppLayout() {
  const [addOpen, setAddOpen] = useState(false);
  const artists = useLiveQuery(() => db.artists.toArray()) ?? [];
  const { selectedArtistId } = useAppStore();
  const artistId = selectedArtistId ?? artists[0]?.id;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
        <TopBar onAddLink={() => setAddOpen(true)} />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      <BottomNav />

      <button
        onClick={() => setAddOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-40 size-14 rounded-full bg-(--color-accent) text-white shadow-lg flex items-center justify-center"
        aria-label="Add link"
      >
        <Plus size={24} />
      </button>

      {artistId && <AddLinkModal open={addOpen} onClose={() => setAddOpen(false)} artistId={artistId} />}
    </div>
  );
}

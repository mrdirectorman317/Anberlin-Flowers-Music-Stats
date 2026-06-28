import { useState } from "react";
import { Plus } from "lucide-react";
import { CampaignCard } from "../components/CampaignCard";
import { EmptyState } from "../components/EmptyState";
import { Modal } from "../components/Modal";
import { useActiveArtistId, useArtistCampaigns } from "../lib/useArtistData";
import { db } from "../lib/storage";

export function CampaignsPage() {
  const artistId = useActiveArtistId();
  const campaigns = useArtistCampaigns(artistId);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function handleCreate() {
    if (!artistId || !name.trim()) return;
    await db.campaigns.put({
      id: crypto.randomUUID(),
      artistId,
      name: name.trim(),
      description: description.trim() || undefined,
      tags: [],
      color: "#8b5cf6",
    });
    setName("");
    setDescription("");
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Campaigns</h1>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-(--color-accent) text-white text-sm font-medium px-4 py-2"
        >
          <Plus size={16} /> New campaign
        </button>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          description="Group links into a campaign — like a single release or a teaser rollout — to track combined performance."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New campaign">
        <div className="flex flex-col gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Campaign name"
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2.5 text-sm outline-none focus:border-(--color-accent)"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2.5 text-sm outline-none focus:border-(--color-accent)"
          />
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="rounded-xl bg-(--color-accent) text-white font-medium py-2.5 disabled:opacity-50"
          >
            Create campaign
          </button>
        </div>
      </Modal>
    </div>
  );
}

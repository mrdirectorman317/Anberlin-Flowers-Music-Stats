import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Modal } from "../Modal";
import { PlatformBadge } from "../PlatformBadge";
import { parseUrl } from "../../lib/urlParser";
import { addLink } from "../../lib/links";
import { db } from "../../lib/storage";

export function AddLinkModal({
  open,
  onClose,
  artistId,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  artistId: string;
  onAdded?: (linkId: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [duplicateNotice, setDuplicateNotice] = useState(false);

  const campaigns = useLiveQuery(() => db.campaigns.where({ artistId }).toArray(), [artistId]) ?? [];

  const preview = useMemo(() => (url.trim() ? parseUrl(url) : null), [url]);

  async function handleSubmit() {
    if (!url.trim()) return;
    setSubmitting(true);
    setDuplicateNotice(false);
    try {
      const tagList = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const result = await addLink(artistId, url.trim(), {
        tags: tagList,
        campaignId: campaignId || undefined,
      });
      if (result.isDuplicate) {
        setDuplicateNotice(true);
        return;
      }
      onAdded?.(result.link.id);
      setUrl("");
      setTags("");
      setCampaignId("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a link">
      <div className="flex flex-col gap-4">
        <div>
          <label className="text-xs font-medium text-(--color-muted) mb-1 block">Paste a URL</label>
          <input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.tiktok.com/@artist/video/..."
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2.5 text-sm outline-none focus:border-(--color-accent)"
          />
          {preview && (
            <div className="mt-2 flex items-center gap-2">
              <PlatformBadge platform={preview.platform} size="sm" />
              <span className="text-xs text-(--color-muted) capitalize">{preview.contentType}</span>
            </div>
          )}
          {preview?.platform === "unknown" && (
            <p className="mt-1 text-xs text-(--color-warning)">
              Platform not recognized — this will be tracked as a manual link.
            </p>
          )}
          {duplicateNotice && (
            <p className="mt-1 text-xs text-(--color-warning)">This link is already being tracked.</p>
          )}
        </div>

        <div>
          <label className="text-xs font-medium text-(--color-muted) mb-1 block">Tags (comma separated)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="teaser, release"
            className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2.5 text-sm outline-none focus:border-(--color-accent)"
          />
        </div>

        {campaigns.length > 0 && (
          <div>
            <label className="text-xs font-medium text-(--color-muted) mb-1 block">Campaign</label>
            <select
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              className="w-full rounded-xl bg-(--color-panel-2) border border-(--color-border) px-3 py-2.5 text-sm outline-none focus:border-(--color-accent)"
            >
              <option value="">No campaign</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!url.trim() || submitting}
          className="w-full rounded-xl bg-(--color-accent) text-white font-medium py-2.5 disabled:opacity-50 transition"
        >
          {submitting ? "Adding…" : "Add link"}
        </button>
      </div>
    </Modal>
  );
}

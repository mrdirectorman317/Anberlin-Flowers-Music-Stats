import { db } from "./storage";
import { parseUrl } from "./urlParser";
import { getAdapter } from "../adapters";
import { AdapterAuthRequiredError } from "../adapters/types";
import type { LinkStatus, TrackedLink } from "../types";

export interface AddLinkResult {
  link: TrackedLink;
  isDuplicate: boolean;
}

export async function addLink(
  artistId: string,
  rawUrl: string,
  opts?: { tags?: string[]; campaignId?: string; notes?: string }
): Promise<AddLinkResult> {
  const parsed = parseUrl(rawUrl);
  const existing = await db.trackedLinks
    .where({ artistId })
    .filter((l) => l.normalizedUrl === parsed.normalizedUrl)
    .first();

  if (existing) {
    return { link: existing, isDuplicate: true };
  }

  const initialStatus: LinkStatus = parsed.platform === "unknown" ? "manual_only" : "active";

  const link: TrackedLink = {
    id: crypto.randomUUID(),
    artistId,
    originalUrl: rawUrl.trim(),
    normalizedUrl: parsed.normalizedUrl,
    platform: parsed.platform,
    contentType: parsed.contentType,
    platformContentId: parsed.platformContentId,
    username: parsed.username,
    addedAt: new Date().toISOString(),
    status: initialStatus,
    tags: opts?.tags ?? [],
    campaignId: opts?.campaignId,
    notes: opts?.notes,
  };

  await db.trackedLinks.put(link);
  await refreshLinkMetrics(link.id);
  return { link, isDuplicate: false };
}

export async function refreshLinkMetrics(linkId: string): Promise<TrackedLink | undefined> {
  const link = await db.trackedLinks.get(linkId);
  if (!link) return undefined;

  const adapter = getAdapter(link.platform);
  try {
    const authed = await adapter.validateAuth();
    if (!authed) {
      await db.trackedLinks.update(linkId, { status: "needs_auth" });
      return db.trackedLinks.get(linkId);
    }
    const snapshot = await adapter.fetchCurrentMetrics(link);
    await db.metricSnapshots.put(snapshot);
    await db.trackedLinks.update(linkId, { status: "active", lastFetchedAt: new Date().toISOString() });
  } catch (err) {
    if (err instanceof AdapterAuthRequiredError) {
      await db.trackedLinks.update(linkId, { status: "needs_auth" });
    } else {
      await db.trackedLinks.update(linkId, { status: "error" });
    }
  }
  return db.trackedLinks.get(linkId);
}

export async function addManualSnapshot(
  link: TrackedLink,
  values: Partial<Pick<import("../types").MetricSnapshot, "views" | "likes" | "comments" | "shares" | "saves" | "followers" | "subscribers">>
): Promise<void> {
  await db.metricSnapshots.put({
    id: crypto.randomUUID(),
    trackedLinkId: link.id,
    artistId: link.artistId,
    platform: link.platform,
    capturedAt: new Date().toISOString(),
    source: "manual",
    ...values,
  });
  await db.trackedLinks.update(link.id, { status: "manual_only", lastFetchedAt: new Date().toISOString() });
}

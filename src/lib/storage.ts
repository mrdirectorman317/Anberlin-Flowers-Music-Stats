import Dexie, { type Table } from "dexie";
import type { Artist, Campaign, MetricSnapshot, Report, TrackedLink } from "../types";
import { demoArtist, demoCampaign, demoLinks, demoSnapshots } from "../data/seedData";

export class ArtistPulseDB extends Dexie {
  artists!: Table<Artist, string>;
  trackedLinks!: Table<TrackedLink, string>;
  metricSnapshots!: Table<MetricSnapshot, string>;
  campaigns!: Table<Campaign, string>;
  reports!: Table<Report, string>;
  meta!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super("artistpulse");
    this.version(1).stores({
      artists: "id, name",
      trackedLinks: "id, artistId, platform, status, campaignId, normalizedUrl",
      metricSnapshots: "id, trackedLinkId, artistId, platform, capturedAt",
      campaigns: "id, artistId",
      reports: "id, artistId, reportType, generatedAt",
      meta: "key",
    });
  }
}

export const db = new ArtistPulseDB();

export async function isSeeded(): Promise<boolean> {
  const row = await db.meta.get("seeded");
  return Boolean(row?.value);
}

export async function markSeeded(): Promise<void> {
  await db.meta.put({ key: "seeded", value: true });
}

export async function seedDemoDataIfEmpty(): Promise<void> {
  if (await isSeeded()) return;
  const existingArtists = await db.artists.count();
  if (existingArtists > 0) {
    await markSeeded();
    return;
  }
  await db.transaction("rw", db.artists, db.trackedLinks, db.metricSnapshots, db.campaigns, async () => {
    await db.artists.put(demoArtist);
    await db.campaigns.put(demoCampaign);
    await db.trackedLinks.bulkPut(demoLinks);
    await db.metricSnapshots.bulkPut(demoSnapshots);
  });
  await markSeeded();
}

export interface ExportBundle {
  exportedAt: string;
  version: 1;
  artists: Artist[];
  trackedLinks: TrackedLink[];
  metricSnapshots: MetricSnapshot[];
  campaigns: Campaign[];
  reports: Report[];
}

export async function exportAll(): Promise<ExportBundle> {
  const [artists, trackedLinks, metricSnapshots, campaigns, reports] = await Promise.all([
    db.artists.toArray(),
    db.trackedLinks.toArray(),
    db.metricSnapshots.toArray(),
    db.campaigns.toArray(),
    db.reports.toArray(),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    artists,
    trackedLinks,
    metricSnapshots,
    campaigns,
    reports,
  };
}

export async function importAll(bundle: ExportBundle, mode: "merge" | "replace" = "merge"): Promise<void> {
  await db.transaction("rw", db.artists, db.trackedLinks, db.metricSnapshots, db.campaigns, db.reports, async () => {
    if (mode === "replace") {
      await Promise.all([
        db.artists.clear(),
        db.trackedLinks.clear(),
        db.metricSnapshots.clear(),
        db.campaigns.clear(),
        db.reports.clear(),
      ]);
    }
    await db.artists.bulkPut(bundle.artists);
    await db.trackedLinks.bulkPut(bundle.trackedLinks);
    await db.metricSnapshots.bulkPut(bundle.metricSnapshots);
    await db.campaigns.bulkPut(bundle.campaigns);
    await db.reports.bulkPut(bundle.reports);
  });
}

export async function wipeAll(): Promise<void> {
  await db.transaction("rw", [db.artists, db.trackedLinks, db.metricSnapshots, db.campaigns, db.reports, db.meta], async () => {
    await Promise.all([
      db.artists.clear(),
      db.trackedLinks.clear(),
      db.metricSnapshots.clear(),
      db.campaigns.clear(),
      db.reports.clear(),
      db.meta.clear(),
    ]);
  });
}

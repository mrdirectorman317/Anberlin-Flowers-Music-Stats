import type { Artist, Campaign, MetricSnapshot, TrackedLink } from "../types";

/**
 * Believable demo dataset so ArtistPulse is fully usable with zero setup.
 * All numbers are simulated (source: "mock") and clearly labeled as demo data
 * in the UI. Swap this file's content for a real artist's hardcoded links
 * once they're provided — see README "Adding a real artist" section.
 */

const DAY = 86400000;
const now = Date.now();
const releaseTime = now - 45 * DAY;

export const demoArtist: Artist = {
  id: "artist-demo",
  name: "demo-artist",
  displayName: "Demo Artist",
  notes: "Sample dataset shipped with ArtistPulse. Replace via Settings > Import or by editing src/data/seedData.ts.",
  createdAt: new Date(now - 90 * DAY).toISOString(),
  updatedAt: new Date(now).toISOString(),
};

export const demoCampaign: Campaign = {
  id: "campaign-single-release",
  artistId: demoArtist.id,
  name: "Single Release — \"Wildflower\"",
  description: "Lead single rollout: teaser clips, BTS, release-day push, and follow-up content.",
  startDate: new Date(releaseTime - 14 * DAY).toISOString(),
  endDate: new Date(releaseTime + 21 * DAY).toISOString(),
  color: "#8b5cf6",
  tags: ["single", "release"],
};

interface SeedLinkDef {
  id: string;
  platform: TrackedLink["platform"];
  contentType: TrackedLink["contentType"];
  title: string;
  url: string;
  publishedOffsetDays: number;
  baseDailyViews: number;
  growthCurve: "steady" | "spike" | "slow-fade";
  campaign?: boolean;
  tags: string[];
}

const linkDefs: SeedLinkDef[] = [
  {
    id: "link-yt-mv",
    platform: "youtube",
    contentType: "video",
    title: "Wildflower (Official Music Video)",
    url: "https://www.youtube.com/watch?v=demo_wildflower_mv",
    publishedOffsetDays: 45,
    baseDailyViews: 4200,
    growthCurve: "spike",
    campaign: true,
    tags: ["music video", "release"],
  },
  {
    id: "link-yt-short-1",
    platform: "youtube",
    contentType: "short",
    title: "Wildflower — Chorus Snippet (Short)",
    url: "https://www.youtube.com/shorts/demo_wildflower_chorus",
    publishedOffsetDays: 47,
    baseDailyViews: 2600,
    growthCurve: "steady",
    campaign: true,
    tags: ["short", "release"],
  },
  {
    id: "link-yt-short-2",
    platform: "youtube",
    contentType: "short",
    title: "Studio BTS — Vocal Take 3 (Short)",
    url: "https://www.youtube.com/shorts/demo_studio_bts",
    publishedOffsetDays: 52,
    baseDailyViews: 900,
    growthCurve: "slow-fade",
    campaign: true,
    tags: ["bts", "short"],
  },
  {
    id: "link-tt-1",
    platform: "tiktok",
    contentType: "video",
    title: "Wildflower teaser — 15 sec",
    url: "https://www.tiktok.com/@demoartist/video/7000000000000000001",
    publishedOffsetDays: 49,
    baseDailyViews: 9800,
    growthCurve: "spike",
    campaign: true,
    tags: ["teaser", "release"],
  },
  {
    id: "link-tt-2",
    platform: "tiktok",
    contentType: "video",
    title: "Getting ready for the release (BTS)",
    url: "https://www.tiktok.com/@demoartist/video/7000000000000000002",
    publishedOffsetDays: 44,
    baseDailyViews: 3100,
    growthCurve: "steady",
    campaign: true,
    tags: ["bts"],
  },
  {
    id: "link-tt-3",
    platform: "tiktok",
    contentType: "video",
    title: "Studio session — guitar riff",
    url: "https://www.tiktok.com/@demoartist/video/7000000000000000003",
    publishedOffsetDays: 70,
    baseDailyViews: 1400,
    growthCurve: "slow-fade",
    tags: ["bts"],
  },
  {
    id: "link-tt-profile",
    platform: "tiktok",
    contentType: "profile",
    title: "@demoartist (TikTok profile)",
    url: "https://www.tiktok.com/@demoartist",
    publishedOffsetDays: 90,
    baseDailyViews: 0,
    growthCurve: "steady",
    tags: ["profile"],
  },
  {
    id: "link-ig-reel-1",
    platform: "instagram",
    contentType: "reel",
    title: "Wildflower Reel — release day",
    url: "https://www.instagram.com/reel/demo_wildflower_release/",
    publishedOffsetDays: 45,
    baseDailyViews: 5400,
    growthCurve: "spike",
    campaign: true,
    tags: ["release"],
  },
  {
    id: "link-ig-reel-2",
    platform: "instagram",
    contentType: "reel",
    title: "Teaser countdown — Day 3",
    url: "https://www.instagram.com/reel/demo_teaser_day3/",
    publishedOffsetDays: 48,
    baseDailyViews: 2200,
    growthCurve: "steady",
    campaign: true,
    tags: ["teaser"],
  },
  {
    id: "link-ig-post-1",
    platform: "instagram",
    contentType: "post",
    title: "Single artwork reveal",
    url: "https://www.instagram.com/p/demo_artwork_reveal/",
    publishedOffsetDays: 51,
    baseDailyViews: 1100,
    growthCurve: "slow-fade",
    campaign: true,
    tags: ["artwork"],
  },
  {
    id: "link-ig-profile",
    platform: "instagram",
    contentType: "profile",
    title: "@demoartist (Instagram profile)",
    url: "https://www.instagram.com/demoartist/",
    publishedOffsetDays: 90,
    baseDailyViews: 0,
    growthCurve: "steady",
    tags: ["profile"],
  },
];

function buildLink(def: SeedLinkDef): TrackedLink {
  const publishedAt = new Date(now - def.publishedOffsetDays * DAY).toISOString();
  return {
    id: def.id,
    artistId: demoArtist.id,
    originalUrl: def.url,
    normalizedUrl: def.url,
    platform: def.platform,
    contentType: def.contentType,
    title: def.title,
    publishedAt,
    addedAt: publishedAt,
    lastFetchedAt: new Date(now - DAY).toISOString(),
    status: "active",
    tags: def.tags,
    campaignId: def.campaign ? demoCampaign.id : undefined,
  };
}

export const demoLinks: TrackedLink[] = linkDefs.map(buildLink);

function dailyMultiplier(curve: SeedLinkDef["growthCurve"], dayIndex: number, totalDays: number): number {
  if (curve === "steady") return 1 + Math.sin(dayIndex / 5) * 0.15;
  if (curve === "slow-fade") return Math.max(0.15, 1 - dayIndex / (totalDays * 1.3));
  // spike curve: ramps in, big spike around publish, tapers off
  const peak = 2;
  if (dayIndex < peak) return 0.4 + dayIndex * 0.3;
  const decay = Math.exp(-(dayIndex - peak) / 14);
  return 0.5 + decay * 4.5;
}

function buildSnapshotsForLink(def: SeedLinkDef): MetricSnapshot[] {
  if (def.baseDailyViews === 0) {
    // profile links: track followers only, weekly cadence
    const snaps: MetricSnapshot[] = [];
    let followers = 4200;
    for (let d = def.publishedOffsetDays; d >= 0; d -= 7) {
      followers += Math.round(40 + Math.random() * 60);
      snaps.push({
        id: `${def.id}-snap-${d}`,
        trackedLinkId: def.id,
        artistId: demoArtist.id,
        platform: def.platform,
        capturedAt: new Date(now - d * DAY).toISOString(),
        followers,
        source: "mock",
      });
    }
    return snaps;
  }

  const snaps: MetricSnapshot[] = [];
  let cumulativeViews = 0;
  const totalDays = def.publishedOffsetDays;
  for (let daysAgo = totalDays; daysAgo >= 0; daysAgo--) {
    const dayIndex = totalDays - daysAgo;
    const mult = dailyMultiplier(def.growthCurve, dayIndex, totalDays);
    const jitter = 0.85 + Math.random() * 0.3;
    const dailyViews = Math.max(0, Math.round(def.baseDailyViews * mult * jitter));
    cumulativeViews += dailyViews;
    const likes = Math.round(cumulativeViews * (0.07 + Math.random() * 0.03));
    const comments = Math.round(cumulativeViews * (0.006 + Math.random() * 0.004));
    const shares = Math.round(cumulativeViews * (0.01 + Math.random() * 0.008));
    const saves = Math.round(cumulativeViews * (0.012 + Math.random() * 0.006));
    snaps.push({
      id: `${def.id}-snap-${daysAgo}`,
      trackedLinkId: def.id,
      artistId: demoArtist.id,
      platform: def.platform,
      capturedAt: new Date(now - daysAgo * DAY).toISOString(),
      views: cumulativeViews,
      likes,
      comments,
      shares,
      saves,
      source: "mock",
    });
  }
  return snaps;
}

export const demoSnapshots: MetricSnapshot[] = linkDefs.flatMap(buildSnapshotsForLink);

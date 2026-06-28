export type Platform =
  | "tiktok"
  | "instagram"
  | "youtube"
  | "spotify"
  | "apple_music"
  | "website"
  | "manual"
  | "unknown";

export type ContentType =
  | "video"
  | "short"
  | "reel"
  | "post"
  | "profile"
  | "channel"
  | "playlist"
  | "song"
  | "album"
  | "website"
  | "other";

export type LinkStatus =
  | "active"
  | "archived"
  | "deleted"
  | "error"
  | "needs_auth"
  | "manual_only";

export type DataSource = "api" | "manual" | "csv" | "mock";

export interface Artist {
  id: string;
  name: string;
  displayName: string;
  imageUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackedLink {
  id: string;
  artistId: string;
  originalUrl: string;
  normalizedUrl: string;
  platform: Platform;
  contentType: ContentType;
  platformContentId?: string;
  platformUserId?: string;
  username?: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  publishedAt?: string;
  addedAt: string;
  lastFetchedAt?: string;
  status: LinkStatus;
  tags: string[];
  campaignId?: string;
  notes?: string;
}

export interface MetricSnapshot {
  id: string;
  trackedLinkId: string;
  artistId: string;
  platform: Platform;
  capturedAt: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  followers?: number;
  subscribers?: number;
  impressions?: number;
  reach?: number;
  watchTime?: number;
  averageViewDuration?: number;
  engagementRate?: number;
  rawJson?: unknown;
  source: DataSource;
}

export interface Campaign {
  id: string;
  artistId: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  color?: string;
  tags: string[];
}

export type ReportType = "daily" | "weekly" | "monthly" | "campaign" | "custom";

export interface Report {
  id: string;
  artistId: string;
  periodStart: string;
  periodEnd: string;
  reportType: ReportType;
  generatedAt: string;
  summary: string;
  highlights: string[];
  risks: string[];
  recommendations: string[];
  topLinks: string[];
  rawMetrics: unknown;
}

export type DateRangeKey = "today" | "24h" | "7d" | "30d" | "90d" | "all" | "custom";

export interface DateRange {
  key: DateRangeKey;
  start: Date;
  end: Date;
}

export interface ParsedLink {
  platform: Platform;
  contentType: ContentType;
  normalizedUrl: string;
  platformContentId?: string;
  username?: string;
}

import type { MetricSnapshot, ParsedLink, TrackedLink } from "../../types";
import { detectPlatform, parseUrl } from "../../lib/urlParser";
import { AdapterAuthRequiredError, type SocialPlatformAdapter } from "../types";

/**
 * Real YouTube Data API v3 adapter stub.
 * Browsers must never hold a YouTube API key, so this only works once
 * VITE_YOUTUBE_API_PROXY_URL points at a serverless/Actions-backed proxy
 * (Phase 3). Until then it honestly reports "needs_auth" instead of faking data.
 */
export class YouTubeAdapter implements SocialPlatformAdapter {
  platform = "youtube" as const;

  private get proxyUrl(): string | undefined {
    return import.meta.env.VITE_YOUTUBE_API_PROXY_URL as string | undefined;
  }

  detect(url: string): boolean {
    return detectPlatform(url) === "youtube";
  }

  parse(url: string): ParsedLink {
    return parseUrl(url);
  }

  async validateAuth(): Promise<boolean> {
    return Boolean(this.proxyUrl);
  }

  async fetchCurrentMetrics(link: TrackedLink): Promise<MetricSnapshot> {
    if (!(await this.validateAuth()) || !this.proxyUrl) {
      throw new AdapterAuthRequiredError(this.platform);
    }
    const endpoint = `${this.proxyUrl}?id=${encodeURIComponent(link.platformContentId ?? "")}&type=${link.contentType}`;
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error(`YouTube proxy responded ${res.status}`);
    const raw = await res.json();
    const stats = raw.items?.[0]?.statistics ?? {};
    return {
      id: crypto.randomUUID(),
      trackedLinkId: link.id,
      artistId: link.artistId,
      platform: "youtube",
      capturedAt: new Date().toISOString(),
      views: numOrUndef(stats.viewCount),
      likes: numOrUndef(stats.likeCount),
      comments: numOrUndef(stats.commentCount),
      subscribers: numOrUndef(stats.subscriberCount),
      rawJson: raw,
      source: "api",
    };
  }

  async fetchMetadata(link: TrackedLink): Promise<Partial<TrackedLink>> {
    if (!(await this.validateAuth())) return {};
    return link;
  }

  getLimitations(): string[] {
    return [
      "Requires a server-side proxy holding a YouTube Data API key (never exposed to the browser).",
      "Subject to YouTube API daily quota limits; heavy polling can exhaust quota.",
      "Channel-level stats require the channel owner to authorize via OAuth.",
    ];
  }
}

function numOrUndef(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

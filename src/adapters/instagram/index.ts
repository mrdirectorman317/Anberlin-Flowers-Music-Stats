import type { MetricSnapshot, ParsedLink, TrackedLink } from "../../types";
import { detectPlatform, parseUrl } from "../../lib/urlParser";
import { AdapterAuthRequiredError, type SocialPlatformAdapter } from "../types";

/**
 * Instagram adapter stub. Graph API insights only work for posts/reels owned
 * by an authorized professional/media account linked via Facebook Login —
 * there is no way to pull stats for an arbitrary public Reel/post URL.
 * This always reports "needs_auth" for unowned content so the UI routes to
 * manual stat entry instead of presenting fabricated numbers.
 */
export class InstagramAdapter implements SocialPlatformAdapter {
  platform = "instagram" as const;

  private get proxyUrl(): string | undefined {
    return import.meta.env.VITE_INSTAGRAM_API_PROXY_URL as string | undefined;
  }

  detect(url: string): boolean {
    return detectPlatform(url) === "instagram";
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
    const endpoint = `${this.proxyUrl}?id=${encodeURIComponent(link.platformContentId ?? "")}`;
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error(`Instagram proxy responded ${res.status}`);
    const raw = await res.json();
    return {
      id: crypto.randomUUID(),
      trackedLinkId: link.id,
      artistId: link.artistId,
      platform: "instagram",
      capturedAt: new Date().toISOString(),
      views: raw.video_view_count ?? raw.impressions,
      likes: raw.like_count,
      comments: raw.comments_count,
      shares: raw.shares,
      saves: raw.saved,
      reach: raw.reach,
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
      "Graph API insights require the content to belong to an authorized professional/media Instagram account.",
      "Arbitrary public Reel/post URLs cannot be queried — use manual stat entry for those.",
      "Profile-level reach/impressions require Facebook Business login and app review.",
    ];
  }
}

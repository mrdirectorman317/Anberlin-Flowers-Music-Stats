import type { MetricSnapshot, ParsedLink, TrackedLink } from "../../types";
import { detectPlatform, parseUrl } from "../../lib/urlParser";
import { AdapterAuthRequiredError, type SocialPlatformAdapter } from "../types";

/**
 * TikTok adapter stub. TikTok's official API requires app review and an
 * authorized creator/business account per video — it cannot pull stats for
 * an arbitrary public URL. Until a proxy + auth flow exists, this reports
 * "needs_auth" so the UI falls back to manual entry instead of faking data.
 */
export class TikTokAdapter implements SocialPlatformAdapter {
  platform = "tiktok" as const;

  private get proxyUrl(): string | undefined {
    return import.meta.env.VITE_TIKTOK_API_PROXY_URL as string | undefined;
  }

  detect(url: string): boolean {
    return detectPlatform(url) === "tiktok";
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
    if (!res.ok) throw new Error(`TikTok proxy responded ${res.status}`);
    const raw = await res.json();
    return {
      id: crypto.randomUUID(),
      trackedLinkId: link.id,
      artistId: link.artistId,
      platform: "tiktok",
      capturedAt: new Date().toISOString(),
      views: raw.view_count,
      likes: raw.like_count,
      comments: raw.comment_count,
      shares: raw.share_count,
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
      "TikTok's official API only exposes stats for videos owned by an authorized business/creator account.",
      "Stats for arbitrary public videos are not available via official API — use manual entry.",
      "Even when authorized, counts can lag the app UI by a delay TikTok controls.",
    ];
  }
}

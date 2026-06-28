import type { MetricSnapshot, ParsedLink, Platform, TrackedLink } from "../types";
import { parseUrl } from "../lib/urlParser";
import type { SocialPlatformAdapter } from "./types";

/** Generates plausible-but-fake metrics so the whole UI works with zero API keys. Demo/dev only — snapshots are tagged source: "mock" and the UI must never call this "live". */
export class MockAdapter implements SocialPlatformAdapter {
  platform: Platform;

  constructor(platform: Platform) {
    this.platform = platform;
  }

  detect(url: string): boolean {
    return parseUrl(url).platform === this.platform;
  }

  parse(url: string): ParsedLink {
    return parseUrl(url);
  }

  async validateAuth(): Promise<boolean> {
    return true;
  }

  async fetchCurrentMetrics(link: TrackedLink): Promise<MetricSnapshot> {
    const base = 1000 + Math.floor(Math.random() * 5000);
    const views = base * 10;
    return {
      id: crypto.randomUUID(),
      trackedLinkId: link.id,
      artistId: link.artistId,
      platform: this.platform,
      capturedAt: new Date().toISOString(),
      views,
      likes: Math.floor(views * 0.08),
      comments: Math.floor(views * 0.01),
      shares: Math.floor(views * 0.015),
      saves: Math.floor(views * 0.02),
      source: "mock",
    };
  }

  async fetchMetadata(_link: TrackedLink): Promise<Partial<TrackedLink>> {
    return { lastFetchedAt: new Date().toISOString() };
  }

  getLimitations(): string[] {
    return ["Demo mode: numbers are simulated for preview purposes and are not real."];
  }
}

import type { MetricSnapshot, ParsedLink, Platform, TrackedLink } from "../types";

export interface SocialPlatformAdapter {
  platform: Platform;
  detect(url: string): boolean;
  parse(url: string): ParsedLink;
  fetchCurrentMetrics(link: TrackedLink): Promise<MetricSnapshot>;
  fetchMetadata(link: TrackedLink): Promise<Partial<TrackedLink>>;
  validateAuth(): Promise<boolean>;
  getLimitations(): string[];
}

export class AdapterAuthRequiredError extends Error {
  constructor(platform: Platform) {
    super(`${platform} requires authorization before metrics can be fetched.`);
    this.name = "AdapterAuthRequiredError";
  }
}

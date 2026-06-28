import type { Platform } from "../types";
import { parseUrl, detectPlatform } from "../lib/urlParser";
import { YouTubeAdapter } from "./youtube";
import { TikTokAdapter } from "./tiktok";
import { InstagramAdapter } from "./instagram";
import { MockAdapter } from "./mock";
import type { SocialPlatformAdapter } from "./types";

const youtube = new YouTubeAdapter();
const tiktok = new TikTokAdapter();
const instagram = new InstagramAdapter();

const realAdapters: Partial<Record<Platform, SocialPlatformAdapter>> = {
  youtube,
  tiktok,
  instagram,
};

export function getAdapter(platform: Platform): SocialPlatformAdapter {
  return realAdapters[platform] ?? new MockAdapter(platform);
}

export { detectPlatform, parseUrl };
export type { SocialPlatformAdapter };

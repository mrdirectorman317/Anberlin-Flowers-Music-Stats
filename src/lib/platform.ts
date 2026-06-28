import { Camera, Disc3, Globe, Music2, Pencil, Video } from "lucide-react";
import type { ComponentType } from "react";
import type { Platform } from "../types";

export const PLATFORM_LABELS: Record<Platform, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
  spotify: "Spotify",
  apple_music: "Apple Music",
  website: "Website",
  manual: "Manual",
  unknown: "Unknown",
};

export const PLATFORM_COLORS: Record<Platform, string> = {
  tiktok: "var(--color-tiktok)",
  instagram: "var(--color-instagram)",
  youtube: "var(--color-youtube)",
  spotify: "var(--color-spotify)",
  apple_music: "#fc3c6d",
  website: "var(--color-accent-2)",
  manual: "var(--color-manual)",
  unknown: "var(--color-manual)",
};

export const PLATFORM_ICONS: Record<Platform, ComponentType<{ size?: number; className?: string }>> = {
  tiktok: Music2,
  instagram: Camera,
  youtube: Video,
  spotify: Disc3,
  apple_music: Disc3,
  website: Globe,
  manual: Pencil,
  unknown: Globe,
};

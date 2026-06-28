import type { ContentType, ParsedLink, Platform } from "../types";

const TRACKING_PARAM_PREFIXES = ["utm_", "igshid", "igsh", "si", "feature", "ref", "ref_", "_r", "is_from_webapp", "sender_device", "spm_id_from", "t"];

function stripTrackingParams(url: URL): URL {
  const clean = new URL(url.toString());
  const keysToDelete: string[] = [];
  clean.searchParams.forEach((_value, key) => {
    const lower = key.toLowerCase();
    if (TRACKING_PARAM_PREFIXES.some((p) => lower === p || lower.startsWith(p))) {
      keysToDelete.push(key);
    }
  });
  keysToDelete.forEach((k) => clean.searchParams.delete(k));
  return clean;
}

function safeParseUrl(raw: string): URL | null {
  let candidate = raw.trim();
  if (!candidate) return null;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    return new URL(candidate);
  } catch {
    return null;
  }
}

function normalize(url: URL): string {
  const clean = stripTrackingParams(url);
  clean.hostname = clean.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  clean.hash = "";
  let pathname = clean.pathname.replace(/\/+$/, "");
  if (pathname === "") pathname = "/";
  clean.pathname = pathname;
  const search = clean.search;
  return `https://${clean.hostname}${clean.pathname}${search}`;
}

interface DetectedLink {
  platform: Platform;
  contentType: ContentType;
  platformContentId?: string;
  username?: string;
}

function detectYouTube(url: URL): DetectedLink | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    const id = parts[0];
    if (id) return { platform: "youtube", contentType: "video", platformContentId: id };
  }

  if (host === "youtube.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") {
      const id = url.searchParams.get("v");
      return { platform: "youtube", contentType: "video", platformContentId: id ?? undefined };
    }
    if (parts[0] === "shorts" && parts[1]) {
      return { platform: "youtube", contentType: "short", platformContentId: parts[1] };
    }
    if (parts[0] === "playlist") {
      const id = url.searchParams.get("list");
      return { platform: "youtube", contentType: "playlist", platformContentId: id ?? undefined };
    }
    if (parts[0] === "channel" && parts[1]) {
      return { platform: "youtube", contentType: "channel", platformContentId: parts[1], username: parts[1] };
    }
    if (parts[0]?.startsWith("@")) {
      return { platform: "youtube", contentType: "channel", username: parts[0].slice(1) };
    }
    if (parts[0] === "c" && parts[1]) {
      return { platform: "youtube", contentType: "channel", username: parts[1] };
    }
    if (parts[0] === "user" && parts[1]) {
      return { platform: "youtube", contentType: "channel", username: parts[1] };
    }
  }
  return null;
}

function detectTikTok(url: URL): DetectedLink | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  if (host !== "tiktok.com" && host !== "vm.tiktok.com" && host !== "vt.tiktok.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "vm.tiktok.com" || host === "vt.tiktok.com") {
    return { platform: "tiktok", contentType: "video", platformContentId: parts[0] };
  }

  const videoIdx = parts.indexOf("video");
  if (videoIdx !== -1 && parts[videoIdx + 1]) {
    const username = parts[0]?.startsWith("@") ? parts[0].slice(1) : undefined;
    return { platform: "tiktok", contentType: "video", platformContentId: parts[videoIdx + 1], username };
  }

  if (parts[0]?.startsWith("@") && !parts[1]) {
    return { platform: "tiktok", contentType: "profile", username: parts[0].slice(1) };
  }

  if (parts[0]?.startsWith("@")) {
    return { platform: "tiktok", contentType: "profile", username: parts[0].slice(1) };
  }

  return { platform: "tiktok", contentType: "other" };
}

function detectInstagram(url: URL): DetectedLink | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  if (host !== "instagram.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts[0] === "reel" && parts[1]) {
    return { platform: "instagram", contentType: "reel", platformContentId: parts[1] };
  }
  if (parts[0] === "reels" && parts[1]) {
    return { platform: "instagram", contentType: "reel", platformContentId: parts[1] };
  }
  if (parts[0] === "p" && parts[1]) {
    return { platform: "instagram", contentType: "post", platformContentId: parts[1] };
  }
  if (parts[0] === "tv" && parts[1]) {
    return { platform: "instagram", contentType: "video", platformContentId: parts[1] };
  }
  if (parts[0] && !["explore", "accounts", "direct", "stories"].includes(parts[0])) {
    return { platform: "instagram", contentType: "profile", username: parts[0] };
  }
  return { platform: "instagram", contentType: "other" };
}

function detectSpotify(url: URL): DetectedLink | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^open\./, "");
  if (host !== "spotify.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const typeIdx = parts.findIndex((p) => ["track", "album", "playlist", "artist"].includes(p));
  if (typeIdx === -1) return { platform: "spotify", contentType: "other" };
  const type = parts[typeIdx];
  const id = parts[typeIdx + 1];
  const contentType: ContentType = type === "track" ? "song" : type === "album" ? "album" : type === "playlist" ? "playlist" : "profile";
  return { platform: "spotify", contentType, platformContentId: id };
}

export function detectPlatform(rawUrl: string): Platform {
  const url = safeParseUrl(rawUrl);
  if (!url) return "unknown";
  return (
    detectYouTube(url)?.platform ??
    detectTikTok(url)?.platform ??
    detectInstagram(url)?.platform ??
    detectSpotify(url)?.platform ??
    "unknown"
  );
}

export function parseUrl(rawUrl: string): ParsedLink {
  const url = safeParseUrl(rawUrl);
  if (!url) {
    return { platform: "unknown", contentType: "other", normalizedUrl: rawUrl.trim() };
  }

  const detected =
    detectYouTube(url) ?? detectTikTok(url) ?? detectInstagram(url) ?? detectSpotify(url);

  const normalizedUrl = normalize(url);

  if (!detected) {
    return { platform: "unknown", contentType: "website", normalizedUrl };
  }

  return {
    platform: detected.platform,
    contentType: detected.contentType,
    normalizedUrl,
    platformContentId: detected.platformContentId,
    username: detected.username,
  };
}

export function isDuplicateLink(normalizedA: string, normalizedB: string): boolean {
  return normalizedA === normalizedB;
}

import { PLATFORM_COLORS, PLATFORM_ICONS, PLATFORM_LABELS } from "../lib/platform";
import type { Platform } from "../types";

export function PlatformBadge({ platform, size = "md" }: { platform: Platform; size?: "sm" | "md" }) {
  const Icon = PLATFORM_ICONS[platform];
  const color = PLATFORM_COLORS[platform];
  const padding = size === "sm" ? "px-1.5 py-0.5 text-xs gap-1" : "px-2 py-1 text-sm gap-1.5";
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${padding}`}
      style={{ color, borderColor: `${color}40`, background: `${color}1a` }}
    >
      <Icon size={size === "sm" ? 12 : 14} />
      {PLATFORM_LABELS[platform]}
    </span>
  );
}

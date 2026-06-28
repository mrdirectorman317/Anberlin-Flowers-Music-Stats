import { NavLink } from "react-router-dom";
import { FileText, Home, Link2, Megaphone, Settings as SettingsIcon } from "lucide-react";
import { PLATFORM_ICONS } from "../../lib/platform";

const NAV_ITEMS = [
  { to: "/", label: "Overview", Icon: Home, end: true },
  { to: "/links", label: "Links", Icon: Link2 },
  { to: "/platform/tiktok", label: "TikTok", Icon: PLATFORM_ICONS.tiktok },
  { to: "/platform/instagram", label: "Instagram", Icon: PLATFORM_ICONS.instagram },
  { to: "/platform/youtube", label: "YouTube", Icon: PLATFORM_ICONS.youtube },
  { to: "/campaigns", label: "Campaigns", Icon: Megaphone },
  { to: "/reports", label: "Reports", Icon: FileText },
  { to: "/settings", label: "Settings", Icon: SettingsIcon },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-(--color-border) p-4 gap-1 h-screen sticky top-0">
      <div className="flex items-center gap-2 px-2 py-3 mb-2">
        <div className="size-8 rounded-xl bg-gradient-to-br from-(--color-accent) to-(--color-accent-2)" />
        <span className="font-semibold text-lg">ArtistPulse</span>
      </div>
      {NAV_ITEMS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? "bg-(--color-panel-2) text-(--color-text)" : "text-(--color-muted) hover:text-(--color-text) hover:bg-(--color-panel-2)"
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </aside>
  );
}

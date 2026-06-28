import { NavLink } from "react-router-dom";
import { FileText, Home, Link2, Grid3x3, Settings as SettingsIcon } from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Overview", Icon: Home, end: true },
  { to: "/links", label: "Links", Icon: Link2 },
  { to: "/platforms", label: "Platforms", Icon: Grid3x3 },
  { to: "/reports", label: "Reports", Icon: FileText },
  { to: "/settings", label: "Settings", Icon: SettingsIcon },
];

export function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-panel bg-(--color-panel) border-t border-(--color-border) flex items-stretch pb-[env(safe-area-inset-bottom)]">
      {NAV_ITEMS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium ${
              isActive ? "text-(--color-accent)" : "text-(--color-muted)"
            }`
          }
        >
          <Icon size={20} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

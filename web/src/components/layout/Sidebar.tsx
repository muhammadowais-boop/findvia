"use client";

import { useState } from "react";
import { ArrowDown2, Crown1, Logout, MessageQuestion, SidebarLeft, SidebarRight, Shop } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar";
import { useClickOutside } from "@/components/ui/Dropdown";
import { currentUser, subscription } from "@/data/dashboard";
import { Logo } from "@/components/brand/Logo";
import { navGroups, type NavKey } from "./nav";

export function Sidebar({
  active,
  onNavigate,
  collapsed,
  onToggle,
  drawer,
}: {
  active: NavKey;
  onNavigate: (k: NavKey) => void;
  collapsed: boolean;
  onToggle: () => void;
  /** Rendered inside the mobile/tablet drawer: full height, close button instead of collapse. */
  drawer?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useClickOutside<HTMLDivElement>(() => setMenuOpen(false));
  const listings = subscription.usage[0];
  const pct = Math.round((listings.used / listings.limit) * 100);

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-line bg-sidebar transition-[width] duration-300 ease-[var(--ease-out-soft)]",
        drawer ? "h-dvh w-[280px] max-w-[86vw]" : "sticky top-0 h-screen",
        !drawer && (collapsed ? "w-[84px]" : "w-[264px]"),
      )}
    >
      <div className={cn("flex h-[76px] items-center px-5", collapsed ? "justify-center" : "justify-between")}>
        <Logo markOnly={collapsed} height={collapsed ? 34 : 32} />
        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={drawer ? "Close menu" : "Collapse sidebar"}
            className="rounded-[8px] p-1.5 text-ink-subtle transition-colors hover:bg-white hover:text-char-700 cursor-pointer"
          >
            <SidebarLeft size={18} color="currentColor" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="mt-2 flex-1 overflow-y-auto px-4" aria-label="Main">
        {collapsed && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            className="mb-4 flex h-11 w-full items-center justify-center rounded-[12px] text-ink-subtle hover:bg-white hover:text-char-700 cursor-pointer"
          >
            <SidebarRight size={18} color="currentColor" />
          </button>
        )}
        {navGroups.map((g) => (
          <div key={g.label} className="mb-4">
            {!collapsed && (
              <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-subtle">{g.label}</p>
            )}
            <ul className="space-y-1">
              {g.items.map((item) => {
                const isActive = item.key === active;
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.key)}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group flex h-10 w-full items-center gap-3 rounded-[12px] px-3 text-[14px] transition-all duration-200 ease-[var(--ease-out-soft)] cursor-pointer",
                        collapsed && "justify-center px-0",
                        isActive
                          ? "bg-char-700 font-medium text-white"
                          : "text-ink-muted hover:bg-white hover:text-ink-strong",
                      )}
                    >
                      <Icon
                        size={20}
                        color="currentColor"
                        variant={isActive ? "Bold" : "Linear"}
                        className={cn("shrink-0 transition-transform duration-200", !isActive && "group-hover:scale-105")}
                      />
                      {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
                      {!collapsed && item.count != null && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular",
                            isActive
                              ? "bg-mustard-500 text-char-950"
                              : item.key === "inquiries"
                                ? "bg-mustard-100 text-mustard-700"
                                : "bg-white text-ink-muted ring-1 ring-inset ring-line",
                          )}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Upgrade card */}
      {!collapsed ? (
        <div className="mx-4 mb-3 rounded-[16px] border border-line bg-surface p-4">
          <div className="flex items-center gap-2">
            <Crown1 size={18} variant="Bold" color="currentColor" className="text-mustard-500" />
            <p className="text-[13px] font-semibold text-ink-strong">{subscription.plan} plan</p>
            <span className="ml-auto text-xs text-ink-muted tabular">
              {listings.used}/{listings.limit}
            </span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-mist-100">
            <div className="h-full rounded-full bg-mustard-500" style={{ width: `${pct}%` }} />
          </div>
          <button
            type="button"
            className="mt-3 text-[13px] font-semibold text-char-700 underline-offset-4 transition-colors hover:text-char-900 hover:underline cursor-pointer"
          >
            Upgrade plan →
          </button>
        </div>
      ) : (
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-[12px] border border-line bg-surface text-mustard-500" title="Upgrade plan">
          <Crown1 size={20} variant="Bold" color="currentColor" />
        </div>
      )}

      {/* Account */}
      <div ref={menuRef} className="relative border-t border-line p-4">
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className={cn(
            "flex w-full items-center gap-3 rounded-[12px] p-1.5 text-left transition-colors hover:bg-white cursor-pointer",
            collapsed && "justify-center",
          )}
        >
          <Avatar initials={currentUser.initials} src={currentUser.photo} alt={currentUser.fullName} size={36} tone={0} />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink-strong">{currentUser.fullName}</span>
                <span className="block text-xs text-ink-muted">{currentUser.role}</span>
              </span>
              <ArrowDown2 size={14} color="currentColor" className={cn("text-ink-subtle transition-transform", menuOpen && "rotate-180")} />
            </>
          )}
        </button>
        {menuOpen && (
          <div className="animate-pop-in absolute bottom-[76px] left-4 z-40 w-[232px] rounded-[14px] border border-line bg-surface p-1.5 shadow-[var(--shadow-pop)]">
            {[
              { label: "Manage branches", icon: Shop, onClick: () => onNavigate("branches") },
              { label: "Help & support", icon: MessageQuestion },
              { label: "Sign out", icon: Logout },
            ].map(({ label, icon: I, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onClick?.();
                }}
                className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] text-ink transition-colors hover:bg-white cursor-pointer"
              >
                <I size={16} color="currentColor" className="text-ink-muted" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

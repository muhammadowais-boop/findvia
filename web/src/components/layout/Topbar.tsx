"use client";

import { useState } from "react";
import { HambergerMenu, Notification } from "iconsax-react";
import { AskAI } from "./AskAI";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useClickOutside } from "@/components/ui/Dropdown";
import { agency, currentUser, notifications } from "@/data/dashboard";

export function Topbar({ title, onMenu }: { title: string; onMenu: () => void }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notifications);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
  const unread = items.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line/70 bg-canvas/85 px-4 backdrop-blur-md sm:gap-3 sm:px-6 md:h-[76px] xl:px-8">
      <IconButton label="Open menu" onClick={onMenu} className="lg:hidden">
        <HambergerMenu size={19} color="currentColor" />
      </IconButton>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13px]">
        <span className="hidden truncate text-ink-muted sm:inline">{agency.name}</span>
        <span className="hidden text-ink-subtle sm:inline">/</span>
        <span className="font-medium text-ink-strong">{title}</span>
      </nav>

      <AskAI />

      <div ref={ref} className="relative">
        <IconButton label="Notifications" onClick={() => setOpen((o) => !o)} className={cn(open && "border-mist-200 bg-mist-50 text-char-700")}>
          <Notification size={19} color="currentColor" variant={open ? "Bold" : "Linear"} />
          {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-mustard-500 ring-2 ring-white" />}
        </IconButton>
        {open && (
          <div className="animate-pop-in absolute right-0 z-40 mt-2 w-[min(340px,calc(100vw-32px))] rounded-[16px] border border-line bg-surface p-2 shadow-[var(--shadow-pop)]">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-sm font-semibold text-ink-strong">Notifications</p>
              <button
                type="button"
                onClick={() => setItems((xs) => xs.map((x) => ({ ...x, unread: false })))}
                className="text-xs font-medium text-char-700 hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            {items.map((n) => (
              <div key={n.id} className="flex items-start gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-mist-50">
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.unread ? "bg-mustard-500" : "bg-line")} />
                <div>
                  <p className={cn("text-[13px]", n.unread ? "font-medium text-ink-strong" : "text-ink-muted")}>{n.title}</p>
                  <p className="mt-0.5 text-xs text-ink-subtle">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Avatar initials={currentUser.initials} src={currentUser.photo} alt={currentUser.fullName} size={40} tone={0} />
    </header>
  );
}

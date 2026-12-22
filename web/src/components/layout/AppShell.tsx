"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { branchesItem, navGroups, type NavKey } from "./nav";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage";
import { ModulePlaceholder } from "@/features/placeholder/ModulePlaceholder";
import { PropertiesPage } from "@/features/properties/PropertiesPage";
import { InquiriesPage } from "@/features/inquiries/InquiriesPage";
import { BranchesPage } from "@/features/branches/BranchesPage";
import { AppDataProvider } from "@/store/AppData";

export function AppShell() {
  const [active, setActive] = useState<NavKey>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [propertyFocus, setPropertyFocus] = useState<string | null>(null);
  // < 1024px: sidebar becomes a drawer. 1024–1279px: icon-only rail by default.
  const isDrawer = useMediaQuery("(max-width: 1023.98px)");
  const isCompact = useMediaQuery("(min-width: 1024px) and (max-width: 1279.98px)");
  useEffect(() => setCollapsed(isCompact), [isCompact]);
  useEffect(() => {
    if (!isDrawer) setDrawer(false);
  }, [isDrawer]);
  const navigate = (k: NavKey) => {
    setActive(k);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  };
  const item = [...navGroups.flatMap((g) => g.items), branchesItem].find((i) => i.key === active)!;

  return (
    <AppDataProvider>
    <div className="flex min-h-screen">
      {/* Desktop rail */}
      <div className="hidden lg:block">
        <Sidebar active={active} onNavigate={navigate} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </div>

      {/* Tablet / mobile drawer */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", drawer ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!drawer}>
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={drawer ? 0 : -1}
          onClick={() => setDrawer(false)}
          className={cn("absolute inset-0 bg-char-900/30 backdrop-blur-[2px] transition-opacity duration-300 cursor-default", drawer ? "opacity-100" : "opacity-0")}
        />
        <div className={cn("absolute inset-y-0 left-0 shadow-[var(--shadow-pop)] transition-transform duration-300 ease-[var(--ease-out-soft)]", drawer ? "translate-x-0" : "-translate-x-full")}>
          <Sidebar active={active} onNavigate={navigate} collapsed={false} onToggle={() => setDrawer(false)} drawer />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <Topbar title={item.label} onMenu={() => setDrawer(true)} />
        <main className="mx-auto w-full max-w-[1680px] px-4 py-5 sm:px-6 md:py-6 xl:px-8 xl:py-8">
          {active === "dashboard" ? (
            <DashboardPage onNavigate={navigate} />
          ) : active === "analytics" ? (
            <AnalyticsPage onViewProperty={(id) => { setPropertyFocus(id); navigate("properties"); }} />
          ) : active === "properties" ? (
            <PropertiesPage key={propertyFocus ?? "list"} initialOpenId={propertyFocus} onOpenChange={(id) => !id && setPropertyFocus(null)} />
          ) : active === "inquiries" ? (
            <InquiriesPage />
          ) : active === "branches" ? (
            <BranchesPage onOpenProperties={() => navigate("properties")} />
          ) : (
            <ModulePlaceholder item={item} onBack={() => navigate("dashboard")} />
          )}
        </main>
      </div>
    </div>
    </AppDataProvider>
  );
}

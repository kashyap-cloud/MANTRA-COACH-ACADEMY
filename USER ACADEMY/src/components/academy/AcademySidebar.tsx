import { BookmarkIcon, Clock, LayoutGrid, Menu, X } from "lucide-react";
import type { SidebarTab } from "@/types/academy";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import BrandLogo from "./BrandLogo";

interface Props {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
}

export default function AcademySidebar({ activeTab, onTabChange }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useTranslation();

  const tabs: { id: SidebarTab; label: string; icon: React.ElementType }[] = [
    { id: "browse", label: t("common.browse"), icon: LayoutGrid },
    { id: "bookmarked", label: t("common.bookmarked"), icon: BookmarkIcon },
    { id: "recently-viewed", label: t("common.recently_viewed"), icon: Clock },
  ];

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden rounded-lg bg-card p-2 shadow-md border border-border"
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 flex flex-col transition-transform duration-200",
          "bg-sidebar border-r border-sidebar-border",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:z-auto lg:shrink-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="px-6 pt-7 pb-5 border-b border-sidebar-border">
          <BrandLogo />
          <p className="text-[11px] text-sidebar-foreground/50 mt-1 tracking-widest uppercase font-medium">Academy</p>
        </div>


        {/* Nav */}
        <nav className="flex-1 px-3 pt-5 space-y-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  "w-full flex items-start text-left gap-3 px-4 py-3 rounded-lg text-[13px] font-semibold transition-all duration-150",
                  active
                    ? "bg-sidebar-primary/15 text-sidebar-primary border border-sidebar-primary/25"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground border border-transparent"
                )}
              >
                <tab.icon className={cn("h-[18px] w-[18px] shrink-0 mt-0.5", active && "text-sidebar-primary")} />
                <span className="leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-sidebar-border">
          <p className="text-[10px] text-sidebar-foreground/30 font-medium">© MantraCoach 2026</p>
        </div>
      </aside>
    </>
  );
}

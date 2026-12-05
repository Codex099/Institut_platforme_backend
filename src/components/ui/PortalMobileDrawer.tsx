"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";

export interface NavMenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

interface PortalMobileDrawerProps {
  title: string;
  subtitle?: string;
  menuItems: NavMenuItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  footerContent?: React.ReactNode;
  quickTabIds?: string[];
  dir?: "rtl" | "ltr";
  darkTheme?: boolean;
}

/**
 * Provides a dedicated mobile/tablet drawer + sticky bottom bar for portals (<1024px)
 * so sidebars never squeeze phone/tablet views.
 */
export const PortalMobileDrawer: React.FC<PortalMobileDrawerProps> = ({
  title,
  subtitle,
  menuItems,
  activeTab,
  onSelectTab,
  footerContent,
  quickTabIds,
  dir = "rtl",
  darkTheme = false,
}) => {
  const [open, setOpen] = useState(false);

  const quickItems = quickTabIds
    ? menuItems.filter((item) => quickTabIds.includes(item.id)).slice(0, 4)
    : menuItems.slice(0, 4);

  const activeItem = menuItems.find((m) => m.id === activeTab);

  return (
    <>
      {/* Mobile/Tablet compact top control strip (hidden on desktop >= 1024px) */}
      <div
        className={`lg:hidden sticky top-0 z-40 px-4 py-2.5 border-b flex items-center justify-between gap-3 ${
          darkTheme
            ? "bg-[#1E0836] text-white border-white/10"
            : "bg-white/95 backdrop-blur-md text-[#2D0C4E] border-purple-100"
        }`}
        dir={dir}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            className={`touch-target inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              darkTheme
                ? "bg-white/10 hover:bg-white/20 text-[#F6CF57]"
                : "bg-[#F4EFFA] hover:bg-purple-100 text-[#2D0C4E]"
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-sm font-black truncate">{activeItem?.label || title}</p>
            {subtitle && (
              <p className={`text-[11px] font-medium truncate ${darkTheme ? "text-purple-200" : "text-[#7C6A90]"}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Slide-over drawer overlay for phone & tablet */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex" dir={dir}>
          <div
            className="fixed inset-0 bg-[#1E0836]/60 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          />
          <aside
            className={`relative z-10 w-[85vw] max-w-xs h-full flex flex-col justify-between p-5 overflow-y-auto shadow-2xl ${
              darkTheme ? "bg-[#1E0836] text-white" : "bg-[#FAF5FC] text-[#2D0C4E]"
            }`}
          >
            <div>
              <div className={`flex items-center justify-between gap-3 pb-4 mb-4 border-b ${darkTheme ? "border-white/10" : "border-purple-200/70"}`}>
                <div className="min-w-0">
                  <h2 className="text-base font-black truncate">{title}</h2>
                  {subtitle && (
                    <p className={`text-[11px] font-semibold truncate ${darkTheme ? "text-purple-300" : "text-[#7C6A90]"}`}>
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                  className={`touch-target inline-flex items-center justify-center rounded-xl cursor-pointer ${
                    darkTheme ? "hover:bg-white/10 text-white" : "hover:bg-purple-100 text-[#2D0C4E]"
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? darkTheme
                            ? "bg-[#F6CF57] text-[#2D0C4E] font-black"
                            : "bg-[#2D0C4E] text-white font-black shadow-sm"
                          : darkTheme
                            ? "text-purple-100 hover:bg-white/10"
                            : "text-[#3D235A] hover:bg-purple-100/80"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                            isActive
                              ? "bg-white/20 text-current"
                              : "bg-purple-200/60 text-[#2D0C4E]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {footerContent && <div className="pt-5 mt-5 border-t border-purple-200/30">{footerContent}</div>}
          </aside>
        </div>
      )}

      {/* Thumb-reachable sticky bottom tab bar on mobile (<640px) */}
      <nav
        aria-label="Quick portal navigation"
        className={`sm:hidden fixed bottom-0 inset-x-0 z-40 border-t pb-safe px-2 pt-1.5 flex items-center justify-around shadow-lg ${
          darkTheme
            ? "bg-[#1E0836]/95 backdrop-blur-md border-white/10 text-purple-100"
            : "bg-white/95 backdrop-blur-md border-purple-100 text-[#48286A]"
        }`}
        dir={dir}
      >
        {quickItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                isActive
                  ? darkTheme
                    ? "text-[#F6CF57] font-black"
                    : "text-[#2D0C4E] font-black bg-[#F4EFFA]"
                  : "opacity-80"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold opacity-85 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>المزيد</span>
        </button>
      </nav>
    </>
  );
};

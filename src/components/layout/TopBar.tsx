"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Search, Bell, Settings, ChevronRight } from "lucide-react";
import { useState } from "react";

interface TopBarProps {
  breadcrumbs?: { label: string; href?: string }[];
}

export default function TopBar({ breadcrumbs }: TopBarProps) {
  const { user } = useAuth();
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="flex items-center justify-between h-[52px] mb-5">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5">
        {breadcrumbs?.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="w-3 h-3 text-[#4B5563]" />}
            <span
              className={`text-[13px] ${
                i === breadcrumbs.length - 1
                  ? "text-white font-medium"
                  : "text-[#6B7280]"
              }`}
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className={`relative transition-all duration-300 ${searchFocused ? "w-64" : "w-48"}`}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4B5563]" />
          <input
            placeholder="Search..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-3 py-[7px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] rounded-[10px] text-[12px] text-white placeholder-[#4B5563] focus:outline-none focus:border-[rgba(124,92,255,0.3)] transition-all"
          />
        </div>

        {/* Live Status */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.1)]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] live-dot" />
          <span className="text-[10px] text-[#22C55E] font-medium">Live</span>
        </div>

        {/* Notifications */}
        <button className="relative w-8 h-8 rounded-[10px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] flex items-center justify-center text-[#6B7280] hover:text-white hover:border-[rgba(255,255,255,0.1)] transition-all">
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#EF4444] border border-[#0B0B0D]" />
        </button>

        {/* Settings */}
        <button className="w-8 h-8 rounded-[10px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] flex items-center justify-center text-[#6B7280] hover:text-white hover:border-[rgba(255,255,255,0.1)] transition-all">
          <Settings className="w-3.5 h-3.5" />
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#7C5CFF] to-[#6344E0] flex items-center justify-center text-white text-[11px] font-bold">
          {user?.name?.charAt(0) || "U"}
        </div>
      </div>
    </header>
  );
}

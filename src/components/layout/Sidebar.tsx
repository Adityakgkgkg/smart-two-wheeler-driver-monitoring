"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Shield,
  LayoutDashboard,
  Route,
  History,
  Users,
  Trophy,
  BarChart3,
  Building2,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,

} from "lucide-react";
import { useState } from "react";
import { UserRole } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const navItems: Record<UserRole, NavItem[]> = {
  driver: [
    { label: "Dashboard", href: "/driver", icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
    { label: "Live Trip", href: "/driver/trip", icon: <Route className="w-[18px] h-[18px]" /> },
    { label: "Trip History", href: "/driver/history", icon: <History className="w-[18px] h-[18px]" /> },
  ],
  org_admin: [
    { label: "Dashboard", href: "/org", icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
    { label: "Drivers", href: "/org/drivers", icon: <Users className="w-[18px] h-[18px]" /> },
    { label: "Leaderboard", href: "/org/leaderboard", icon: <Trophy className="w-[18px] h-[18px]" /> },
    { label: "Analytics", href: "/org/analytics", icon: <BarChart3 className="w-[18px] h-[18px]" /> },
  ],
  rto_admin: [
    { label: "Dashboard", href: "/rto", icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
    { label: "Organizations", href: "/rto/organizations", icon: <Building2 className="w-[18px] h-[18px]" /> },
    { label: "Reports", href: "/rto/reports", icon: <FileText className="w-[18px] h-[18px]" /> },
  ],
};

const roleTitles: Record<UserRole, string> = {
  driver: "Driver Portal",
  org_admin: "Fleet Manager",
  rto_admin: "RTO Command",
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const items = navItems[user.role];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const getBasePath = () => {
    switch (user.role) {
      case "org_admin": return "/org";
      case "rto_admin": return "/rto";
      default: return "/driver";
    }
  };

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        collapsed ? "w-[68px]" : "w-[240px]"
      } bg-[#0E0F11] border-r border-[rgba(255,255,255,0.06)]`}
    >
      {/* Logo Section */}
      <div className="flex items-center gap-2.5 px-4 h-[60px] border-b border-[rgba(255,255,255,0.06)] shrink-0">
        <div className="w-8 h-8 rounded-[10px] gradient-primary flex items-center justify-center shrink-0">
          <Shield className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-[14px] font-bold text-white leading-tight tracking-tight">
              Drive<span className="text-[#7C5CFF]">Guard</span>
            </h1>
            <p className="text-[9px] text-[#4B5563] uppercase tracking-[0.1em] font-medium">
              {roleTitles[user.role]}
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
        {!collapsed && (
          <p className="text-[9px] text-[#4B5563] uppercase tracking-[0.12em] font-semibold px-2.5 mb-2">
            Navigation
          </p>
        )}
        {items.map((item) => {
          const basePath = getBasePath();
          const isActive =
            pathname === item.href ||
            (item.href !== basePath && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-200 group relative ${
                isActive
                  ? "bg-[rgba(124,92,255,0.08)] text-white"
                  : "text-[#6B7280] hover:text-[#9CA3AF] hover:bg-[rgba(255,255,255,0.03)]"
              }`}
              title={collapsed ? item.label : undefined}
            >
              {/* Active indicator bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#7C5CFF]" />
              )}
              <span
                className={`shrink-0 ${
                  isActive ? "text-[#7C5CFF]" : "text-[#4B5563] group-hover:text-[#6B7280]"
                }`}
              >
                {item.icon}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* System Status */}
      {!collapsed && (
        <div className="mx-3 mb-2 p-2.5 rounded-[10px] bg-[rgba(34,197,94,0.05)] border border-[rgba(34,197,94,0.08)]">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] live-dot" />
            <span className="text-[10px] text-[#22C55E] font-medium">System Online</span>
          </div>
        </div>
      )}

      {/* User Profile & Logout */}
      <div className="px-2.5 py-3 border-t border-[rgba(255,255,255,0.06)] space-y-1.5 shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-[10px] bg-[#1C1E22] flex items-center justify-center text-[#9CA3AF] text-xs font-bold border border-[rgba(255,255,255,0.06)]">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-[12px] font-medium text-[#E5E7EB] truncate">{user.name}</p>
              <p className="text-[10px] text-[#4B5563] truncate">{user.email}</p>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-[10px] text-[13px] text-[#6B7280] hover:text-[#EF4444] hover:bg-[rgba(239,68,68,0.06)] transition-all duration-200"
          title="Sign Out"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-[#15171A] border border-[rgba(255,255,255,0.08)] flex items-center justify-center text-[#6B7280] hover:text-white hover:border-[rgba(255,255,255,0.15)] transition-all z-50"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  );
}

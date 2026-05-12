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
    { label: "Dashboard", href: "/driver", icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: "Start Trip", href: "/driver/trip", icon: <Route className="w-5 h-5" /> },
    { label: "Trip History", href: "/driver/history", icon: <History className="w-5 h-5" /> },
  ],
  org_admin: [
    { label: "Dashboard", href: "/org", icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: "Drivers", href: "/org/drivers", icon: <Users className="w-5 h-5" /> },
    { label: "Leaderboard", href: "/org/leaderboard", icon: <Trophy className="w-5 h-5" /> },
    { label: "Analytics", href: "/org/analytics", icon: <BarChart3 className="w-5 h-5" /> },
  ],
  rto_admin: [
    { label: "Dashboard", href: "/rto", icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: "Organizations", href: "/rto/organizations", icon: <Building2 className="w-5 h-5" /> },
    { label: "Reports", href: "/rto/reports", icon: <FileText className="w-5 h-5" /> },
  ],
};

const roleTitles: Record<UserRole, string> = {
  driver: "Driver",
  org_admin: "Organization",
  rto_admin: "RTO Admin",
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

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out ${
        collapsed ? "w-[72px]" : "w-64"
      } bg-[#0f1225]/95 backdrop-blur-xl border-r border-white/[0.06]`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.06] shrink-0">
        <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-base font-bold text-white leading-tight">
              Drive<span className="text-indigo-400">Guard</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">
              {roleTitles[user.role]}
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== `/${user.role === "org_admin" ? "org" : user.role === "rto_admin" ? "rto" : "driver"}` &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <span
                className={`shrink-0 ${
                  isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
                }`}
              >
                {item.icon}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="px-3 py-4 border-t border-white/[0.06] space-y-2 shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#1a1f35] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/50 transition-all z-50"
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

"use client";

import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: number; label: string };
  variant?: "default" | "safe" | "moderate" | "danger" | "accent";
}

const variantStyles = {
  default: "from-slate-500/10 to-slate-600/5 border-slate-500/10",
  safe: "from-emerald-500/10 to-emerald-600/5 border-emerald-500/10",
  moderate: "from-amber-500/10 to-amber-600/5 border-amber-500/10",
  danger: "from-red-500/10 to-red-600/5 border-red-500/10",
  accent: "from-indigo-500/10 to-indigo-600/5 border-indigo-500/10",
};

const iconStyles = {
  default: "bg-slate-500/20 text-slate-400",
  safe: "bg-emerald-500/20 text-emerald-400",
  moderate: "bg-amber-500/20 text-amber-400",
  danger: "bg-red-500/20 text-red-400",
  accent: "bg-indigo-500/20 text-indigo-400",
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = "default",
}: StatCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${variantStyles[variant]} border backdrop-blur-sm p-5`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-slate-400 font-medium">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subtitle && (
            <p className="text-xs text-slate-500">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-1">
              <span
                className={`text-xs font-medium ${
                  trend.value >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-slate-500">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconStyles[variant]}`}>
          {icon}
        </div>
      </div>

      {/* Decorative glow */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-10 blur-2xl bg-current" />
    </div>
  );
}

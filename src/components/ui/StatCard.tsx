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

const variantConfig = {
  default: {
    iconBg: "bg-[#1C1E22]",
    iconColor: "text-[#9CA3AF]",
    accentBar: "bg-[#6B7280]",
  },
  safe: {
    iconBg: "bg-[rgba(34,197,94,0.1)]",
    iconColor: "text-[#22C55E]",
    accentBar: "bg-[#22C55E]",
  },
  moderate: {
    iconBg: "bg-[rgba(245,158,11,0.1)]",
    iconColor: "text-[#F59E0B]",
    accentBar: "bg-[#F59E0B]",
  },
  danger: {
    iconBg: "bg-[rgba(239,68,68,0.1)]",
    iconColor: "text-[#EF4444]",
    accentBar: "bg-[#EF4444]",
  },
  accent: {
    iconBg: "bg-[rgba(124,92,255,0.1)]",
    iconColor: "text-[#7C5CFF]",
    accentBar: "bg-[#7C5CFF]",
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = "default",
}: StatCardProps) {
  const config = variantConfig[variant];

  return (
    <div className="relative overflow-hidden rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5 group hover:border-[rgba(255,255,255,0.1)] transition-all duration-300">
      {/* Top accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] ${config.accentBar} opacity-40`} />

      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-[13px] text-[#6B7280] font-medium tracking-wide">{title}</p>
          <p className="text-[28px] font-bold text-white leading-none tracking-tight animate-count">{value}</p>
          {subtitle && (
            <p className="text-[11px] text-[#4B5563]">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <span
                className={`text-[11px] font-semibold ${
                  trend.value >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                }`}
              >
                {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%
              </span>
              <span className="text-[11px] text-[#4B5563]">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${config.iconBg} ${config.iconColor} transition-transform duration-300 group-hover:scale-105`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

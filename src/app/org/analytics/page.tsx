"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, TrendingUp } from "lucide-react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const ttStyle = {
  background: "#15171A",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: "10px",
  color: "#E5E7EB",
  fontSize: "12px",
};

export default function OrgAnalyticsPage() {
  const { user } = useAuth();
  const [weeklyData, setWeeklyData] = useState<{ day: string; score: number; violations: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user?.organizationId) return;
      // Generate mock weekly trend data
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const data = days.map((d) => ({
        day: d,
        score: 60 + Math.floor(Math.random() * 30),
        violations: Math.floor(Math.random() * 8),
      }));
      setWeeklyData(data);
      setLoading(false);
    }
    load();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#7C5CFF]" /> Analytics
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">Fleet performance trends</p>
      </div>

      {/* Score Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Avg Score", value: Math.round(weeklyData.reduce((a, d) => a + d.score, 0) / weeklyData.length), color: "#7C5CFF" },
          { label: "Best Day", value: Math.max(...weeklyData.map(d => d.score)), color: "#22C55E" },
          { label: "Total Violations", value: weeklyData.reduce((a, d) => a + d.violations, 0), color: "#EF4444" },
        ].map((s, i) => (
          <div key={i} className="rounded-[14px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-4 text-center">
            <p className="text-[24px] font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-[10px] text-[#6B7280] mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#7C5CFF]" /> Weekly Score Trend
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={weeklyData}>
            <defs>
              <linearGradient id="orgScoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C5CFF" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#7C5CFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip contentStyle={ttStyle} />
            <Area type="monotone" dataKey="score" stroke="#7C5CFF" fill="url(#orgScoreGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#EF4444]" /> Daily Violations
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weeklyData}>
            <XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={ttStyle} />
            <Line type="monotone" dataKey="violations" stroke="#EF4444" strokeWidth={2} dot={{ fill: "#EF4444", r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: "#EF4444" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

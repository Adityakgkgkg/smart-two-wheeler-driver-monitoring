"use client";
import { useEffect, useState } from "react";
import { FileText, TrendingUp, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const ttStyle = {
  background: "#15171A",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: "10px",
  color: "#E5E7EB",
  fontSize: "12px",
};

export default function RTOReportsPage() {
  const [monthlyData, setMonthlyData] = useState<{ month: string; violations: number; score: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
      const data = months.map((m) => ({
        month: m,
        violations: 5 + Math.floor(Math.random() * 20),
        score: 55 + Math.floor(Math.random() * 35),
      }));
      setMonthlyData(data);
      setLoading(false);
    }
    load();
  }, []);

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
          <FileText className="w-5 h-5 text-[#7C5CFF]" /> Reports & Trends
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">Historical safety analytics</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Avg Monthly Score", value: Math.round(monthlyData.reduce((a, d) => a + d.score, 0) / monthlyData.length), color: "#22C55E" },
          { label: "Peak Violations", value: Math.max(...monthlyData.map(d => d.violations)), color: "#EF4444" },
          { label: "Improvement", value: `${((monthlyData[monthlyData.length - 1]?.score || 0) - (monthlyData[0]?.score || 0))}%`, color: "#7C5CFF" },
        ].map((s, i) => (
          <div key={i} className="rounded-[14px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-4 text-center">
            <p className="text-[24px] font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-[10px] text-[#6B7280] mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#22C55E]" /> Monthly Safety Score Trend
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthlyData}>
            <defs>
              <linearGradient id="rtoScoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C55E" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip contentStyle={ttStyle} />
            <Area type="monotone" dataKey="score" stroke="#22C55E" fill="url(#rtoScoreGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#EF4444]" /> Monthly Violations
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={ttStyle} />
            <Bar dataKey="violations" fill="#EF4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

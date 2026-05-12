"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getOrgDashboardStats, getDriversByOrg, getDriverScore, getDriverTrips } from "@/services/mock/driverService";
import { BarChart3 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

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

  const ttStyle = { background: "#1a1f35", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f1f5f9" };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><BarChart3 className="w-6 h-6 text-indigo-400" /> Analytics</h1><p className="text-slate-400 text-sm mt-1">Fleet performance trends</p></div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Weekly Score Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={weeklyData}>
            <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
            <XAxis dataKey="day" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip contentStyle={ttStyle} />
            <Area type="monotone" dataKey="score" stroke="#6366f1" fill="url(#scoreGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Daily Violations</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={weeklyData}>
            <XAxis dataKey="day" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={ttStyle} />
            <Line type="monotone" dataKey="violations" stroke="#ef4444" strokeWidth={2} dot={{ fill: "#ef4444", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

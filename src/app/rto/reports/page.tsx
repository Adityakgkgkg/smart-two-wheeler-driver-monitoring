"use client";
import { useEffect, useState } from "react";
import { getAllTrips, getAllDrivers } from "@/services/mock/driverService";
import { FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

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

  const tt = { background: "#1a1f35", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f1f5f9" };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><FileText className="w-6 h-6 text-indigo-400" /> Reports & Trends</h1><p className="text-slate-400 text-sm mt-1">Historical safety analytics</p></div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Monthly Safety Score Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={monthlyData}>
            <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="100%" stopColor="#22c55e" stopOpacity={0} /></linearGradient></defs>
            <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip contentStyle={tt} />
            <Area type="monotone" dataKey="score" stroke="#22c55e" fill="url(#sg)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Monthly Violations</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tt} />
            <Bar dataKey="violations" fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

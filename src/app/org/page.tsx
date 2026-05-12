"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getOrgDashboardStats, getDriversByOrg, getDriverScore } from "@/services/mock/driverService";
import { DashboardStats, User, DriveScoreBreakdown } from "@/types";
import StatCard from "@/components/ui/StatCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { Users, AlertTriangle, Route, ShieldCheck, TrendingDown, BarChart3 } from "lucide-react";
import { getSafetyLabel, getSafetyBadgeClass } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PIE_COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function OrgDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [drivers, setDrivers] = useState<(User & { score: DriveScoreBreakdown })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user?.organizationId) return;
      const [s, d] = await Promise.all([
        getOrgDashboardStats(user.organizationId),
        getDriversByOrg(user.organizationId),
      ]);
      const withScores = await Promise.all(
        d.map(async (driver) => ({ ...driver, score: await getDriverScore(driver.id) }))
      );
      setStats(s);
      setDrivers(withScores);
      setLoading(false);
    }
    load();
  }, [user]);

  if (loading || !stats) {
    return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;
  }

  const violationData = [
    { name: "Overspeeding", count: drivers.reduce((a, d) => a + d.score.overspeeding, 0) },
    { name: "Harsh Braking", count: drivers.reduce((a, d) => a + d.score.harshBraking, 0) },
    { name: "Sudden Accel", count: drivers.reduce((a, d) => a + d.score.suddenAcceleration, 0) },
    { name: "Sharp Turns", count: drivers.reduce((a, d) => a + d.score.sharpTurns, 0) },
  ];

  const safetyPie = [
    { name: "Safe", value: stats.safeDrivers },
    { name: "Moderate", value: stats.totalDrivers - stats.safeDrivers - stats.highRiskDrivers },
    { name: "High Risk", value: stats.highRiskDrivers },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Fleet Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">QuickDeliver Logistics — Fleet Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Drivers" value={stats.totalDrivers} icon={<Users className="w-5 h-5" />} variant="accent" />
        <StatCard title="Avg Fleet Score" value={stats.avgFleetScore} icon={<ShieldCheck className="w-5 h-5" />} variant={stats.avgFleetScore >= 80 ? "safe" : stats.avgFleetScore >= 50 ? "moderate" : "danger"} />
        <StatCard title="Total Violations" value={stats.totalViolations} icon={<AlertTriangle className="w-5 h-5" />} variant="danger" />
        <StatCard title="High Risk Drivers" value={stats.highRiskDrivers} icon={<TrendingDown className="w-5 h-5" />} variant="moderate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fleet Score Gauge */}
        <div className="glass-card-glow p-6 flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white mb-4">Fleet Score</h3>
          <ScoreGauge score={stats.avgFleetScore} label="Fleet Average" />
        </div>

        {/* Safety Distribution */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Safety Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={safetyPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {safetyPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1a1f35", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f1f5f9" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Violations Chart */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-indigo-400" /> Violations by Type</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={violationData}>
            <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#1a1f35", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f1f5f9" }} />
            <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Driver Summary Table */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-indigo-400" /> Driver Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500 border-b border-white/5">
              <th className="pb-3 font-medium">Driver</th><th className="pb-3 font-medium">Vehicle</th><th className="pb-3 font-medium">Score</th><th className="pb-3 font-medium">Violations</th><th className="pb-3 font-medium">Status</th>
            </tr></thead>
            <tbody>
              {drivers.map((d) => {
                const total = d.score.overspeeding + d.score.harshBraking + d.score.suddenAcceleration + d.score.sharpTurns;
                return (
                  <tr key={d.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="py-3"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">{d.name.charAt(0)}</div><span className="text-white">{d.name}</span></div></td>
                    <td className="py-3 text-slate-400">{d.vehicleNumber}</td>
                    <td className="py-3"><span className={d.score.total >= 80 ? "text-emerald-400" : d.score.total >= 50 ? "text-amber-400" : "text-red-400"}>{d.score.total}</span></td>
                    <td className="py-3 text-slate-400">{total}</td>
                    <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>{getSafetyLabel(d.score.level)}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

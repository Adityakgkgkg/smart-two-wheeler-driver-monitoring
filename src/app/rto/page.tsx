"use client";
import { useEffect, useState } from "react";
import { getRTODashboardStats, getAllDrivers, getDriverScore, getAllOrganizations } from "@/services/mock/driverService";
import { DashboardStats, User, DriveScoreBreakdown, Organization } from "@/types";
import StatCard from "@/components/ui/StatCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { getSafetyBadgeClass, getSafetyLabel } from "@/lib/utils";
import { Building2, Users, AlertTriangle, ShieldCheck, TrendingDown, BarChart3, Shield } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function RTODashboard() {
  const [stats, setStats] = useState<(DashboardStats & { totalOrgs: number }) | null>(null);
  const [dangerousDrivers, setDangerousDrivers] = useState<(User & { score: DriveScoreBreakdown })[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [s, d, o] = await Promise.all([getRTODashboardStats(), getAllDrivers(), getAllOrganizations()]);
      const ws = await Promise.all(d.map(async (dr) => ({ ...dr, score: await getDriverScore(dr.id) })));
      setStats(s);
      setDangerousDrivers(ws.filter((x) => x.score.level === "high_risk" || x.score.level === "moderate").sort((a, b) => a.score.total - b.score.total));
      setOrgs(o);
      setLoading(false);
    }
    load();
  }, []);

  if (loading || !stats) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  const pie = [
    { name: "Safe", value: stats.safeDrivers },
    { name: "Moderate", value: stats.totalDrivers - stats.safeDrivers - stats.highRiskDrivers },
    { name: "High Risk", value: stats.highRiskDrivers },
  ];

  const orgChart = orgs.map((o) => ({ name: o.name.split(" ")[0], score: o.avgScore, violations: o.totalViolations }));
  const tt = { background: "#1a1f35", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f1f5f9" };

  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Shield className="w-6 h-6 text-indigo-400" /> RTO Command Center</h1><p className="text-slate-400 text-sm mt-1">Regional safety overview</p></div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Organizations" value={stats.totalOrgs} icon={<Building2 className="w-5 h-5" />} variant="accent" />
        <StatCard title="Total Drivers" value={stats.totalDrivers} icon={<Users className="w-5 h-5" />} variant="safe" />
        <StatCard title="Avg Safety Score" value={stats.avgFleetScore} icon={<ShieldCheck className="w-5 h-5" />} variant={stats.avgFleetScore >= 80 ? "safe" : "moderate"} />
        <StatCard title="Total Violations" value={stats.totalViolations} icon={<AlertTriangle className="w-5 h-5" />} variant="danger" />
        <StatCard title="High Risk" value={stats.highRiskDrivers} icon={<TrendingDown className="w-5 h-5" />} variant="danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card-glow p-6 flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white mb-4">Regional Safety Index</h3>
          <ScoreGauge score={stats.avgFleetScore} label="Overall" size={160} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Driver Safety Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={pie} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>{pie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie><Tooltip contentStyle={tt} /></PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-indigo-400" /> Organization Comparison</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={orgChart}>
            <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tt} />
            <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} name="Avg Score" />
            <Bar dataKey="violations" fill="#ef4444" radius={[6, 6, 0, 0]} name="Violations" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-400" /> At-Risk Drivers</h3>
        <div className="space-y-2">
          {dangerousDrivers.slice(0, 5).map((d) => (
            <div key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full gradient-danger flex items-center justify-center text-white text-xs font-bold">{d.name.charAt(0)}</div>
                <div><p className="text-white text-sm font-medium">{d.name}</p><p className="text-xs text-slate-500">{d.vehicleNumber}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>{getSafetyLabel(d.score.level)}</span>
                <p className={`font-bold ${d.score.total >= 50 ? "text-amber-400" : "text-red-400"}`}>{d.score.total}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

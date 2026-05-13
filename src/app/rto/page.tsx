"use client";
import { useEffect, useState } from "react";
import { getRTODashboardStats, getAllDrivers, getDriverScore, getAllOrganizations } from "@/services/mock/driverService";
import { DashboardStats, User, DriveScoreBreakdown, Organization } from "@/types";
import StatCard from "@/components/ui/StatCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { getSafetyBadgeClass, getSafetyLabel } from "@/lib/utils";
import { Building2, Users, AlertTriangle, ShieldCheck, TrendingDown, BarChart3, Shield } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#22C55E", "#F59E0B", "#EF4444"];

const ttStyle = {
  background: "#15171A",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: "10px",
  color: "#E5E7EB",
  fontSize: "12px",
};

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

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const pie = [
    { name: "Safe", value: stats.safeDrivers },
    { name: "Moderate", value: stats.totalDrivers - stats.safeDrivers - stats.highRiskDrivers },
    { name: "High Risk", value: stats.highRiskDrivers },
  ];

  const orgChart = orgs.map((o) => ({ name: o.name.split(" ")[0], score: o.avgScore, violations: o.totalViolations }));

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#7C5CFF]" /> RTO Command Center
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">Regional safety intelligence overview</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.1)]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] live-dot" />
          <span className="text-[11px] text-[#22C55E] font-medium">Monitoring Active</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard title="Organizations" value={stats.totalOrgs} icon={<Building2 className="w-4 h-4" />} variant="accent" />
        <StatCard title="Total Drivers" value={stats.totalDrivers} icon={<Users className="w-4 h-4" />} variant="safe" />
        <StatCard title="Safety Score" value={stats.avgFleetScore} icon={<ShieldCheck className="w-4 h-4" />} variant={stats.avgFleetScore >= 80 ? "safe" : "moderate"} />
        <StatCard title="Total Violations" value={stats.totalViolations} icon={<AlertTriangle className="w-4 h-4" />} variant="danger" />
        <StatCard title="High Risk" value={stats.highRiskDrivers} icon={<TrendingDown className="w-4 h-4" />} variant="danger" />
      </div>

      {/* Score + Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(124,92,255,0.1)] p-6 flex flex-col items-center">
          <h3 className="text-[13px] font-semibold text-white mb-4">Regional Safety Index</h3>
          <ScoreGauge score={stats.avgFleetScore} label="Overall" size={160} />
        </div>
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-6">
          <h3 className="text-[13px] font-semibold text-white mb-4">Driver Safety Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pie} cx="50%" cy="50%" outerRadius={75} innerRadius={45} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {pie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={ttStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Org Comparison */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#7C5CFF]" /> Organization Comparison
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={orgChart}>
            <XAxis dataKey="name" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={ttStyle} />
            <Bar dataKey="score" fill="#7C5CFF" radius={[6, 6, 0, 0]} name="Avg Score" />
            <Bar dataKey="violations" fill="#EF4444" radius={[6, 6, 0, 0]} name="Violations" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* At-Risk Drivers */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#EF4444]" /> At-Risk Drivers
          <span className="ml-auto text-[10px] text-[#EF4444] bg-[rgba(239,68,68,0.08)] px-2 py-0.5 rounded-full font-medium">
            {dangerousDrivers.length} flagged
          </span>
        </h3>
        <div className="space-y-1.5">
          {dangerousDrivers.slice(0, 5).map((d) => (
            <div key={d.id} className="flex items-center justify-between p-3 rounded-[12px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(255,255,255,0.08)] transition-all">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-[8px] bg-[rgba(239,68,68,0.08)] flex items-center justify-center text-[#EF4444] text-[11px] font-bold">
                  {d.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white text-[13px] font-medium">{d.name}</p>
                  <p className="text-[10px] text-[#4B5563]">{d.vehicleNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>
                  {getSafetyLabel(d.score.level)}
                </span>
                <p className={`font-bold text-[16px] ${d.score.total >= 50 ? "text-[#F59E0B]" : "text-[#EF4444]"}`}>{d.score.total}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

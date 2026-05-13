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
import dynamic from "next/dynamic";
import { fleetVehicleLocations } from "@/lib/mapStyle";

const FleetMap = dynamic(() => import("@/components/ui/FleetMap"), { ssr: false });

const PIE_COLORS = ["#22C55E", "#F59E0B", "#EF4444"];

const ttStyle = {
  background: "#15171A",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: "10px",
  color: "#E5E7EB",
  fontSize: "12px",
};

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
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const violationData = [
    { name: "Overspeeding", count: drivers.reduce((a, d) => a + d.score.overspeeding, 0), fill: "#EF4444" },
    { name: "Harsh Braking", count: drivers.reduce((a, d) => a + d.score.harshBraking, 0), fill: "#FF9F43" },
    { name: "Sudden Accel", count: drivers.reduce((a, d) => a + d.score.suddenAcceleration, 0), fill: "#F59E0B" },
    { name: "Sharp Turns", count: drivers.reduce((a, d) => a + d.score.sharpTurns, 0), fill: "#7C5CFF" },
  ];

  const safetyPie = [
    { name: "Safe", value: stats.safeDrivers },
    { name: "Moderate", value: stats.totalDrivers - stats.safeDrivers - stats.highRiskDrivers },
    { name: "High Risk", value: stats.highRiskDrivers },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">Fleet Dashboard</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">QuickDeliver Logistics — Fleet Overview</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.1)]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] live-dot" />
          <span className="text-[11px] text-[#22C55E] font-medium">{stats.totalDrivers} drivers active</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total Drivers" value={stats.totalDrivers} icon={<Users className="w-4 h-4" />} variant="accent" />
        <StatCard title="Fleet Score" value={stats.avgFleetScore} icon={<ShieldCheck className="w-4 h-4" />} variant={stats.avgFleetScore >= 80 ? "safe" : stats.avgFleetScore >= 50 ? "moderate" : "danger"} />
        <StatCard title="Total Violations" value={stats.totalViolations} icon={<AlertTriangle className="w-4 h-4" />} variant="danger" />
        <StatCard title="High Risk" value={stats.highRiskDrivers} icon={<TrendingDown className="w-4 h-4" />} variant="moderate" />
      </div>

      {/* Fleet Score + Safety Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(124,92,255,0.1)] p-6 flex flex-col items-center">
          <h3 className="text-[13px] font-semibold text-white mb-4">Fleet Safety Score</h3>
          <ScoreGauge score={stats.avgFleetScore} label="Fleet Average" />
        </div>

        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-6">
          <h3 className="text-[13px] font-semibold text-white mb-4">Safety Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={safetyPie} cx="50%" cy="50%" outerRadius={75} innerRadius={45} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {safetyPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={ttStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Violations Chart */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#7C5CFF]" /> Violations by Type
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={violationData}>
            <XAxis dataKey="name" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={ttStyle} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {violationData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Fleet Live Map */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-semibold text-white flex items-center gap-2">
            <Route className="w-4 h-4 text-[#22C55E]" /> Live Fleet Map
          </h3>
          <span className="text-[10px] text-[#4B5563]">Bengaluru Region</span>
        </div>
        <FleetMap
          center={{ lat: 12.9516, lng: 77.6100 }}
          zoom={12}
          markers={fleetVehicleLocations}
          height="400px"
        />
      </div>

      {/* Driver Summary Table */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#4DA3FF]" /> Driver Summary
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-left text-[#6B7280] border-b border-[rgba(255,255,255,0.04)]">
                <th className="pb-3 font-medium">Driver</th>
                <th className="pb-3 font-medium">Vehicle</th>
                <th className="pb-3 font-medium">Score</th>
                <th className="pb-3 font-medium">Violations</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => {
                const total = d.score.overspeeding + d.score.harshBraking + d.score.suddenAcceleration + d.score.sharpTurns;
                return (
                  <tr key={d.id} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-[8px] bg-[rgba(124,92,255,0.1)] flex items-center justify-center text-[#7C5CFF] text-[10px] font-bold">{d.name.charAt(0)}</div>
                        <span className="text-white font-medium">{d.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-[#6B7280]">{d.vehicleNumber}</td>
                    <td className="py-3">
                      <span className={d.score.total >= 80 ? "text-[#22C55E]" : d.score.total >= 50 ? "text-[#F59E0B]" : "text-[#EF4444]"}>
                        {d.score.total}
                      </span>
                    </td>
                    <td className="py-3 text-[#6B7280]">{total}</td>
                    <td className="py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>
                        {getSafetyLabel(d.score.level)}
                      </span>
                    </td>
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

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getDriversByOrg, getDriverScore } from "@/services/mock/driverService";
import { User, DriveScoreBreakdown } from "@/types";
import { getSafetyBadgeClass, getSafetyLabel } from "@/lib/utils";
import { Users, Search } from "lucide-react";

export default function OrgDriversPage() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState<(User & { score: DriveScoreBreakdown })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      if (!user?.organizationId) return;
      const d = await getDriversByOrg(user.organizationId);
      const withScores = await Promise.all(
        d.map(async (driver) => ({ ...driver, score: await getDriverScore(driver.id) }))
      );
      setDrivers(withScores);
      setLoading(false);
    }
    load();
  }, [user]);

  const filtered = drivers.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()) || d.vehicleNumber?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Users className="w-6 h-6 text-indigo-400" /> Fleet Drivers</h1>
          <p className="text-slate-400 text-sm mt-1">{drivers.length} drivers in your fleet</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search drivers..." className="pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((d) => {
          const totalV = d.score.overspeeding + d.score.harshBraking + d.score.suddenAcceleration + d.score.sharpTurns;
          const scoreClr = d.score.total >= 80 ? "text-emerald-400" : d.score.total >= 50 ? "text-amber-400" : "text-red-400";
          return (
            <div key={d.id} className="glass-card p-5 hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white font-bold">{d.name.charAt(0)}</div>
                  <div>
                    <p className="text-white font-semibold">{d.name}</p>
                    <p className="text-xs text-slate-500">{d.vehicleNumber} · {d.licenseNumber}</p>
                    <p className="text-xs text-slate-500">{d.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${scoreClr}`}>{d.score.total}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>{getSafetyLabel(d.score.level)}</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  { l: "Speed", v: d.score.overspeeding, c: "text-red-400" },
                  { l: "Brake", v: d.score.harshBraking, c: "text-orange-400" },
                  { l: "Accel", v: d.score.suddenAcceleration, c: "text-yellow-400" },
                  { l: "Turns", v: d.score.sharpTurns, c: "text-purple-400" },
                ].map((x) => (
                  <div key={x.l} className="text-center p-2 rounded-lg bg-white/[0.03]">
                    <p className={`text-lg font-bold ${x.c}`}>{x.v}</p>
                    <p className="text-[10px] text-slate-500">{x.l}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

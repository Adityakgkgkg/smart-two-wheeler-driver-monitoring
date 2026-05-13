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

  const filtered = drivers.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.vehicleNumber?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[#7C5CFF]" /> Fleet Drivers
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">{drivers.length} drivers in your fleet</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4B5563]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search drivers..."
            className="pl-9 pr-4 py-2 bg-[#15171A] border border-[rgba(255,255,255,0.06)] rounded-[10px] text-[12px] text-white placeholder-[#4B5563] focus:outline-none focus:border-[rgba(124,92,255,0.3)] transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((d) => {
          const scoreClr = d.score.total >= 80 ? "text-[#22C55E]" : d.score.total >= 50 ? "text-[#F59E0B]" : "text-[#EF4444]";
          return (
            <div key={d.id} className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5 hover:border-[rgba(255,255,255,0.1)] transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-[12px] bg-[rgba(124,92,255,0.08)] flex items-center justify-center text-[#7C5CFF] text-[14px] font-bold border border-[rgba(124,92,255,0.1)]">
                    {d.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[14px]">{d.name}</p>
                    <p className="text-[11px] text-[#4B5563] mt-0.5">{d.vehicleNumber} · {d.licenseNumber}</p>
                    <p className="text-[11px] text-[#4B5563]">{d.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-[24px] font-bold ${scoreClr}`}>{d.score.total}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>
                    {getSafetyLabel(d.score.level)}
                  </span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  { l: "Speed", v: d.score.overspeeding, c: "#EF4444" },
                  { l: "Brake", v: d.score.harshBraking, c: "#FF9F43" },
                  { l: "Accel", v: d.score.suddenAcceleration, c: "#F59E0B" },
                  { l: "Turns", v: d.score.sharpTurns, c: "#7C5CFF" },
                ].map((x) => (
                  <div key={x.l} className="text-center p-2 rounded-[10px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]">
                    <p className="text-[16px] font-bold" style={{ color: x.c }}>{x.v}</p>
                    <p className="text-[9px] text-[#4B5563] font-medium mt-0.5">{x.l}</p>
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

"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getDriversByOrg, getDriverScore } from "@/services/mock/driverService";
import { User, DriveScoreBreakdown } from "@/types";
import { getSafetyBadgeClass, getSafetyLabel } from "@/lib/utils";
import { Trophy, Medal, Crown } from "lucide-react";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState<(User & { score: DriveScoreBreakdown })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user?.organizationId) return;
      const d = await getDriversByOrg(user.organizationId);
      const ws = await Promise.all(d.map(async (dr) => ({ ...dr, score: await getDriverScore(dr.id) })));
      ws.sort((a, b) => b.score.total - a.score.total);
      setDrivers(ws);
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

  const icons = [
    <Crown key="0" className="w-4 h-4 text-[#FBBF24]" />,
    <Medal key="1" className="w-4 h-4 text-[#9CA3AF]" />,
    <Medal key="2" className="w-4 h-4 text-[#CD7F32]" />,
  ];

  const getRankBg = (i: number) => {
    if (i === 0) return "bg-[rgba(251,191,36,0.08)] border-[rgba(251,191,36,0.12)]";
    if (i === 1) return "bg-[rgba(156,163,175,0.06)] border-[rgba(156,163,175,0.1)]";
    if (i === 2) return "bg-[rgba(205,127,50,0.06)] border-[rgba(205,127,50,0.1)]";
    return "bg-[rgba(255,255,255,0.02)] border-[rgba(255,255,255,0.04)]";
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#FBBF24]" /> Leaderboard
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">Driver rankings by DriveScore</p>
      </div>

      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <div className="space-y-1.5">
          {drivers.map((d, i) => {
            const c = d.score.total >= 80 ? "text-[#22C55E]" : d.score.total >= 50 ? "text-[#F59E0B]" : "text-[#EF4444]";
            return (
              <div
                key={d.id}
                className={`flex items-center justify-between p-3.5 rounded-[12px] border transition-all hover:border-[rgba(255,255,255,0.1)] ${getRankBg(i)}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-[8px] flex items-center justify-center text-[12px] font-bold border ${
                    i < 3 ? getRankBg(i) : "bg-[#1C1E22] border-[rgba(255,255,255,0.06)] text-[#6B7280]"
                  }`}>
                    {i < 3 ? icons[i] : i + 1}
                  </span>
                  <div>
                    <p className="text-white font-medium text-[13px]">{d.name}</p>
                    <p className="text-[10px] text-[#4B5563]">{d.vehicleNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>
                    {getSafetyLabel(d.score.level)}
                  </span>
                  <p className={`text-[18px] font-bold ${c} w-10 text-right`}>{d.score.total}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

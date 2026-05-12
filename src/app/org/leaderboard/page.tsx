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

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  const icons = [<Crown key="0" className="w-6 h-6 text-yellow-400" />, <Medal key="1" className="w-6 h-6 text-slate-300" />, <Medal key="2" className="w-6 h-6 text-amber-600" />];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Trophy className="w-6 h-6 text-yellow-400" /> Leaderboard</h1><p className="text-slate-400 text-sm mt-1">Rankings by DriveScore</p></div>
      <div className="glass-card p-6">
        <div className="space-y-2">
          {drivers.map((d, i) => {
            const c = d.score.total >= 80 ? "text-emerald-400" : d.score.total >= 50 ? "text-amber-400" : "text-red-400";
            return (
              <div key={d.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < 3 ? "gradient-primary text-white" : "bg-white/5 text-slate-400"}`}>{i < 3 ? icons[i] : i + 1}</span>
                  <div><p className="text-white font-medium">{d.name}</p><p className="text-xs text-slate-500">{d.vehicleNumber}</p></div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${getSafetyBadgeClass(d.score.level)}`}>{getSafetyLabel(d.score.level)}</span>
                  <p className={`text-xl font-bold ${c} w-12 text-right`}>{d.score.total}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getDriverTrips } from "@/services/mock/driverService";
import { Trip } from "@/types";
import { formatDate, formatTime } from "@/lib/utils";
import { History, Route, AlertTriangle, Clock, MapPin } from "lucide-react";

export default function TripHistoryPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const t = await getDriverTrips(user.id);
      setTrips(t);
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

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
          <History className="w-5 h-5 text-[#7C5CFF]" /> Trip History
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">All your past trips and safety scores</p>
      </div>

      {trips.length === 0 ? (
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-16 text-center">
          <Route className="w-10 h-10 text-[#4B5563] mx-auto mb-3" />
          <p className="text-[#6B7280] text-[13px]">No trips yet. Start your first trip!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {trips.map((trip, index) => {
            const scoreClr = trip.score >= 80 ? "text-[#22C55E]" : trip.score >= 50 ? "text-[#F59E0B]" : "text-[#EF4444]";
            const scoreBg = trip.score >= 80 ? "bg-[rgba(34,197,94,0.08)]" : trip.score >= 50 ? "bg-[rgba(245,158,11,0.08)]" : "bg-[rgba(239,68,68,0.08)]";
            return (
              <div
                key={trip.id}
                className="rounded-[14px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-4 hover:border-[rgba(255,255,255,0.1)] transition-all"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-[12px] ${scoreBg} flex items-center justify-center`}>
                      <Route className={`w-5 h-5 ${scoreClr}`} />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold text-white">{trip.route}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-[#4B5563]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{formatDate(trip.startTime)} · {formatTime(trip.startTime)}
                        </span>
                        <span>{trip.duration} min</span>
                        <span>{trip.distance} km</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-[22px] font-bold ${scoreClr}`}>{trip.score}</p>
                    <p className="text-[10px] text-[#4B5563] font-medium">score</p>
                  </div>
                </div>
                {trip.violations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[rgba(255,255,255,0.04)]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <AlertTriangle className="w-3 h-3 text-[#F59E0B]" />
                      {trip.violations.map((v) => (
                        <span key={v.id} className="text-[10px] px-2 py-0.5 rounded-full bg-[rgba(255,255,255,0.04)] text-[#6B7280] border border-[rgba(255,255,255,0.04)]">
                          {v.type.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

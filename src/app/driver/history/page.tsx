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
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <History className="w-6 h-6 text-indigo-400" /> Trip History
        </h1>
        <p className="text-slate-400 text-sm mt-1">All your past trips and scores</p>
      </div>

      {trips.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Route className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No trips yet. Start your first trip!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {trips.map((trip) => {
            const scoreClr = trip.score >= 80 ? "text-emerald-400" : trip.score >= 50 ? "text-amber-400" : "text-red-400";
            const scoreBg = trip.score >= 80 ? "bg-emerald-500/10" : trip.score >= 50 ? "bg-amber-500/10" : "bg-red-500/10";
            return (
              <div key={trip.id} className="glass-card p-5 hover:border-white/10 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${scoreBg} flex items-center justify-center`}>
                      <Route className={`w-6 h-6 ${scoreClr}`} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">{trip.route}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(trip.startTime)} · {formatTime(trip.startTime)}</span>
                        <span>{trip.duration} min</span>
                        <span>{trip.distance} km</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${scoreClr}`}>{trip.score}</p>
                    <p className="text-xs text-slate-500">score</p>
                  </div>
                </div>
                {trip.violations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      {trip.violations.map((v) => (
                        <span key={v.id} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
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

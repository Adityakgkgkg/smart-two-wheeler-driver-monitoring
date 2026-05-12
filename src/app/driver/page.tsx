"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getDriverTrips, getDriverScore } from "@/services/mock/driverService";
import { Trip, DriveScoreBreakdown } from "@/types";
import { getSafetyLabel, getSafetyBadgeClass } from "@/lib/utils";
import StatCard from "@/components/ui/StatCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import {
  Route,
  AlertTriangle,
  Gauge,
  TrendingUp,
  Clock,
  MapPin,
} from "lucide-react";
import Link from "next/link";

export default function DriverDashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [score, setScore] = useState<DriveScoreBreakdown | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [t, s] = await Promise.all([
        getDriverTrips(user.id),
        getDriverScore(user.id),
      ]);
      setTrips(t);
      setScore(s);
      setLoading(false);
    }
    load();
  }, [user]);

  if (loading || !score) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalViolations =
    score.overspeeding + score.harshBraking + score.suddenAcceleration + score.sharpTurns;
  const totalDistance = trips.reduce((a, t) => a + t.distance, 0);
  const recentTrips = trips.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Here&apos;s your driving summary
          </p>
        </div>
        <Link
          href="/driver/trip"
          className="px-5 py-2.5 gradient-primary text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Route className="w-4 h-4" />
          Start Trip
        </Link>
      </div>

      {/* Score + Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Gauge */}
        <div className="glass-card-glow p-6 flex flex-col items-center justify-center">
          <ScoreGauge score={score.total} />
          <div className="mt-4 text-center">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getSafetyBadgeClass(score.level)}`}
            >
              {getSafetyLabel(score.level)}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <StatCard
            title="Total Trips"
            value={trips.length}
            icon={<Route className="w-5 h-5" />}
            variant="accent"
            trend={{ value: 12, label: "this week" }}
          />
          <StatCard
            title="Distance Covered"
            value={`${totalDistance.toFixed(1)} km`}
            icon={<MapPin className="w-5 h-5" />}
            variant="safe"
          />
          <StatCard
            title="Total Violations"
            value={totalViolations}
            icon={<AlertTriangle className="w-5 h-5" />}
            variant={totalViolations > 5 ? "danger" : "moderate"}
          />
          <StatCard
            title="Avg Speed"
            value={`${trips.length ? Math.round(trips.reduce((a, t) => a + t.avgSpeed, 0) / trips.length) : 0} km/h`}
            icon={<Gauge className="w-5 h-5" />}
            variant="default"
          />
        </div>
      </div>

      {/* Violation Breakdown */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          Violation Breakdown
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Overspeeding", count: score.overspeeding, color: "text-red-400", bg: "bg-red-500/10" },
            { label: "Harsh Braking", count: score.harshBraking, color: "text-orange-400", bg: "bg-orange-500/10" },
            { label: "Sudden Accel", count: score.suddenAcceleration, color: "text-yellow-400", bg: "bg-yellow-500/10" },
            { label: "Sharp Turns", count: score.sharpTurns, color: "text-purple-400", bg: "bg-purple-500/10" },
          ].map((v) => (
            <div
              key={v.label}
              className={`${v.bg} rounded-xl p-4 border border-white/5 text-center`}
            >
              <p className={`text-2xl font-bold ${v.color}`}>{v.count}</p>
              <p className="text-xs text-slate-400 mt-1">{v.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Trips */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            Recent Trips
          </h2>
          <Link
            href="/driver/history"
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View All →
          </Link>
        </div>
        <div className="space-y-3">
          {recentTrips.map((trip) => (
            <div
              key={trip.id}
              className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    trip.score >= 80
                      ? "bg-emerald-500/20 text-emerald-400"
                      : trip.score >= 50
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  <Route className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{trip.route}</p>
                  <p className="text-xs text-slate-500">
                    {trip.distance} km · {trip.duration} min · {trip.violations.length} violations
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-lg font-bold ${
                    trip.score >= 80
                      ? "text-emerald-400"
                      : trip.score >= 50
                      ? "text-amber-400"
                      : "text-red-400"
                  }`}
                >
                  {trip.score}
                </p>
                <p className="text-xs text-slate-500">score</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

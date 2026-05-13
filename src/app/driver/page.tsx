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
  Zap,
  ArrowRight,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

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
        <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalViolations =
    score.overspeeding + score.harshBraking + score.suddenAcceleration + score.sharpTurns;
  const totalDistance = trips.reduce((a, t) => a + t.distance, 0);
  const recentTrips = trips.slice(0, 4);

  // Generate sparkline data
  const sparkData = trips.map((t, i) => ({ name: `T${i + 1}`, score: t.score })).reverse();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Here&apos;s your driving performance overview
          </p>
        </div>
        <Link
          href="/driver/trip"
          className="px-5 py-2.5 gradient-primary text-white rounded-[12px] text-[13px] font-semibold hover:opacity-90 transition-all flex items-center gap-2"
        >
          <Route className="w-4 h-4" />
          Start Trip
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Score + Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score Gauge */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(124,92,255,0.1)] p-6 flex flex-col items-center justify-center">
          <ScoreGauge score={score.total} />
          <div className="mt-3 text-center">
            <span
              className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold border ${getSafetyBadgeClass(score.level)}`}
            >
              {getSafetyLabel(score.level)}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-3">
          <StatCard
            title="Total Trips"
            value={trips.length}
            icon={<Route className="w-4 h-4" />}
            variant="accent"
            trend={{ value: 12, label: "this week" }}
          />
          <StatCard
            title="Distance Covered"
            value={`${totalDistance.toFixed(1)} km`}
            icon={<MapPin className="w-4 h-4" />}
            variant="safe"
          />
          <StatCard
            title="Total Violations"
            value={totalViolations}
            icon={<AlertTriangle className="w-4 h-4" />}
            variant={totalViolations > 5 ? "danger" : "moderate"}
          />
          <StatCard
            title="Avg Speed"
            value={`${trips.length ? Math.round(trips.reduce((a, t) => a + t.avgSpeed, 0) / trips.length) : 0} km/h`}
            icon={<Gauge className="w-4 h-4" />}
            variant="default"
          />
        </div>
      </div>

      {/* Score Trend + Violations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Score Trend */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
          <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#7C5CFF]" />
            Score Trend
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={sparkData}>
              <defs>
                <linearGradient id="driverScoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C5CFF" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#7C5CFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: "#4B5563", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#4B5563", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  background: "#15171A",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "10px",
                  color: "#E5E7EB",
                  fontSize: "12px",
                }}
              />
              <Area type="monotone" dataKey="score" stroke="#7C5CFF" fill="url(#driverScoreGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Violation Breakdown */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
          <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            Violation Breakdown
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Overspeeding", count: score.overspeeding, color: "#EF4444", bg: "rgba(239,68,68,0.06)" },
              { label: "Harsh Braking", count: score.harshBraking, color: "#FF9F43", bg: "rgba(255,159,67,0.06)" },
              { label: "Sudden Accel", count: score.suddenAcceleration, color: "#F59E0B", bg: "rgba(245,158,11,0.06)" },
              { label: "Sharp Turns", count: score.sharpTurns, color: "#7C5CFF", bg: "rgba(124,92,255,0.06)" },
            ].map((v) => (
              <div
                key={v.label}
                className="rounded-[14px] p-3.5 border border-[rgba(255,255,255,0.04)] text-center transition-all hover:border-[rgba(255,255,255,0.08)]"
                style={{ background: v.bg }}
              >
                <p className="text-[22px] font-bold" style={{ color: v.color }}>{v.count}</p>
                <p className="text-[10px] text-[#6B7280] mt-0.5 font-medium">{v.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Trips */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-semibold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#4DA3FF]" />
            Recent Trips
          </h3>
          <Link
            href="/driver/history"
            className="text-[11px] text-[#7C5CFF] hover:text-[#9B85FF] transition-colors font-medium"
          >
            View All →
          </Link>
        </div>
        <div className="space-y-2">
          {recentTrips.map((trip) => (
            <div
              key={trip.id}
              className="flex items-center justify-between p-3.5 rounded-[14px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(255,255,255,0.08)] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-[10px] flex items-center justify-center ${
                    trip.score >= 80
                      ? "bg-[rgba(34,197,94,0.1)] text-[#22C55E]"
                      : trip.score >= 50
                      ? "bg-[rgba(245,158,11,0.1)] text-[#F59E0B]"
                      : "bg-[rgba(239,68,68,0.1)] text-[#EF4444]"
                  }`}
                >
                  <Route className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-white">{trip.route}</p>
                  <p className="text-[11px] text-[#4B5563]">
                    {trip.distance} km · {trip.duration} min · {trip.violations.length} violations
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-[18px] font-bold ${
                    trip.score >= 80
                      ? "text-[#22C55E]"
                      : trip.score >= 50
                      ? "text-[#F59E0B]"
                      : "text-[#EF4444]"
                  }`}
                >
                  {trip.score}
                </p>
                <p className="text-[10px] text-[#4B5563]">score</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

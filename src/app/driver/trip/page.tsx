"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { generateSensorFrame, detectViolations, getViolationLabel } from "@/lib/sensorSimulator";
import { SensorData, Violation, THRESHOLDS } from "@/types";
import { bengaluruRouteCoords } from "@/lib/mapStyle";
import toast from "react-hot-toast";
import { Play, Square, Gauge, Activity, RotateCcw, AlertTriangle, Zap, Timer, MapPin, Shield } from "lucide-react";
import dynamic from "next/dynamic";

const FleetMap = dynamic(() => import("@/components/ui/FleetMap"), { ssr: false });

export default function TripPage() {
  const { user } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [liveScore, setLiveScore] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [livePos, setLivePos] = useState<{ lat: number; lng: number } | null>(null);
  const [routeTrail, setRouteTrail] = useState<{ lat: number; lng: number }[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const scoreRef = useRef(100);
  const routeIndexRef = useRef(0);

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    intervalRef.current = null;
    timerRef.current = null;
  }, []);

  const startTrip = () => {
    setIsRunning(true);
    setViolations([]);
    setLiveScore(100);
    scoreRef.current = 100;
    setElapsed(0);
    setDistance(0);
    setRouteTrail([bengaluruRouteCoords[0]]);
    setLivePos(bengaluruRouteCoords[0]);
    routeIndexRef.current = 0;
    startTimeRef.current = Date.now();
    const tripId = `live-${Date.now()}`;

    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    intervalRef.current = setInterval(() => {
      const frame = generateSensorFrame(Date.now() - startTimeRef.current);
      setSensorData(frame);
      setDistance((d) => d + (frame.speed / 3600) * 0.5);

      // Animate along pre-defined route
      routeIndexRef.current = Math.min(
        routeIndexRef.current + 0.3,
        bengaluruRouteCoords.length - 1
      );
      const idx = Math.floor(routeIndexRef.current);
      const nextIdx = Math.min(idx + 1, bengaluruRouteCoords.length - 1);
      const frac = routeIndexRef.current - idx;
      const interpLat = bengaluruRouteCoords[idx].lat + (bengaluruRouteCoords[nextIdx].lat - bengaluruRouteCoords[idx].lat) * frac;
      const interpLng = bengaluruRouteCoords[idx].lng + (bengaluruRouteCoords[nextIdx].lng - bengaluruRouteCoords[idx].lng) * frac;
      const pos = { lat: interpLat, lng: interpLng };
      setLivePos(pos);
      setRouteTrail((prev) => [...prev, pos]);

      const v = detectViolations(frame, tripId, user?.id || "drv-001");
      if (v) {
        scoreRef.current = Math.max(0, scoreRef.current - v.penalty);
        setLiveScore(scoreRef.current);
        setViolations((prev) => [v, ...prev].slice(0, 20));
        toast.error(`⚠️ ${getViolationLabel(v.type)}!`, { duration: 2500 });
      }
    }, 500);
  };

  const stopTrip = () => {
    setIsRunning(false);
    cleanup();
    toast.success("Trip ended! Score saved.", { duration: 3000 });
  };

  useEffect(() => cleanup, [cleanup]);

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
  const speedPct = sensorData ? Math.min(100, (sensorData.speed / 90) * 100) : 0;
  const speedClr = !sensorData ? "#22C55E" : sensorData.speed > THRESHOLDS.MAX_SPEED ? "#EF4444" : sensorData.speed > THRESHOLDS.MAX_SPEED * 0.8 ? "#F59E0B" : "#22C55E";
  const scoreClr = liveScore >= 80 ? "#22C55E" : liveScore >= 50 ? "#F59E0B" : "#EF4444";

  // Violation markers on the map
  const violationMarkers = violations.slice(0, 5).map((v, i) => ({
    lat: 12.9352 + (Math.random() - 0.5) * 0.01,
    lng: 77.6245 + (Math.random() - 0.5) * 0.01,
    label: getViolationLabel(v.type),
    color: "#EF4444",
    pulse: false,
    info: `${getViolationLabel(v.type)} — Penalty: -${v.penalty}`,
  }));

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
            Live Trip Monitor
            {isRunning && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.15)]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] live-dot" />
                <span className="text-[10px] text-[#EF4444] font-semibold uppercase tracking-wider">Recording</span>
              </span>
            )}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            {isRunning ? "Trip in progress — drive safe!" : "Start a new trip to begin monitoring"}
          </p>
        </div>
        <button
          onClick={isRunning ? stopTrip : startTrip}
          className={`px-6 py-2.5 rounded-[12px] text-[13px] font-semibold flex items-center gap-2 transition-all ${
            isRunning
              ? "bg-[rgba(239,68,68,0.08)] text-[#EF4444] border border-[rgba(239,68,68,0.15)] hover:bg-[rgba(239,68,68,0.12)]"
              : "gradient-primary text-white hover:opacity-90"
          }`}
        >
          {isRunning ? <><Square className="w-4 h-4" /> End Trip</> : <><Play className="w-4 h-4" /> Start Trip</>}
        </button>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: <Timer className="w-4 h-4 text-[#7C5CFF]" />, val: fmt(elapsed), label: "Duration", bg: "rgba(124,92,255,0.06)" },
          { icon: <MapPin className="w-4 h-4 text-[#4DA3FF]" />, val: `${distance.toFixed(1)} km`, label: "Distance", bg: "rgba(77,163,255,0.06)" },
          { icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />, val: String(violations.length), label: "Violations", bg: "rgba(245,158,11,0.06)" },
          { icon: <Zap className="w-4 h-4" style={{ color: scoreClr }} />, val: String(liveScore), label: "Live Score", bg: `${scoreClr}0F` },
        ].map((c, i) => (
          <div key={i} className="rounded-[14px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-4 text-center" style={{ background: c.bg }}>
            <div className="mx-auto mb-1.5 w-fit">{c.icon}</div>
            <p className="text-[20px] font-bold text-white tracking-tight">{c.val}</p>
            <p className="text-[10px] text-[#6B7280] font-medium">{c.label}</p>
          </div>
        ))}
      </div>

      {/* HERO MAP — dominant element */}
      <div className="relative">
        <FleetMap
          center={{ lat: 12.9516, lng: 77.6100 }}
          zoom={14}
          routePath={isRunning ? routeTrail : bengaluruRouteCoords}
          routeColor={isRunning ? (liveScore >= 80 ? "#22C55E" : liveScore >= 50 ? "#F59E0B" : "#EF4444") : "#7C5CFF"}
          livePosition={livePos}
          showLiveMarker={isRunning}
          markers={isRunning ? violationMarkers : [
            { lat: bengaluruRouteCoords[0].lat, lng: bengaluruRouteCoords[0].lng, label: "Start: Koramangala", color: "#22C55E", pulse: false },
            { lat: bengaluruRouteCoords[bengaluruRouteCoords.length - 1].lat, lng: bengaluruRouteCoords[bengaluruRouteCoords.length - 1].lng, label: "End: MG Road", color: "#7C5CFF", pulse: true },
          ]}
          height="360px"
        />

        {/* Floating ETA Chip */}
        {isRunning && (
          <div className="absolute bottom-4 right-4 px-3 py-2 rounded-[10px] bg-[rgba(11,11,13,0.9)] backdrop-blur-sm border border-[rgba(255,255,255,0.06)]">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-[9px] text-[#6B7280] uppercase tracking-wider font-medium">ETA</p>
                <p className="text-[14px] font-bold text-white">{Math.max(0, 15 - Math.floor(elapsed / 60))} min</p>
              </div>
              <div className="w-px h-8 bg-[rgba(255,255,255,0.06)]" />
              <div>
                <p className="text-[9px] text-[#6B7280] uppercase tracking-wider font-medium">Status</p>
                <p className="text-[12px] font-semibold text-[#22C55E]">On Route</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Telemetry Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Speed */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
          <div className="flex items-center gap-2 mb-5">
            <Gauge className="w-4 h-4 text-[#7C5CFF]" />
            <h3 className="text-[13px] font-semibold text-[#9CA3AF]">Speedometer</h3>
          </div>
          <p className="text-[56px] font-bold font-mono text-center transition-colors duration-300 mb-1 leading-none" style={{ color: speedClr }}>
            {sensorData?.speed.toFixed(0) ?? "0"}
          </p>
          <p className="text-[12px] text-[#4B5563] text-center mb-5 font-medium">km/h</p>
          <div className="w-full h-2 bg-[rgba(255,255,255,0.04)] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${speedPct}%`, backgroundColor: speedClr }} />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-[#4B5563]">0</span>
            <span className="text-[10px] text-[#EF4444]/50">Limit: {THRESHOLDS.MAX_SPEED}</span>
            <span className="text-[10px] text-[#4B5563]">90</span>
          </div>
        </div>

        {/* Accelerometer */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
          <div className="flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-[#22C55E]" />
            <h3 className="text-[13px] font-semibold text-[#9CA3AF]">Accelerometer</h3>
          </div>
          <div className="space-y-4">
            {(["x", "y", "z"] as const).map((a) => {
              const v = sensorData?.acceleration[a] ?? 0;
              const colors = { x: "#7C5CFF", y: "#22C55E", z: "#FF9F43" };
              return (
                <div key={a}>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[#6B7280] uppercase font-medium tracking-wider">{a}-axis</span>
                    <span className="text-[#9CA3AF] font-mono">{v.toFixed(2)} m/s²</span>
                  </div>
                  <div className="w-full h-1.5 bg-[rgba(255,255,255,0.04)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (Math.abs(v) / 10) * 100)}%`, backgroundColor: colors[a] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gyroscope */}
        <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
          <div className="flex items-center gap-2 mb-5">
            <RotateCcw className="w-4 h-4 text-[#4DA3FF]" />
            <h3 className="text-[13px] font-semibold text-[#9CA3AF]">Gyroscope</h3>
          </div>
          <div className="space-y-4">
            {(["x", "y", "z"] as const).map((a) => {
              const v = sensorData?.gyroscope[a] ?? 0;
              const colors = { x: "#9B85FF", y: "#F472B6", z: "#4DA3FF" };
              return (
                <div key={a}>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[#6B7280] uppercase font-medium tracking-wider">{a}-axis</span>
                    <span className="text-[#9CA3AF] font-mono">{v.toFixed(1)}°/s</span>
                  </div>
                  <div className="w-full h-1.5 bg-[rgba(255,255,255,0.04)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (Math.abs(v) / 180) * 100)}%`, backgroundColor: colors[a] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Violations Feed */}
      <div className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
          Live Alert Feed
          {violations.length > 0 && (
            <span className="ml-auto text-[10px] text-[#EF4444] bg-[rgba(239,68,68,0.08)] px-2 py-0.5 rounded-full font-medium">
              {violations.length} alerts
            </span>
          )}
        </h3>
        {violations.length === 0 ? (
          <div className="text-center py-10">
            <Shield className="w-8 h-8 text-[#4B5563] mx-auto mb-2" />
            <p className="text-[#4B5563] text-[12px]">
              {isRunning ? "No violations yet — keep it up! 🎉" : "Start a trip to begin monitoring"}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {violations.map((v, i) => (
              <div
                key={`${v.id}-${i}`}
                className="flex items-center justify-between p-3 rounded-[12px] bg-[rgba(239,68,68,0.04)] border border-[rgba(239,68,68,0.08)] hover:border-[rgba(239,68,68,0.12)] transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-[8px] bg-[rgba(239,68,68,0.1)] flex items-center justify-center">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-white">{getViolationLabel(v.type)}</p>
                    <p className="text-[10px] text-[#4B5563]">{new Date(v.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
                <span className="text-[12px] font-bold text-[#EF4444]">-{v.penalty}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

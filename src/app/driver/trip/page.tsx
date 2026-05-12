"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { generateSensorFrame, detectViolations, getViolationLabel } from "@/lib/sensorSimulator";
import { SensorData, Violation, THRESHOLDS } from "@/types";
import toast from "react-hot-toast";
import { Play, Square, Gauge, Activity, RotateCcw, AlertTriangle, Zap, Timer, MapPin } from "lucide-react";

export default function TripPage() {
  const { user } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [liveScore, setLiveScore] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [distance, setDistance] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const scoreRef = useRef(100);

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
    startTimeRef.current = Date.now();
    const tripId = `live-${Date.now()}`;

    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    intervalRef.current = setInterval(() => {
      const frame = generateSensorFrame(Date.now() - startTimeRef.current);
      setSensorData(frame);
      setDistance((d) => d + (frame.speed / 3600) * 0.5);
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
  const speedClr = !sensorData ? "#22c55e" : sensorData.speed > THRESHOLDS.MAX_SPEED ? "#ef4444" : sensorData.speed > THRESHOLDS.MAX_SPEED * 0.8 ? "#f59e0b" : "#22c55e";
  const scoreClr = liveScore >= 80 ? "#22c55e" : liveScore >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Trip</h1>
          <p className="text-slate-400 text-sm mt-1">{isRunning ? "Trip in progress — drive safe!" : "Start a new trip to begin monitoring"}</p>
        </div>
        <button onClick={isRunning ? stopTrip : startTrip} className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all ${isRunning ? "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30" : "gradient-primary text-white hover:opacity-90 pulse-glow"}`}>
          {isRunning ? <><Square className="w-4 h-4" /> End Trip</> : <><Play className="w-4 h-4" /> Start Trip</>}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: <Timer className="w-5 h-5 text-indigo-400" />, val: fmt(elapsed), label: "Duration" },
          { icon: <MapPin className="w-5 h-5 text-emerald-400" />, val: `${distance.toFixed(1)} km`, label: "Distance" },
          { icon: <AlertTriangle className="w-5 h-5 text-amber-400" />, val: violations.length, label: "Violations" },
          { icon: <Zap className="w-5 h-5" style={{ color: scoreClr }} />, val: <span style={{ color: scoreClr }}>{liveScore}</span>, label: "Live Score" },
        ].map((c, i) => (
          <div key={i} className="glass-card p-4 text-center">
            <div className="mx-auto mb-1 w-fit">{c.icon}</div>
            <p className="text-xl font-bold text-white">{c.val}</p>
            <p className="text-xs text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Speed */}
        <div className="glass-card-glow p-6">
          <div className="flex items-center gap-2 mb-4"><Gauge className="w-5 h-5 text-indigo-400" /><h3 className="text-sm font-semibold text-slate-300">Speed</h3></div>
          <p className="text-5xl font-bold font-mono text-center transition-colors duration-300 mb-2" style={{ color: speedClr }}>{sensorData?.speed.toFixed(0) ?? "0"}</p>
          <p className="text-sm text-slate-500 text-center mb-4">km/h</p>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${speedPct}%`, backgroundColor: speedClr }} />
          </div>
          <div className="flex justify-between mt-1"><span className="text-xs text-slate-600">0</span><span className="text-xs text-red-400/60">Limit: {THRESHOLDS.MAX_SPEED}</span><span className="text-xs text-slate-600">90</span></div>
        </div>

        {/* Accelerometer */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4"><Activity className="w-5 h-5 text-emerald-400" /><h3 className="text-sm font-semibold text-slate-300">Accelerometer</h3></div>
          <div className="space-y-4">
            {(["x","y","z"] as const).map((a) => {
              const v = sensorData?.acceleration[a] ?? 0;
              return (<div key={a}><div className="flex justify-between text-xs mb-1"><span className="text-slate-400 uppercase">{a}-axis</span><span className="text-slate-300 font-mono">{v.toFixed(2)} m/s²</span></div><div className="w-full h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100,(Math.abs(v)/10)*100)}%`, backgroundColor: a==="x"?"#6366f1":a==="y"?"#22c55e":"#f59e0b" }} /></div></div>);
            })}
          </div>
        </div>

        {/* Gyroscope */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4"><RotateCcw className="w-5 h-5 text-purple-400" /><h3 className="text-sm font-semibold text-slate-300">Gyroscope</h3></div>
          <div className="space-y-4">
            {(["x","y","z"] as const).map((a) => {
              const v = sensorData?.gyroscope[a] ?? 0;
              return (<div key={a}><div className="flex justify-between text-xs mb-1"><span className="text-slate-400 uppercase">{a}-axis</span><span className="text-slate-300 font-mono">{v.toFixed(1)}°/s</span></div><div className="w-full h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100,(Math.abs(v)/180)*100)}%`, backgroundColor: a==="x"?"#a78bfa":a==="y"?"#f472b6":"#38bdf8" }} /></div></div>);
            })}
          </div>
        </div>
      </div>

      {/* Violations Feed */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-400" /> Live Violations</h3>
        {violations.length === 0 ? (
          <p className="text-center text-slate-500 text-sm py-8">{isRunning ? "No violations yet — keep it up! 🎉" : "Start a trip to begin"}</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {violations.map((v, i) => (
              <div key={`${v.id}-${i}`} className="flex items-center justify-between p-3 rounded-xl bg-red-500/5 border border-red-500/10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-400" /></div>
                  <div><p className="text-sm font-medium text-white">{getViolationLabel(v.type)}</p><p className="text-xs text-slate-500">{new Date(v.timestamp).toLocaleTimeString()}</p></div>
                </div>
                <span className="text-sm font-bold text-red-400">-{v.penalty}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

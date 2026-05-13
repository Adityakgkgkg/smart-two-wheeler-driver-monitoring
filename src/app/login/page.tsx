"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Shield,
  Mail,
  Lock,
  AlertCircle,
  Bike,
  Activity,
  Eye,
  EyeOff,

  MapPin,
  Gauge,
  Route,
  TrendingUp,
  Zap,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const result = await login(email, password);

    if (!result.success) {
      setError(result.error || "Login failed");
      setIsLoading(false);
      return;
    }

    // Auth context will update, root page handles redirect
    router.push("/");
  };

  const fillDemo = (role: "driver" | "org" | "rto") => {
    const creds = {
      driver: { email: "driver@test.com", password: "123456" },
      org: { email: "org@test.com", password: "123456" },
      rto: { email: "rto@test.com", password: "123456" },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] flex">
      {/* LEFT — Cinematic Visual Panel */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        {/* Grid pattern */}
        <div className="absolute inset-0 grid-pattern" />

        {/* Subtle gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#7C5CFF]/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#4DA3FF]/[0.03] rounded-full blur-[100px]" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Top - Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] gradient-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                Drive<span className="text-[#7C5CFF]">Guard</span>
              </h1>
              <p className="text-[10px] text-[#4B5563] uppercase tracking-[0.12em]">
                Fleet Intelligence Platform
              </p>
            </div>
          </div>

          {/* Center - Hero Message */}
          <div className="max-w-md">
            <h2 className="text-[42px] font-bold text-white leading-[1.1] tracking-tight mb-4">
              Smart Driver Behaviour
              <br />
              <span className="text-[#7C5CFF]">Monitoring System</span>
            </h2>
            <p className="text-[15px] text-[#6B7280] leading-relaxed mb-8">
              AI-powered two-wheeler driver behavior analysis for safer roads.
              Real-time telemetry, predictive safety scoring, and comprehensive fleet analytics.
            </p>

            {/* Live Stats Preview */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Route className="w-4 h-4" />, value: "2.4K", label: "Trips Tracked", color: "#7C5CFF" },
                { icon: <Gauge className="w-4 h-4" />, value: "94.2", label: "Avg Safety", color: "#22C55E" },
                { icon: <Zap className="w-4 h-4" />, value: "99.8%", label: "Uptime", color: "#4DA3FF" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="p-3 rounded-[14px] bg-[#15171A]/80 border border-[rgba(255,255,255,0.04)] backdrop-blur-sm"
                >
                  <div className="mb-2" style={{ color: stat.color }}>{stat.icon}</div>
                  <p className="text-lg font-bold text-white">{stat.value}</p>
                  <p className="text-[10px] text-[#4B5563]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom - Animated route visualization */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#22C55E] live-dot" />
              <span className="text-[11px] text-[#4B5563]">6 vehicles active</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3 text-[#4B5563]" />
              <span className="text-[11px] text-[#4B5563]">Bengaluru, Chennai</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-[380px]">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-[14px] gradient-primary mb-3">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">
              Drive<span className="text-[#7C5CFF]">Guard</span>
            </h1>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-[22px] font-bold text-white mb-1.5">Welcome back</h2>
            <p className="text-[13px] text-[#6B7280]">
              Sign in to your fleet management account
            </p>
          </div>

          {/* Login Card */}
          <div className="p-6 rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)]">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5563]" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0D] border border-[rgba(255,255,255,0.06)] rounded-[12px] text-[13px] text-white placeholder-[#4B5563] focus:outline-none focus:border-[rgba(124,92,255,0.4)] transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5563]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-11 py-2.5 bg-[#0B0B0D] border border-[rgba(255,255,255,0.06)] rounded-[12px] text-[13px] text-white placeholder-[#4B5563] focus:outline-none focus:border-[rgba(124,92,255,0.4)] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5563] hover:text-[#9CA3AF] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 text-[#EF4444] text-[12px] bg-[rgba(239,68,68,0.06)] border border-[rgba(239,68,68,0.1)] rounded-[10px] p-2.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 gradient-primary text-white text-[13px] font-semibold rounded-[12px] hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            {/* Demo Accounts */}
            <div className="mt-5 pt-5 border-t border-[rgba(255,255,255,0.06)]">
              <p className="text-[10px] text-[#4B5563] mb-3 text-center uppercase tracking-[0.1em] font-medium">
                Quick Demo Login
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => fillDemo("driver")}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-[12px] bg-[#0B0B0D] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(124,92,255,0.2)] hover:bg-[rgba(124,92,255,0.04)] transition-all group"
                >
                  <Bike className="w-4 h-4 text-[#4B5563] group-hover:text-[#7C5CFF] transition-colors" />
                  <span className="text-[10px] text-[#4B5563] group-hover:text-[#7C5CFF] transition-colors font-medium">
                    Driver
                  </span>
                </button>
                <button
                  onClick={() => fillDemo("org")}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-[12px] bg-[#0B0B0D] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(34,197,94,0.2)] hover:bg-[rgba(34,197,94,0.04)] transition-all group"
                >
                  <Activity className="w-4 h-4 text-[#4B5563] group-hover:text-[#22C55E] transition-colors" />
                  <span className="text-[10px] text-[#4B5563] group-hover:text-[#22C55E] transition-colors font-medium">
                    Fleet Mgr
                  </span>
                </button>
                <button
                  onClick={() => fillDemo("rto")}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-[12px] bg-[#0B0B0D] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(255,159,67,0.2)] hover:bg-[rgba(255,159,67,0.04)] transition-all group"
                >
                  <Shield className="w-4 h-4 text-[#4B5563] group-hover:text-[#FF9F43] transition-colors" />
                  <span className="text-[10px] text-[#4B5563] group-hover:text-[#FF9F43] transition-colors font-medium">
                    RTO Admin
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-[11px] text-[#4B5563] mt-6">
            © 2025 DriveGuard. Smart Two-Wheeler Intelligence Platform.
          </p>
        </div>
      </div>
    </div>
  );
}

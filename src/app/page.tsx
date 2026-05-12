"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

// Root page — redirect based on auth state
export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    // Role-based redirect
    switch (user.role) {
      case "driver":
        router.replace("/driver");
        break;
      case "org_admin":
        router.replace("/org");
        break;
      case "rto_admin":
        router.replace("/rto");
        break;
      default:
        router.replace("/login");
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-animated flex items-center justify-center">
      <div className="animate-pulse text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Loading DriveGuard...</p>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Shield } from "lucide-react";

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
    <div className="min-h-screen bg-[#0B0B0D] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="w-12 h-12 rounded-[14px] gradient-primary flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div className="w-7 h-7 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
        <p className="text-[#4B5563] text-[12px] font-medium">Initializing DriveGuard...</p>
      </div>
    </div>
  );
}

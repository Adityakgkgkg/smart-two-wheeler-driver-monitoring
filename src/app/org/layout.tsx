"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import { Toaster } from "react-hot-toast";

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "org_admin")) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0B0B0D] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
          <span className="text-[12px] text-[#4B5563]">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0D]">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#15171A",
            color: "#E5E7EB",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "14px",
            fontSize: "13px",
          },
        }}
      />
      <Sidebar />
      <main className="ml-[240px] min-h-screen p-6 transition-all duration-300">
        <TopBar breadcrumbs={[{ label: "DriveGuard" }, { label: "Fleet Manager" }]} />
        {children}
      </main>
    </div>
  );
}

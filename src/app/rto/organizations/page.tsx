"use client";
import { useEffect, useState } from "react";
import { getAllOrganizations } from "@/services/mock/driverService";
import { Organization } from "@/types";
import { Building2, Users, AlertTriangle, MapPin, ShieldCheck } from "lucide-react";

export default function RTOOrganizationsPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const o = await getAllOrganizations();
      setOrgs(o);
      setLoading(false);
    }
    load();
  }, []);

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
          <Building2 className="w-5 h-5 text-[#7C5CFF]" /> Organizations
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">All registered organizations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {orgs.map((o) => {
          const sc = o.avgScore >= 80 ? "#22C55E" : o.avgScore >= 50 ? "#F59E0B" : o.avgScore > 0 ? "#EF4444" : "#4B5563";
          return (
            <div key={o.id} className="rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] p-5 hover:border-[rgba(255,255,255,0.1)] transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-[12px] bg-[rgba(124,92,255,0.08)] border border-[rgba(124,92,255,0.1)] flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-[#7C5CFF]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[14px]">{o.name}</p>
                    <p className="text-[11px] text-[#4B5563] flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{o.city}
                    </p>
                  </div>
                </div>
                <p className="text-[24px] font-bold" style={{ color: sc }}>{o.avgScore || "—"}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-2.5 rounded-[10px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]">
                  <Users className="w-3.5 h-3.5 text-[#7C5CFF] mx-auto mb-1" />
                  <p className="text-[16px] font-bold text-white">{o.fleetSize}</p>
                  <p className="text-[9px] text-[#4B5563] font-medium">Drivers</p>
                </div>
                <div className="text-center p-2.5 rounded-[10px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] mx-auto mb-1" />
                  <p className="text-[16px] font-bold text-white">{o.totalViolations}</p>
                  <p className="text-[9px] text-[#4B5563] font-medium">Violations</p>
                </div>
                <div className="text-center p-2.5 rounded-[10px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E] mx-auto mb-1" />
                  <p className="text-[16px] font-bold text-white">{o.fleetSize > 0 ? "Active" : "—"}</p>
                  <p className="text-[9px] text-[#4B5563] font-medium">Status</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

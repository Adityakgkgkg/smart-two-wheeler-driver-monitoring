"use client";
import { useEffect, useState } from "react";
import { getAllOrganizations } from "@/services/mock/driverService";
import { Organization } from "@/types";
import { Building2, Users, AlertTriangle, MapPin } from "lucide-react";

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

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Building2 className="w-6 h-6 text-indigo-400" /> Organizations</h1><p className="text-slate-400 text-sm mt-1">All registered organizations</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {orgs.map((o) => {
          const sc = o.avgScore >= 80 ? "text-emerald-400" : o.avgScore >= 50 ? "text-amber-400" : "text-red-400";
          return (
            <div key={o.id} className="glass-card p-6 hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center"><Building2 className="w-6 h-6 text-indigo-400" /></div>
                  <div><p className="text-white font-semibold">{o.name}</p><p className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{o.city}</p></div>
                </div>
                <p className={`text-2xl font-bold ${sc}`}>{o.avgScore || "—"}</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-lg bg-white/[0.03]"><Users className="w-4 h-4 text-indigo-400 mx-auto mb-1" /><p className="text-lg font-bold text-white">{o.fleetSize}</p><p className="text-[10px] text-slate-500">Drivers</p></div>
                <div className="text-center p-3 rounded-lg bg-white/[0.03]"><AlertTriangle className="w-4 h-4 text-red-400 mx-auto mb-1" /><p className="text-lg font-bold text-white">{o.totalViolations}</p><p className="text-[10px] text-slate-500">Violations</p></div>
                <div className="text-center p-3 rounded-lg bg-white/[0.03]"><Building2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" /><p className="text-lg font-bold text-white">{o.fleetSize > 0 ? "Active" : "—"}</p><p className="text-[10px] text-slate-500">Status</p></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

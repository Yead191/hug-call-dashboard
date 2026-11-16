import React from "react";
import { Activity, AlertTriangle, Info, ShieldAlert } from "lucide-react";
import { SharedActivityLog } from "@/features/shared/types";
import { formatDate } from "@/lib/date";

interface AgencyActivityTabProps {
  activities: SharedActivityLog[];
}

export const AgencyActivityTab: React.FC<AgencyActivityTabProps> = ({ activities }) => {
  const getSeverityBadge = (sev: SharedActivityLog["severity"]) => {
    switch (sev) {
      case "CRITICAL":
        return {
          icon: ShieldAlert,
          classes: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        };
      case "WARNING":
        return {
          icon: AlertTriangle,
          classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        };
      default:
        return {
          icon: Info,
          classes: "bg-blue-500/15 text-blue-300 border-blue-500/30",
        };
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-lg">
      <div className="p-5 border-b border-[#362168] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#6DF8FB]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Audit Trail & Activity Log
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {activities.length} Recorded Events
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-xs">
          No activity records logged for this organization yet.
        </div>
      ) : (
        <div className="p-6">
          <ol className="relative border-l border-[#362168] ml-3 space-y-6">
            {activities.map((act) => {
              const badge = getSeverityBadge(act.severity);
              const Icon = badge.icon;
              return (
                <li key={act.id} className="ml-6 group">
                  <span
                    className={`absolute -left-3.5 flex items-center justify-center w-7 h-7 rounded-full border ${badge.classes} bg-[#1F1142]`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>

                  <div className="rounded-xl bg-[#130538]/70 border border-[#362168] p-4 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{act.action}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.2 rounded-full border uppercase ${badge.classes}`}
                        >
                          {act.severity}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formatDate(act.timestamp)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">{act.description}</p>

                    {act.reason && (
                      <div className="text-xs text-amber-300/90 font-medium bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg">
                        Reason: {act.reason}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1 border-t border-[#362168]/50">
                      <span>
                        Actor: <strong className="text-slate-300">{act.actorName}</strong> ({act.actorRole})
                      </span>
                      {act.ipAddress && (
                        <span>
                          IP: <strong className="font-mono text-slate-400">{act.ipAddress}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};

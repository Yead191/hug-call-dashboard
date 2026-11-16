import React from "react";
import { Flag, AlertTriangle, ShieldCheck, Clock } from "lucide-react";
import { HostReportRecord } from "@/features/shared/types";
import { formatDate } from "@/lib/date";

interface HostReportsTabProps {
  reports: HostReportRecord[];
}

export const HostReportsTab: React.FC<HostReportsTabProps> = ({ reports }) => {
  const getSeverityBadge = (severity: HostReportRecord["severity"]) => {
    switch (severity) {
      case "HIGH":
        return "bg-rose-500/15 text-rose-300 border-rose-500/30";
      case "MEDIUM":
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
      default:
        return "bg-blue-500/15 text-blue-300 border-blue-500/30";
    }
  };

  const getStatusBadge = (status: HostReportRecord["status"]) => {
    switch (status) {
      case "RESOLVED":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
      case "DISMISSED":
        return "bg-slate-500/15 text-slate-300 border-slate-500/30";
      case "INVESTIGATING":
        return "bg-purple-500/15 text-purple-300 border-purple-500/30";
      default:
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-lg space-y-0">
      <div className="p-5 border-b border-[#362168] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-rose-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Safety & Moderation Flags
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {reports.length} Incidents Filed
        </span>
      </div>

      {reports.length === 0 ? (
        <div className="py-14 text-center text-slate-400 space-y-2">
          <ShieldCheck className="w-8 h-8 mx-auto text-emerald-400/60" />
          <p className="text-sm font-bold text-slate-300">Clean Conduct Record</p>
          <p className="text-xs text-slate-500">
            No moderation or user safety reports have been logged against this host creator.
          </p>
        </div>
      ) : (
        <div className="p-6 space-y-4">
          {reports.map((rpt) => (
            <div
              key={rpt.id}
              className="rounded-xl bg-[#130538] border border-[#362168] p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#6DF8FB]">
                    {rpt.reportId}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getSeverityBadge(
                      rpt.severity
                    )}`}
                  >
                    {rpt.severity} Priority
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getStatusBadge(
                      rpt.status
                    )}`}
                  >
                    {rpt.status}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(rpt.createdAt)}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  {rpt.reason}
                </h4>
                {rpt.details && (
                  <p className="text-xs text-slate-300 mt-1 pl-5">{rpt.details}</p>
                )}
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-[#362168]/60 flex items-center gap-2">
                <span>Filed by:</span>
                <strong className="text-slate-300 font-mono">@{rpt.reporterUsername}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

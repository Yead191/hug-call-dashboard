import React from "react";
import { Shield, User, Globe, AlertTriangle } from "lucide-react";
import { UserActivityLog } from "../../../types/user.types";
import { formatDate } from "@/lib/date";

interface UserActivityTabProps {
  logs: UserActivityLog[];
}

export const UserActivityTab: React.FC<UserActivityTabProps> = ({ logs }) => {
  const getSeverityDot = (severity: UserActivityLog["severity"]) => {
    switch (severity) {
      case "CRITICAL":
        return "bg-rose-400 ring-rose-500/30";
      case "WARNING":
        return "bg-orange-400 ring-orange-500/30";
      default:
        return "bg-[#6DF8FB] ring-[#6DF8FB]/30";
    }
  };

  return (
    <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-[#362168] pb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#6DF8FB]" />
            Security & Audit Trail
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable log of account lifecycle, administrator actions, and access sessions.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-[#130538] px-3 py-1 rounded-full border border-[#362168]">
          {logs.length} Logged Events
        </span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#362168]">
        {logs.length === 0 ? (
          <p className="text-xs text-slate-400 py-6">No activity records logged.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="relative group">
              {/* Dot */}
              <div
                className={`absolute -left-[22px] top-1.5 w-3 h-3 rounded-full ring-4 ${getSeverityDot(
                  log.severity
                )}`}
              />

              <div className="rounded-2xl bg-[#130538] border border-[#362168] p-4 space-y-2 group-hover:border-[#6DF8FB]/40 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{log.action}</span>
                    <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-[#2A1A50] text-[#6DF8FB]">
                      {log.actorRole}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {formatDate(log.timestamp)}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{log.description}</p>

                {log.reason && (
                  <div className="text-[11px] text-orange-300 flex items-center gap-1.5 pt-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>Reason: {log.reason}</span>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-1 border-t border-[#362168]/50 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span>Actor: {log.actorName}</span>
                  </div>
                  <div className="flex items-center gap-1 font-mono">
                    <Globe className="w-3 h-3" />
                    <span>IP: {log.ipAddress}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

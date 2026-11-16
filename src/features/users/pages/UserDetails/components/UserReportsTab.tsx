import React from "react";
import { AlertTriangle, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import { UserReportRecord } from "../../../types/user.types";
import { formatDate } from "@/lib/date";

interface UserReportsTabProps {
  reports: UserReportRecord[];
}

export const UserReportsTab: React.FC<UserReportsTabProps> = ({ reports }) => {
  const getSeverityStyle = (severity: UserReportRecord["severity"]) => {
    switch (severity) {
      case "CRITICAL":
        return "bg-rose-600/20 text-rose-300 border-rose-500/40";
      case "HIGH":
        return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      case "MEDIUM":
        return "bg-orange-500/15 text-orange-400 border-orange-500/30";
      default:
        return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    }
  };

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Moderation History
          </div>
          <div className="text-xs text-slate-300 mt-0.5">
            Total incidents and behavioral reports submitted by hosts or automated risk systems
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white px-3 py-1 rounded-full bg-[#130538] border border-[#362168]">
            {reports.length} Reports Logged
          </span>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-10 text-center space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-sm font-bold text-white">Clean Safety Record</div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No harassment, policy breaches, or abuse reports have been logged against this user account.
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              className="rounded-3xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#362168]/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#6DF8FB] bg-[#130538] px-2 py-0.5 rounded border border-[#362168]">
                    {report.reportId}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getSeverityStyle(
                      report.severity
                    )}`}
                  >
                    {report.severity} SEVERITY
                  </span>
                  <span className="text-xs text-slate-400">
                    Reported by <strong className="text-slate-200">{report.reportedBy}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(report.createdAt)}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  {report.reason}
                </div>
                {report.details && (
                  <p className="text-xs text-slate-300 leading-relaxed bg-[#130538] border border-[#362168] rounded-2xl p-3">
                    {report.details}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-slate-400">Status Resolution</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {report.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

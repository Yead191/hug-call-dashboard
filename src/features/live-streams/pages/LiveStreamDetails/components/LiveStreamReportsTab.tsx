import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { LiveReportItem } from "../../../types/liveStream.types";
import { formatDateTime } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";

interface LiveStreamReportsTabProps {
  reports: LiveReportItem[];
  onOpenTerminate: () => void;
}

export const LiveStreamReportsTab: React.FC<LiveStreamReportsTabProps> = ({
  reports: initialReports,
  onOpenTerminate,
}) => {
  const [reports, setReports] = useState<LiveReportItem[]>(initialReports);

  const pendingCount = reports.filter((r) => r.status === "PENDING").length;
  const reviewedCount = reports.filter((r) => r.status === "REVIEWED").length;
  const resolvedCount = reports.filter((r) => r.status === "RESOLVED").length;

  const handleResolve = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "RESOLVED" } : r))
    );
    toast.success(`Report #${id} marked as Resolved.`);
  };

  const handleDismiss = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "REVIEWED" } : r))
    );
    toast.info(`Report #${id} marked as Reviewed / Dismissed.`);
  };

  return (
    <div className="space-y-6">
      {/* Reports Summary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            Total Flags
          </span>
          <div className="text-xl font-black text-rose-400">{reports.length}</div>
          <span className="text-[10px] text-slate-400">Submitted by audience</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            Pending Review
          </span>
          <div className="text-xl font-black text-amber-300">{pendingCount}</div>
          <span className="text-[10px] text-amber-400 font-semibold">Requires attention</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Check className="w-3 h-3 text-blue-400" />
            Reviewed
          </span>
          <div className="text-xl font-black text-blue-300">{reviewedCount}</div>
          <span className="text-[10px] text-slate-400">Inspected by team</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Action Resolved
          </span>
          <div className="text-xl font-black text-emerald-400">{resolvedCount}</div>
          <span className="text-[10px] text-slate-400">Closed / Penalized</span>
        </div>
      </div>

      {/* Reports Incident List Card */}
      <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#362168] pb-3">
          <div>
            <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span>Audience Safety Reports & Violations</span>
            </h3>
            <p className="text-xs text-slate-400">
              Live reports filed by viewers against this broadcast.
            </p>
          </div>

          {pendingCount > 0 && (
            <button
              type="button"
              onClick={onOpenTerminate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Sever Stream Now
            </button>
          )}
        </div>

        {reports.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs font-medium text-white">No reports filed against this stream.</p>
            <p className="text-[11px] text-slate-400">
              Broadcast is currently compliant with community trust and safety guidelines.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="p-4 rounded-2xl bg-[#130538] border border-[#362168] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-500/40 transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold">
                      {report.reason.replace(/_/g, " ")}
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        report.status === "PENDING"
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : report.status === "REVIEWED"
                          ? "bg-blue-500/15 text-blue-300 border-blue-500/30"
                          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      {report.status}
                    </span>

                    <span className="text-[11px] text-slate-500 font-mono">
                      Report #{report.id}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium">{report.description}</p>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <img
                      src={getImageUrl(report.reporter.avatar)}
                      alt={report.reporter.name}
                      className="w-5 h-5 rounded-full object-cover border border-[#362168]"
                    />
                    <span>
                      Reported by <strong className="text-white">{report.reporter.name}</strong> (@
                      {report.reporter.username})
                    </span>
                    <span>•</span>
                    <span className="font-mono">{formatDateTime(report.reportedAt)}</span>
                  </div>
                </div>

                {/* Report Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {report.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDismiss(report.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#2A1A50] hover:bg-[#362168] text-xs font-bold text-slate-300 hover:text-white border border-[#362168] transition-colors cursor-pointer"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(report.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-bold text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
                      >
                        Resolve
                      </button>
                    </>
                  )}

                  {report.status !== "PENDING" && (
                    <span className="text-[11px] text-slate-400 italic">No action required</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

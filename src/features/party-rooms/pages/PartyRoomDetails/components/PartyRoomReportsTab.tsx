import React from "react";
import { ShieldAlert, CheckCircle, Clock } from "lucide-react";
import { PartyRoomReport } from "../../../types/partyRoom.types";
import { getImageUrl } from "@/lib/getImageUrl";

interface PartyRoomReportsTabProps {
  reports: PartyRoomReport[];
  onResolveReport: (reportId: string) => void;
}

export const PartyRoomReportsTab: React.FC<PartyRoomReportsTabProps> = ({
  reports,
  onResolveReport,
}) => {
  if (reports.length === 0) {
    return (
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-center text-emerald-400 mx-auto mb-3">
          <CheckCircle className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-white mb-1">
          Zero Reported Incidents
        </h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          No abuse, audio violations, or copyright complaints have been filed against this room.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <h3 className="text-sm font-bold text-white">
            Incident Reports ({reports.length})
          </h3>
        </div>
        <span className="text-xs text-slate-400">
          User & listener flagged infractions
        </span>
      </div>

      <div className="space-y-3">
        {reports.map((report) => (
          <div
            key={report.id}
            className={`p-4 rounded-2xl border transition-all ${
              report.status === "PENDING"
                ? "bg-[#1F1142] border-rose-500/40 ring-1 ring-rose-500/10 shadow-lg"
                : "bg-[#130538] border-[#362168] opacity-80"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              {/* Reporter Info */}
              <div className="flex items-start gap-3">
                <img
                  src={getImageUrl(report.reporter.avatar)}
                  alt={report.reporter.name}
                  className="w-9 h-9 rounded-full object-cover border border-[#362168] flex-shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">
                      {report.reporter.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      @{report.reporter.username}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      ID: {report.id}
                    </span>
                  </div>

                  {/* Target & Reason */}
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold">
                      {report.reason.replace(/_/g, " ")}
                    </span>

                    <span className="text-[11px] text-slate-300 font-medium">
                      Target:{" "}
                      <strong className="text-white">
                        {report.targetUser || report.targetType}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Status & Resolve Button */}
              <div className="flex items-center gap-2">
                {report.status === "PENDING" ? (
                  <>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold">
                      Pending Review
                    </span>
                    <button
                      onClick={() => onResolveReport(report.id)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                    >
                      Resolve
                    </button>
                  </>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                    <CheckCircle className="w-3 h-3" />
                    Resolved
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="mt-3 text-xs text-slate-300 bg-[#130538] p-3 rounded-xl border border-[#362168]">
              "{report.description}"
            </p>

            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(report.reportedAt).toLocaleString()}
              </span>
              <span>Target Scope: {report.targetType}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

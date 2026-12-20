import React from "react";
import { Inbox, MessageSquareText, Radio, UserRound, MessagesSquare } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import {
  REASON_LABEL,
  ReportRecord,
  ReportStatus,
  ReportTargetType,
  TARGET_LABEL,
} from "../types/report.types";

interface ReportTableProps {
  reports: ReportRecord[];
  isLoading?: boolean;
  onReview: (report: ReportRecord) => void;
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  PENDING: "border-amber-500/30 bg-amber-500/15 text-amber-200",
  RESOLVED: "border-cyan-500/30 bg-cyan-500/15 text-cyan-200",
  DISMISSED: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
};

const TARGET_ICON: Record<ReportTargetType, React.ElementType> = {
  USER: UserRound,
  LIVE: Radio,
  LIVE_COMMENT: MessageSquareText,
  MESSAGE: MessagesSquare,
};

function mediaUrl(
  value: ReportRecord["evidence"] extends infer _ ? unknown : never
): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "url" in value && typeof value.url === "string") {
    return value.url;
  }
  return undefined;
}

function EvidencePreview({ report }: { report: ReportRecord }) {
  const image = mediaUrl(report.evidence?.image);
  const audio = mediaUrl(report.evidence?.audio);
  const text = report.evidence?.text || report.description;

  return (
    <div className="flex max-w-[260px] items-center gap-2">
      {image && (
        <img
          src={image}
          alt="Report evidence"
          className="h-10 w-10 shrink-0 rounded-lg border border-[#493478] object-cover"
        />
      )}
      {audio && (
        <audio
          controls
          preload="none"
          src={audio}
          className="h-8 w-40"
          aria-label="Audio evidence"
        />
      )}
      {!image && !audio && (
        <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
          {text || "No evidence attached"}
        </p>
      )}
      {(image || audio) && text && (
        <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">{text}</p>
      )}
    </div>
  );
}

export const ReportTable: React.FC<ReportTableProps> = ({
  reports,
  isLoading = false,
  onReview,
}) => (
  <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
    <div className="min-h-[300px] overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            <th className="px-4 py-3.5">Reporter → reported user</th>
            <th className="px-4 py-3.5">Report</th>
            <th className="px-4 py-3.5">Evidence</th>
            <th className="px-4 py-3.5">Submitted</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5 text-right"> </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#362168]/60">
          {isLoading ? (
            Array.from({ length: 5 }, (_, index) => (
              <tr key={index} aria-label="Loading report">
                {Array.from({ length: 6 }, (_, cell) => (
                  <td key={cell} className="px-4 py-5">
                    <div className="h-4 animate-pulse rounded bg-white/[0.07]" />
                  </td>
                ))}
              </tr>
            ))
          ) : reports.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-16 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Inbox className="h-10 w-10 text-slate-500" />
                  <p className="text-base font-bold text-slate-200">No reports found</p>
                  <p className="text-xs text-slate-400">
                    There are no reports matching this status and filters.
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            reports.map((report) => {
              const Icon = TARGET_ICON[report.targetType];
              return (
                <tr
                  key={report.reportId}
                  onClick={() => onReview(report)}
                  className="cursor-pointer transition-colors hover:bg-[#2A1A50]/40"
                >
                  <td className="min-w-[220px] px-4 py-4">
                    <div className="font-semibold text-white">
                      {report.reporter?.name || "Unknown reporter"}
                    </div>
                    <div className="my-1 text-[10px] text-slate-500">reported</div>
                    <div className="font-semibold text-slate-200">
                      {report.reportedUser?.name || "Unknown user"}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500">
                      {report.reporter?.role || "—"} → {report.reportedUser?.role || "—"}
                    </div>
                  </td>
                  <td className="min-w-[150px] px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-400/10 px-2 py-1 text-[10px] font-semibold text-violet-200">
                      <Icon className="h-3 w-3" />
                      {TARGET_LABEL[report.targetType]}
                    </span>
                    <div className="mt-2 font-semibold text-white">
                      {REASON_LABEL[report.reason]}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                      {report.description || report.evidence?.text || "No description"}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <EvidencePreview report={report} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                    {formatDateTime(report.createdAt, "dd MMM, HH:mm")}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLE[report.status]}`}
                    >
                      {report.status}
                    </span>
                    {report.resolvedBy?.name && (
                      <div className="mt-1 max-w-[150px] text-[10px] text-slate-500">
                        by {report.resolvedBy.name}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onReview(report);
                      }}
                      className="rounded-full bg-[#6DF8FB] px-3 py-1.5 text-[11px] font-bold text-[#130538] hover:bg-[#6DF8FB]/90"
                    >
                      {report.status === "PENDING" ? "Review" : "Details"}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  </div>
);

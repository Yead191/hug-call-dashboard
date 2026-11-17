import React from "react";
import { Inbox } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import {
  CONTEXT_LABEL,
  REASON_LABEL,
  ROLE_LABEL,
  ReportStatus,
  SafetyReport,
  restrictionLabel,
} from "../types/report.types";

interface ReportTableProps {
  reports: SafetyReport[];
  onReview: (report: SafetyReport) => void;
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  open: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  warned: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  suspended: "bg-orange-500/15 text-orange-200 border-orange-500/30",
  banned: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  dismissed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const STATUS_LABEL: Record<ReportStatus, string> = {
  open: "Waiting",
  warned: "Warned",
  suspended: "Suspended",
  banned: "Banned",
  dismissed: "Dismissed",
};

function PersonCell({
  name,
  role,
  code,
}: {
  name: string;
  role: SafetyReport["reporterRole"];
  code: string;
}) {
  return (
    <div>
      <div className="font-bold text-white">{name}</div>
      <div className="mt-1 text-[11px] text-slate-400">
        <span className="font-semibold text-slate-300">{ROLE_LABEL[role]}</span>
        <span className="mx-1.5 text-slate-600">·</span>
        <span className="font-mono">{code}</span>
      </div>
    </div>
  );
}

export const ReportTable: React.FC<ReportTableProps> = ({ reports, onReview }) => {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <th className="py-3.5 px-4">Reporter</th>
              <th className="py-3.5 px-4">Reported</th>
              <th className="py-3.5 px-4">Reason</th>
              <th className="py-3.5 px-4">When</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Inbox className="w-10 h-10 text-slate-500" />
                    <p className="text-base font-bold text-slate-300">No reports in this view</p>
                    <p className="text-xs text-slate-400">Try another status or role.</p>
                  </div>
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  onClick={() => onReview(report)}
                  className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-4">
                    <PersonCell
                      name={report.reporterName}
                      role={report.reporterRole}
                      code={report.reporterCode}
                    />
                  </td>
                  <td className="py-4 px-4">
                    <PersonCell
                      name={report.targetName}
                      role={report.targetRole}
                      code={report.targetCode}
                    />
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-white">{REASON_LABEL[report.reason]}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{CONTEXT_LABEL[report.context]}</div>
                  </td>
                  <td className="py-4 px-4 text-slate-300 whitespace-nowrap">
                    {formatDateTime(report.reportedAt, "dd MMM, HH:mm")}
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_STYLE[report.status]}`}
                    >
                      {STATUS_LABEL[report.status]}
                    </span>
                    {restrictionLabel(report.restrictionDays, report.status) && (
                      <div className="mt-1 text-[11px] text-slate-400">
                        {restrictionLabel(report.restrictionDays, report.status)}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onReview(report);
                      }}
                      className="px-3 py-1.5 rounded-full text-[11px] font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 cursor-pointer"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

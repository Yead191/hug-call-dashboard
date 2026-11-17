import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import {
  BAN_LENGTHS,
  CONTEXT_LABEL,
  REASON_LABEL,
  ROLE_LABEL,
  ReportAction,
  ReportDecision,
  RestrictionLength,
  SUSPEND_LENGTHS,
  SafetyReport,
  expiresAtFromDays,
  restrictionLabel,
} from "../types/report.types";

interface ReportReviewModalProps {
  report: SafetyReport | null;
  onClose: () => void;
  onDecide: (report: SafetyReport, decision: ReportDecision) => void;
}

const STATUS_LABEL: Record<SafetyReport["status"], string> = {
  open: "Waiting",
  warned: "Warned",
  suspended: "Suspended",
  banned: "Banned",
  dismissed: "Dismissed",
};

export const ReportReviewModal: React.FC<ReportReviewModalProps> = ({
  report,
  onClose,
  onDecide,
}) => {
  const [action, setAction] = useState<Exclude<ReportAction, "dismiss"> | null>(null);
  const [length, setLength] = useState<RestrictionLength>(7);
  const [note, setNote] = useState("");

  useEffect(() => {
    setAction(null);
    setLength(7);
    setNote("");
  }, [report?.id]);

  if (!report) return null;

  const open = report.status === "open";

  const choose = (next: Exclude<ReportAction, "dismiss">) => {
    setAction(next);
    setLength(next === "ban" ? "permanent" : 7);
    setNote("");
  };

  const lengths = action === "ban" ? BAN_LENGTHS : SUSPEND_LENGTHS;
  const restrictionDays = action === "warn" || length === "permanent" ? undefined : length;
  const endsAt =
    restrictionDays != null ? formatDateTime(expiresAtFromDays(restrictionDays), "dd MMM yyyy, HH:mm") : null;

  const confirm = () => {
    if (!action || note.trim().length < 4) return;
    if (action === "suspend" && restrictionDays == null) return;
    onDecide(report, {
      action,
      note: note.trim(),
      restrictionDays,
    });
  };

  const confirmLabel =
    action === "warn"
      ? "Confirm warning"
      : action === "suspend"
        ? `Suspend for ${restrictionDays} ${restrictionDays === 1 ? "day" : "days"}`
        : length === "permanent"
          ? "Ban permanently"
          : `Ban for ${length} days`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 z-10">
        <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <div className="text-[11px] font-mono text-slate-400">{report.reference}</div>
            <h3 className="text-lg font-bold text-white mt-0.5">Review this report</h3>
            <p className="text-xs text-slate-400 mt-1">
              Decide if {report.targetName} broke the rules.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#130538] border border-[#362168] p-4 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              What was reported
            </span>
            <div className="text-lg font-bold text-white">{REASON_LABEL[report.reason]}</div>
            <div className="text-xs font-semibold text-[#6DF8FB]">{CONTEXT_LABEL[report.context]}</div>
            <p className="text-sm text-slate-200 leading-relaxed">{report.message}</p>
            <p className="text-[11px] text-slate-500">
              Reported {formatDateTime(report.reportedAt, "dd MMM yyyy, HH:mm")}
            </p>
          </div>

          <div className="rounded-2xl bg-[#130538] border border-[#362168] p-4 space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reported person
              </span>
              <div className="text-base font-bold text-white">{report.targetName}</div>
              <div className="text-xs text-slate-300">
                {ROLE_LABEL[report.targetRole]}
                <span className="mx-1.5 text-slate-600">·</span>
                <span className="font-mono">{report.targetCode}</span>
              </div>
            </div>
            <div className="space-y-1 border-t border-[#362168] pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reported by
              </span>
              <div className="text-sm font-semibold text-white">{report.reporterName}</div>
              <div className="text-xs text-slate-300">
                {ROLE_LABEL[report.reporterRole]}
                <span className="mx-1.5 text-slate-600">·</span>
                <span className="font-mono">{report.reporterCode}</span>
              </div>
            </div>
            {!open && (
              <div className="space-y-1 border-t border-[#362168] pt-3">
                <div className="text-xs font-semibold text-white">
                  {STATUS_LABEL[report.status]}
                  {restrictionLabel(report.restrictionDays, report.status)
                    ? ` · ${restrictionLabel(report.restrictionDays, report.status)}`
                    : ""}
                </div>
                {report.expiresAt && (
                  <p className="text-[11px] text-slate-400">
                    Until {formatDateTime(report.expiresAt, "dd MMM yyyy, HH:mm")}
                  </p>
                )}
                {report.reviewedAt && (
                  <p className="text-[11px] text-slate-500">
                    {formatDateTime(report.reviewedAt, "dd MMM yyyy, HH:mm")}
                  </p>
                )}
                {report.actionNote && (
                  <p className="text-xs text-slate-300 leading-relaxed">{report.actionNote}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {open && (
          <div className="mt-6 space-y-3">
            {action ? (
              <>
                {action !== "warn" && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-300">How long</span>
                    <div className="flex flex-wrap gap-2">
                      {lengths.map((option) => {
                        const selected = length === option;
                        const label = option === "permanent" ? "Permanent" : option === 1 ? "1 day" : `${option} days`;
                        return (
                          <button
                            key={String(option)}
                            type="button"
                            onClick={() => setLength(option)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer border ${
                              selected
                                ? "bg-[#6DF8FB] text-[#130538] border-[#6DF8FB]"
                                : "bg-[#130538] text-slate-300 border-[#362168] hover:text-white"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {endsAt ? `Access comes back ${endsAt}.` : "Access stays closed until an admin lifts it."}
                    </p>
                  </div>
                )}
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  placeholder="Reason for this decision"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] resize-none"
                />
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAction(null)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-slate-200 bg-[#2A1A50] border border-[#362168] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={confirm}
                    disabled={note.trim().length < 4}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 disabled:opacity-40 cursor-pointer"
                  >
                    {confirmLabel}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onDecide(report, { action: "dismiss", note: "No violation found." })}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-slate-200 bg-[#2A1A50] border border-[#362168] cursor-pointer"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => choose("warn")}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-amber-100 bg-amber-500/15 border border-amber-500/30 cursor-pointer"
                >
                  Warn
                </button>
                <button
                  type="button"
                  onClick={() => choose("suspend")}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-orange-100 bg-orange-500/15 border border-orange-500/30 cursor-pointer"
                >
                  Suspend
                </button>
                <button
                  type="button"
                  onClick={() => choose("ban")}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-rose-100 bg-rose-600/20 border border-rose-500/40 cursor-pointer"
                >
                  Ban
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

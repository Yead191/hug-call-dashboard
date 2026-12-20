import React, { useMemo, useState } from "react";
import { AlertCircle, ExternalLink, Image, LoaderCircle, X } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";
import {
  REASON_LABEL,
  ReportAction,
  ReportDetails,
  ReportEvidence,
  TARGET_LABEL,
} from "../types/report.types";

interface ReportReviewModalProps {
  report: ReportDetails | null;
  isLoading?: boolean;
  loadError?: string;
  mutationError?: string;
  isSaving?: boolean;
  onClose: () => void;
  onRetry: () => void;
  onResolve: (body: {
    action: ReportAction;
    note?: string;
    durationDays?: number;
    applyToSameTarget: boolean;
  }) => void;
  onDismiss: (body: { note?: string; applyToSameTarget: boolean }) => void;
}

function mediaUrl(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "url" in value && typeof value.url === "string")
    return value.url;
  return undefined;
}

function evidenceText(evidence?: ReportEvidence | null): string | undefined {
  return typeof evidence?.text === "string" ? evidence.text : undefined;
}

function targetSummary(target: ReportDetails["target"]): string[] {
  if (!target) return [];
  const content = target.live ?? target.comment ?? target.message ?? {};
  return Object.entries(content)
    .filter(
      ([key, value]) =>
        !["image", "audio", "profile"].includes(key) &&
        ["string", "number", "boolean"].includes(typeof value)
    )
    .slice(0, 5)
    .map(([key, value]) => `${key.replace(/([A-Z])/g, " $1")}: ${String(value)}`);
}

const ACTION_LABEL: Record<ReportAction, string> = {
  WARNED: "Warn user",
  CONTENT_REMOVED: "Remove reported content",
  LIVE_ENDED: "End reported live",
  SUSPENDED: "Suspend user",
  BANNED: "Ban user",
};

function personLink(role: string | null | undefined, id: string): string {
  return role === "HOST" ? `/hosts/${encodeURIComponent(id)}` : `/users/${encodeURIComponent(id)}`;
}

export const ReportReviewModal: React.FC<ReportReviewModalProps> = ({
  report,
  isLoading = false,
  loadError,
  mutationError,
  isSaving = false,
  onClose,
  onRetry,
  onResolve,
  onDismiss,
}) => {
  const [action, setAction] = useState<ReportAction | "">("");
  const [durationDays, setDurationDays] = useState(3);
  const [note, setNote] = useState("");
  const [applyToSameTarget, setApplyToSameTarget] = useState(true);

  const pending = report?.status === "PENDING";
  const noteInvalid = note.trim().length > 0 && note.trim().length < 3;
  const actionOptions = useMemo(() => report?.allowedActions ?? [], [report?.allowedActions]);
  const image = mediaUrl(report?.evidence?.image);
  const audio = mediaUrl(report?.evidence?.audio);
  const sameTargetCount = report?.sameTargetPending ?? 0;
  const currentTarget = report?.target?.live ?? report?.target?.comment ?? report?.target?.message;
  const removedByAdmin =
    report?.target?.removedByAdmin === true ||
    (currentTarget && "removedByAdmin" in currentTarget && currentTarget.removedByAdmin === true);

  if (!report && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close report dialog"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-dialog-title"
        className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <p className="font-mono text-[11px] text-slate-400">
              {report?.reportId || "Report details"}
            </p>
            <h2 id="report-dialog-title" className="mt-1 text-lg font-bold text-white">
              Report review
            </h2>
            {report && (
              <p className="mt-1 text-xs text-slate-400">
                {TARGET_LABEL[report.targetType]} · {REASON_LABEL[report.reason]}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {isLoading ? (
          <div className="space-y-4 py-6" aria-label="Loading report details">
            <div className="h-24 animate-pulse rounded-2xl bg-white/[0.06]" />
            <div className="h-28 animate-pulse rounded-2xl bg-white/[0.06]" />
            <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
        ) : loadError ? (
          <div className="my-6 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] p-5 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-rose-300" />
            <p className="mt-2 text-sm font-semibold text-rose-100">
              Could not load report details
            </p>
            <p className="mt-1 text-xs text-slate-400">{loadError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg border border-[#362168] px-4 py-2 text-xs font-semibold text-white hover:border-[#6DF8FB]/50"
            >
              Retry
            </button>
          </div>
        ) : report ? (
          <>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <article className="space-y-3 rounded-2xl border border-[#362168] bg-[#130538] p-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Reported content
                </h3>
                <p className="text-sm leading-relaxed text-slate-200">
                  {report.description ||
                    evidenceText(report.evidence) ||
                    "No description provided."}
                </p>
                <div className="rounded-xl border border-[#362168]/70 bg-[#1F1142]/60 p-3 text-xs text-slate-300">
                  <p>
                    <span className="text-slate-500">Target:</span>{" "}
                    {TARGET_LABEL[report.targetType]}
                  </p>
                  {report.evidence?.liveTitle && (
                    <p className="mt-1">
                      <span className="text-slate-500">Live:</span> {report.evidence.liveTitle}
                    </p>
                  )}
                  <p className="mt-1">
                    <span className="text-slate-500">Submitted:</span>{" "}
                    {formatDateTime(report.createdAt, "dd MMM yyyy, HH:mm")}
                  </p>
                </div>
                {image ? (
                  <a
                    href={image}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative block overflow-hidden rounded-xl border border-[#362168]"
                  >
                    <img
                      src={image}
                      alt="Report image evidence"
                      className="max-h-56 w-full object-contain"
                    />
                    <span className="absolute bottom-2 right-2 rounded-lg bg-black/70 p-1.5 text-white">
                      <Image className="h-4 w-4" />
                    </span>
                  </a>
                ) : null}
                {audio ? (
                  <audio
                    controls
                    preload="none"
                    src={audio}
                    className="w-full"
                    aria-label="Report audio evidence"
                  />
                ) : null}
              </article>

              <article className="space-y-4 rounded-2xl border border-[#362168] bg-[#130538] p-4">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Reported user
                  </h3>
                  <p className="mt-1 text-base font-bold text-white">
                    {report.reportedUser?.name || "Unknown user"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {report.reportedUser?.role || "—"}
                    {report.reportedUser?.email ? ` · ${report.reportedUser.email}` : ""}
                  </p>
                  {report.reportedUser?.isBanned && (
                    <p className="mt-1 text-xs font-semibold text-rose-300">
                      Account is banned ·{" "}
                      <a
                        className="inline-flex items-center gap-1 underline"
                        href={personLink(report.reportedUser.role, report.reportedUser._id)}
                      >
                        Open account <ExternalLink className="h-3 w-3" />
                      </a>
                    </p>
                  )}
                  {report.reportedUser?.profile && (
                    <img
                      src={getImageUrl(report.reportedUser.profile)}
                      alt=""
                      className="mt-2 h-12 w-12 rounded-full object-cover"
                    />
                  )}
                </div>
                <div className="border-t border-[#362168] pt-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Reported by
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {report.reporter?.name || "Unknown reporter"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {report.reporter?.role || "—"}
                    {report.reporter?.email ? ` · ${report.reporter.email}` : ""}
                  </p>
                  {report.reporter?.profile && (
                    <img
                      src={getImageUrl(report.reporter.profile)}
                      alt=""
                      className="mt-2 h-10 w-10 rounded-full object-cover"
                    />
                  )}
                </div>
                <div className="border-t border-[#362168] pt-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Current target
                  </h3>
                  <p
                    className={`mt-1 text-xs ${report.target?.exists === false ? "text-rose-300" : "text-slate-300"}`}
                  >
                    {report.target?.exists === false
                      ? "Target content has been removed"
                      : "Target content exists"}
                    {report.target?.exists === false && removedByAdmin ? " by an admin" : ""}
                  </p>
                  {targetSummary(report.target).map((line) => (
                    <p key={line} className="mt-1 text-xs text-slate-400">
                      {line}
                    </p>
                  ))}
                </div>
                {report.reportedUserHistory && (
                  <div className="border-t border-[#362168] pt-3 text-xs text-slate-400">
                    <h3 className="mb-1 font-bold uppercase tracking-wider">
                      Reported user history
                    </h3>
                    <p>
                      {report.reportedUserHistory.totalReports ?? 0} total ·{" "}
                      {report.reportedUserHistory.PENDING ?? 0} pending ·{" "}
                      {report.reportedUserHistory.RESOLVED ?? 0} resolved
                    </p>
                    {report.reportedUserHistory.recentModeration?.length ? (
                      <p className="mt-1">
                        Recent moderation: {report.reportedUserHistory.recentModeration.length}{" "}
                        action(s)
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            </div>

            {pending ? (
              <div className="mt-5 space-y-4 rounded-2xl border border-[#362168] bg-[#130538] p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
                  <label className="space-y-1.5 text-xs font-semibold text-slate-300">
                    Resolution action
                    <select
                      aria-label="Resolution action"
                      value={action}
                      onChange={(event) => setAction(event.target.value as ReportAction | "")}
                      className="h-10 w-full rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-xs text-white outline-none focus:border-[#6DF8FB]"
                    >
                      <option value="">Choose an allowed action</option>
                      {actionOptions.map((option) => (
                        <option key={option} value={option}>
                          {ACTION_LABEL[option]}
                        </option>
                      ))}
                    </select>
                  </label>
                  {action === "SUSPENDED" && (
                    <label className="space-y-1.5 text-xs font-semibold text-slate-300">
                      Duration (days)
                      <input
                        aria-label="Suspension duration in days"
                        type="number"
                        min={1}
                        max={365}
                        value={durationDays}
                        onChange={(event) => setDurationDays(Number(event.target.value))}
                        className="h-10 w-full rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-white outline-none focus:border-[#6DF8FB]"
                      />
                    </label>
                  )}
                </div>
                <label className="block space-y-1.5 text-xs font-semibold text-slate-300">
                  Admin note{" "}
                  <span className="font-normal text-slate-500">(optional, 3–500 characters)</span>
                  <textarea
                    value={note}
                    maxLength={500}
                    onChange={(event) => setNote(event.target.value)}
                    rows={3}
                    placeholder="Add context for this decision"
                    className="w-full resize-y rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#6DF8FB]"
                  />
                </label>
                {sameTargetCount > 0 && (
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={applyToSameTarget}
                      onChange={(event) => setApplyToSameTarget(event.target.checked)}
                      className="mt-0.5 accent-cyan-300"
                    />
                    <span>
                      Apply to {sameTargetCount} other pending report
                      {sameTargetCount === 1 ? "" : "s"} for this target
                    </span>
                  </label>
                )}
                {mutationError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200"
                  >
                    {mutationError}
                  </p>
                )}
                <div className="flex flex-col-reverse justify-between gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onDismiss({ note: note.trim() || undefined, applyToSameTarget })}
                    className="rounded-xl border border-[#362168] bg-[#2A1A50] px-4 py-2.5 text-xs font-bold text-slate-200 hover:text-white disabled:opacity-50"
                  >
                    Dismiss report
                  </button>
                  <button
                    type="button"
                    disabled={
                      isSaving ||
                      !action ||
                      noteInvalid ||
                      (action === "SUSPENDED" &&
                        (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365))
                    }
                    onClick={() =>
                      action &&
                      onResolve({
                        action,
                        note: note.trim() || undefined,
                        ...(action === "SUSPENDED" ? { durationDays } : {}),
                        applyToSameTarget,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Apply resolution
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[#362168] bg-[#130538] p-4">
                <p className="text-sm font-semibold text-white">
                  {report.status === "RESOLVED"
                    ? `${report.action ? ACTION_LABEL[report.action] : "Resolved"}`
                    : "Dismissed"}
                  {report.durationDays ? ` for ${report.durationDays} days` : ""}
                </p>
                {report.adminNote && (
                  <p className="mt-2 text-sm text-slate-300">{report.adminNote}</p>
                )}
                <p className="mt-2 text-xs text-slate-400">
                  {report.resolvedBy?.name
                    ? `Resolved by ${report.resolvedBy.name}${report.resolvedAt ? ` at ${formatDateTime(report.resolvedAt, "dd MMM yyyy, HH:mm")}` : ""}`
                    : report.resolvedAt
                      ? `Handled at ${formatDateTime(report.resolvedAt, "dd MMM yyyy, HH:mm")}`
                      : "Handled"}
                </p>
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
};

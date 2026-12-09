import React, { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import type { AdminWithdrawalRequest } from "@/api/withdrawalsApi";
import { formatDateTime } from "@/lib/date";
import { formatBdt } from "../types/withdrawal.types";

interface WithdrawalReviewModalProps {
  request: AdminWithdrawalRequest | null;
  isSaving: boolean;
  onClose: () => void;
  onReview: (
    request: AdminWithdrawalRequest,
    status: "approved" | "rejected",
    fields: { payoutTransactionId?: string; note?: string }
  ) => void;
}

function formatMethod(method: string): string {
  const lower = method.toLowerCase();
  if (lower === "bkash") return "bKash";
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export const WithdrawalReviewModal: React.FC<WithdrawalReviewModalProps> = ({
  request,
  isSaving,
  onClose,
  onReview,
}) => {
  const [payoutTransactionId, setPayoutTransactionId] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [noteError, setNoteError] = useState("");

  useEffect(() => {
    setPayoutTransactionId("");
    setNote("");
    setCopied(false);
    setNoteError("");
  }, [request?._id]);

  if (!request) return null;

  const pending = request.status === "pending";
  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(request.accountNumber);
      setCopied(true);
      toast.success("Account number copied.");
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };
  const reject = () => {
    if (!note.trim()) {
      setNoteError("Enter a reason so the user knows why this request was rejected.");
      return;
    }
    onReview(request, "rejected", { note: note.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close withdrawal details"
        disabled={isSaving}
        className="fixed inset-0 cursor-default bg-[#0c0326]/80 backdrop-blur-sm disabled:cursor-wait"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              {pending ? "Review withdrawal" : "Withdrawal details"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Send the payout manually before approving. Rejection returns the coins to the user.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <section className="space-y-3 rounded-2xl border border-[#362168] bg-[#130538] p-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Payout
            </h4>
            <p className="text-2xl font-bold text-white">{formatBdt(request.amount)}</p>
            <p className="text-sm font-semibold text-[#9dfbfc]">
              {request.coins.toLocaleString("en-US")} coins
            </p>
            <p className="text-xs text-slate-300">{formatMethod(request.method)}</p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Account number</p>
                <p className="break-all font-mono text-sm text-white">{request.accountNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => void copyAccount()}
                aria-label="Copy account number"
                className="shrink-0 rounded-lg p-1.5 text-slate-300 hover:bg-[#2A1A50] hover:text-white"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Requested {formatDateTime(request.createdAt, "dd MMM yyyy, HH:mm")}
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-[#362168] bg-[#130538] p-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Requester
            </h4>
            <div>
              <p className="font-bold text-white">{request.user.name}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {request.user.role}
                {request.user.email ? ` · ${request.user.email}` : ""}
              </p>
              {request.user.contact && (
                <p className="mt-1 text-xs text-slate-400">{request.user.contact}</p>
              )}
            </div>
            {!pending && (
              <div className="space-y-1 border-t border-[#362168] pt-3 text-xs text-slate-300">
                <p className="capitalize">
                  {request.status}
                  {request.reviewedAt
                    ? ` · ${formatDateTime(request.reviewedAt, "dd MMM yyyy, HH:mm")}`
                    : ""}
                </p>
                {request.reviewedBy?.name && (
                  <p className="text-slate-400">Reviewed by {request.reviewedBy.name}</p>
                )}
                {request.payoutTransactionId && (
                  <p className="break-all font-mono text-slate-400">
                    Payout ref: {request.payoutTransactionId}
                  </p>
                )}
                {request.reviewNote && <p className="text-slate-400">{request.reviewNote}</p>}
              </div>
            )}
          </section>
        </div>

        {pending ? (
          <div className="mt-5 space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">
                Payout transaction ID <span className="text-slate-500">(optional, max 100)</span>
              </span>
              <input
                value={payoutTransactionId}
                maxLength={100}
                onChange={(event) => setPayoutTransactionId(event.target.value)}
                placeholder="Reference from the payout provider"
                className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60"
              />
              <span className="block text-right text-[10px] text-slate-500">
                {payoutTransactionId.length}/100
              </span>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">
                Review note / rejection reason{" "}
                <span className="text-slate-500">(required to reject)</span>
              </span>
              <textarea
                value={note}
                maxLength={500}
                rows={3}
                onChange={(event) => {
                  setNote(event.target.value);
                  if (event.target.value.trim()) setNoteError("");
                }}
                placeholder="Required when rejecting a withdrawal"
                aria-invalid={Boolean(noteError)}
                className="w-full resize-none rounded-xl border border-[#362168] bg-[#130538] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
              />
              <span className="block text-right text-[10px] text-slate-500">{note.length}/500</span>
              {noteError && <span role="alert" className="block text-[11px] text-rose-300">{noteError}</span>}
            </label>
            <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#362168] pt-4 sm:flex-row">
              <button
                type="button"
                disabled={isSaving}
                onClick={reject}
                className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Reject & return coins"}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() =>
                  onReview(request, "approved", {
                    payoutTransactionId: payoutTransactionId.trim(),
                    note: note.trim(),
                  })
                }
                className="rounded-full bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : `Approve ${formatBdt(request.amount)} payout`}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

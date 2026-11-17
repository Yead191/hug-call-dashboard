import React, { useEffect, useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/date";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import {
  CHANNEL_LABEL,
  ROLE_LABEL,
  WithdrawalRequest,
  formatBdt,
} from "../types/withdrawal.types";

interface WithdrawalReviewModalProps {
  request: WithdrawalRequest | null;
  onClose: () => void;
  onPaid: (request: WithdrawalRequest) => void;
  onReject: (request: WithdrawalRequest, reason: string) => void;
}

export const WithdrawalReviewModal: React.FC<WithdrawalReviewModalProps> = ({
  request,
  onClose,
  onPaid,
  onReject,
}) => {
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReason("");
    setShowReject(false);
    setCopied(false);
  }, [request?.id]);

  if (!request) return null;

  const copyAccount = () => {
    navigator.clipboard.writeText(request.accountNumber);
    setCopied(true);
    toast.success("Account number copied.");
    window.setTimeout(() => setCopied(false), 1400);
  };

  const submitReject = () => {
    if (reason.trim().length < 4) return;
    onReject(request, reason.trim());
  };

  const pending = request.status === "pending";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 z-10">
        <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <div className="text-[11px] font-mono text-slate-400">{request.reference}</div>
            <h3 className="text-lg font-bold text-white mt-0.5">Review this payout</h3>
            <p className="text-xs text-slate-400 mt-1">
              Send the money yourself, then confirm it here.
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
              Send this
            </span>
            <div className="text-2xl font-bold text-white">{formatBdt(request.amountBdt)}</div>
            <DiamondAmount amount={request.diamonds} size="sm" showExact />
            <div className="text-xs font-semibold text-[#6DF8FB]">
              {CHANNEL_LABEL[request.channel]}
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#1F1142] border border-[#362168] px-3 py-2">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Account</div>
                <div className="font-mono text-sm text-white">{request.accountNumber}</div>
              </div>
              <button
                type="button"
                onClick={copyAccount}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] cursor-pointer"
                aria-label="Copy account number"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Requested {formatDateTime(request.requestedAt, "dd MMM yyyy, HH:mm")}
            </p>
          </div>

          <div className="rounded-2xl bg-[#130538] border border-[#362168] p-4 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Who asked
            </span>
            <div className="text-base font-bold text-white">{request.requesterName}</div>
            <div className="text-xs text-slate-300">
              {ROLE_LABEL[request.role]}
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="font-mono">{request.requesterCode}</span>
            </div>
            {pending ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                Confirm only after the {formatBdt(request.amountBdt)} is in this account. Reject if
                the account is wrong. Diamonds stay with them.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">
                  {request.status === "paid" ? "Marked paid" : "Rejected"}
                  {request.reviewedAt
                    ? ` · ${formatDateTime(request.reviewedAt, "dd MMM yyyy, HH:mm")}`
                    : ""}
                </p>
                {request.rejectReason && (
                  <p className="text-xs text-rose-200 leading-relaxed">{request.rejectReason}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {pending && (
          <div className="mt-6 space-y-3">
            {showReject && (
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={3}
                placeholder="Why this payout is not going out"
                className="w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] resize-none"
              />
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              {showReject ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowReject(false)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-slate-200 bg-[#2A1A50] border border-[#362168] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={submitReject}
                    disabled={reason.trim().length < 4}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-40 cursor-pointer"
                  >
                    Reject payout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowReject(true)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-rose-200 bg-rose-600/15 border border-rose-500/30 cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => onPaid(request)}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 cursor-pointer"
                  >
                    I've sent {formatBdt(request.amountBdt)}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

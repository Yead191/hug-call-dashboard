import React, { useEffect, useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/date";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import {
  BuyRequest,
  CHANNEL_LABEL,
  formatBdt,
} from "../types/buyRequest.types";

interface BuyRequestReviewModalProps {
  request: BuyRequest | null;
  onClose: () => void;
  onApprove: (request: BuyRequest) => void;
  onReject: (request: BuyRequest, reason: string) => void;
}

export const BuyRequestReviewModal: React.FC<BuyRequestReviewModalProps> = ({
  request,
  onClose,
  onApprove,
  onReject,
}) => {
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [copied, setCopied] = useState<"number" | "trx" | null>(null);

  useEffect(() => {
    setReason("");
    setShowReject(false);
    setCopied(null);
  }, [request?.id]);

  if (!request) return null;

  const copyValue = (value: string, key: "number" | "trx") => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    toast.success("Copied.");
    window.setTimeout(() => setCopied(null), 1400);
  };

  const submitReject = () => {
    if (reason.trim().length < 4) return;
    onReject(request, reason.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 z-10">
        <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <div className="text-[11px] font-mono text-slate-400">{request.reference}</div>
            <h3 className="text-lg font-bold text-white mt-0.5">Check this payment</h3>
            <p className="text-xs text-slate-400 mt-1">
              Match the transaction with {CHANNEL_LABEL[request.channel]}. Diamonds go only to{" "}
              {request.userCode}.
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
              Money received
            </span>
            <div className="text-2xl font-bold text-white">{formatBdt(request.priceBdt)}</div>
            <div className="text-xs font-semibold text-[#6DF8FB]">
              {CHANNEL_LABEL[request.channel]} send money
            </div>
            <CopyRow
              label="Sender number"
              value={request.senderNumber}
              copied={copied === "number"}
              onCopy={() => copyValue(request.senderNumber, "number")}
            />
            <CopyRow
              label="Transaction ID"
              value={request.transactionId}
              copied={copied === "trx"}
              onCopy={() => copyValue(request.transactionId, "trx")}
            />
            <p className="text-[11px] text-slate-500">
              Sent {formatDateTime(request.submittedAt, "dd MMM yyyy, HH:mm")}
            </p>
          </div>

          <div className="rounded-2xl bg-[#130538] border border-[#362168] p-4 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              If you confirm
            </span>
            <div>
              <div className="font-bold text-white">{request.userName}</div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5">{request.userCode}</div>
            </div>
            <div className="text-sm text-slate-300">
              {request.packageName}
            </div>
            <DiamondAmount amount={request.diamonds} size="lg" showExact />
            <p className="text-[11px] leading-relaxed text-slate-500">
              These diamonds are added to this user only. The package sale count updates with them.
            </p>
          </div>
        </div>

        {request.status !== "pending" && (
          <div className="mt-4 rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3 text-xs text-slate-300">
            {request.status === "approved"
              ? `Credited on ${formatDateTime(request.reviewedAt, "dd MMM yyyy, HH:mm")}.`
              : request.rejectReason}
          </div>
        )}

        {request.status === "pending" && showReject && (
          <div className="mt-4 space-y-2">
            <label className="text-xs font-bold text-slate-300">Why is this rejected?</label>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              placeholder="Transaction ID does not match the amount."
              className="w-full px-3.5 py-2 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] resize-none"
            />
          </div>
        )}

        {request.status === "pending" && (
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#362168] pt-4">
            {showReject ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowReject(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#2A1A50] border border-[#362168] rounded-full cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={reason.trim().length < 4}
                  onClick={submitReject}
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-500 hover:bg-rose-400 rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Reject request
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowReject(true)}
                  className="px-4 py-2 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/10 border border-rose-500/30 rounded-full cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => onApprove(request)}
                  className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] cursor-pointer"
                >
                  Credit {request.diamonds.toLocaleString("en-US")} diamonds
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const CopyRow: React.FC<{
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}> = ({ label, value, copied, onCopy }) => (
  <div>
    <div className="text-[11px] text-slate-500">{label}</div>
    <button
      type="button"
      onClick={onCopy}
      className="mt-1 inline-flex items-center gap-2 font-mono text-sm text-white hover:text-[#6DF8FB] cursor-pointer"
    >
      {value}
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
    </button>
  </div>
);

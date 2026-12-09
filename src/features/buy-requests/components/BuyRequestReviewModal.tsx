import React, { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDateTime } from "@/lib/date";
import {
  BuyRequest,
  BuyRequestStatus,
  formatBdt,
  getPaymentPackageName,
  getPaymentUserName,
} from "../types/buyRequest.types";

interface BuyRequestReviewModalProps {
  request: BuyRequest | null;
  isSaving: boolean;
  onClose: () => void;
  onReview: (request: BuyRequest, status: Extract<BuyRequestStatus, "success" | "failed">, note: string) => void;
}

export const BuyRequestReviewModal: React.FC<BuyRequestReviewModalProps> = ({
  request,
  isSaving,
  onClose,
  onReview,
}) => {
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<"phone" | "transaction" | null>(null);

  useEffect(() => {
    setNote("");
    setCopied(null);
  }, [request?._id]);

  if (!request) return null;

  const pending = request.paymentStatus === "pending";
  const copyValue = async (value: string, key: "phone" | "transaction") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      toast.success("Copied.");
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const userEmail = typeof request.user === "string" ? "" : request.user.email;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close payment details"
        disabled={isSaving}
        className="fixed inset-0 cursor-default bg-[#0c0326]/80 backdrop-blur-sm disabled:cursor-wait"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              {pending ? "Review diamond payment" : "Payment details"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Verify the transaction before approving. Approval credits diamonds to the user.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <section className="space-y-3 rounded-2xl border border-[#362168] bg-[#130538] p-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Payment details
            </h4>
            <div className="text-2xl font-bold text-white">{formatBdt(request.amount)}</div>
            <CopyRow
              label="Transaction ID"
              value={request.transactionId}
              copied={copied === "transaction"}
              onCopy={() => void copyValue(request.transactionId, "transaction")}
            />
            <CopyRow
              label="Payment received phone"
              value={request.paymentReceivedPhoneNumber}
              copied={copied === "phone"}
              onCopy={() => void copyValue(request.paymentReceivedPhoneNumber, "phone")}
            />
            <p className="text-[11px] text-slate-500">
              Submitted {formatDateTime(request.createdAt, "dd MMM yyyy, HH:mm")}
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-[#362168] bg-[#130538] p-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Diamonds to credit
            </h4>
            <div>
              <p className="font-bold text-white">{getPaymentUserName(request)}</p>
              {userEmail && <p className="mt-0.5 text-xs text-slate-400">{userEmail}</p>}
            </div>
            <p className="text-sm text-slate-300">{getPaymentPackageName(request)}</p>
            <DiamondAmount amount={request.quantity} size="lg" showExact />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Only approve after confirming the payment. Failed payments do not credit diamonds.
            </p>
          </section>
        </div>

        {pending ? (
          <div className="mt-5 space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Review note (optional)</span>
              <textarea
                value={note}
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder="e.g. bKash transaction verified"
                className="w-full resize-none rounded-xl border border-[#362168] bg-[#130538] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
              />
            </label>
            <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#362168] pt-4 sm:flex-row">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onReview(request, "failed", note)}
                className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Reject payment"}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onReview(request, "success", note)}
                className="rounded-full bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] shadow-[0_0_15px_rgba(109,248,251,0.2)] hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : `Approve & credit ${request.quantity.toLocaleString("en-US")} diamonds`}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3 text-xs text-slate-300">
            <p>
              {request.paymentStatus === "success" ? "Payment approved" : "Payment rejected"}
              {request.reviewedAt
                ? ` · ${formatDateTime(request.reviewedAt, "dd MMM yyyy, HH:mm")}`
                : ""}
            </p>
            {request.reviewNote && <p className="mt-1 text-slate-400">{request.reviewNote}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

function CopyRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div>
      <p className="text-[11px] text-slate-500">{label}</p>
      <button
        type="button"
        onClick={onCopy}
        className="mt-1 inline-flex items-center gap-2 break-all text-left font-mono text-sm text-white hover:text-[#6DF8FB]"
      >
        {value || "—"}
        {copied ? <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 shrink-0 text-slate-500" />}
      </button>
    </div>
  );
}

import React from "react";
import { Inbox } from "lucide-react";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDateTime } from "@/lib/date";
import {
  BuyRequest,
  formatBdt,
  getPaymentMethodLabel,
  getPaymentMethodPhone,
  getPaymentUserName,
} from "../types/buyRequest.types";

interface BuyRequestTableProps {
  requests: BuyRequest[];
  onReview: (request: BuyRequest) => void;
}

const STATUS_STYLE: Record<BuyRequest["paymentStatus"], string> = {
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  failed: "border-rose-400/20 bg-rose-400/10 text-rose-200",
};

const STATUS_LABEL: Record<BuyRequest["paymentStatus"], string> = {
  pending: "Pending",
  success: "Approved",
  failed: "Failed",
};

export const BuyRequestTable: React.FC<BuyRequestTableProps> = ({ requests, onReview }) => (
  <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
    <div className="min-h-[360px] overflow-x-auto">
      <table className="w-full min-w-[1450px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <th className="px-4 py-3.5">Buyer</th>
            <th className="px-4 py-3.5">Paid to</th>
            <th className="px-4 py-3.5">Paid from</th>
            <th className="px-4 py-3.5">TrxID</th>
            <th className="px-4 py-3.5 text-right">Taka to check</th>
            <th className="px-4 py-3.5 text-right">Diamonds</th>
            <th className="px-4 py-3.5">Date</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Reviewed by</th>
            <th className="px-4 py-3.5 text-right"> </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#362168]/60">
          {requests.length === 0 ? (
            <tr>
              <td colSpan={10} className="py-16 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Inbox className="h-10 w-10 text-slate-500" />
                  <p className="text-base font-bold text-slate-300">No payment requests found</p>
                  <p className="text-xs text-slate-400">
                    Try another status or adjust your search filters.
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            requests.map((request) => {
              const user = typeof request.user === "string" ? null : request.user;
              const paidToPhone = getPaymentMethodPhone(request.paymentMethod);

              return (
                <tr
                  key={request._id}
                  onClick={() => onReview(request)}
                  className="group cursor-pointer transition-colors hover:bg-[#2A1A50]/40"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white group-hover:text-[#6DF8FB]">
                      {getPaymentUserName(request)}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">{user?.email || user?.contact || "—"}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-200">
                      {getPaymentMethodLabel(request.paymentMethod)}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      {paidToPhone || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-200">
                    {request.paymentReceivedPhoneNumber || "—"}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#c4b5fd]">
                    {request.transactionId || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold tabular-nums text-white">
                    {formatBdt(request.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <DiamondAmount amount={request.quantity} size="sm" showExact />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                    {formatDateTime(request.paymentDate, "dd MMM yyyy, HH:mm")}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[request.paymentStatus]}`}>
                      {STATUS_LABEL[request.paymentStatus]}
                    </span>
                  </td>
                  <td className="max-w-[200px] px-4 py-3.5">
                    <p className="truncate font-medium text-slate-200">
                      {request.reviewedBy?.name ?? "—"}
                    </p>
                    {request.reviewedAt && (
                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatDateTime(request.reviewedAt, "dd MMM yyyy, HH:mm")}
                      </p>
                    )}
                    {request.reviewNote && (
                      <p className="mt-1 truncate text-[10px] text-slate-400" title={request.reviewNote}>
                        {request.reviewNote}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onReview(request);
                      }}
                      className="rounded-full bg-[#6DF8FB] px-3 py-1.5 text-[10px] font-bold text-[#130538] hover:bg-[#6DF8FB]/90"
                    >
                      {request.paymentStatus === "pending" ? "Review" : "View"}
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

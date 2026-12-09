import React from "react";
import { Inbox } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import {
  BuyRequest,
  getPaymentPackageName,
  getPaymentUserName,
  formatBdt,
} from "../types/buyRequest.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";

interface BuyRequestTableProps {
  requests: BuyRequest[];
  onReview: (request: BuyRequest) => void;
}

const STATUS_STYLE: Record<BuyRequest["paymentStatus"], string> = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  success: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  failed: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const STATUS_LABEL: Record<BuyRequest["paymentStatus"], string> = {
  pending: "Waiting",
  success: "Approved",
  failed: "Rejected",
};

export const BuyRequestTable: React.FC<BuyRequestTableProps> = ({ requests, onReview }) => {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <th className="py-3.5 px-4">User</th>
              <th className="py-3.5 px-4">Package</th>
              <th className="py-3.5 px-4">Paid</th>
              <th className="py-3.5 px-4">Received phone</th>
              <th className="py-3.5 px-4">Transaction ID</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Inbox className="w-10 h-10 text-slate-500" />
                    <p className="text-base font-bold text-slate-300">No requests in this view</p>
                    <p className="text-xs text-slate-400">Try another payment status.</p>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr
                  key={request._id}
                  onClick={() => onReview(request)}
                  className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-4">
                    <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors">
                      {getPaymentUserName(request)}
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-slate-400">
                      {formatDateTime(request.createdAt, "dd MMM, HH:mm")}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-white">{getPaymentPackageName(request)}</div>
                    <div className="mt-1">
                      <DiamondAmount amount={request.quantity} size="sm" showExact />
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-bold text-white">{formatBdt(request.amount)}</div>
                  </td>
                  <td className="py-4 px-4 font-mono text-slate-200">{request.paymentReceivedPhoneNumber}</td>
                  <td className="py-4 px-4 font-mono text-[#A78BFA]">{request.transactionId}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_STYLE[request.paymentStatus]}`}
                    >
                      {STATUS_LABEL[request.paymentStatus]}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onReview(request);
                      }}
                      className="px-3 py-1.5 rounded-full text-[11px] font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90"
                    >
                      {request.paymentStatus === "pending" ? "Review" : "View"}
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

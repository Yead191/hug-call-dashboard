import React from "react";
import { Inbox } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import {
  CHANNEL_LABEL,
  ROLE_LABEL,
  WithdrawalRequest,
  formatBdt,
} from "../types/withdrawal.types";

interface WithdrawalTableProps {
  requests: WithdrawalRequest[];
  onReview: (request: WithdrawalRequest) => void;
}

const STATUS_STYLE: Record<WithdrawalRequest["status"], string> = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  paid: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const STATUS_LABEL: Record<WithdrawalRequest["status"], string> = {
  pending: "Waiting",
  paid: "Paid",
  rejected: "Rejected",
};

export const WithdrawalTable: React.FC<WithdrawalTableProps> = ({ requests, onReview }) => {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <th className="py-3.5 px-4">Requester</th>
              <th className="py-3.5 px-4">Payout</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Account</th>
              <th className="py-3.5 px-4">Requested</th>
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
                    <p className="text-base font-bold text-slate-300">No payouts in this view</p>
                    <p className="text-xs text-slate-400">Try another status or channel.</p>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr
                  key={request.id}
                  onClick={() => onReview(request)}
                  className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-4">
                    <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors">
                      {request.requesterName}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">{ROLE_LABEL[request.role]}</span>
                      <span className="mx-1.5 text-slate-600">·</span>
                      <span className="font-mono">{request.requesterCode}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-bold text-white">{formatBdt(request.amountBdt)}</div>
                    <div className="mt-1">
                      <DiamondAmount amount={request.diamonds} size="sm" showExact />
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-200">{CHANNEL_LABEL[request.channel]}</td>
                  <td className="py-4 px-4 font-mono text-slate-200">{request.accountNumber}</td>
                  <td className="py-4 px-4 text-slate-300 whitespace-nowrap">
                    {formatDateTime(request.requestedAt, "dd MMM, HH:mm")}
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_STYLE[request.status]}`}
                    >
                      {STATUS_LABEL[request.status]}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onReview(request);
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

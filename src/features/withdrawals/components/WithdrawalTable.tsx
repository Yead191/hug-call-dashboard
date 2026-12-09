import React from "react";
import { Inbox } from "lucide-react";
import type { AdminWithdrawalRequest } from "@/api/withdrawalsApi";
import { formatDateTime } from "@/lib/date";
import { formatBdt } from "../types/withdrawal.types";

interface WithdrawalTableProps {
  requests: AdminWithdrawalRequest[];
  onReview: (request: AdminWithdrawalRequest) => void;
}

const STATUS_STYLE: Record<AdminWithdrawalRequest["status"], string> = {
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  approved: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  rejected: "border-rose-400/20 bg-rose-400/10 text-rose-200",
};

function formatMethod(method: string): string {
  switch (method.toLowerCase()) {
    case "bkash":
      return "bKash";
    case "nagad":
      return "Nagad";
    case "rocket":
      return "Rocket";
    case "upay":
      return "Upay";
    default:
      return method
        .split(/[\s_-]+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(" ");
  }
}

export const WithdrawalTable: React.FC<WithdrawalTableProps> = ({ requests, onReview }) => (
  <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
    <div className="min-h-[320px] overflow-x-auto">
      <table className="w-full min-w-[1450px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <th className="px-4 py-3.5">User</th>
            <th className="px-4 py-3.5 text-right">Coins</th>
            <th className="px-4 py-3.5 text-right">Taka to send</th>
            <th className="px-4 py-3.5">Send to</th>
            <th className="px-4 py-3.5">Date</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Reviewed by</th>
            <th className="px-4 py-3.5">Payout TrxID</th>
            <th className="px-4 py-3.5 text-right"> </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#362168]/60">
          {requests.length === 0 ? (
            <tr>
              <td colSpan={9} className="py-16 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Inbox className="h-10 w-10 text-slate-500" />
                  <p className="text-base font-bold text-slate-300">No withdrawal requests</p>
                  <p className="text-xs text-slate-400">Choose another status or user filter.</p>
                </div>
              </td>
            </tr>
          ) : (
            requests.map((request) => (
              <tr
                key={request._id}
                onClick={() => onReview(request)}
                className="group cursor-pointer transition-colors hover:bg-[#2A1A50]/40"
              >
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-white group-hover:text-[#6DF8FB]">
                    {request.user.name}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {request.user.role}
                    {request.user.email ? ` · ${request.user.email}` : ""}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-600">
                    {request.user._id}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-200">
                  {request.coins.toLocaleString("en-US")}
                </td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums text-white">
                  {formatBdt(request.amount)}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-slate-200">{formatMethod(request.method)}</p>
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    {request.accountNumber}
                  </p>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                  {formatDateTime(request.createdAt, "dd MMM yyyy, HH:mm")}
                </td>
                <td className="px-4 py-3.5">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[request.status]}`}>
                    {request.status}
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
                <td className="max-w-[200px] px-4 py-3.5 font-mono text-[11px] text-slate-300">
                  <span className="block truncate" title={request.payoutTransactionId ?? undefined}>
                    {request.payoutTransactionId || "—"}
                  </span>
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
                    {request.status === "pending" ? "Review" : "View"}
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

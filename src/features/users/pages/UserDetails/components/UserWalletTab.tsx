import React from "react";
import { CreditCard, ShoppingBag, Gift, PhoneCall, RefreshCw, CheckCircle2 } from "lucide-react";
import { UserWalletTransaction } from "../../../types/user.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface UserWalletTabProps {
  transactions: UserWalletTransaction[];
  availableDiamonds: number;
}

export const UserWalletTab: React.FC<UserWalletTabProps> = ({
  transactions,
  availableDiamonds,
}) => {
  const getTxTypeBadge = (type: UserWalletTransaction["type"]) => {
    switch (type) {
      case "PURCHASE":
        return {
          icon: ShoppingBag,
          label: "Diamond Purchase",
          color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        };
      case "CALL_EXPENSE":
        return {
          icon: PhoneCall,
          label: "Call Expense",
          color: "text-blue-400 bg-blue-500/15 border-blue-500/30",
        };
      case "GIFT_SENT":
        return {
          icon: Gift,
          label: "Gift Sent",
          color: "text-purple-400 bg-purple-500/15 border-purple-500/30",
        };
      case "REFUND":
        return {
          icon: RefreshCw,
          label: "Refund / Credit",
          color: "text-amber-400 bg-amber-500/15 border-amber-500/30",
        };
      default:
        return {
          icon: CreditCard,
          label: "Adjustment",
          color: "text-slate-300 bg-slate-500/15 border-slate-500/30",
        };
    }
  };

  return (
    <div className="space-y-4">
      {/* Wallet Balance Hero Card */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1F1142] via-[#2A1A50] to-[#1F1142] border border-[#362168] p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Current Available Balance
          </div>
          <div className="text-xs text-slate-300">
            Diamonds held in user wallet available for gifting and private live streams
          </div>
        </div>
        <div className="shrink-0">
          <DiamondAmount amount={availableDiamonds} size="xl" />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
                <th className="py-3.5 px-4">Transaction Type</th>
                <th className="py-3.5 px-4">Reference ID</th>
                <th className="py-3.5 px-4">Diamond Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Description / Notes</th>
                <th className="py-3.5 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/50">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No diamond transactions found for this account.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const badge = getTxTypeBadge(tx.type);
                  const Icon = badge.icon;
                  const isPositive = tx.amountDiamonds > 0;

                  return (
                    <tr key={tx.id} className="hover:bg-[#251552]/70 transition-colors">
                      {/* Type */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.color}`}
                        >
                          <Icon className="w-3 h-3" />
                          {badge.label}
                        </span>
                      </td>

                      {/* Reference */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                        {tx.reference}
                      </td>

                      {/* Amount with Diamond icon */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold">
                          <span
                            className={
                              isPositive ? "text-emerald-400 font-mono" : "text-rose-400 font-mono"
                            }
                          >
                            {isPositive ? "+" : ""}
                          </span>
                          <DiamondAmount
                            amount={Math.abs(tx.amountDiamonds)}
                            size="sm"
                            className={isPositive ? "text-emerald-300" : "text-rose-300"}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          {tx.status}
                        </span>
                      </td>

                      {/* Notes */}
                      <td className="py-3.5 px-4 text-slate-300 max-w-[240px] truncate">
                        {tx.note || "Standard platform transaction"}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

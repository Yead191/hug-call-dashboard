import React from "react";
import { Wallet, Coins, ArrowDownLeft, ArrowUpRight, History } from "lucide-react";
import { AgencyEntity, WalletTransaction } from "@/features/shared/types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface AgencyWalletTabProps {
  agency: AgencyEntity;
  transactions: WalletTransaction[];
}

export const AgencyWalletTab: React.FC<AgencyWalletTabProps> = ({
  agency,
  transactions,
}) => {
  return (
    <div className="space-y-6">
      {/* 3 Wallet Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Available Balance */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1F1142] to-[#2A1A50] border border-[#6DF8FB]/30 p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider">
              Available Wallet Balance
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <DiamondAmount
              amount={agency.availableBalanceDiamonds}
              size="lg"
              className="text-2xl font-bold text-white"
            />
          </div>
          <span className="text-[11px] text-slate-400">
            Available for immediate withdrawal settlement
          </span>
        </div>

        {/* Total Commission Earned */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Lifetime Commission
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <DiamondAmount
              amount={agency.totalCommissionDiamonds}
              size="lg"
              className="text-2xl font-bold text-white"
            />
          </div>
          <span className="text-[11px] text-slate-400">
            {agency.commissionRate}% cut across {agency.totalHosts} creators
          </span>
        </div>

        {/* Total Withdrawn */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Withdrawn
            </span>
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <DiamondAmount
              amount={agency.totalWithdrawalDiamonds}
              size="lg"
              className="text-2xl font-bold text-white"
            />
          </div>
          <span className="text-[11px] text-slate-400">
            Successfully disbursed diamond payouts
          </span>
        </div>
      </div>

      {/* Transactions & Settlement History */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-lg space-y-0">
        <div className="p-5 border-b border-[#362168] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#6DF8FB]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Settlement & Commission History
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {transactions.length} Records Logged
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            No wallet transactions recorded for this agency yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#362168] bg-[#130538]/60 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Description / Note</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50 text-slate-300">
                {transactions.map((tx) => {
                  const isPositive = tx.type === "COMMISSION" || tx.type === "EARNING";
                  return (
                    <tr key={tx.id} className="hover:bg-[#2A1A50]/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isPositive
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                            }`}
                          >
                            {isPositive ? (
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <span className="font-bold text-white capitalize">
                            {tx.type.toLowerCase()}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold">
                          <span className={isPositive ? "text-emerald-400" : "text-slate-300"}>
                            {isPositive ? "+" : "-"}
                          </span>
                          <DiamondAmount amount={tx.amountDiamonds} />
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#A78BFA]">
                        {tx.reference}
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                        {tx.note || "Standard ledger entry"}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                            tx.status === "COMPLETED"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : tx.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right text-slate-400 font-mono text-[11px]">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

import React from "react";
import { Clock, CheckCircle, XCircle, Coins, PlusCircle } from "lucide-react";
import { AgencyPurchaseOrder } from "../types/diamondSales.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { CHANNEL_LABEL } from "@/features/buy-requests/types/buyRequest.types";
import { formatBdt } from "@/features/diamond-packages";

interface PurchaseOrdersTableProps {
  purchases: AgencyPurchaseOrder[];
  onOpenBuyModal: () => void;
}

export const PurchaseOrdersTable: React.FC<PurchaseOrdersTableProps> = ({
  purchases,
  onOpenBuyModal,
}) => {
  const renderStatus = (status: AgencyPurchaseOrder["status"]) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
            <CheckCircle className="w-3 h-3" />
            Approved & Credited
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <Clock className="w-3 h-3" />
            Waiting Admin Approval
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
            <XCircle className="w-3 h-3" />
            Payment Rejected
          </span>
        );
    }
  };

  if (purchases.length === 0) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-12 text-center shadow-xl space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-center text-[#6DF8FB] mx-auto">
          <Coins className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-white">No Purchase Orders Placed Yet</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Buy wholesale diamond packages from Admin at discounted rates to stock your agency reserve.
        </p>
        <button
          onClick={onOpenBuyModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] text-xs font-bold shadow-lg transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Buy Wholesale Diamonds</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[10px] tracking-wider select-none">
              <th className="py-2.5 px-3.5">Order Ref</th>
              <th className="py-2.5 px-3.5">Package & Volume</th>
              <th className="py-2.5 px-3.5">Price Paid</th>
              <th className="py-2.5 px-3.5">Gateway & Sender</th>
              <th className="py-2.5 px-3.5">Transaction ID</th>
              <th className="py-2.5 px-3.5">Status</th>
              <th className="py-2.5 px-3.5">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#362168]/50">
            {purchases.map((order) => (
              <tr key={order.id} className="hover:bg-[#2A1A50]/40 transition-colors">
                {/* Ref */}
                <td className="py-2.5 px-3.5 font-mono font-bold text-white text-[11px]">
                  {order.reference}
                </td>

                {/* Package */}
                <td className="py-2.5 px-3.5">
                  <div className="font-bold text-white text-xs">
                    {order.packageName}
                  </div>
                  <div className="mt-0.5">
                    <DiamondAmount amount={order.diamonds} size="sm" showExact />
                  </div>
                </td>

                {/* Price */}
                <td className="py-2.5 px-3.5 font-bold text-white">
                  {formatBdt(order.priceBdt)}
                </td>

                {/* Gateway & Sender */}
                <td className="py-2.5 px-3.5">
                  <div className="font-semibold text-slate-200">
                    {CHANNEL_LABEL[order.channel] || order.channel}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {order.senderNumber}
                  </div>
                </td>

                {/* TrxID */}
                <td className="py-2.5 px-3.5 font-mono text-[11px] text-[#6DF8FB]">
                  {order.transactionId}
                </td>

                {/* Status */}
                <td className="py-2.5 px-3.5">
                  {renderStatus(order.status)}
                </td>

                {/* Date */}
                <td className="py-2.5 px-3.5 text-slate-400 text-[11px]">
                  {new Date(order.submittedAt).toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

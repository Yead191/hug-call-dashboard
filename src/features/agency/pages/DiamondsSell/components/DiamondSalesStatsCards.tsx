import React from "react";
import {
  TrendingUp,
  ArrowUpRight,
  PlusCircle,
  Coins,
  BadgeDollarSign,
} from "lucide-react";
import { AgencyDiamondStats } from "../types/diamondSales.types";
import { formatNumber } from "@/lib/formatters";
import { formatBdt } from "@/features/diamond-packages";

interface DiamondSalesStatsCardsProps {
  stats: AgencyDiamondStats;
  onOpenBuyModal: () => void;
  onOpenTransferModal: () => void;
}

export const DiamondSalesStatsCards: React.FC<DiamondSalesStatsCardsProps> = ({
  stats,
  onOpenBuyModal,
  onOpenTransferModal,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Wholesale Stock Reserve */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#6DF8FB]/10 rounded-full blur-2xl group-hover:bg-[#6DF8FB]/20 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Available Stock
          </span>
          <div className="w-8 h-8 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
            <Coins className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl lg:text-3xl font-black text-white">
            {formatNumber(stats.availableStock)}
          </span>
          <span className="text-xs font-bold text-[#6DF8FB]">💎</span>
        </div>

        <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#362168]/70">
          <span className="text-[11px] text-slate-400">Wholesale reserve</span>
          <button
            onClick={onOpenBuyModal}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6DF8FB] hover:underline cursor-pointer"
          >
            <PlusCircle className="w-3 h-3" />
            <span>Buy more</span>
          </button>
        </div>
      </div>

      {/* 2. Total Diamonds Sold */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Distributed
          </span>
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl lg:text-3xl font-black text-white">
            {formatNumber(stats.totalSold)}
          </span>
          <span className="text-xs font-bold text-purple-400">💎</span>
        </div>

        <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#362168]/70">
          <span className="text-[11px] text-slate-400">Sold to hosts & users</span>
          <button
            onClick={onOpenTransferModal}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300 hover:underline cursor-pointer"
          >
            <span>Transfer</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 3. Sales Revenue */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sales Revenue
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <BadgeDollarSign className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl lg:text-3xl font-black text-white">
            {formatBdt(stats.totalRevenueBdt)}
          </span>
        </div>

        <div className="mt-3 text-[11px] text-slate-400 pt-2 border-t border-[#362168]/70 flex items-center justify-between">
          <span>Gross sales collected</span>
          <span className="text-slate-500">Retail price</span>
        </div>
      </div>

      {/* 4. Reseller Profit / Net Margin */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Reseller Net Profit
          </span>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
            <TrendingUp className="w-3 h-3" />
            <span>MARGIN</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl lg:text-3xl font-black text-[#22c55e]">
            {formatBdt(stats.totalProfitBdt)}
          </span>
        </div>

        <div className="mt-3 text-[11px] text-slate-400 pt-2 border-t border-[#362168]/70 flex items-center justify-between">
          <span>Spread earned</span>
          <span className="text-emerald-400 font-semibold">
            {stats.totalRevenueBdt > 0
              ? `${Math.round((stats.totalProfitBdt / stats.totalRevenueBdt) * 100)}% margin`
              : "0%"}
          </span>
        </div>
      </div>
    </div>
  );
};

import React from "react";
import {
  TrendingUp,
  Percent,
  Coins,
  Wallet,
  Users,
  UserCheck,
  Building2,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { AgencyEntity } from "@/features/shared/types";
import { DiamondAmount } from "@/components/common/DiamondAmount";

interface AgencyOverviewTabProps {
  agency: AgencyEntity;
  onChangeCommission: () => void;
  onViewHosts: () => void;
}

export const AgencyOverviewTab: React.FC<AgencyOverviewTabProps> = ({
  agency,
  onChangeCommission,
  onViewHosts,
}) => {
  const stats = [
    {
      title: "Total Revenue Generated",
      amount: agency.totalEarningDiamonds,
      icon: TrendingUp,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      hint: "All hosts combined earnings",
    },
    {
      title: "Agency Commission Earned",
      amount: agency.totalCommissionDiamonds,
      icon: Coins,
      color: "text-cyan-300",
      bg: "bg-cyan-500/10 border-cyan-500/20",
      hint: `${agency.commissionRate}% platform share`,
    },
    {
      title: "Available Diamond Balance",
      amount: agency.availableBalanceDiamonds,
      icon: Wallet,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      hint: "Ready for withdrawal",
    },
    {
      title: "Total Withdrawn Diamonds",
      amount: agency.totalWithdrawalDiamonds,
      icon: Coins,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      hint: "Completed payout settlements",
    },
    {
      title: "Recruited Talent Hosts",
      count: agency.totalHosts,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      hint: "Total creators signed",
      onClick: onViewHosts,
    },
    {
      title: "Active Live Hosts",
      count: agency.activeHosts,
      icon: UserCheck,
      color: "text-[#6DF8FB]",
      bg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/20",
      hint: "Active in last 7 days",
      onClick: onViewHosts,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 6 Key Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              onClick={stat.onClick}
              className={`rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg transition-all ${
                stat.onClick ? "hover:border-[#6DF8FB]/50 cursor-pointer" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{stat.title}</span>
                <div
                  className={`w-9 h-9 rounded-xl ${stat.bg} border flex items-center justify-center shrink-0`}
                >
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>

              <div className="flex items-baseline gap-2 mb-1.5">
                {stat.amount !== undefined ? (
                  <DiamondAmount
                    amount={stat.amount}
                    size="lg"
                    className="font-bold text-white text-xl"
                  />
                ) : (
                  <span className="text-2xl font-bold text-white tracking-tight">{stat.count}</span>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{stat.hint}</span>
                {stat.onClick && (
                  <span className="text-[#6DF8FB] inline-flex items-center gap-0.5 font-bold">
                    View <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profile Details & Commission Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Organization Information Card */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1F1142] border border-[#362168] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#362168]">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#6DF8FB]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Organization Profile
              </h3>
            </div>
            <span className="text-xs text-slate-400">ID: {agency.id}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400">Agency Name</span>
              <p className="font-bold text-white text-sm">{agency.name}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Agency Identifier Code</span>
              <p className="font-mono text-[#6DF8FB] text-sm font-bold">{agency.code}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Owner & Representative</span>
              <p className="font-bold text-slate-200">{agency.ownerName}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Country of Incorporation</span>
              <p className="font-medium text-slate-200">{agency.country}</p>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <span className="text-slate-400">Physical Business Address</span>
              <p className="font-medium text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {agency.address || "No office address registered"}
              </p>
            </div>
          </div>
        </div>

        {/* Commission Terms Card */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#362168]">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-pink-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Commission Plan
                </h3>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] text-center space-y-1">
              <span className="text-[11px] text-slate-400 uppercase font-medium">Standard Cut</span>
              <div className="text-3xl font-bold text-[#6DF8FB]">{agency.commissionRate}%</div>
              <p className="text-[11px] text-slate-400">
                Applied automatically to all verified host live streams & party calls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onChangeCommission}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-md"
          >
            Adjust Commission Rate
          </button>
        </div>
      </div>
    </div>
  );
};

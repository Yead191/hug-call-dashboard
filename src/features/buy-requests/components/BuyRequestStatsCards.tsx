import React from "react";
import { CheckCircle2, Clock, ListFilter, XCircle } from "lucide-react";
import { BuyRequestTab } from "../types/buyRequest.types";

interface BuyRequestStatsCardsProps {
  selectedTab: BuyRequestTab;
  onSelectTab: (tab: BuyRequestTab) => void;
  total: number;
}

export const BuyRequestStatsCards: React.FC<BuyRequestStatsCardsProps> = ({
  selectedTab,
  onSelectTab,
  total,
}) => {
  const filters: Array<{
    tab: BuyRequestTab;
    label: string;
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
  }> = [
    {
      tab: "ALL",
      label: "All",
      icon: ListFilter,
      iconColor: "text-slate-300",
      iconBg: "",
    },
    {
      tab: "PENDING",
      label: "Pending",
      icon: Clock,
      iconColor: "text-amber-300",
      iconBg: "bg-amber-600/20 border-amber-500/30",
    },
    {
      tab: "APPROVED",
      label: "Approved",
      icon: CheckCircle2,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-600/20 border-emerald-500/30",
    },
    {
      tab: "REJECTED",
      label: "Rejected",
      icon: XCircle,
      iconColor: "text-rose-300",
      iconBg: "bg-rose-600/20 border-rose-500/30",
    },
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
      {filters.map((stat) => {
        const Icon = stat.icon;
        const selected = selectedTab === stat.tab;
        return (
          <button
            key={stat.tab}
            type="button"
            onClick={() => onSelectTab(stat.tab)}
            className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
              selected
                ? "border-[#6DF8FB]/40 bg-[#6DF8FB]/10 text-[#9dfbfc]"
                : "border-[#362168] bg-[#1F1142] text-slate-300 hover:border-[#6DF8FB]/30 hover:text-white"
            }`}
          >
            <Icon className={`h-4 w-4 ${stat.iconColor}`} />
            <span className="text-xs font-semibold">{stat.label}</span>
          </button>
        );
      })}
      </div>
      <div className="inline-flex items-center gap-2 text-xs text-slate-400">
        <ListFilter className="h-3.5 w-3.5 text-[#6DF8FB]" />
        <span>
          {selectedTab === "ALL" ? "All payments" : `${selectedTab.toLowerCase()} payments`}:{" "}
          <strong className="font-semibold text-white">{total.toLocaleString("en-US")}</strong>
        </span>
      </div>
    </div>
  );
};

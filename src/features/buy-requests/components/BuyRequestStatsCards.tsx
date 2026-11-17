import React from "react";
import { Clock, CheckCircle2, XCircle, Gem } from "lucide-react";
import { BuyRequest, BuyRequestTab } from "../types/buyRequest.types";

interface BuyRequestStatsCardsProps {
  requests: BuyRequest[];
  selectedTab: BuyRequestTab;
  onSelectTab: (tab: BuyRequestTab) => void;
}

export const BuyRequestStatsCards: React.FC<BuyRequestStatsCardsProps> = ({
  requests,
  selectedTab,
  onSelectTab,
}) => {
  const pending = requests.filter((request) => request.status === "pending").length;
  const approved = requests.filter((request) => request.status === "approved");
  const rejected = requests.filter((request) => request.status === "rejected").length;
  const diamondsCredited = approved.reduce((total, request) => total + request.diamonds, 0);

  const filters: Array<{
    tab: BuyRequestTab;
    label: string;
    value: string;
    subtext: string;
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
  }> = [
    {
      tab: "PENDING",
      label: "Waiting review",
      value: String(pending),
      subtext: "Payments not checked yet",
      icon: Clock,
      iconColor: "text-amber-300",
      iconBg: "bg-amber-600/20 border-amber-500/30",
    },
    {
      tab: "APPROVED",
      label: "Credited",
      value: String(approved.length),
      subtext: "Diamonds already passed",
      icon: CheckCircle2,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-600/20 border-emerald-500/30",
    },
    {
      tab: "REJECTED",
      label: "Rejected",
      value: String(rejected),
      subtext: "Payment did not match",
      icon: XCircle,
      iconColor: "text-rose-300",
      iconBg: "bg-rose-600/20 border-rose-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {filters.map((stat) => {
        const Icon = stat.icon;
        const selected = selectedTab === stat.tab;
        return (
          <button
            key={stat.tab}
            type="button"
            onClick={() => onSelectTab(stat.tab)}
            className={`rounded-2xl bg-[#1F1142] border p-5 shadow-lg flex items-center justify-between text-left transition-all cursor-pointer ${
              selected
                ? "border-[#6DF8FB] ring-1 ring-[#6DF8FB]/30"
                : "border-[#362168] hover:border-[#6DF8FB]/40"
            }`}
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              <div className="text-2xl font-bold text-white tracking-tight">{stat.value}</div>
              <p className="text-[11px] text-slate-400">{stat.subtext}</p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${stat.iconBg} ${stat.iconColor}`}
            >
              <Icon className="w-6 h-6" />
            </div>
          </button>
        );
      })}

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg flex items-center justify-between">
        <div className="space-y-1 min-w-0">
          <span className="block text-xs font-medium text-slate-400">Diamonds passed</span>
          <div className="flex items-center gap-1.5 text-xl font-bold text-white tracking-tight">
            <img src="/images/diamond.png" alt="" className="w-4 h-4 object-contain shrink-0" />
            <span>{diamondsCredited.toLocaleString("en-US")}</span>
          </div>
          <p className="text-[11px] text-slate-400">From approved requests</p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 bg-indigo-600/20 border-indigo-500/30 text-indigo-300">
          <Gem className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

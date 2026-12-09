import React from "react";
import { CheckCircle2, Clock, ListFilter, XCircle } from "lucide-react";
import type { AdminWithdrawalStatus } from "@/api/withdrawalsApi";

export type WithdrawalTab = "ALL" | Uppercase<AdminWithdrawalStatus>;

interface WithdrawalStatsCardsProps {
  selectedTab: WithdrawalTab;
  total: number;
  onSelectTab: (tab: WithdrawalTab) => void;
}

const TABS: Array<{
  value: WithdrawalTab;
  label: string;
  icon: React.ElementType;
  iconClass: string;
}> = [
  { value: "PENDING", label: "Pending", icon: Clock, iconClass: "text-amber-300" },
  { value: "APPROVED", label: "Approved", icon: CheckCircle2, iconClass: "text-emerald-300" },
  { value: "REJECTED", label: "Rejected", icon: XCircle, iconClass: "text-rose-300" },
  { value: "ALL", label: "All", icon: ListFilter, iconClass: "text-slate-300" },
];

export const WithdrawalStatsCards: React.FC<WithdrawalStatsCardsProps> = ({
  selectedTab,
  total,
  onSelectTab,
}) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex flex-wrap gap-2">
      {TABS.map(({ value, label, icon: Icon, iconClass }) => {
        const selected = selectedTab === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelectTab(value)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
              selected
                ? "border-[#6DF8FB]/40 bg-[#6DF8FB]/10 text-[#9dfbfc]"
                : "border-[#362168] bg-[#1F1142] text-slate-300 hover:border-[#6DF8FB]/30 hover:text-white"
            }`}
          >
            <Icon className={`h-4 w-4 ${iconClass}`} />
            {label}
          </button>
        );
      })}
    </div>
    <p className="text-xs text-slate-400">
      {selectedTab === "ALL" ? "All requests" : `${selectedTab.toLowerCase()} requests`}:{" "}
      <strong className="font-semibold text-white">{total.toLocaleString("en-US")}</strong>
    </p>
  </div>
);

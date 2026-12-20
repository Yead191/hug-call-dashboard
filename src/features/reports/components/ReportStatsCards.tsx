import React from "react";
import { CheckCheck, Clock3, Flag, ShieldCheck } from "lucide-react";
import { ReportsStats, ReportTab } from "../types/report.types";

interface ReportStatsCardsProps {
  stats?: ReportsStats;
  isLoading: boolean;
  selectedTab: ReportTab;
  onSelectTab: (tab: ReportTab) => void;
}

export const ReportStatsCards: React.FC<ReportStatsCardsProps> = ({
  stats,
  isLoading,
  selectedTab,
  onSelectTab,
}) => {
  const cards = [
    {
      tab: "PENDING" as const,
      label: "Pending review",
      value: stats?.byStatus.PENDING,
      icon: Flag,
      color: "text-amber-300",
      tone: "bg-amber-500/10 border-amber-500/25",
    },
    {
      tab: "RESOLVED" as const,
      label: "Resolved",
      value: stats?.byStatus.RESOLVED,
      icon: CheckCheck,
      color: "text-cyan-200",
      tone: "bg-cyan-500/10 border-cyan-500/25",
    },
    {
      tab: "DISMISSED" as const,
      label: "Dismissed",
      value: stats?.byStatus.DISMISSED,
      icon: ShieldCheck,
      color: "text-emerald-300",
      tone: "bg-emerald-500/10 border-emerald-500/25",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ tab, label, value, icon: Icon, color, tone }) => (
        <button
          key={tab}
          type="button"
          onClick={() => onSelectTab(tab)}
          className={`flex items-center justify-between rounded-2xl border bg-[#1F1142] p-4 text-left shadow-lg transition-colors ${
            selectedTab === tab
              ? "border-[#6DF8FB] ring-1 ring-[#6DF8FB]/20"
              : "border-[#362168] hover:border-[#6DF8FB]/40"
          }`}
        >
          <div>
            <span className="text-xs font-medium text-slate-400">{label}</span>
            <div className="mt-1 text-2xl font-bold text-white">
              {isLoading ? (
                <span className="inline-block h-7 w-12 animate-pulse rounded bg-white/10" />
              ) : (
                (value ?? "—")
              )}
            </div>
          </div>
          <span className={`grid h-11 w-11 place-items-center rounded-xl border ${tone} ${color}`}>
            <Icon className="h-5 w-5" />
          </span>
        </button>
      ))}
      <div className="flex items-center justify-between rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg">
        <div>
          <span className="text-xs font-medium text-slate-400">Handled today</span>
          <div className="mt-1 text-2xl font-bold text-white">
            {isLoading ? (
              <span className="inline-block h-7 w-12 animate-pulse rounded bg-white/10" />
            ) : (
              (stats?.handledToday ?? "—")
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {stats?.createdToday ?? "—"} new reports today
          </p>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-violet-400/20 bg-violet-400/10 text-violet-200">
          <Clock3 className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
};

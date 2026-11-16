import React from "react";
import { Clock, Building2, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { VerificationQueueItem, VerificationQueueTab } from "../types/verification.types";

interface VerificationQueueStatsProps {
  items: VerificationQueueItem[];
  onSelectTab: (tab: VerificationQueueTab) => void;
}

export const VerificationQueueStats: React.FC<VerificationQueueStatsProps> = ({
  items,
  onSelectTab,
}) => {
  const total = items.length;
  const agencies = items.filter((i) => i.entityType === "AGENCY").length;
  const hosts = items.filter((i) => i.entityType === "HOST").length;
  const underage = items.filter((i) => i.isUnderage).length;

  const stats = [
    {
      title: "Pending Verifications",
      count: total,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      action: () => onSelectTab("ALL"),
    },
    {
      title: "Agency Organizations",
      count: agencies,
      icon: Building2,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      action: () => onSelectTab("AGENCY"),
    },
    {
      title: "Host Live Creators",
      count: hosts,
      icon: User,
      color: "text-pink-400",
      bg: "bg-pink-500/10 border-pink-500/20",
      action: () => onSelectTab("HOST"),
    },
    {
      title: "Underage Compliance Alert",
      count: underage,
      icon: AlertCircle,
      color: "text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/20",
      action: () => onSelectTab("UNDERAGE"),
      highlight: underage > 0,
    },
    {
      title: "Manual Inspection SLA",
      count: "< 12h",
      icon: CheckCircle2,
      color: "text-[#6DF8FB]",
      bg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={idx}
            onClick={stat.action}
            className={`rounded-2xl bg-[#1F1142] border p-4 shadow-lg transition-all ${
              stat.highlight
                ? "border-rose-500/50 hover:border-rose-400"
                : "border-[#362168] hover:border-[#6DF8FB]/40"
            } ${stat.action ? "cursor-pointer" : ""}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-slate-400 truncate">
                {stat.title}
              </span>
              <div
                className={`w-7 h-7 rounded-xl ${stat.bg} border flex items-center justify-center shrink-0`}
              >
                <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
              </div>
            </div>

            <div className="text-xl font-bold text-white tracking-tight">
              {stat.count}
            </div>
          </div>
        );
      })}
    </div>
  );
};
